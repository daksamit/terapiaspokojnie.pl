import { applyPreviewVisibility, isPreviewMode } from './preview';
import type { IslandModule } from './types';

type IslandLoader = () => Promise<IslandModule>;

// Klucz = wartość `name` przekazana do <Island />. Leniwe importy utrzymują każdą wyspę w osobnym chunku.
const ISLANDS: Record<string, IslandLoader> = {
  'booking-calendar': () => import('./BookingCalendar').then((module) => module.default),
  'contact-form': () => import('./ContactForm').then((module) => module.default),
  'mobile-nav': () => import('./MobileNav').then((module) => module.default),
};

async function mountElement(el: HTMLElement): Promise<void> {
  const name = el.dataset.island ?? '';
  const load = Object.hasOwn(ISLANDS, name) ? ISLANDS[name] : undefined;
  if (!load) {
    console.error(`[islands] no island registered for "${name}": static fallback left in place`);
    return;
  }
  try {
    const island = await load();
    island.mount(el);
  } catch (error) {
    console.error(`[islands] "${name}" failed to mount: static fallback left in place`, error);
  }
}

function scheduleDeferredMount(el: HTMLElement): void {
  let started = false;
  const trigger = () => {
    if (started) return;
    started = true;
    el.removeEventListener('pointerdown', trigger);
    el.removeEventListener('focusin', trigger);
    void mountElement(el);
  };

  el.addEventListener('pointerdown', trigger, { once: true, passive: true });
  el.addEventListener('focusin', trigger, { once: true });

  const requestIdle = (
    window as Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
    }
  ).requestIdleCallback;

  if (typeof requestIdle === 'function') {
    requestIdle(trigger, { timeout: 2000 });
  } else {
    globalThis.setTimeout(trigger, 1200);
  }
}

/**
 * Montuje każdy kontener `[data-island]` w obrębie `root`.
 * Wyspy oznaczone `data-preview-only="true"` są pomijane bez `?preview=1`, dzięki czemu
 * nie pobierają dodatkowego JS i pozostawiają statyczny fallback na miejscu.
 * Wyspy z `data-media` montują się wyłącznie wtedy, gdy zapytanie mediów pasuje do okna,
 * a `data-defer="idle"` odracza pobranie JS poza krytyczną ścieżkę LCP.
 * Brakująca lub błędna wyspa nigdy nie psuje strony: statyczny fallback
 * wyrenderowany na serwerze pozostaje na miejscu, a błąd jest logowany.
 */
export async function mountIslands(root: ParentNode = document): Promise<void> {
  const preview = isPreviewMode();
  applyPreviewVisibility(root);

  await Promise.all(
    Array.from(root.querySelectorAll<HTMLElement>('[data-island]'), async (el) => {
      if (el.dataset.previewOnly === 'true' && !preview) {
        return;
      }

      const mediaQuery = el.dataset.media;
      const shouldDefer = el.dataset.defer === 'idle';
      const activate = () => (shouldDefer ? scheduleDeferredMount(el) : mountElement(el));

      if (mediaQuery && typeof window.matchMedia === 'function') {
        const mql = window.matchMedia(mediaQuery);
        if (!mql.matches) {
          const onMatch = (event: MediaQueryListEvent) => {
            if (!event.matches) return;
            mql.removeEventListener('change', onMatch);
            void activate();
          };
          mql.addEventListener('change', onMatch);
          return;
        }
      }

      await activate();
    }),
  );
}
