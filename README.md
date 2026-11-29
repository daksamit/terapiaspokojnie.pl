# terapiaspokojnie.pl

Kod źródłowy **https://terapiaspokojnie.pl** — strony gabinetu psychoterapii
„Spokojnie” (Katarzyna Kozioł): psychoterapia CBT online, wyłącznie po polsku.

Statyczna strona w **Astro 7** z wyspami **Solid 2** i **Tailwind CSS 4**, wdrażana na
**Cloudflare Pages**. Zasady pracy w tym repozytorium znajdują się w [AGENTS.md](AGENTS.md).

## Rozwój lokalny

```sh
bun install
bun run dev          # przez portless → http://terapiaspokojnie.localhost:1355 (losowy port Astro, bez sudo)
bun run dev:direct   # zwykły serwer deweloperski → http://localhost:4321 (działa zawsze)
bun run build        # statyczny build → dist/
bun run preview      # lokalny podgląd dist/
bun run check        # astro check (sprawdzanie typów)
bun run lint         # oxlint
bun run fmt          # oxfmt
```

Wyłącznie Bun — plikiem blokady jest `bun.lock`. Astro 7 wymaga Node ≥ 22.23.4.

Jeśli `bun run dev` się uruchamia, ale `http://terapiaspokojnie.localhost:1355` odpowiada
„No app registered”, oznacza to, że działający na maszynie daemon proxy portless jest starszy niż
wersja `portless` w tym repozytorium (zaobserwowano: proxy 0.15.12, klient 0.18.1). Użyj
`bun run dev:direct` albo zrestartuj daemon proxy wersją z repozytorium:
`bunx portless proxy start -p 1355 --no-tls`. Działający daemon zatrzymuje wyłącznie właściciel.

## Stos technologiczny

| Warstwa   | Wybór                                                     | Dlaczego                                                        |
| --------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| Framework | Astro 7, wyjście statyczne                                | Strona treściowa: HTML budowany statycznie, bez serwera         |
| Wyspy     | Solid 2, montowane ręcznie                                | `@astrojs/solid-js` na npm to nadal Solid 1; zob. AGENTS.md     |
| Style     | Tailwind CSS 4 (`@tailwindcss/vite`)                      | Tokeny projektowe w `src/styles/tailwind.css`                   |
| Fonty     | `@fontsource-variable/inter`, `@fontsource-variable/lora` | Hostowane lokalnie, Latin Extended dla polskich znaków          |
| Hosting   | Cloudflare Pages                                          | Statyczny katalog `dist/`; GitHub Actions wdraża po każdym push |

## Wdrożenie

**CI (domyślnie):** `.github/workflows/deploy.yml` uruchamia się przy każdym pushu — `main` →
produkcja (`terapiaspokojnie.pages.dev`), `develop` → podgląd (preview). Wymaga dwóch sekretów
repozytorium: `CLOUDFLARE_API_TOKEN` oraz `CLOUDFLARE_ACCOUNT_ID`.

**Z linii poleceń:**

```sh
bunx wrangler login     # jednorazowo
bun run deploy          # build + wrangler pages deploy dist
```

Pierwsze wdrożenie tworzy projekt Pages `terapiaspokojnie`.

**Domena produkcyjna:** https://terapiaspokojnie.pl jest nadal serwowana ze starego kreatora
Hostinger. Skierowanie jej na Cloudflare oznacza przeniesienie całej strefy DNS (wraz ze skrzynką
pocztową gabinetu) z Hostingera — to zadanie właściciela, wykonywane dopiero po weryfikacji
rekordów pocztowych.

## Struktura projektu

```
src/
  site.ts               fakty o stronie, publiczne kanały kontaktu, nawigacja
  styles/tailwind.css   tokeny projektowe (@theme)
  layouts/              BaseLayout.astro (head, SEO, nagłówek, stopka), ArticleLayout.astro
  components/           Header, Footer, Island (wrapper wysp Solid), layout/
  islands/              wyspy Solid 2 + main.ts (loader)
  pages/                podstrony i trasy
public/                 favicon.svg, robots.txt, _headers, _redirects
functions/              Cloudflare Pages Functions (formularz kontaktowy — późniejszy kamień milowy)
```
