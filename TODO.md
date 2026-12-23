# Lista zadań (TODO) — terapiaspokojnie.pl

Kroki wyłącznie dla właściciela. Agent nie wykonuje żadnego z nich, chyba że zostanie o to wyraźnie poproszony.

## Wdrożenie (po kamieniu milowym 1)

- [x] Przejrzeć stan roboczy repozytorium, utworzyć commit i wypchnąć na `main` (repozytorium jest publiczne — bez żadnych sekretów).
- [ ] **Przypomnienie (CI / Cloudflare Pages):** `.github/workflows/deploy.yml` działa obecnie wyłącznie na **ręczne uruchomienie (`workflow_dispatch`)**, aby push nie kończył się błędem przed konfiguracją sekretów. Do tego czasu wdrożenia można uruchamiać ręcznie lokalnie: `bunx wrangler login`, a następnie `bun run deploy` (pierwsze uruchomienie tworzy projekt Pages).
- [ ] Aby włączyć automatyczne wdrożenia w GitHub Actions:
  1. Dodać sekrety repozytorium w GitHub → Settings → Secrets and variables → Actions:
     - `CLOUDFLARE_API_TOKEN` (uprawnienia: **Account → Cloudflare Pages → Edit**)
     - `CLOUDFLARE_ACCOUNT_ID`
  2. Upewnić się, że projekt Pages `spokojnie` już istnieje w Cloudflare — nieinteraktywne CI nie zapyta o jego utworzenie (`bunx wrangler pages project create spokojnie --production-branch=main` albo Direct Upload w panelu Cloudflare).
  3. Odkomentować sekcję `push:` (`branches: [main, develop]`) w `.github/workflows/deploy.yml` (`main` → produkcja, `develop` → preview).
- [ ] Sprawdzić adres `*.pages.dev` od początku do końca (desktop + telefon, wyspa menu, linki, 404).

## Vault (repozytorium space)

- [ ] Zacommitować `PLAN.terapiaspokojnie-pl.md` oraz wpis w `wiki/log.md`.
- [ ] Zarejestrować submoduł z katalogu głównego vaulta, **po** wypchnięciu commita w repozytorium strony:
      `git submodule add git@github.com:daksamit/terapiaspokojnie.pl.git domains/terapiaspokojnie.pl`
      Dodawać do stage wyłącznie przez jawną ścieżkę — nigdy `git add -A` ani `git add domains/` (niezarejestrowane `domains/strit-prompter` i `domains/capoeira-song-prompter` zawierają `node_modules`).
      Oczekiwany wpis w `.gitmodules`: `[submodule "domains/terapiaspokojnie.pl"]` ze ścieżką `path`, adresem SSH `url` i `ignore = dirty`.
- [ ] Zdecydować o proponowanym brzmieniu `AGENTS.md` (wskaźnik wzorca → `PLAN.strit-regulamin.md` / `PLAN.strit-grafik-api.md`; dodać ten plan do „Active plans”; `userIgnoreFilters` nie jest ustawione w lokalnym `.obsidian/app.json`).
- [ ] `CONTEXT.md` linie 24 oraz 39–42: wspomnieć o nowej stronie w `domains/` (zaplanowane na kamień milowy 2).

## Zastępcze zasoby treści i dalsze uzupełnienia

- [ ] `public/favicon.svg` + `public/apple-touch-icon.png` — wygenerowano tymczasową spójną ikonę „S” w palecie marki; podmienić na docelowy znak marki gabinetu po przygotowaniu.
- [ ] `public/og-image.png` — wygenerowano tymczasową grafikę 1200×630 z logo i portretem; podmienić, jeśli pojawi się docelowa grafika od grafika.
- [ ] `src/site.ts` (`EXTERNAL_PROFILES` / `SITE.sameAs`) — dodano profil Hedepy; dopisać pozostałe zewnętrzne profile po ich założeniu/weryfikacji (LinkedIn, ZnanyLekarz, Profil Firmy w Google, katalog PTTPB).
- [ ] `drafts/` — przejrzeć merytorycznie szkice 3 podstron usługowych (`drafts/pages/`) oraz 5 wpisów blogowych (`drafts/blog/`), uzupełnić miejsca `TODO(właściciel)` i zatwierdzić przed publikacją.

## Transfer domeny do Hostido i przełączenie na Cloudflare (najpierw poczta — wyłącznie właściciel)

> **Stan bieżący:** Domena `terapiaspokojnie.pl` jest w trakcie transferu od rejestratora **Hostinger** do **Hostido.pl**. **DNS nie został jeszcze przełączony na Cloudflare** (strefa nadal działa na Hostingerze). Nie zmieniać serwerów nazw (nameservers) przed zakończeniem transferu domeny.

### Etap 1 — Dokończenie transferu domeny (`Hostinger → Hostido.pl`)

- [ ] Dokończyć transfer rejestratora domeny `terapiaspokojnie.pl` z Hostingera do **Hostido.pl** (kod AuthInfo, potwierdzenie e-mailowe transferu, widoczność domeny jako aktywnej w panelu Hostido.pl).
- [ ] Potwierdzić po transferze, że dotychczasowe serwery nazw i poczta (`kontakt@terapiaspokojnie.pl` na Hostingerze) nadal działają bez zmian (DNS nadal nieprzełączony na Cloudflare).

### Etap 2 — Przeniesienie DNS do Cloudflare (najpierw poczta, strona nadal na Hostingerze)

- [ ] Dodać strefę `terapiaspokojnie.pl` w Cloudflare.
- [ ] Skonfigurować pocztę `kontakt@terapiaspokojnie.pl` w Cloudflare (panel strefy: https://dash.cloudflare.com/?to=/:account/terapiaspokojnie.pl – Email Routing / rekordy pocztowe DNS).
- [ ] Odtworzyć **każdy** rekord DNS z Hostinger hPanel: MX (`mx1`/`mx2.hostinger.com`), SPF, DKIM, DMARC, `autoconfig`/`autodiscover`, CAA (wszystkie rekordy pocztowe jako **DNS only / szara chmurka**). Usunąć wpis `builder-mail` z SPF.
- [ ] Obniżyć wartości TTL (jeśli panel pozwala) i odczekać na propagację.
- [ ] **Po zakończeniu transferu do Hostido:** zmienić serwery nazw (nameservers) w panelu **Hostido.pl** na przydzielone przez Cloudflare.
- [ ] Zweryfikować wysyłkę i odbiór na skrzynce gabinetu z zewnętrznego konta oraz sprawdzić SPF/DKIM/DMARC.

### Etap 3 — Przełączenie strony na Cloudflare Pages

- [ ] Dopiero po potwierdzeniu poczty: dodać `terapiaspokojnie.pl` oraz `www.terapiaspokojnie.pl` jako własne domeny w Cloudflare Pages; dodać regułę przekierowania 301 `www → apex`.
- [ ] Utrzymać aktywny plan pocztowy w Hostingerze (tam pozostaje skrzynka e-mail; ewentualna migracja poczty na Hostido to osobny, późniejszy krok).
- [ ] Po przełączeniu: zgłosić ponownie mapę witryny (sitemap), sprawdzić wyrywkowo stare adresy URL, poprosić o wpis uruchomieniowy w `wiki/log.md`.

## SEO i audyt

- [ ] Wdrożyć i skonfigurować Ahrefs Site Audit (https://app.ahrefs.com/site-audit) — zweryfikować domenę `terapiaspokojnie.pl`, uruchomić audyt techniczny SEO i wdrożyć zalecenia.

## Środowisko lokalne (opcjonalne)

- [ ] Wbudowana przeglądarka na tej maszynie przechowuje nieaktualne service workery STRIT Studio pod `http://localhost:4321` i `http://localhost:4399` (serwują błędną stronę). Wyczyścić je dla tych originów lub testować pod `http://[::1]:<port>/`.
- [ ] Jeśli starszy daemon proxy portless (np. v0.15.12) działa na porcie 1355 i nie rejestruje klienta z tego repo (v0.18.1), zrestartować go poleceniem `bunx portless proxy start -p 1355 --no-tls` albo używać `bun run dev:direct`.

## Kolejne kamienie milowe (na życzenie)

- [ ] M2 — migracja treści: `/o-mnie-psychoterapia-online`, `/cennik-psychoterapii`, `/blog-psychoterapia` + 3 wpisy, polityka prywatności, przekierowania dla 12 pozostałych adresów demo, mapa witryny.
- [ ] M3 — formularz kontaktowy: kod wdrożony (wyspa Solid `contact-form` + Cloudflare Pages Function `/api/kontakt` przez Resend); po stronie właściciela pozostaje zweryfikować `form.terapiaspokojnie.pl` w Resend i ustawić sekret `RESEND_API_KEY` w Cloudflare Pages.
- [ ] M4 — pełna weryfikacja i przekazanie.
