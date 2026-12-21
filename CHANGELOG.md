# Changelog

All notable changes to **terapiaspokojnie.pl** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- **Cal.com online self-booking integration (Stage B — code ready, gated behind `BOOKING.enabled` / `?preview=1`):**
  - Added centralized `BOOKING` config and URL helpers in `src/site.ts` matching all 5 session types (25 min / 50 min).
  - Added lazy-loaded Solid 2 `booking-calendar` island (`src/islands/BookingCalendar.tsx`, registered in `src/islands/main.ts`) that loads `app.cal.com/embed/embed.js` strictly on click (0 KB JS and 0 third-party cookies on page load), with direct external fallback links and `?preview=1&cal=<username>` live testing support.
  - Added two-path `#zapisz-sie` `BookingBand.astro` (with legacy `#zapiszsi` anchor alias; Primary: Cal.com self-booking with zero-JS fallback; Secondary: direct email, WhatsApp, and contact form), Hero booking microcopy, and calendar CTA icon in `Header.astro` / `MobileNav.tsx`.
  - Added Cal.com disclosure to Section 4 and Section 7 of `src/pages/polityka-prywatnosci.astro`.
- **24h cancellation & 3-day refund policy:** Added confirmed cancellation and BLIK/bank-transfer refund Q&A to `FAQ_ITEMS` in `src/site.ts` (automatically included in `FAQPage` JSON-LD) and mirrored a concise policy note in `src/pages/cennik-psychoterapii.astro`.
- **Required RODO consent checkbox:** Added an accessible required checkbox linking to `/polityka-prywatnosci` in `src/components/layout/ContactFormBand.astro`.
- **Contact form backend (Milestone 3):**
  - Added Cloudflare Pages Function `functions/api/kontakt.ts` for `/api/kontakt` using Resend (`RESEND_API_KEY`), with server-side validation, required RODO consent verification, anti-spam honeypot, header-injection protection, and privacy-safe structured error logging.
  - Added Solid 2 `contact-form` island (`src/islands/ContactForm.tsx`) registered in `src/islands/main.ts` with inline status feedback and zero-layout-shift progressive enhancement over the existing `mailto:` no-JS fallback.
  - Added Resend as a form-delivery processor in `src/pages/polityka-prywatnosci.astro`.

- **Verified business details, Hedepy E-E-A-T link, and supervision:**
  - Added verified CEIDG legal details (_Katarzyna Kozioł psychoterapia_, ul. Zagumnie 106B, 33-100 Tarnów, NIP: `9930711444`, REGON: `542878148`) to `src/pages/polityka-prywatnosci.astro`.
  - Added Hedepy profile URL (`EXTERNAL_PROFILES.hedepy`) to `SITE.sameAs` in `src/site.ts` (for `Person` / `ProfessionalService` JSON-LD) and a restrained credibility link on `src/pages/o-mnie-psychoterapia-online.astro`, keeping `TODO(właściciel)` for remaining external profiles.
  - Added confirmed regular clinical supervision (_stała superwizja_) across `src/pages/o-mnie-psychoterapia-online.astro`, `src/pages/index.astro`, `src/layouts/ArticleLayout.astro`, and `FAQ_ITEMS` in `src/site.ts`.
- **Custom brand assets (interim `TODO`):**
  - Replaced geometric placeholder `public/favicon.svg` with a custom brand-palette monogram `S`, generated `public/apple-touch-icon.png` (180×180) and `public/og-image.png` (1200×630), and wired them in `src/layouts/BaseLayout.astro`.
- **SEO content drafts (`drafts/`):**
  - Created review-ready Markdown drafts (excluded from production build and `sitemap.xml`) for 3 dedicated service landing pages (`drafts/pages/`) and 5 blog articles (`drafts/blog/`), indexed in `drafts/README.md`.

### Changed

- Switched Cloudflare Pages target project from `terapiaspokojnie` to `spokojnie` (`https://spokojnie.pages.dev`) across `package.json`, `.github/workflows/deploy.yml`, and project documentation.
- Updated `PAGE_LASTMOD` dates in `src/site.ts` for modified routes (`/`, `/o-mnie-psychoterapia-online`, `/cennik-psychoterapii`, `/blog-psychoterapia`, `/polityka-prywatnosci`).
- Updated Stage A and Stage C progress in `plans/booking-and-conversion-roadmap.md`, `plans/seo-improvement-plan.md`, and `TODO.md`.

## [0.1.0] - 2026-12-21

### Added

- Initial static Astro 7 + Solid 2 + Tailwind CSS 4 implementation for Cloudflare Pages (`terapiaspokojnie`).
- Migrated all production routes (`/`, `/o-mnie-psychoterapia-online`, `/cennik-psychoterapii`, `/blog-psychoterapia`, 3 blog articles, `/404`, `/sitemap.xml`, `public/_headers`, `public/_redirects`).
- SEO & Conversion Phases 1–4: `/polityka-prywatnosci`, zero-JS floating WhatsApp widget, rewritten `<title>` / `<meta description>` / Open Graph metadata, JSON-LD structured data (`WebSite`, `ProfessionalService`, `Person`, `FAQPage`, `ProfilePage`, `OfferCatalog`, `Blog`, `BlogPosting`, `BreadcrumbList`), visible breadcrumbs, homepage conversion sections, and blog E-E-A-T author bio + related posts.
- Project roadmaps in `plans/` (`booking-and-conversion-roadmap.md`, `domain-and-cloudflare-migration-plan.md`, `seo-improvement-plan.md`).
