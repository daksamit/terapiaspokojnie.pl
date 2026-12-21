import fs from 'node:fs/promises';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import sharp from 'sharp';

const ASSETS_DIR = path.resolve(process.cwd(), 'src/assets');
const lqipCache = new Map<string, string>();
let assetFilesPromise: Promise<string[]> | undefined;

function getAssetFiles(): Promise<string[]> {
  assetFilesPromise ??= fs.readdir(ASSETS_DIR);
  return assetFilesPromise;
}

async function resolveAssetPath(image: ImageMetadata): Promise<string | null> {
  const fsPath = (image as ImageMetadata & { fsPath?: string }).fsPath;
  if (fsPath) {
    return fsPath;
  }

  const rawSrc = image.src.split('?')[0] ?? '';
  if (rawSrc.startsWith('/@fs/')) {
    return decodeURIComponent(rawSrc.slice('/@fs'.length));
  }

  // W czasie budowania Astro zwraca np. `/_astro/hero-corner.Cnhtl4Oh.jpg`.
  const filename = path.basename(rawSrc);
  const files = await getAssetFiles();
  if (files.includes(filename)) {
    return path.join(ASSETS_DIR, filename);
  }

  const stem = filename.split('.')[0];
  const ext = path.extname(filename).toLowerCase();
  const match = files.find(
    (entry) => path.basename(entry, path.extname(entry)) === stem && path.extname(entry).toLowerCase() === ext,
  );
  return match ? path.join(ASSETS_DIR, match) : null;
}

/**
 * Generuje ultralekki rozmyty podgląd WebP (~120–250 B) jako data URI w czasie budowania.
 * Wyniki są keszowane w pamięci procesu, dzięki czemu każdy plik jest przetwarzany raz.
 */
export async function getLqipDataUri(image: ImageMetadata): Promise<string | undefined> {
  const cacheKey = image.src;
  const cached = lqipCache.get(cacheKey);
  if (cached) return cached;

  const filePath = await resolveAssetPath(image);
  if (!filePath) return undefined;

  try {
    const buffer = await sharp(filePath)
      .resize(24, undefined, { withoutEnlargement: true })
      .blur(1.2)
      .webp({ quality: 28 })
      .toBuffer();
    const dataUri = `data:image/webp;base64,${buffer.toString('base64')}`;
    lqipCache.set(cacheKey, dataUri);
    return dataUri;
  } catch {
    return undefined;
  }
}

export interface ImagePreload {
  href: string;
  srcset: string;
  sizes: string;
  type: string;
}

/**
 * Buduje pasujący `imagesrcset` do `<link rel="preload" as="image">`, korzystając z tych samych
 * parametrów co `<ProgressivePicture>`, aby uniknąć podwójnego pobierania obrazu LCP.
 */
export async function buildWebpPreload(
  src: ImageMetadata,
  widths: readonly number[],
  sizes: string,
  quality = 74,
): Promise<ImagePreload> {
  const variants = await Promise.all(
    widths.map(async (width) => {
      const optimized = await getImage({ src, width, format: 'webp', quality });
      return { width, src: optimized.src };
    }),
  );

  return {
    href: variants[variants.length - 1]?.src ?? src.src,
    srcset: variants.map((entry) => `${entry.src} ${entry.width}w`).join(', '),
    sizes,
    type: 'image/webp',
  };
}
