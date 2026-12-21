# Różnice względem produkcji (`terapiaspokojnie.pl`)

> Obecna produkcja (**Hostinger Website Builder**) vs. nowa wersja (**Astro 7 + Cloudflare Pages**).
> Wszystkie 7 dotychczasowych adresów URL zostaje bez zmian (bez końcowych ukośników).

---

## 1. Zmiany nietechniczne (co widzi pacjent)

### Co dodano
- **Rozbudowana strona główna:** ceny widoczne od razu + wyróżnione *spotkanie wstępne (25 min, 100 zł)*, *coaching ADHD (170 zł)* i *konsultacje dla par (200 zł)*; sekcje *„Z czym możesz przyjść?”*, *„Jak wygląda pierwsze spotkanie?”*, *FAQ (7 pytań)* i *„Z bloga”*.
- **Polityka prywatności (`/polityka-prywatnosci`) i RODO:** pełne dane działalności z CEIDG (NIP, REGON, adres) oraz wymagany checkbox RODO przy każdym formularzu.
- **Zasady odwoływania (24h / 3 dni):** jasna informacja w FAQ i w Cenniku (bezpłatnie do 24h przed sesją, zwrot przelewem/BLIK-iem do 3 dni).
- **Wiarygodność na „O mnie”:** sekcja *Etyka i poufność* ze **stałą superwizją** i Kodeksem Etycznym PTP oraz dyskretny link do opinii na **Hedepy**.
- **Szybki WhatsApp:** pływający przycisk na desktopie i ikona w nagłówku na telefonie.
- **Lepsze artykuły na blogu:** boks autorki ze zdjęciem i kwalifikacjami, powiązane wpisy (*„Przeczytaj również”*) oraz CTA do konsultacji.
- **Szkice nowych treści (`drafts/`):** gotowe do akceptacji 3 podstrony usługowe (ADHD, rodzice, zagranica) i 5 wpisów blogowych (jeszcze niepublikowane).

### Co jest lepiej
- **Spokojniejszy, spójny wygląd:** nowa paleta 60/30/10 (ciepły krem, szałwiowa zieleń, akcent terakoty tylko na CTA) i czytelne logo typograficzne.
- **Rzetelniejszy przekaz:** usunięte niepoparte gwiazdki `★★★★★` z góry strony, poprawione literówki i polska stopka (zamiast angielskiego `© 2025. All rights reserved.`).
- **Wyższa czytelność:** artykuł *„Dlaczego online?”* podzielony 4 śródtytułami; wyraźniejsza ścieżka od wejścia na stronę do umówienia wizyty.

---

## 2. Zmiany techniczne (SEO, szybkość, bezpieczeństwo)

### Co dodano
- **Własny formularz (`/api/kontakt`):** Cloudflare Pages Function + **Resend**, z walidacją serwerową, wymuszeniem RODO, antyspamem (honeypot), logowaniem bez danych pacjenta i zapasowym `mailto:` bez JS.
- **Pełne dane strukturalne (JSON-LD) i okruszki:** `WebSite`, `ProfessionalService`, `Person` (`sameAs` → Hedepy), `FAQPage`, `ProfilePage`, `OfferCatalog`, `Blog`, `BlogPosting`, `BreadcrumbList`.
- **Przekierowania 301 (`public/_redirects`):** 12 śmieciowych adresów demo sklepu Hostingera + `/strona-g-owna` → `/`.
- **Oprawa pod udostępnianie i bezpieczeństwo:** `og-image.png` (1200×630), `favicon.svg`, `apple-touch-icon.png`, komplet tagów Open Graph / Twitter oraz nagłówki bezpieczeństwa i cache w `public/_headers`.

### Co jest lepiej
- **Znacznie lżejsza i szybsza strona:** 28–69 KB HTML (zamiast 100–164 KB), **0 zewnętrznych żądań** do Zyro/Google Fonts (lokalne fonty Inter i Lora z polskimi znakami), obrazy AVIF/WebP, minimalny JS z fallbackiem bez JS.
- **Czysta mapa witryny (`sitemap.xml`):** tylko 8 prawdziwych adresów z `<lastmod>` — usunięto 12 śmieciowych stron demo sklepu (czapki, serum, swetry itd.).
- **Naprawione podstawy SEO:** zwięzłe `<title>` (43–66 znaków zamiast powielonych 115–133), opisowe `<h1>` (na blogu było `Kontakt`!) i poprawna hierarchia `<h2>` (wcześniej brak `<h2>` na głównych podstronach).

---

## 3. Jeszcze przed pełnym przełączeniem

- **Transfer domeny i DNS:** trwa transfer `terapiaspokojnie.pl` **Hostinger → Hostido.pl**; DNS nie został jeszcze przeniesiony na Cloudflare.
- **Resend:** zweryfikować `form.terapiaspokojnie.pl` i dodać `RESEND_API_KEY` w Cloudflare Pages.
- **Cal.com (kolejny etap):** samodzielny wybór terminu online z synchronizacją Google Calendar + Google Meet.
- **Rozwój po starcie:** publikacja szkiców z `drafts/`, Google Search Console, Cloudflare Web Analytics, kolejne profile zewnętrzne i opinie bez prowizji.
