import { render } from '@solidjs/web';
import { For, Show, createEffect, createSignal } from 'solid-js';

import type { IslandModule } from './types';

export interface NavLink {
  href: string;
  label: string;
}

const PANEL_ID = 'mobile-nav-panel';

function MobileNav(props: { links: readonly NavLink[]; currentPath: string }) {
  const [open, setOpen] = createSignal(false);
  let trigger: HTMLButtonElement | undefined;

  const navItems = () => props.links.slice(0, -1);
  const ctaItem = () => props.links[props.links.length - 1];

  // Gdy menu jest otwarte, Escape je zamyka i przywraca fokus na przycisk.
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        setOpen(false);
        trigger?.focus();
      };
      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
    },
  );

  return (
    <>
      <button
        ref={(el) => {
          trigger = el;
        }}
        type="button"
        class="inline-flex items-center rounded-full border border-prod-border bg-surface-white px-4 py-2 text-sm font-medium text-prod-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        aria-expanded={open() ? 'true' : 'false'}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((value) => !value)}
      >
        {open() ? 'Zamknij menu' : 'Menu'}
      </button>
      <Show when={open()}>
        <nav
          id={PANEL_ID}
          class="absolute inset-x-0 top-full z-30 border-t border-sand-200 bg-surface-cream px-4 pt-4 pb-6 shadow-md"
          aria-label="Nawigacja"
        >
          <ul class="flex flex-col items-end gap-5">
            <For each={navItems()}>
              {(link) => (
                <li>
                  <a
                    href={link.href}
                    aria-current={props.currentPath === link.href ? 'page' : undefined}
                    class="block py-1 text-base text-prod-ink hover:text-brand-primary-text focus-visible:outline-2 focus-visible:outline-brand-primary"
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              )}
            </For>
            <Show when={ctaItem()}>
              {(cta) => (
                <li class="pt-1">
                  <a
                    href={cta().href}
                    class="inline-flex items-center justify-center rounded-full bg-brand-accent px-9 py-3.5 text-base font-normal text-surface-white hover:bg-brand-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    onClick={() => setOpen(false)}
                  >
                    {cta().label}
                  </a>
                </li>
              )}
            </Show>
          </ul>
        </nav>
      </Show>
    </>
  );
}

const mount: IslandModule['mount'] = (el) => {
  const links = JSON.parse(el.dataset.links ?? '[]') as NavLink[];
  const currentPath = el.dataset.current ?? '/';
  el.replaceChildren();
  render(() => <MobileNav links={links} currentPath={currentPath} />, el);
};

export default { mount } satisfies IslandModule;
