# Booking, Policy & Reviews Roadmap — `terapiaspokojnie.pl`

A practical roadmap translating owner requirements into a calm, low-maintenance, zero-bloat setup that fits the static Astro 7 site and maximizes direct bookings.

---

## 1. Key Owner Requirements & Confirmed Facts

| Requirement / Fact | Impact on Roadmap |
| :--- | :--- |
| **Pick a specific time slot synced 2-way with Google Calendar** (busy events auto-removed) | Use **Cal.com (Free Individual Plan)** — native 2-way Google Calendar sync + auto Google Meet links at 0 zł/mo. |
| **Highlight instant self-booking prominently** (*"rzadko strony mają automatyczne zapisanie"*) | Promote instant slot selection above the fold (Hero + Header CTA + *"Wybierz wolny termin online — bez dzwonienia"*). |
| **Manual payments (BLIK / bank transfer)** for now | No Stripe/Przelewy24 fees or accounting overhead yet; send BLIK/transfer instructions inside Cal.com's private confirmation email. |
| **Cancellation policy confirmed:** free up to **24h before**; refund within **3 days** via transfer/BLIK after providing account/phone number | Add to FAQ (`FAQPage` schema), Cennik, and booking flow; enable Cal.com self-service cancel/reschedule links. |
| **RODO acceptance right at booking** | Add required RODO checkbox to both Cal.com booking form and the site's contact form (linking to `/polityka-prywatnosci`). |
| **Reviews only on Hedepy** (no official embed widget) | Avoid driving primary traffic to Hedepy (commission leak); use a subtle credibility link + `Person.sameAs` JSON-LD, and build commission-free reviews in parallel. |

---

## 2. Booking Tool Choice: Why Cal.com Fits Best

| Criterion | **Cal.com (Free — Recommended)** | Google Appointment Schedules | Calendly (Free) |
| :--- | :--- | :--- | :--- |
| **Cost** | **0 zł / mies.** (Individual plan) | Paid Google Workspace (~30–45 zł/mo) | 0 zł (only **1** event type; paid for 25 + 50 min) |
| **2-way Google Calendar sync** | Yes (auto-removes busy slots + writes bookings) | Yes | Yes |
| **Auto Google Meet link** | Yes (built-in app) | Yes | Yes |
| **Multiple session types** (25 min / 50 min / different prices) | **Yes (unlimited)** | Yes (paid plan) | No (paid plan required) |
| **Required RODO checkbox at booking** | **Yes** (Custom Questions → required checkbox with link) | Limited (plain text fields only) | Limited on free tier |
| **Polish UI (`pl`)** | Yes | Yes | Partial |
| **Self-service cancel / reschedule link** | Yes (in every confirmation email) | Yes | Yes |
| **Static-site embed without hurting Lighthouse** | Yes (lazy-loaded on click/scroll + direct fallback URL) | Basic iframe / popup | Heavy widget unless lazy-loaded |

> **About the 24h cancellation rule in Cal.com:** Cal.com Free automatically includes one-click cancel/reschedule links in confirmation emails and supports *Minimum Booking Notice* (e.g., preventing last-minute bookings <12h/24h away). Strict hard-locking of cancellations under 24h may depend on plan/settings — stating the **24h rule + 3-day BLIK/transfer refund flow** clearly in (1) the RODO/terms checkbox at booking, (2) the confirmation email, and (3) the FAQ handles expectations cleanly and keeps manual work minimal.

> **Public Repo Security Rule:** Because `daksamit/terapiaspokojnie.pl` is a **public GitHub repository**, keep bank account numbers and BLIK payment instructions inside **Cal.com's private confirmation email** — never hardcode private banking details in the codebase.

---

## 3. Hedepy Reviews Strategy (Avoiding Commission Leakage)

Hedepy does not provide an embeddable review widget for external therapist websites, and placing a prominent booking link to Hedepy risks sending direct website visitors to a commission-taking marketplace.

**Recommended 3-layer approach:**
1. **Subtle Trust Link + E-E-A-T Schema (Immediate):**
   - Add the public Hedepy profile URL to `SITE.sameAs` in `src/site.ts` so Google connects the practitioner entity and verified third-party presence.
   - Add a restrained credibility line on `/o-mnie-psychoterapia-online` (and optionally in the Homepage *"O mnie"* strip): *"Opinie klientów z dotychczasowej praktyki można przeczytać na moim profilu w Hedepy"* — styled as a quiet text link, never competing with the primary direct-booking CTA.
   - *(Optional: verify Hedepy's therapist T&Cs before quoting anonymized excerpts; linking to the profile is always safe.)*
2. **Build Commission-Free Reviews (Medium Term):**
   - Set up a **Google Business Profile** (Service Area Business with hidden street address, if eligible) or a free **ZnanyLekarz** profile to gather reviews from direct website clients.
   - Once 3–4 verified direct reviews exist, add a calm testimonials band on the homepage with source attribution.
3. **Keep Unsubstantiated Stars Removed:** Never re-add `★★★★★` without real, linked reviews.

---

## 4. Staged Implementation Roadmap

### Stage A — Immediate Site Updates *(No external accounts required)*
- [ ] Add confirmed **24h cancellation & 3-day BLIK/transfer refund policy** to `FAQ_ITEMS` in `src/site.ts` (feeds `FAQPage` JSON-LD automatically):
  - **Pytanie:** *Jakie są zasady odwoływania lub przekładania sesji?*
  - **Odpowiedź:** *Spotkanie można bezpłatnie odwołać lub przełożyć najpóźniej do 24 godzin przed umówionym terminem. W przypadku opłaconej wcześniej sesji zwrot środków następuje przelewem lub BLIK-iem w ciągu maksymalnie 3 dni od podania numeru konta lub numeru telefonu.*
- [ ] Mirror this concise 1-sentence policy in `src/pages/cennik-psychoterapii.astro`.
- [ ] Add a required RODO acceptance checkbox (`<input type="checkbox" required>` linking to `/polityka-prywatnosci`) above the submit button in `src/components/layout/ContactFormBand.astro`.
- [ ] *(Once URL is provided)* Add Hedepy profile URL to `SITE.sameAs` in `src/site.ts` and a subtle link in `src/pages/o-mnie-psychoterapia-online.astro`.

### Stage B — Automated Online Calendar (Cal.com + Google Calendar + Google Meet)

#### Owner Setup Checklist (~20–30 min in Cal.com)
- [ ] Create a free account at `cal.com` (e.g. `cal.com/terapiaspokojnie` or `cal.com/katarzyna-koziol`), set language to **Polski** and timezone to `Europe/Warsaw`.
- [ ] Connect **Google Calendar** (*Check for conflicts* + *Add events to calendar*) and **Google Meet** as meeting location.
- [ ] Set working hours, 10–15 min buffer between sessions, and minimum booking notice (e.g., 12–24h).
- [ ] Create event types matching `SERVICES_CATALOG` (`src/site.ts`):
  - *Spotkanie wstępne online* — 25 min (`100 zł`)
  - *Sesja psychoterapii CBT / konsultacja indywidualna* — 50 min (`170 zł`)
  - *Coaching psychologiczny / coaching ADHD* — 50 min (`170 zł`)
  - *Konsultacja rodzicielska* — 50 min (`200 zł`)
  - *Konsultacja dla par* — 50 min (`200 zł`)
- [ ] On each event type, add a **required checkbox question**:
  - *"Zapoznałam/em się z Polityką prywatności (terapiaspokojnie.pl/polityka-prywatnosci) oraz zasadami odwoływania spotkań (bezpłatnie do 24h przed terminem)."*
- [ ] Add private BLIK / bank transfer payment instructions + 24h cancellation & 3-day refund note in the Cal.com confirmation email.

#### Website Integration
- [ ] Update Hero CTA & Header CTA copy to highlight instant slot selection (*"Wybierz wolny termin online"* + microcopy *"Sprawdź aktualny kalendarz i zarezerwuj termin od razu — bez dzwonienia"*).
- [ ] Build a clean two-path `#zapiszsi` booking band:
  - **Primary:** *"Wybierz termin w kalendarzu online"* — lazy-loaded Solid 2 island opening/embedding Cal.com on demand, with a zero-JS `<a href="https://cal.com/...">` fallback (zero LCP/CLS/INP penalty, no third-party cookies until interacted with).
  - **Secondary:** *"Masz pytanie przed zapisem? Napisz wiadomość"* — keeps the contact form & WhatsApp option for hesitant visitors or low-fee consultation inquiries.
- [ ] Add **Cal.com** to Section 4 (*Odbiorcy danych i narzędzia zewnętrzne*) of `src/pages/polityka-prywatnosci.astro`.

### Stage C — Contact Form Backend (M3) & Domain Cutover
- [ ] Implement Milestone 3 from `TODO.md`: Solid 2 contact form island + `/api/kontakt` Cloudflare Pages Function (Resend), preserving the required RODO checkbox and server-side validation.
- [ ] Complete Cloudflare DNS cutover, Google Search Console verification, sitemap submission, and cookie-free Cloudflare Web Analytics.

### Stage D — Commission-Free Reviews & Optional Payment Automation *(Future / On Demand)*
- [ ] Collect direct client reviews via Google Business Profile / ZnanyLekarz and add a verified testimonials band on the homepage.
- [ ] Only if booking volume outgrows manual BLIK tracking: enable Stripe / Przelewy24 / BLIK checkout inside Cal.com.
