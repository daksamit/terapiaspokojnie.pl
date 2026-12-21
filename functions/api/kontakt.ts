/**
 * Cloudflare Pages Function dla `POST /api/kontakt`.
 *
 * Waliduje zgłoszenie z formularza kontaktowego (w tym wymaganą zgodę RODO
 * i pole pułapkowe przeciw spamowi) oraz wysyła wiadomość tekstową przez API Resend.
 *
 * Wymagane zmienne środowiskowe w Cloudflare Pages (nigdy nie umieszczaj ich w repo):
 * - `RESEND_API_KEY` — klucz API Resend z uprawnieniami do wysyłki
 * Opcjonalne nadpisania:
 * - `CONTACT_FROM` — nadawca ze zweryfikowanej domeny (domyślnie `form.terapiaspokojnie.pl`)
 * - `CONTACT_TO` — docelowy adres skrzynki gabinetu (domyślnie `kontakt@terapiaspokojnie.pl`)
 */

export interface ContactEnv {
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
}

export interface PagesContextLike {
  request: Request;
  env: ContactEnv;
}

interface ContactPayload {
  name: string;
  email: string;
  message: string;
  rodoConsent: boolean;
  website: string;
  sourcePath: string;
}

const DEFAULT_FROM = 'Formularz Spokojnie <kontakt@form.terapiaspokojnie.pl>';
const DEFAULT_TO = 'kontakt@terapiaspokojnie.pl';
const RESEND_ENDPOINT = 'https://api.resend.com/emails';

const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_SOURCE_PATH_LENGTH = 120;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

/** Usuwa znaki nowej linii i znaki sterujące z pól trafiających do nagłówków e-mail. */
function stripHeaderLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseConsent(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === 'tak' || normalized === 'on' || normalized === '1';
  }
  return false;
}

async function parsePayload(request: Request): Promise<ContactPayload | null> {
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();

  try {
    if (contentType.includes('application/json')) {
      const raw: unknown = await request.json();
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
      }
      const data = raw as Record<string, unknown>;
      return {
        name: stripHeaderLineBreaks(asTrimmedString(data.name)),
        email: stripHeaderLineBreaks(asTrimmedString(data.email)),
        message: asTrimmedString(data.message),
        rodoConsent: parseConsent(data.rodoConsent),
        website: asTrimmedString(data.website),
        sourcePath: stripHeaderLineBreaks(asTrimmedString(data.sourcePath)).slice(0, MAX_SOURCE_PATH_LENGTH),
      };
    }

    if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      return {
        name: stripHeaderLineBreaks(asTrimmedString(formData.get('name') ?? formData.get('Imię i nazwisko'))),
        email: stripHeaderLineBreaks(asTrimmedString(formData.get('email') ?? formData.get('Adres e-mail'))),
        message: asTrimmedString(formData.get('message') ?? formData.get('Wiadomość')),
        rodoConsent: parseConsent(formData.get('rodoConsent') ?? formData.get('Zgoda RODO')),
        website: asTrimmedString(formData.get('website')),
        sourcePath: stripHeaderLineBreaks(asTrimmedString(formData.get('sourcePath'))).slice(0, MAX_SOURCE_PATH_LENGTH),
      };
    }
  } catch {
    return null;
  }

  return null;
}

function validatePayload(payload: ContactPayload): string | null {
  if (payload.name.length > MAX_NAME_LENGTH) {
    return `Imię i nazwisko może mieć maksymalnie ${MAX_NAME_LENGTH} znaków.`;
  }

  if (!payload.email || payload.email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(payload.email)) {
    return 'Podaj poprawny adres e-mail.';
  }

  if (payload.message.length < MIN_MESSAGE_LENGTH) {
    return `Wiadomość powinna mieć co najmniej ${MIN_MESSAGE_LENGTH} znaków.`;
  }

  if (payload.message.length > MAX_MESSAGE_LENGTH) {
    return `Wiadomość może mieć maksymalnie ${MAX_MESSAGE_LENGTH} znaków.`;
  }

  if (!payload.rodoConsent) {
    return 'Zaznacz zgodę na przetwarzanie danych zgodnie z Polityką prywatności.';
  }

  return null;
}

function buildEmailText(payload: ContactPayload): string {
  const lines = [
    'Nowa wiadomość z formularza na stronie terapiaspokojnie.pl',
    '',
    ...(payload.name ? [`Imię i nazwisko: ${payload.name}`] : []),
    `Adres e-mail: ${payload.email}`,
    ...(payload.sourcePath ? [`Podstrona: ${payload.sourcePath}`] : []),
    'Zgoda RODO (Polityka prywatności): potwierdzona',
    '',
    'Wiadomość:',
    payload.message,
  ];
  return lines.join('\n');
}

export async function onRequestPost(context: PagesContextLike): Promise<Response> {
  const payload = await parsePayload(context.request);
  if (!payload) {
    return jsonResponse(
      {
        ok: false,
        code: 'INVALID_PAYLOAD',
        error: 'Nieprawidłowy format danych formularza.',
      },
      400,
    );
  }

  // Pole pułapkowe przeciw botom — zwracamy pozorny sukces bez wysyłania e-maila.
  if (payload.website.length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const validationError = validatePayload(payload);
  if (validationError) {
    return jsonResponse(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: validationError,
      },
      400,
    );
  }

  const apiKey = context.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error(JSON.stringify({ event: 'contact_not_configured' }));
    return jsonResponse(
      {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Formularz online nie jest jeszcze aktywny. Napisz proszę bezpośrednio na kontakt@terapiaspokojnie.pl lub przez WhatsApp.',
      },
      503,
    );
  }

  const fromAddress = context.env.CONTACT_FROM?.trim() || DEFAULT_FROM;
  const toAddress = context.env.CONTACT_TO?.trim() || DEFAULT_TO;
  const subject = payload.name
    ? `Nowa wiadomość (${payload.name}) — terapiaspokojnie.pl`
    : 'Nowa wiadomość — terapiaspokojnie.pl';

  try {
    const resendResponse = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [toAddress],
        reply_to: payload.email,
        subject,
        text: buildEmailText(payload),
      }),
    });

    if (!resendResponse.ok) {
      // Logujemy wyłącznie kod statusu — nigdy treści wiadomości ani danych pacjenta.
      console.error(JSON.stringify({ event: 'contact_resend_error', status: resendResponse.status }));
      return jsonResponse(
        {
          ok: false,
          code: 'DELIVERY_FAILED',
          error:
            'Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę lub napisz bezpośrednio na kontakt@terapiaspokojnie.pl.',
        },
        502,
      );
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    console.error(JSON.stringify({ event: 'contact_network_error' }));
    return jsonResponse(
      {
        ok: false,
        code: 'DELIVERY_FAILED',
        error:
          'Wystąpił problem z połączeniem. Spróbuj ponownie za chwilę lub napisz bezpośrednio na kontakt@terapiaspokojnie.pl.',
      },
      502,
    );
  }
}
