import { render } from '@solidjs/web';
import { For, Show, createEffect, createSignal } from 'solid-js';

import type { IslandModule } from './types';

export interface NavLink {
  href: string;
  label: string;
}

const PANEL_ID = 'mobile-nav-panel';

function MobileNav(props: { links: readonly NavLink[]; currentPath: string; ctaIcon: 'calendar' | 'mail' }) {
  const [open, setOpen] = createSignal(false);
  let trigger: HTMLButtonElement | undefined;
  let panel: HTMLDivElement | undefined;

  const navItems = () => props.links.slice(0, -1);
  const ctaItem = () => props.links[props.links.length - 1];

  // Gdy menu jest otwarte: Escape zamyka i przywraca fokus, a kliknięcie poza panelem/przyciskiem zamyka menu.
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return;
        setOpen(false);
        trigger?.focus();
      };
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node | null;
        if (!target) return;
        if (trigger?.contains(target) || panel?.contains(target)) return;
        setOpen(false);
      };
      document.addEventListener('keydown', onKeyDown);
      document.addEventListener('pointerdown', onPointerDown);
      return () => {
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('pointerdown', onPointerDown);
      };
    },
  );

  // Zarządzaj atrybutem `inert`, gdy panel jest zwinięty, aby ukryte linki nie zbierały fokusu klawiatury.
  createEffect(
    () => open(),
    (isOpen) => {
      if (!panel) return;
      panel.inert = !isOpen;
    },
  );

  return (
    <>
      <button
        ref={(el) => {
          trigger = el;
        }}
        type="button"
        class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-prod-border bg-surface-white text-prod-ink transition-colors hover:border-brand-primary hover:text-brand-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        aria-label={open() ? 'Zamknij menu' : 'Otwórz menu'}
        aria-expanded={open() ? 'true' : 'false'}
        aria-controls={PANEL_ID}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true" class="relative block h-5 w-5">
          <span
            class={`absolute top-1/2 left-0.5 -mt-[1px] h-[1.8px] w-4 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
              open() ? 'translate-y-0 rotate-45' : '-translate-y-[5px] rotate-0'
            }`}
          />
          <span
            class={`absolute top-1/2 left-0.5 -mt-[1px] h-[1.8px] w-4 rounded-full bg-current transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
              open() ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
            }`}
          />
          <span
            class={`absolute top-1/2 left-0.5 -mt-[1px] h-[1.8px] w-4 rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
              open() ? 'translate-y-0 -rotate-45' : 'translate-y-[5px] rotate-0'
            }`}
          />
        </span>
      </button>

      <div
        ref={(el) => {
          panel = el;
        }}
        id={PANEL_ID}
        aria-hidden={open() ? 'false' : 'true'}
        class={`absolute inset-x-0 top-full z-30 grid transition-[grid-template-rows,opacity,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
          open()
            ? 'pointer-events-auto grid-rows-[1fr] opacity-100 shadow-md'
            : 'pointer-events-none grid-rows-[0fr] opacity-0 shadow-none'
        }`}
      >
        <div class="overflow-hidden">
          <nav
            class={`border-t border-sand-200 bg-surface-cream px-6 pt-8 pb-8 transition-transform duration-300 ease-out sm:px-8 motion-reduce:transition-none ${
              open() ? 'translate-y-0' : '-translate-y-2'
            }`}
            aria-label="Nawigacja"
          >
            <ul class="flex flex-col items-center gap-4 text-center">
              <For each={navItems()}>
                {(link) => (
                  <li class="w-full">
                    <a
                      href={link.href}
                      aria-current={props.currentPath === link.href ? 'page' : undefined}
                      class={`inline-block py-1.5 text-base text-prod-ink transition-colors hover:text-brand-primary-text focus-visible:outline-2 focus-visible:outline-brand-primary ${
                        props.currentPath === link.href
                          ? 'font-medium underline decoration-brand-accent decoration-2 underline-offset-8'
                          : ''
                      }`}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </a>
                  </li>
                )}
              </For>
              <Show when={ctaItem()}>
                {(cta) => (
                  <li class="pt-2">
                    <a
                      href={cta().href}
                      class="inline-flex items-center justify-center gap-2.5 rounded-full bg-brand-accent px-9 py-3.5 text-base font-normal text-surface-white transition-colors hover:bg-brand-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      onClick={() => setOpen(false)}
                    >
                      <Show
                        when={props.ctaIcon === 'calendar'}
                        fallback={
                          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" class="h-4 w-4 shrink-0">
                            <rect
                              x="3"
                              y="5"
                              width="18"
                              height="14"
                              rx="2.5"
                              stroke="currentColor"
                              stroke-width="1.8"
                            />
                            <path
                              d="M4.5 7.5 12 13l7.5-5.5"
                              stroke="currentColor"
                              stroke-width="1.8"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        }
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" class="h-4 w-4 shrink-0">
                          <rect x="3" y="5" width="18" height="16" rx="2.5" stroke="currentColor" stroke-width="1.8" />
                          <path
                            d="M8 3v4M16 3v4M3 10h18"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                          />
                        </svg>
                      </Show>
                      <span>{cta().label}</span>
                    </a>
                  </li>
                )}
              </Show>
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}

const mount: IslandModule['mount'] = (el) => {
  const links = JSON.parse(el.dataset.links ?? '[]') as NavLink[];
  const currentPath = el.dataset.current ?? '/';
  const ctaIcon = el.dataset.ctaIcon === 'calendar' ? 'calendar' : 'mail';
  el.replaceChildren();
  render(() => <MobileNav links={links} currentPath={currentPath} ctaIcon={ctaIcon} />, el);
};

export default { mount } satisfies IslandModule;
