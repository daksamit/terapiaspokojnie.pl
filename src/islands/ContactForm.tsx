import { render } from '@solidjs/web';
import { Show, createSignal } from 'solid-js';

import type { IslandModule } from './types';

interface ContactFormProps {
  variant: 'inline' | 'card';
  fieldIdPrefix: string;
  submitLabel: string;
  messagePlaceholder: string;
  contactEmail: string;
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

interface ApiResult {
  ok?: boolean;
  error?: string;
}

function ContactForm(props: ContactFormProps) {
  const isCard = () => props.variant === 'card';

  const [name, setName] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [message, setMessage] = createSignal('');
  const [rodoConsent, setRodoConsent] = createSignal(false);
  const [website, setWebsite] = createSignal('');
  const [status, setStatus] = createSignal<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = createSignal('');

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setRodoConsent(false);
    setWebsite('');
    setErrorMessage('');
    setStatus('idle');
  };

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (status() === 'submitting') return;

    const trimmedEmail = email().trim();
    const trimmedMessage = message().trim();

    if (!trimmedEmail) {
      setErrorMessage('Podaj poprawny adres e-mail.');
      setStatus('error');
      return;
    }

    if (trimmedMessage.length < 10) {
      setErrorMessage('Wiadomość powinna mieć co najmniej 10 znaków.');
      setStatus('error');
      return;
    }

    if (!rodoConsent()) {
      setErrorMessage('Zaznacz zgodę na przetwarzanie danych zgodnie z Polityką prywatności.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/kontakt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name().trim(),
          email: trimmedEmail,
          message: trimmedMessage,
          rodoConsent: rodoConsent(),
          website: website(),
          sourcePath: window.location.pathname,
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      const data: ApiResult = contentType.includes('application/json') ? ((await response.json()) as ApiResult) : {};

      if (response.ok && data.ok) {
        setStatus('success');
        return;
      }

      setErrorMessage(
        data.error ||
          `Nie udało się wysłać wiadomości. Napisz proszę bezpośrednio na ${props.contactEmail} lub przez WhatsApp.`,
      );
      setStatus('error');
    } catch {
      setErrorMessage(
        `Wystąpił problem z połączeniem. Napisz proszę bezpośrednio na ${props.contactEmail} lub przez WhatsApp.`,
      );
      setStatus('error');
    }
  };

  return (
    <Show
      when={status() === 'success'}
      fallback={
        <form
          action={`mailto:${props.contactEmail}`}
          method="post"
          enctype="text/plain"
          class="space-y-4"
          aria-busy={status() === 'submitting' ? 'true' : undefined}
          onSubmit={handleSubmit}
        >
          <p class="text-center">
            <span class="inline-flex items-center rounded-full border border-sage-200 bg-sage-50 px-3 py-1 text-xs font-medium text-brand-primary-text">
              Tryb podglądu (?preview=1)
            </span>
          </p>

          {/* Pole pułapkowe przeciw botom — ukryte dla użytkowników i czytników ekranu. */}
          <div class="sr-only" aria-hidden="true">
            <label for={`${props.fieldIdPrefix}-website`}>Strona internetowa</label>
            <input
              id={`${props.fieldIdPrefix}-website`}
              name="website"
              type="text"
              tabindex={-1}
              autocomplete="off"
              value={website()}
              onInput={(event) => setWebsite(event.currentTarget.value)}
            />
          </div>

          <Show when={isCard()}>
            <div>
              <label for={`${props.fieldIdPrefix}-name`} class="block text-sm font-normal text-prod-ink">
                Imię i nazwisko
              </label>
              <input
                id={`${props.fieldIdPrefix}-name`}
                name="Imię i nazwisko"
                type="text"
                maxlength={120}
                autocomplete="name"
                placeholder="Wpisz swoje imię i nazwisko"
                value={name()}
                onInput={(event) => setName(event.currentTarget.value)}
                class="mt-1.5 w-full rounded-input border border-prod-border bg-surface-white px-4 py-3 text-base text-prod-ink placeholder:text-prod-muted/70 focus:border-prod-ink focus:outline-none"
              />
            </div>
          </Show>

          <div>
            <label for={`${props.fieldIdPrefix}-email`} class="block text-sm font-normal text-prod-ink">
              {isCard() ? 'Adres e-mail' : 'adres email'}
            </label>
            <input
              id={`${props.fieldIdPrefix}-email`}
              name="Adres e-mail"
              type="email"
              required
              maxlength={254}
              autocomplete="email"
              placeholder={isCard() ? 'Wpisz swój adres e-mail' : 'Wpisz swój adres email'}
              value={email()}
              onInput={(event) => setEmail(event.currentTarget.value)}
              class="mt-1.5 w-full rounded-input border border-prod-border bg-surface-white px-4 py-3 text-base text-prod-ink placeholder:text-prod-muted/70 focus:border-prod-ink focus:outline-none"
            />
          </div>

          <div>
            <label for={`${props.fieldIdPrefix}-message`} class="block text-sm font-normal text-prod-ink">
              {isCard() ? 'Wiadomość' : 'wiadomość'}
            </label>
            <textarea
              id={`${props.fieldIdPrefix}-message`}
              name="Wiadomość"
              required
              minlength={10}
              maxlength={4000}
              rows={4}
              placeholder={props.messagePlaceholder}
              value={message()}
              onInput={(event) => setMessage(event.currentTarget.value)}
              class="mt-1.5 w-full rounded-input border border-prod-border bg-surface-white px-4 py-3 text-base text-prod-ink placeholder:text-prod-muted/70 focus:border-prod-ink focus:outline-none"
            />
          </div>

          <div class="flex items-start gap-2.5 pt-1 text-left">
            <input
              id={`${props.fieldIdPrefix}-rodo`}
              name="Zgoda RODO"
              type="checkbox"
              value="Tak"
              required
              checked={rodoConsent()}
              onChange={(event) => setRodoConsent(event.currentTarget.checked)}
              class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border border-prod-border accent-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            />
            <label for={`${props.fieldIdPrefix}-rodo`} class="cursor-pointer text-xs leading-relaxed text-prod-muted">
              Zapoznałam/em się z{' '}
              <a
                href="/polityka-prywatnosci"
                class="underline decoration-prod-border underline-offset-2 hover:text-prod-ink"
              >
                Polityką prywatności
              </a>{' '}
              i wyrażam zgodę na przetwarzanie podanych danych w celu odpowiedzi na wiadomość.
            </label>
          </div>

          <Show when={status() === 'error' && errorMessage().length > 0}>
            <p
              role="alert"
              class="rounded-input border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-left text-sm leading-relaxed text-prod-ink"
            >
              {errorMessage()}
            </p>
          </Show>

          <div class="flex justify-center pt-2">
            <button
              type="submit"
              disabled={status() === 'submitting'}
              class="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-full bg-brand-accent px-10 py-3.5 text-base font-normal text-surface-white transition-colors hover:bg-brand-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-wait disabled:opacity-70"
            >
              {status() === 'submitting' ? 'Wysyłanie…' : props.submitLabel}
            </button>
          </div>
        </form>
      }
    >
      <div
        role="status"
        aria-live="polite"
        class="rounded-input border border-sage-200 bg-sage-50 p-6 text-center text-prod-ink"
      >
        <p class="font-display text-lg font-semibold text-prod-ink">Dziękuję za wiadomość</p>
        <p class="mt-2 text-sm leading-relaxed text-prod-muted">
          Twoje zgłoszenie zostało wysłane. Odpowiem najszybciej jak to możliwe na podany adres e-mail.
        </p>
        <button
          type="button"
          onClick={resetForm}
          class="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full border border-prod-border bg-surface-white px-6 py-2.5 text-sm font-medium text-prod-ink transition-colors hover:border-prod-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          Wyślij kolejną wiadomość
        </button>
      </div>
    </Show>
  );
}

const mount: IslandModule['mount'] = (el) => {
  const variant = el.dataset.variant === 'card' ? 'card' : 'inline';
  const fieldIdPrefix = el.dataset.fieldIdPrefix ?? variant;
  const submitLabel = el.dataset.submitLabel ?? 'Wyślij wiadomość';
  const messagePlaceholder = el.dataset.messagePlaceholder ?? 'Napisz swoją wiadomość';
  const contactEmail = el.dataset.contactEmail ?? 'kontakt@terapiaspokojnie.pl';

  el.replaceChildren();
  render(
    () => (
      <ContactForm
        variant={variant}
        fieldIdPrefix={fieldIdPrefix}
        submitLabel={submitLabel}
        messagePlaceholder={messagePlaceholder}
        contactEmail={contactEmail}
      />
    ),
    el,
  );
};

export default { mount } satisfies IslandModule;
