# terapiaspokojnie.pl

Kod źródłowy **https://terapiaspokojnie.pl** – strony gabinetu psychoterapii
„Spokojnie” (Katarzyna Kozioł): psychoterapia CBT online, wyłącznie po polsku.

To niewielka strona wizytówkowa. Utrzymuj ją małą, statyczną i spokojną.

Nigdy nie twórz commitów, chyba że użytkownik wyraźnie o to poprosi.

## Fakty

- GitHub: `daksamit/terapiaspokojnie.pl` (**repozytorium publiczne** – nigdy nie umieszczaj tu
  sekretów; ich miejsce jest w sekretach Cloudflare Pages / GitHub Actions).
- Stos: **Astro 7** (wyjście statyczne) + wyspy **Solid 2** + **Tailwind CSS 4** + TypeScript.
- Wyłącznie Bun do narzędzi i skryptów – bez poleceń npm/yarn/pnpm (`bun.lock` to plik blokady).
- Hosting: **Cloudflare Pages**, projekt `spokojnie` (`spokojnie.pages.dev`). Dopóki DNS domeny nie zostanie
  przeniesiony z Hostingera do Cloudflare (zadanie właściciela), produkcja działa pod `*.pages.dev`,
  a https://terapiaspokojnie.pl nadal serwuje starą stronę z kreatora Hostinger.
- Kanały kontaktu w `src/site.ts` to wyłącznie te, które gabinet publikuje publicznie. Nie dodawaj
  żadnych innych danych osobowych.

## Wyspy Solid 2 (ręczne podpięcie)

Solid 2 **nie jest** podpięty przez `@astrojs/solid-js` (jego wydanie na npm to nadal Solid 1;
port pod Solid 2, v8, nie został jeszcze wydany). Zamiast tego:

- `@solidjs/vite-plugin` jest zwykłym pluginem Vite w `astro.config.mjs`; `jsxImportSource` ma
  wartość `@solidjs/web`.
- `<Island name="…" data-…>` (`src/components/Island.astro`) renderuje kontener, którego slot
  stanowi **statyczny fallback** działający bez JavaScriptu.
- `src/islands/main.ts` mapuje każdą nazwę `name` na leniwy `import()` i wywołuje `mount(el)`
  modułu; wyspa zastępuje fallback przez `render()` z `@solidjs/web`.

Zasady:

- Wyspy `.tsx` są importowane **wyłącznie** z `src/islands/main.ts`, nigdy z frontmattera `.astro`
  – działają tylko po stronie klienta.
- Każda wyspa musi mieć fallback bez JS z takim samym znacznikiem HTML i klasami, aby po jej
  zamontowaniu nic nie przeskakiwało.
- Błędna lub nieznana wyspa nie może nigdy zepsuć strony: loader zostawia fallback na miejscu
  i loguje błąd.
- Różnice w API Solid 2, o których trzeba pamiętać: `render` pochodzi z `@solidjs/web`; `Suspense`
  → `Loading`, `onMount` → `onSettled`, `createEffect(compute, effect)`; brak `classList` oraz
  `use:` na natywnych elementach. Przejście na `@astrojs/solid-js` v8 po jego wydaniu to osobne
  zadanie.

## Polecenia

```sh
bun install
bun run dev          # przez portless → http://spokojnie.localhost:1355
bun run dev:direct   # zwykły serwer deweloperski → http://localhost:4321
bun run build        # statyczny build → dist/
bun run preview      # podgląd dist/
bun run check        # astro check
bun run lint         # oxlint
bun run fmt          # oxfmt
bun run deploy       # build + wrangler pages deploy dist (wymaga wrangler login)
```

## Konwencje

- Adresy URL: `trailingSlash: 'never'` + `build.format: 'file'` – strona jest zaindeksowana bez
  końcowych ukośników; zachowuj zmigrowane trasy pod ich dokładnymi dotychczasowymi ścieżkami.
- Adresy kanoniczne: używaj `pageUrl(Astro.url.pathname)` z `src/site.ts`, nigdy surowego
  `pathname` (strona główna ma nazwę `/index.html` w czasie budowania).
- Treści są po polsku i zostały zmigrowane dosłownie z działającej strony. Nie wymyślaj faktów
  o gabinecie; niezweryfikowane informacje oznaczaj jako `TODO(właściciel)`.
- Nigdy nie używaj długiego myślnika (pauzy em dash, U+2014) w treściach, szkicach ani komentarzach
  w kodzie. Zamiast niego stosuj polską półpauzę (`–`, U+2013) lub naturalną interpunkcję
  (kropkę, przecinek, dwukropek).
- Tokeny projektowe znajdują się w `src/styles/tailwind.css` (`@theme`: palety sage / sand / ink,
  Inter dla tekstu głównego, Lora dla nagłówków). Używaj tokenów, bez kolorów wpisywanych doraźnie.
- Port bezpośredniego serwera deweloperskiego (`dev:direct`) to **4321**. Nigdy nie zabijaj procesu
  tylko dlatego, że port jest zajęty – sprawdź, co go zajmuje, użyj ponownie lub zgłoś konflikt.
  Tylko właściciel może go zatrzymać.
- Wbudowana przeglądarka na tej maszynie przechowuje nieaktualne service workery innego projektu
  (PWA STRIT Studio) na kilku originach `http://localhost:<port>`; serwują one błędną stronę.
  Zamiast tego otwieraj `http://[::1]:<port>/` (ten sam serwer, czysty origin). Nie czyść ich
  samodzielnie.
- Daemon proxy portless na porcie 1355 może być starszy niż `portless` w tym repozytorium i wtedy
  odpowiada „No app registered” przy `bun run dev`. Używaj `bun run dev:direct`; tylko właściciel
  restartuje daemon.

## Pułapki Astro 7

- Niedomknięte tagi powodują błędy budowania; nieprawidłowe zagnieżdżenie nie jest korygowane.
- Domyślne `compressHTML: 'jsx'` usuwa białe znaki między elementami liniowymi. Zapisuj ciągły
  tekst w jednej linii albo wstawiaj `{" "}` między elementami liniowymi i sprawdzaj w zbudowanym
  HTML, czy słowa nie zostały sklejone.
- Markdown domyślnie używa procesora Sätteri; pluginy remark/rehype wymagają
  `@astrojs/markdown-remark` oraz ustawienia `markdown.processor`.
