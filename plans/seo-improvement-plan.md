# SEO & Conversion Improvement Plan — `terapiaspokojnie.pl`

A prioritized SEO & conversion roadmap for **Spokojnie (mgr Katarzyna Kozioł)** combining technical & YMYL (mental health) SEO best practices with the website audit findings.

> All changes preserve existing indexed URLs (`trailingSlash: 'never'`, `build.format: 'file'`), the calm static Astro 7 architecture, and the rule against inventing unverified practice facts (`TODO(owner)`).

---

## Status Overview

- **Phases 1–4 + Floating WhatsApp Widget:** Implemented in working tree.
- **Phase 5 & `TODO(owner)` items:** Pending domain cutover and owner details.
- **Next roadmap (Booking Calendar, 24h Cancellation Policy, RODO Checkbox, Hedepy Reviews):** See [booking-and-conversion-roadmap.md](./booking-and-conversion-roadmap.md).

---

## 1. Completed Work (Phases 1–4 + WhatsApp)

### Phase 1 — Quick Wins, Copy & YMYL Trust Hygiene

- [x] Fixed remaining Polish copy & grammar issues (`index.astro`, `cennik-psychoterapii.astro`, Polish copyright in `Footer.astro`).
- [x] Removed unsubstantiated default `★★★★★` rating from `HeroBand.astro`.
- [x] Added `/polityka-prywatnosci` (`src/pages/polityka-prywatnosci.astro`), footer link, and RODO notice in `ContactFormBand.astro`.
- [x] Added zero-JS floating WhatsApp contact widget (`src/components/WhatsAppWidget.astro`) and direct WhatsApp links in `ContactFormBand.astro`, `Footer.astro`, and `index.astro`.

### Phase 2 — On-Page Metadata, Headings & Open Graph

- [x] Rewrote `<title>` (43–66 chars) and `<meta name="description">` (125–151 chars) across all pages, removing `(psychoterapia online)` stuffing and Home vs. About cannibalization.
- [x] Upgraded `<h1>` tags on `/`, `/o-mnie-psychoterapia-online`, `/cennik-psychoterapii`, and made `/blog-psychoterapia` `<h1>` visible.
- [x] Added four scannable `<h2>` subheadings to `dlaczego-online-o-psychoterapii-cbt-w-formie-zdalnej.astro`.
- [x] Added default 1200×630 `og:image`, `og:image:width`/`height`, `twitter:*` cards, and `og:type="article"` + `article:*` tags on posts (`BaseLayout.astro`, `ArticleLayout.astro`).

### Phase 3 — Technical SEO & JSON-LD Structured Data

- [x] Added JSON-LD builders in `src/lib/schema.ts`:
  - `WebSite` + `ProfessionalService` + `Person` + `FAQPage` on `/`
  - `ProfilePage` on `/o-mnie-psychoterapia-online`
  - `OfferCatalog` on `/cennik-psychoterapii`
  - `Blog` on `/blog-psychoterapia`
  - `BlogPosting` on all blog posts
  - `BreadcrumbList` + visible `Breadcrumbs.astro` on all inner pages
- [x] Updated `src/pages/sitemap.xml.ts` with explicit `<lastmod>` dates and removed deprecated `<priority>`.
- [x] Added `public/_headers` with security headers and immutable caching for `/_astro/*`.

### Phase 4 — Semantic Content, Internal Linking & Conversion UX

- [x] Added upfront prices and additional-offer highlights (_Spotkanie wstępne 25 min — 100 zł_, _Coaching ADHD — 170 zł_, _Konsultacja dla par — 200 zł_) to `index.astro` / `ServiceGrid.astro`.
- [x] Added calm semantic homepage bands: _**"Z czym możesz przyjść?"**_, _**"Jak wygląda pierwsze spotkanie?"**_, _**"Najczęstsze pytania"**_ (`FaqBand.astro`), and _**"Z bloga"**_.
- [x] Added E-E-A-T author bio box, related articles, and conversion CTA band to `ArticleLayout.astro`, plus contextual cross-links and descriptive anchor text across all 3 blog posts.

---

## 2. Remaining Work — Phase 5 & Owner Items

### Owner Details (`TODO(owner)`)

- [x] `src/pages/polityka-prywatnosci.astro`: filled in verified CEIDG business registration details (_Katarzyna Kozioł psychoterapia_, ul. Zagumnie 106B, 33-100 Tarnów, NIP: 9930711444, REGON: 542878148).
- [x] `src/pages/o-mnie-psychoterapia-online.astro`: confirmed and added _stała superwizja_ wording (also mirrored in homepage bio bullets, blog author bio, and `FAQ_ITEMS`), plus subtle Hedepy credibility link.
- [ ] `src/site.ts` (`SITE.sameAs`): Hedepy profile (`https://hedepy.pl/znajdz-terapeute/katarzyna-koziol`) added; **TODO(owner):** add remaining verified external profile URLs once available (LinkedIn, ZnanyLekarz, Google Business Profile, PTTPB directory).
- [ ] `public/favicon.svg`, `public/apple-touch-icon.png`, and `public/og-image.png`: custom brand-matched assets created for now; **TODO(owner):** replace with final designer brand mark / OG graphic if desired.

### Post-Cutover & Off-Page SEO (tied to `TODO.md`)

- [ ] Verify `terapiaspokojnie.pl` in **Google Search Console** via Cloudflare DNS TXT record.
- [ ] Submit `https://terapiaspokojnie.pl/sitemap.xml` and verify 301s (`public/_redirects` + `www → apex`).
- [ ] Enable **Cloudflare Web Analytics** (cookie-free, zero consent banner, zero performance overhead).
- [ ] Claim/maintain authoritative Polish E-E-A-T profiles (Hedepy done; remaining: ZnanyLekarz / TwójPsycholog, PTTPB directory, LinkedIn, Google Business Profile) linked via `Person.sameAs`.

### Future Content & Keyword Expansion _(Drafts ready in `drafts/` for clinical review)_

- **Optional dedicated landing pages (`drafts/pages/`):**
  - [x] Draft: `/coaching-adhd-online` (_coaching ADHD dla dorosłych online_) → `drafts/pages/coaching-adhd-online.md`
  - [x] Draft: `/konsultacje-rodzicielskie-online` (_konsultacje rodzicielskie online_) → `drafts/pages/konsultacje-rodzicielskie-online.md`
  - [x] Draft: `/psychoterapia-online-za-granica` (_polski psychoterapeuta online za granicą_) → `drafts/pages/psychoterapia-online-za-granica.md`
- **Next 5 high-intent blog topics (`drafts/blog/`):**
  1. [x] Draft: _Coaching ADHD dla dorosłych — na czym polega i czym różni się od terapii?_
  2. [x] Draft: _Terapia CBT, ACT, DBT i terapia schematów — jak je łączę w pracy z klientem?_
  3. [x] Draft: _Jak rozpoznać przewlekły lęk i kiedy warto umówić konsultację psychologiczną?_
  4. [x] Draft: _Konsultacje rodzicielskie online — jak wygląda wsparcie dla rodziców dzieci w wieku przedszkolnym i wczesnoszkolnym?_
  5. [x] Draft: _Polski psychoterapeuta za granicą — jak wybrać terapię online na emigracji?_
