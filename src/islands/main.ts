import { applyPreviewVisibility, isPreviewMode } from './preview';
import type { IslandModule } from './types';

type IslandLoader = () => Promise<IslandModule>;

// Klucz = wartość `name` przekazana do <Island />. Leniwe importy utrzymują każdą wyspę w osobnym chunku.
const ISLANDS: Record<string, IslandLoader> = {
  'booking-calendar': () => import('./BookingCalendar').then((module) => module.default),
  'contact-form': () => import('./ContactForm').then((module) => module.default),
  'mobile-nav': () => import('./MobileNav').then((module) => module.default),
};

/**
 * Montuje każdy kontener `[data-island]` w obrębie `root`.
 * Wyspy oznaczone `data-preview-only="true"` są pomijane bez `?preview=1`, dzięki czemu
 * nie pobierają dodatkowego JS i pozostawiają statyczny fallback na miejscu.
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
    }),
  );
}
