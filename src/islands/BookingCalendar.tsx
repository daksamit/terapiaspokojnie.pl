import { render } from '@solidjs/web';
import { For, Show, createEffect, createSignal } from 'solid-js';

import type { BookingEnvironment, BookingEventType, BookingTarget } from '../site';
import { isPreviewMode } from './preview';
import type { IslandModule } from './types';

type BookingEnvironments = Partial<Record<BookingEnvironment, BookingTarget>>;

interface BookingCalendarProps {
  username: string;
  origin: string;
  embedOrigin: string;
  enabled: boolean;
  environments: BookingEnvironments;
  events: readonly BookingEventType[];
}

type EmbedStatus = 'idle' | 'loading' | 'ready' | 'error';

interface CalNamespaceApi {
  (...args: unknown[]): void;
  q?: unknown[][];
}

interface CalGlobalApi extends CalNamespaceApi {
  loaded?: boolean;
  ns?: Record<string, CalNamespaceApi>;
}

declare global {
  interface Window {
    Cal?: CalGlobalApi;
  }
}

const VALID_USERNAME_RE = /^[a-zA-Z0-9._-]{2,64}$/;
const VALID_PREFIX_RE = /^[a-zA-Z0-9_-]{0,32}$/;

let embedScriptPromise: Promise<void> | undefined;

function ensureCalBootstrap(embedOrigin: string): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Cal.com embed requires a browser environment'));
  }

  if (!window.Cal) {
    const pushQueue = (fn: CalNamespaceApi, args: IArguments | unknown[]) => {
      fn.q = fn.q ?? [];
      fn.q.push(Array.from(args));
    };

    const calFn: CalGlobalApi = function cal(...args: unknown[]) {
      if (!calFn.loaded) {
        calFn.ns = {};
        calFn.q = calFn.q ?? [];
        calFn.loaded = true;
      }

      if (args[0] === 'init') {
        const namespace = args[1];
        const api: CalNamespaceApi = function nsApi(...nsArgs: unknown[]) {
          pushQueue(api, nsArgs);
        };
        api.q = [];
        if (typeof namespace === 'string') {
          calFn.ns = calFn.ns ?? {};
          calFn.ns[namespace] = calFn.ns[namespace] ?? api;
          pushQueue(calFn.ns[namespace], args);
          pushQueue(calFn, ['initNamespace', namespace]);
        } else {
          pushQueue(calFn, args);
        }
        return;
      }

      pushQueue(calFn, args);
    };

    calFn.ns = {};
    calFn.q = [];
    window.Cal = calFn;
  }

  if (embedScriptPromise) {
    return embedScriptPromise;
  }

  embedScriptPromise = new Promise<void>((resolve, reject) => {
    const scriptUrl = `${embedOrigin.replace(/\/+$/, '')}/embed/embed.js`;
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${scriptUrl}"]`);
    if (existing) {
      if (existing.dataset.calLoaded === 'true') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Cal.com embed script failed to load')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.addEventListener(
      'load',
      () => {
        script.dataset.calLoaded = 'true';
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      'error',
      () => {
        embedScriptPromise = undefined;
        reject(new Error('Cal.com embed script failed to load'));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return embedScriptPromise;
}

interface ResolvedBookingTarget {
  env: BookingEnvironment;
  username: string;
  slugPrefix: string;
  overridden: boolean;
}

function detectBookingEnvironment(hostname: string): BookingEnvironment {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.localhost')
  ) {
    return 'local';
  }
  if (host === 'spokojnie.pages.dev' || host.endsWith('.pages.dev')) {
    return 'staging';
  }
  return 'production';
}

function resolveBookingTarget(
  defaultUsername: string,
  environments: BookingEnvironments,
  enabled: boolean,
): ResolvedBookingTarget {
  if (typeof window === 'undefined') {
    return { env: 'production', username: defaultUsername, slugPrefix: '', overridden: false };
  }

  const env = detectBookingEnvironment(window.location.hostname);
  const base = environments[env] ?? { username: defaultUsername, slugPrefix: '' };

  if (enabled || !isPreviewMode()) {
    return { env, username: base.username, slugPrefix: base.slugPrefix, overridden: false };
  }

  const params = new URLSearchParams(window.location.search);
  const calOverride = params.get('cal')?.trim();
  const hasPrefixParam = params.has('calPrefix');
  const prefixOverride = params.get('calPrefix')?.trim() ?? '';

  let username = base.username;
  let slugPrefix = base.slugPrefix;
  let overridden = false;

  if (calOverride && VALID_USERNAME_RE.test(calOverride)) {
    username = calOverride;
    overridden = true;
    if (!hasPrefixParam && calOverride !== base.username) {
      slugPrefix = '';
    }
  }

  if (hasPrefixParam && VALID_PREFIX_RE.test(prefixOverride)) {
    slugPrefix = prefixOverride;
    overridden = true;
  }

  return { env, username, slugPrefix, overridden };
}

function BookingCalendar(props: BookingCalendarProps) {
  const resolved = resolveBookingTarget(props.username, props.environments, props.enabled);
  const activeUsername = resolved.username;
  const activeSlugPrefix = resolved.slugPrefix;
  const isPreviewBannerVisible = () => !props.enabled && isPreviewMode();

  const [selectedSlug, setSelectedSlug] = createSignal<string | null>(null);
  const [embedStatus, setEmbedStatus] = createSignal<EmbedStatus>('idle');
  const [embedContainer, setEmbedContainer] = createSignal<HTMLDivElement | null>(null);
  let panelEl: HTMLDivElement | undefined;
  let mountCounter = 0;

  const selectedEvent = () => props.events.find((item) => item.slug === selectedSlug()) ?? null;

  const fullSlug = (slug: string) => `${activeSlugPrefix}${slug}`;
  const eventHref = (slug: string) => `${props.origin.replace(/\/+$/, '')}/${activeUsername}/${fullSlug(slug)}`;
  const profileHref = () => `${props.origin.replace(/\/+$/, '')}/${activeUsername}`;

  const selectEvent = (slug: string) => {
    if (selectedSlug() === slug && embedStatus() !== 'error') {
      panelEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    setSelectedSlug(slug);
  };

  const closeEmbed = () => {
    embedContainer()?.replaceChildren();
    setEmbedContainer(null);
    setSelectedSlug(null);
    setEmbedStatus('idle');
  };

  // Ładuje skrypt Cal.com wyłącznie po świadomym wyborze rodzaju spotkania (0 KB i 0 cookies przed kliknięciem).
  createEffect(
    () => [selectedSlug(), embedContainer()] as const,
    ([slug, container]) => {
      if (!slug) {
        setEmbedStatus('idle');
        return;
      }
      if (!container) return;

      let cancelled = false;
      const runId = ++mountCounter;
      const namespace = `spokojnie-${slug}-${runId}`;

      container.replaceChildren();
      setEmbedStatus('loading');

      ensureCalBootstrap(props.embedOrigin)
        .then(() => {
          if (cancelled || !window.Cal || embedContainer() !== container) return;

          window.Cal('init', namespace, { origin: props.embedOrigin });
          const nsApi = window.Cal.ns?.[namespace];
          if (!nsApi) {
            setEmbedStatus('error');
            return;
          }

          nsApi('ui', {
            theme: 'light',
            hideEventTypeDetails: false,
            layout: 'month_view',
            styles: {
              branding: {
                brandColor: '#388762',
              },
            },
          });

          nsApi('inline', {
            elementOrSelector: container,
            calLink: `${activeUsername}/${fullSlug(slug)}`,
            config: {
              layout: 'month_view',
              theme: 'light',
            },
          });

          setEmbedStatus('ready');
          panelEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        })
        .catch(() => {
          if (!cancelled) {
            setEmbedStatus('error');
          }
        });

      return () => {
        cancelled = true;
      };
    },
  );

  return (
    <div>
      <Show when={isPreviewBannerVisible()}>
        <div class="mb-6 rounded-input border border-sage-200 bg-sage-50 px-4 py-3 text-center text-xs leading-relaxed text-brand-primary-text">
          <span class="font-semibold">Tryb podglądu kalendarza (?preview=1)</span> – środowisko{' '}
          <code class="rounded bg-surface-white px-1.5 py-0.5 text-prod-ink">{resolved.env}</code>:{' '}
          <code class="rounded bg-surface-white px-1.5 py-0.5 text-prod-ink">
            {activeUsername}/{activeSlugPrefix}*
          </code>
          <Show when={resolved.overridden}> (nadpisane przez URL)</Show>. Testowe nadpisanie:{' '}
          <code class="rounded bg-surface-white px-1.5 py-0.5 text-prod-ink">
            ?preview=1&amp;cal=nazwa&amp;calPrefix=
          </code>
        </div>
      </Show>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2" role="group" aria-label="Wybierz rodzaj spotkania online">
        <For each={props.events}>
          {(event, index) => {
            const isSelected = () => selectedSlug() === event.slug;
            const isFeatured = () => index() === 0;
            return (
              <button
                type="button"
                aria-pressed={isSelected() ? 'true' : 'false'}
                onClick={() => selectEvent(event.slug)}
                class={`group flex cursor-pointer flex-col justify-between rounded-media border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                  isFeatured() ? 'md:col-span-2' : ''
                } ${
                  isSelected()
                    ? 'border-brand-primary bg-sage-50/80 shadow-xs'
                    : isFeatured()
                      ? 'border-sage-200 bg-surface-cream/85 hover:border-brand-primary'
                      : 'border-sand-200 bg-surface-white hover:border-brand-primary'
                }`}
              >
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="inline-flex items-center rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-medium text-brand-primary-text">
                      {event.duration}
                    </span>
                    <Show when={event.badge}>
                      {(badge) => (
                        <span class="inline-flex items-center rounded-full bg-terracotta-100 px-2.5 py-0.5 text-xs font-medium text-brand-terracotta-text">
                          {badge()}
                        </span>
                      )}
                    </Show>
                  </div>
                  <span class="text-[17px] font-semibold text-brand-primary-text">{event.price}</span>
                </div>

                <div class="mt-3">
                  <h3 class="font-display text-lg leading-[1.3] font-semibold text-prod-ink">{event.label}</h3>
                  <p class="mt-1.5 text-sm leading-relaxed text-prod-muted">{event.description}</p>
                </div>

                <div class="mt-4 flex items-center justify-between gap-3 pt-1">
                  <span class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-accent transition-colors group-hover:text-brand-accent-hover">
                    <span>{isSelected() ? 'Kalendarz otwarty poniżej' : 'Wybierz wolny termin'}</span>
                    <span aria-hidden="true">{isSelected() ? '↓' : '→'}</span>
                  </span>
                </div>
              </button>
            );
          }}
        </For>
      </div>

      <Show when={selectedEvent()}>
        {(current) => (
          <div
            ref={(el) => {
              panelEl = el;
            }}
            class="mt-6 overflow-hidden rounded-media border border-sage-200 bg-surface-white shadow-xs"
            aria-live="polite"
          >
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 bg-surface-cream/70 px-5 py-4">
              <div>
                <p class="text-xs font-medium tracking-wider text-brand-primary-text uppercase">
                  Kalendarz wolnych terminów
                </p>
                <p class="mt-0.5 font-display text-base font-semibold text-prod-ink">
                  {current().label} ({current().duration} · {current().price})
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-3">
                <a
                  href={eventHref(current().slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-xs font-medium text-brand-primary-text underline decoration-brand-primary/50 underline-offset-4 hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  Otwórz w nowej karcie ↗
                </a>
                <button
                  type="button"
                  onClick={closeEmbed}
                  class="inline-flex cursor-pointer items-center rounded-full border border-prod-border bg-surface-white px-3.5 py-1.5 text-xs font-medium text-prod-ink transition-colors hover:border-prod-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  Zamknij
                </button>
              </div>
            </div>

            <Show when={embedStatus() === 'loading'}>
              <div class="px-6 py-10 text-center text-sm text-prod-muted">
                Ładowanie wolnych terminów z kalendarza Cal.com…
              </div>
            </Show>

            <Show when={embedStatus() === 'error'}>
              <div class="px-6 py-10 text-center">
                <p class="text-sm leading-relaxed text-prod-muted">
                  Nie udało się wczytać osadzonego kalendarza w tej przeglądarce (np. z powodu blokowania skryptów
                  zewnętrznych). Możesz zarezerwować termin bezpośrednio na stronie Cal.com:
                </p>
                <div class="mt-4 flex justify-center">
                  <a
                    href={eventHref(current().slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-[48px] items-center justify-center rounded-full bg-brand-accent px-8 py-3 text-sm font-normal text-surface-white transition-colors hover:bg-brand-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    Otwórz kalendarz Cal.com ↗
                  </a>
                </div>
              </div>
            </Show>

            <div
              ref={(el) => {
                setEmbedContainer(el);
              }}
              class={embedStatus() === 'error' ? 'hidden' : 'min-h-[540px] w-full overflow-auto p-2 sm:p-4'}
            />
          </div>
        )}
      </Show>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs leading-relaxed text-prod-muted">
        <p>
          Google Meet · Bezpłatne odwołanie do 24h przed sesją · Płatność przelewem lub BLIK-iem (dane w e-mailu
          potwierdzającym)
        </p>
        <a
          href={profileHref()}
          target="_blank"
          rel="noopener noreferrer"
          class="font-medium text-brand-primary-text underline decoration-brand-primary/50 underline-offset-4 hover:text-brand-primary"
        >
          Wszystkie terminy na Cal.com ↗
        </a>
      </div>
    </div>
  );
}

const mount: IslandModule['mount'] = (el) => {
  const username = el.dataset.username ?? 'terapia-spokojnie';
  const origin = el.dataset.origin ?? 'https://cal.com';
  const embedOrigin = el.dataset.embedOrigin ?? 'https://app.cal.com';
  const enabled = el.dataset.enabled === 'true';
  const environments = JSON.parse(el.dataset.environments ?? '{}') as BookingEnvironments;
  const events = JSON.parse(el.dataset.events ?? '[]') as BookingEventType[];

  el.replaceChildren();
  render(
    () => (
      <BookingCalendar
        username={username}
        origin={origin}
        embedOrigin={embedOrigin}
        enabled={enabled}
        environments={environments}
        events={events}
      />
    ),
    el,
  );
};

export default { mount } satisfies IslandModule;
