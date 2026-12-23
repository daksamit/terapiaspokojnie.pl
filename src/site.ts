/**
 * Globalne fakty o stronie. Umieszczaj tu wyłącznie informacje, które gabinet
 * już publikuje na terapiaspokojnie.pl – nigdy nie dodawaj prywatnych danych.
 */
/**
 * Publiczne profile zewnętrzne gabinetu.
 * TODO(właściciel): dodać pozostałe profile po ich założeniu/weryfikacji
 * (np. LinkedIn, ZnanyLekarz, Profil Firmy w Google, katalog PTTPB).
 */
export const EXTERNAL_PROFILES = {
  hedepy: 'https://hedepy.pl/znajdz-terapeute/katarzyna-koziol',
} as const;

export const SITE = {
  name: 'Spokojnie',
  url: 'https://terapiaspokojnie.pl',
  /** Osoba prowadząca gabinet, zgodnie z treścią na stronie. */
  person: 'Katarzyna Kozioł',
  personTitle: 'mgr Katarzyna Kozioł',
  ogSiteName: 'Spokojnie – Psychoterapia Poznawczo-Behawioralna online | Katarzyna Kozioł',
  /** Tytuł <title> strony głównej (55 znaków) i meta description (149 znaków). */
  title: 'Psychoterapia CBT online – Katarzyna Kozioł | Spokojnie',
  description:
    'Psychoterapia poznawczo-behawioralna (CBT) online dla dorosłych. Pomoc w lęku, depresji, stresie i kryzysach. 50-minutowe sesje z Polski i zagranicy.',
  defaultOgImageAlt: 'Spokojnie – psychoterapia poznawczo-behawioralna (CBT) online, mgr Katarzyna Kozioł',
  /**
   * Zweryfikowane profile zewnętrzne w schema.org `sameAs`.
   * TODO(właściciel): dopisać pozostałe profile po weryfikacji (ZnanyLekarz, LinkedIn, Profil Firmy w Google, PTTPB).
   */
  sameAs: [EXTERNAL_PROFILES.hedepy] as readonly string[],
} as const;

/** Kanały kontaktu publikowane przez gabinet na działającej stronie. */
const WHATSAPP_GREETING = 'Dzień dobry, chcę zapytać o możliwość umówienia spotkania online.';

export const CONTACT = {
  email: 'kontakt@terapiaspokojnie.pl',
  phone: '+48 660318002',
  phoneHref: 'tel:+48660318002',
  whatsappHref: `https://wa.me/48660318002?text=${encodeURIComponent(WHATSAPP_GREETING)}`,
} as const;

export interface NavItem {
  href: string;
  label: string;
}

export interface BookingEventType {
  /** Slug wydarzenia w Cal.com (np. `cal.com/<username>/<slug>`). */
  slug: string;
  label: string;
  duration: string;
  price: string;
  description: string;
  badge?: string;
}

export interface BookingTarget {
  /** Publiczny identyfikator konta w Cal.com (np. `terapia-spokojnie`). */
  username: string;
  /** Opcjonalny prefiks slugów (np. `test-` dla ukrytych wydarzeń testowych na stagingu). */
  slugPrefix: string;
}

export type BookingEnvironment = 'production' | 'staging' | 'local';

const DEFAULT_CAL_USERNAME = 'terapia-spokojnie';

// Opcjonalne nadpisanie konta lokalnego z nieśledzonego w gicie `.env.local` (wyłącznie w `dev`, nigdy w `dist/`).
const localCalUsername = import.meta.env.DEV
  ? (import.meta.env.PUBLIC_CAL_USERNAME_LOCAL as string | undefined)?.trim() || undefined
  : undefined;
const localCalSlugPrefix = import.meta.env.DEV
  ? (import.meta.env.PUBLIC_CAL_SLUG_PREFIX_LOCAL as string | undefined)?.trim()
  : undefined;

/**
 * Konfiguracja samodzielnej rezerwacji terminów w Cal.com (darmowy plan Individual).
 *
 * Opcja A – jedno konto Cal.com (`terapia-spokojnie`) z rozdzieleniem kalendarzy:
 * - produkcja (`terapiaspokojnie.pl`): slugi podstawowe → kalendarz `terapiaspokojnie.pl`
 * - staging (`spokojnie.pages.dev` / `*.spokojnie.pages.dev`): ukryte slugi `test-*` → kalendarz `terapia-spokojnie-TEST`
 * - lokalnie (`localhost` / `*.localhost` / `[::1]`): `PUBLIC_CAL_USERNAME_LOCAL` z `.env.local`
 *   (tylko w `dev`), domyślnie `terapia-spokojnie` + prefiks `test-`.
 *
 * TODO(właściciel): po przetestowaniu w `?preview=1` na local i `spokojnie.pages.dev`
 * zmień `enabled: true`, aby strona automatycznie włączyła kalendarz i nowe CTA dla wszystkich.
 *
 * Nigdy nie wpisuj tu prywatnych adresów Gmail, numeru konta bankowego ani numeru BLIK
 * (repozytorium jest publiczne): instrukcje płatności trzymaj w prywatnym e-mailu potwierdzającym w Cal.com.
 */
export const BOOKING = {
  enabled: false,
  origin: 'https://cal.com',
  embedOrigin: 'https://app.cal.com',
  username: DEFAULT_CAL_USERNAME,
  environments: {
    production: {
      username: DEFAULT_CAL_USERNAME,
      slugPrefix: '',
    },
    staging: {
      username: DEFAULT_CAL_USERNAME,
      slugPrefix: 'test-',
    },
    local: {
      username: localCalUsername ?? DEFAULT_CAL_USERNAME,
      slugPrefix: localCalSlugPrefix ?? (localCalUsername ? '' : 'test-'),
    },
  } satisfies Record<BookingEnvironment, BookingTarget>,
  eventTypes: [
    {
      slug: 'spotkanie-wstepne',
      label: 'Spotkanie wstępne online',
      duration: '25 min',
      price: '100 zł',
      description: 'Krótkie spotkanie zapoznawcze, określenie potrzeb i możliwości dalszej współpracy.',
      badge: 'Na pierwszy raz',
    },
    {
      slug: 'sesja-cbt-konsultacja',
      label: 'Sesja psychoterapii CBT / konsultacja',
      duration: '50 min',
      price: '170 zł',
      description: 'Regularna sesja terapii poznawczo-behawioralnej lub konsultacja indywidualna.',
    },
    {
      slug: 'coaching-adhd',
      label: 'Coaching psychologiczny / coaching ADHD',
      duration: '50 min',
      price: '170 zł',
      description: 'Praca nad organizacją, planowaniem, prokrastynacją i regulacją emocji (CBT/ACT).',
    },
    {
      slug: 'konsultacja-rodzicielska',
      label: 'Konsultacja rodzicielska',
      duration: '50 min',
      price: '200 zł',
      description: 'Wsparcie dla rodziców dzieci w wieku przedszkolnym i wczesnoszkolnym.',
    },
    {
      slug: 'konsultacja-dla-par',
      label: 'Konsultacja dla par',
      duration: '50 min',
      price: '200 zł',
      description: 'Spotkanie ukierunkowane na komunikację, relację i rozwiązywanie konfliktów.',
    },
  ] as readonly BookingEventType[],
} as const;

export function bookingEventUrl(slug: string, username: string = BOOKING.username): string {
  return `${BOOKING.origin}/${username}/${slug}`;
}

export function bookingProfileUrl(username: string = BOOKING.username): string {
  return `${BOOKING.origin}/${username}`;
}

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export interface ServiceOffer {
  title: string;
  description: string;
  price: string;
  pricePln: number;
  durationMinutes: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  /** Opcjonalny zwięzły <title> (bez `| Spokojnie`), gdy <h1> przekracza ~60 znaków. */
  seoTitle?: string;
  description: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  publishedLabel: string;
  minutesToRead: number;
  category?: string;
  coverAlt: string;
}

/** Znormalizowana ścieżka trasy bez `index.html`, `.html` i końcowego ukośnika. */
export function normalizePath(pathname: string): string {
  return (
    pathname
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/'
  );
}

/**
 * Bezwzględny adres URL strony dla tagów canonical / og:url. Opcja `build.format: 'file'`
 * nazywa trasy `/*.html` w czasie budowania; publicznie Cloudflare Pages serwuje je
 * bez `.html` i bez końcowego ukośnika.
 */
export function pageUrl(pathname: string): string {
  return new URL(normalizePath(pathname), SITE.url).href;
}

/** Nawigacja główna – dokładne trasy produkcyjne 1:1. */
export const NAV: readonly NavItem[] = [
  { href: '/', label: 'Strona główna' },
  { href: '/o-mnie-psychoterapia-online', label: 'O mnie' },
  { href: '/cennik-psychoterapii', label: 'Cennik' },
  { href: '/blog-psychoterapia', label: 'Blog' },
];

/** Przycisk CTA w przyklejonym nagłówku (`/#zapisz-sie`). */
export const HEADER_CTA: NavItem = {
  href: '/#zapisz-sie',
  label: BOOKING.enabled ? 'Umów termin' : 'Kontakt',
};

/** Daty ostatnich istotnych aktualizacji treści tras statycznych (używane w sitemap.xml). */
export const PAGE_LASTMOD: Readonly<Record<string, string>> = {
  '/': '2026-12-21',
  '/o-mnie-psychoterapia-online': '2026-12-21',
  '/cennik-psychoterapii': '2026-12-21',
  '/blog-psychoterapia': '2026-12-21',
  '/polityka-prywatnosci': '2026-12-21',
};

/** Opublikowany katalog usług (jedno źródło prawdy dla Cennika i JSON-LD OfferCatalog). */
export const SERVICES_CATALOG: readonly ServiceOffer[] = [
  {
    title: 'Spotkanie wstępne online (25 minut)',
    description: 'krótkie spotkanie zapoznawcze, określenie potrzeb i możliwości dalszej pracy',
    price: '100 zł',
    pricePln: 100,
    durationMinutes: 25,
  },
  {
    title: 'Konsultacja psychologiczna indywidualna (50 minut)',
    description: 'jednorazowe lub krótkoterminowe spotkania diagnostyczno-konsultacyjne',
    price: '170 zł',
    pricePln: 170,
    durationMinutes: 50,
  },
  {
    title: 'Sesja psychoterapii indywidualnej CBT (50 minut)',
    description: 'regularna praca terapeutyczna w nurcie poznawczo-behawioralnym',
    price: '170 zł',
    pricePln: 170,
    durationMinutes: 50,
  },
  {
    title: 'Konsultacja dla par (50 minut)',
    description: 'spotkanie ukierunkowane na poprawę komunikacji, relacji i rozwiązywanie konfliktów',
    price: '200 zł',
    pricePln: 200,
    durationMinutes: 50,
  },
  {
    title: 'Konsultacja rodzicielska (50 minut)',
    description: 'wsparcie dla rodziców w rozumieniu trudności dziecka i budowaniu skutecznych strategii',
    price: '200 zł',
    pricePln: 200,
    durationMinutes: 50,
  },
  {
    title: 'Sesja coachingu psychologicznego / coaching ADHD (50 minut)',
    description:
      'Spotkanie skoncentrowane na celach, organizacji i codziennym funkcjonowaniu, również w pracy z ADHD, oparte na wiedzy psychologicznej i narzędziach CBT/ACT.',
    price: '170 zł',
    pricePln: 170,
    durationMinutes: 50,
  },
];

/** Najczęściej zadawane pytania oparte wyłącznie na faktach opublikowanych i potwierdzonych przez gabinet. */
export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Czy trzeba się przygotować do pierwszej sesji terapii online?',
    answer:
      'Nie ma takiej konieczności. Jeśli czujesz się spokojniej z notatkami, możesz zapisać, z czym przychodzisz i jakie masz oczekiwania. Jeśli jednak przygotowywanie się wywołuje napięcie, nie musisz robić niczego wcześniej. Prowadzę rozmowę pytaniami w uporządkowany i bezpieczny sposób.',
  },
  {
    question: 'Czy muszę mieć włączoną kamerkę podczas pierwszego spotkania?',
    answer:
      'Spotkania odbywają się przez Google Meet (link wysyłam mailowo przed sesją). Jeśli jednak włączenie kamery na początku jest dla Ciebie zbyt trudne, istnieje możliwość odbycia pierwszej sesji bez kamerki lub w skróconym czasie – najważniejsze jest Twoje poczucie komfortu.',
  },
  {
    question: 'Czy pierwsza sesja zobowiązuje do rozpoczęcia całej terapii?',
    answer:
      'Nie. Pierwsze spotkanie ma charakter konsultacyjny i zapoznawczy, więc możesz spokojnie sprawdzić, jak czujesz się w kontakcie i czy ta forma współpracy Ci odpowiada. Możesz także zacząć od krótszego, 25-minutowego spotkania wstępnego (100 zł).',
  },
  {
    question: 'Jak przebiega płatność i czy mogę otrzymać fakturę?',
    answer:
      'Płatność za sesje możliwa jest przelewem bankowym lub przez BLIK. Na życzenie wystawiam faktury. Dla osób w trudnej sytuacji finansowej oraz studentów dostępna jest ograniczona liczba konsultacji niskopłatnych (od 100 zł).',
  },
  {
    question: 'Jakie są zasady odwoływania lub przekładania sesji?',
    answer:
      'Spotkanie można bezpłatnie odwołać lub przełożyć najpóźniej do 24 godzin przed umówionym terminem. W przypadku opłaconej wcześniej sesji zwrot środków następuje przelewem lub BLIK-iem w ciągu maksymalnie 3 dni od podania numeru konta lub numeru telefonu.',
  },
  {
    question: 'Czy mogę korzystać z terapii po polsku, mieszkając za granicą?',
    answer:
      'Tak, wszystkie sesje odbywają się w 100% online po polsku, niezależnie od kraju zamieszkania. W terapii indywidualnej CBT spotkania odbywają się standardowo raz w tygodniu i trwają 50 minut.',
  },
  {
    question: 'Czy spotkania objęte są tajemnicą zawodową i superwizją?',
    answer:
      'Tak. Obowiązuje mnie tajemnica zawodowa zgodna z Kodeksem Etycznym Psychologa Polskiego Towarzystwa Psychologicznego oraz zasadami etycznymi zawodu psychoterapeuty, a swoją pracę terapeutyczną poddaję stałej superwizji.',
  },
];

/** Opublikowane wpisy blogowe zmigrowane z produkcji z dopracowanymi metadanymi SEO. */
export const BLOG_POSTS: readonly BlogPostMeta[] = [
  {
    slug: 'jak-wybrac-psychoterapeute-na-co-zwrocic-uwage',
    title: 'Jak wybrać psychoterapeutę? Na co zwrócić uwagę',
    description:
      'Jak wybrać psychoterapeutę? Sprawdź, na co zwrócić uwagę, jak ocenić pierwszą sesję i znaleźć specjalistę dopasowanego do swoich potrzeb.',
    author: SITE.person,
    publishedAt: '2026-04-14',
    updatedAt: '2026-11-27',
    publishedLabel: '14 kwietnia 2026',
    minutesToRead: 3,
    coverAlt: 'Rozmowa terapeutyczna w spokojnym wnętrzu',
  },
  {
    slug: 'jak-wyglada-pierwsza-sesja-terapii-cbt-online-czego-sie-spodziewac',
    title: 'Jak wygląda pierwsza sesja terapii CBT online? Czego się spodziewać?',
    seoTitle: 'Pierwsza sesja terapii CBT online – jak wygląda?',
    description:
      'Zastanawiasz się nad terapią CBT online? Sprawdź, jak wygląda pierwsza sesja, o czym rozmawiamy i czy trzeba się przygotować.',
    author: SITE.person,
    publishedAt: '2026-04-10',
    updatedAt: '2026-11-27',
    publishedLabel: '10 kwietnia 2026',
    minutesToRead: 4,
    coverAlt: 'Notatnik i spokojne stanowisko do sesji online',
  },
  {
    slug: 'dlaczego-online-o-psychoterapii-cbt-w-formie-zdalnej',
    title: 'Dlaczego online? O psychoterapii CBT w formie zdalnej.',
    seoTitle: 'Dlaczego terapia CBT online działa? Badania i praktyka',
    description:
      'Czy psychoterapia CBT online jest równie skuteczna jak stacjonarna? Sprawdź zalety, ograniczenia i wnioski z badań naukowych nad terapią zdalną.',
    author: SITE.person,
    publishedAt: '2026-01-20',
    updatedAt: '2026-11-27',
    publishedLabel: '20 stycznia 2026',
    minutesToRead: 3,
    category: 'Psychoterapia online',
    coverAlt: 'Komfortowa przestrzeń do psychoterapii CBT online',
  },
];
