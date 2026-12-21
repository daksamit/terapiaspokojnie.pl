# Booking, Policy & Reviews Roadmap — `terapiaspokojnie.pl`

A practical roadmap translating owner requirements into a calm, low-maintenance, zero-bloat setup that fits the static Astro 7 site and maximizes direct bookings.

---

## 1. Key Owner Requirements & Confirmed Facts

| Requirement / Fact                                                                                                                            | Impact on Roadmap                                                                                                                                                  |
| :-------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pick a specific time slot synced 2-way with Google Calendar** (busy events auto-removed)                                                    | Use **Cal.com (Free Individual Plan)** — native 2-way Google Calendar sync + auto Google Meet links at 0 zł/mo.                                                    |
| **Highlight instant self-booking prominently** (_"rzadko strony mają automatyczne zapisanie"_)                                                | Promote instant slot selection above the fold (Hero + Header CTA + _"Wybierz wolny termin online — bez dzwonienia"_).                                              |
| **Manual payments (BLIK / bank transfer)** for now                                                                                            | No Stripe/Przelewy24 fees or accounting overhead yet; send BLIK/transfer instructions inside Cal.com's private confirmation email.                                 |
| **Cancellation policy confirmed:** free up to **24h before**; refund within **3 days** via transfer/BLIK after providing account/phone number | Add to FAQ (`FAQPage` schema), Cennik, and booking flow; enable Cal.com self-service cancel/reschedule links.                                                      |
| **RODO acceptance right at booking**                                                                                                          | Add required RODO checkbox to both Cal.com booking form and the site's contact form (linking to `/polityka-prywatnosci`).                                          |
| **Reviews only on Hedepy** (no official embed widget)                                                                                         | Avoid driving primary traffic to Hedepy (commission leak); use a subtle credibility link + `Person.sameAs` JSON-LD, and build commission-free reviews in parallel. |

---

## 2. Booking Tool Choice: Why Cal.com Fits Best

| Criterion                                                       | **Cal.com (Free — Recommended)**                         | Google Appointment Schedules         | Calendly (Free)                                    |
| :-------------------------------------------------------------- | :------------------------------------------------------- | :----------------------------------- | :------------------------------------------------- |
| **Cost**                                                        | **0 zł / mies.** (Individual plan)                       | Paid Google Workspace (~30–45 zł/mo) | 0 zł (only **1** event type; paid for 25 + 50 min) |
| **2-way Google Calendar sync**                                  | Yes (auto-removes busy slots + writes bookings)          | Yes                                  | Yes                                                |
| **Auto Google Meet link**                                       | Yes (built-in app)                                       | Yes                                  | Yes                                                |
| **Multiple session types** (25 min / 50 min / different prices) | **Yes (unlimited)**                                      | Yes (paid plan)                      | No (paid plan required)                            |
| **Required RODO checkbox at booking**                           | **Yes** (Custom Questions → required checkbox with link) | Limited (plain text fields only)     | Limited on free tier                               |
| **Polish UI (`pl`)**                                            | Yes                                                      | Yes                                  | Partial                                            |
| **Self-service cancel / reschedule link**                       | Yes (in every confirmation email)                        | Yes                                  | Yes                                                |
| **Static-site embed without hurting Lighthouse**                | Yes (lazy-loaded on click/scroll + direct fallback URL)  | Basic iframe / popup                 | Heavy widget unless lazy-loaded                    |

> **About the 24h cancellation rule in Cal.com:** Cal.com Free automatically includes one-click cancel/reschedule links in confirmation emails and supports _Minimum Booking Notice_ (e.g., preventing last-minute bookings <12h/24h away). Strict hard-locking of cancellations under 24h may depend on plan/settings — stating the **24h rule + 3-day BLIK/transfer refund flow** clearly in (1) the RODO/terms checkbox at booking, (2) the confirmation email, and (3) the FAQ handles expectations cleanly and keeps manual work minimal.

> **Public Repo Security Rule:** Because `daksamit/terapiaspokojnie.pl` is a **public GitHub repository**, keep bank account numbers and BLIK payment instructions inside **Cal.com's private confirmation email** — never hardcode private banking details in the codebase.

---

## 3. Hedepy Reviews Strategy (Avoiding Commission Leakage)

Hedepy does not provide an embeddable review widget for external therapist websites, and placing a prominent booking link to Hedepy risks sending direct website visitors to a commission-taking marketplace.

**Recommended 3-layer approach:**

1. **Subtle Trust Link + E-E-A-T Schema (Immediate):**
   - Add the public Hedepy profile URL to `SITE.sameAs` in `src/site.ts` so Google connects the practitioner entity and verified third-party presence.
   - Add a restrained credibility line on `/o-mnie-psychoterapia-online` (and optionally in the Homepage _"O mnie"_ strip): _"Opinie klientów z dotychczasowej praktyki można przeczytać na moim profilu w Hedepy"_ — styled as a quiet text link, never competing with the primary direct-booking CTA.
   - _(Optional: verify Hedepy's therapist T&Cs before quoting anonymized excerpts; linking to the profile is always safe.)_
2. **Build Commission-Free Reviews (Medium Term):**
   - Set up a **Google Business Profile** (Service Area Business with hidden street address, if eligible) or a free **ZnanyLekarz** profile to gather reviews from direct website clients.
   - Once 3–4 verified direct reviews exist, add a calm testimonials band on the homepage with source attribution.
3. **Keep Unsubstantiated Stars Removed:** Never re-add `★★★★★` without real, linked reviews.

---

## 4. Staged Implementation Roadmap

### Stage A — Immediate Site Updates _(No external accounts required)_

- [x] Add confirmed **24h cancellation & 3-day BLIK/transfer refund policy** to `FAQ_ITEMS` in `src/site.ts` (feeds `FAQPage` JSON-LD automatically):
  - **Pytanie:** _Jakie są zasady odwoływania lub przekładania sesji?_
  - **Odpowiedź:** _Spotkanie można bezpłatnie odwołać lub przełożyć najpóźniej do 24 godzin przed umówionym terminem. W przypadku opłaconej wcześniej sesji zwrot środków następuje przelewem lub BLIK-iem w ciągu maksymalnie 3 dni od podania numeru konta lub numeru telefonu._
- [x] Mirror this concise 1-sentence policy in `src/pages/cennik-psychoterapii.astro`.
- [x] Add a required RODO acceptance checkbox (`<input type="checkbox" required>` linking to `/polityka-prywatnosci`) above the submit button in `src/components/layout/ContactFormBand.astro`.
- [x] Add Hedepy profile URL (`https://hedepy.pl/znajdz-terapeute/katarzyna-koziol`) to `SITE.sameAs` in `src/site.ts` and a subtle link in `src/pages/o-mnie-psychoterapia-online.astro`. _(TODO(właściciel): add remaining external profiles such as LinkedIn / ZnanyLekarz / Google Business Profile once ready.)_

### Stage B — Automated Online Calendar (Cal.com + Google Calendar + Google Meet)

#### Owner Setup Checklist (~20–30 min in Cal.com)

- [ ] Create a free account at `cal.com` (e.g. `cal.com/terapiaspokojnie` or `cal.com/katarzyna-koziol`), set language to **Polski** and timezone to `Europe/Warsaw`.
- [ ] Connect **Google Calendar** (_Check for conflicts_ + _Add events to calendar_) and **Google Meet** as meeting location.
- [ ] Set working hours, 10–15 min buffer between sessions, and minimum booking notice (e.g., 12–24h).
- [ ] Create event types matching `SERVICES_CATALOG` (`src/site.ts`):
  - _Spotkanie wstępne online_ — 25 min (`100 zł`)
  - _Sesja psychoterapii CBT / konsultacja indywidualna_ — 50 min (`170 zł`)
  - _Coaching psychologiczny / coaching ADHD_ — 50 min (`170 zł`)
  - _Konsultacja rodzicielska_ — 50 min (`200 zł`)
  - _Konsultacja dla par_ — 50 min (`200 zł`)
- [ ] On each event type, add a **required checkbox question**:
  - _"Zapoznałam/em się z Polityką prywatności (terapiaspokojnie.pl/polityka-prywatnosci) oraz zasadami odwoływania spotkań (bezpłatnie do 24h przed terminem)."_
- [ ] Add private BLIK / bank transfer payment instructions + 24h cancellation & 3-day refund note in the Cal.com confirmation email.

#### Website Integration

- [x] Update Hero CTA & Header CTA copy to highlight instant slot selection (_"Wybierz wolny termin online"_ + microcopy _"Sprawdź aktualny kalendarz i zarezerwuj termin od razu – bez dzwonienia"_) — wired via `BOOKING.enabled` in `src/site.ts` and previewable immediately with `?preview=1`.
- [x] Build a clean two-path `#zapisz-sie` booking band (`src/components/layout/BookingBand.astro`, with legacy `#zapiszsi` anchor alias):
  - **Primary:** _"Wybierz termin w kalendarzu online"_ — lazy-loaded Solid 2 island (`src/islands/BookingCalendar.tsx`) opening/embedding Cal.com on demand, with a zero-JS `<a href="https://cal.com/...">` fallback (zero LCP/CLS/INP penalty, no third-party cookies until interacted with).
  - **Secondary:** _"Masz pytanie przed zapisem? Napisz wiadomość"_ — keeps the contact form & WhatsApp option for hesitant visitors or low-fee consultation inquiries.
- [x] Add **Cal.com** to Section 4 (_Odbiorcy danych i narzędzia zewnętrzne_) and Section 7 of `src/pages/polityka-prywatnosci.astro`.
- [ ] **Final activation (after Owner Setup Checklist):** set `BOOKING.username` (and verify the 5 event slugs) and flip `BOOKING.enabled = true` in `src/site.ts`.

### Stage C — Contact Form Backend (M3) & Domain Cutover

- [x] Implement Milestone 3 from `TODO.md`: Solid 2 contact form island (`src/islands/ContactForm.tsx`) + `/api/kontakt` Cloudflare Pages Function (`functions/api/kontakt.ts`, Resend), preserving the required RODO checkbox and server-side validation. _(Owner action remaining: verify `form.terapiaspokojnie.pl` in Resend and set `RESEND_API_KEY` in Cloudflare Pages.)_
- [ ] Complete Cloudflare DNS cutover, Google Search Console verification, sitemap submission, and cookie-free Cloudflare Web Analytics.

### Stage D — Commission-Free Reviews & Optional Payment Automation _(Future / On Demand)_

- [ ] Collect direct client reviews via Google Business Profile / ZnanyLekarz and add a verified testimonials band on the homepage.
- [ ] Only if booking volume outgrows manual BLIK tracking: enable Stripe / Przelewy24 / BLIK checkout inside Cal.com.
