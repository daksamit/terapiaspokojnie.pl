# Logo A/B Testing Plan (`terapiaspokojnie.pl`)

A lightweight, RODO-safe plan for testing two header logo variants on the static Astro 7 + Cloudflare Pages site without hurting Core Web Vitals or adding tracking cookies.

---

## 1. Variants Implemented in Code

Both variants are already built into `src/components/BrandLogo.astro`, `src/layouts/BaseLayout.astro`, and `src/styles/tailwind.css` with zero flicker and 0 CLS:

- **Variant A (`a`, current default):** **Terapia Spokojnie** on top, **KATARZYNA KOZIOŁ PSYCHOTERAPIA** below.
- **Variant B (`b`, previewable via `?logo=b`):** **Katarzyna Kozioł** on top, **TERAPIA SPOKOJNIE** below.

**Current state:**
- All visitors receive **Variant A** by default (`html[data-ab-logo="a"]`).
- Passing `?logo=b` (or `?logo=a`) overrides the variant for the current browser tab (`sessionStorage`), making it easy to preview and share both options across all pages.
- Every page exposes `document.documentElement.dataset.abLogo` (`"a"` or `"b"`) for analytics tagging.

---

## 2. Recommended Tools (Fitted to Static Astro + Cloudflare + RODO)

| Tool | Best For | Privacy / RODO | Perf Impact | Built-in Stats |
| :--- | :--- | :--- | :--- | :--- |
| **PostHog (EU Cloud)** | Full A/B experiments, conversion funnels, session replays | EU hosting (`eu.posthog.com`), supports cookieless/memory mode | Medium (defer after LCP) | Yes (Bayesian Experiments) |
| **Plausible** or **Umami** | Lightweight custom event tracking by variant (`{ logo: 'a' \| 'b' }`) | Cookie-free, no consent banner needed | Tiny (`< 2 KB`) | No (use AB Testguide / Evan Miller calculator) |
| **Lyssna (UsabilityHub)** / **Maze** | Fast 5-second first-impression and trust test before waiting for traffic | External panel (no site script) | 0 KB on site | Yes (preference test) |
| **Cloudflare Pages Function + Analytics Engine** | 100% first-party edge split (`HTMLRewriter`) and beacon logging | Fully first-party, cookie-free | 0 KB third-party | No (SQL / dashboard query) |

> **Note on Cloudflare Web Analytics:** Useful for baseline pageviews and Core Web Vitals, but it does not support custom event properties needed to segment conversions by variant `a` vs `b`.

---

## 3. Events & Metrics to Track

Tag every event with `ab_logo: document.documentElement.dataset.abLogo`:

### Primary Conversion Events
- `whatsapp_click`: clicks on `a[href^="https://wa.me/"]`
- `email_click`: clicks on `a[href^="mailto:"]`
- `booking_cta_click`: clicks on Hero / Header / Pricing CTAs leading to `/#zapisz-sie`
- `contact_form_submit`: successful `/api/kontakt` submissions (once Resend is active)
- `cal_booking_open` / `cal_booking_confirmed`: Cal.com slot selection and booking completion (once Stage B is active)

### Secondary Engagement Signals
- Navigation clicks to `/o-mnie-psychoterapia-online` and `/cennik-psychoterapii`
- Bounce rate and return visits on organic landing pages (homepage and blog posts)

---

## 4. Phased Rollout

### Phase 1: Qualitative First-Impression Test (Now, 0 code changes)
- [ ] Share `/?logo=a` and `/?logo=b` links (or run a 10–20 person **Lyssna** 5-second test) with the target audience.
- [ ] Ask two simple questions: *"What is this site offering?"* and *"Which header feels more trustworthy and memorable?"* (personal therapist brand vs. practice brand).

### Phase 2: Quantitative 50/50 Experiment (After `terapiaspokojnie.pl` Domain Cutover)
- [ ] Choose an analytics tool (**Plausible / Umami** for zero-banner minimalism, or **PostHog EU** for built-in Bayesian experiment tracking and future tests).
- [ ] Load the analytics script deferred (after `load` / idle) so Lighthouse FCP and LCP remain green.
- [ ] Switch `src/layouts/BaseLayout.astro` from default `'a'` to persistent 50/50 assignment in `localStorage` (`spokojnie_ab_logo`), keeping `?logo=a|b` override for QA.
- [ ] Attach a lightweight delegated click/submit listener sending the conversion events above with `ab_logo`.
- [ ] Disclose the chosen analytics tool in Sections 4 and 7 of `src/pages/polityka-prywatnosci.astro`.

### Phase 3: Decision & Cleanup
- [ ] Run the experiment for at least **4 to 6 weeks** (target **500–1,000+ unique visitors** or **30+ conversions per variant**; avoid stopping early on small fluctuations).
- [ ] Lock in the winning variant and remove the unused `<span data-logo-variant="...">` markup, the `abLogo` head script, and the CSS toggle from `src/components/BrandLogo.astro`, `src/layouts/BaseLayout.astro`, and `src/styles/tailwind.css`.
