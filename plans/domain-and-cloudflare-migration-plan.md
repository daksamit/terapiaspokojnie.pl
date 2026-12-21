# Domain & Cloudflare Pages Migration Plan — `terapiaspokojnie.pl` + future `kkoziol.pl`

A safe, zero-downtime migration plan for moving `terapiaspokojnie.pl` from Hostinger to **Cloudflare Pages**, plus the recommended setup for buying **`kkoziol.pl`** at **Hostido.pl** in the future.

---

## 1. Where `terapiaspokojnie.pl` Lives Today

| Component                                        | Current Location                                                                     | Target State                                                                                 |
| :----------------------------------------------- | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| **Live Website (`https://terapiaspokojnie.pl`)** | **Hostinger Website Builder** (legacy site)                                          | **Cloudflare Pages** (`spokojnie` project, static Astro 7 build)                             |
| **DNS Zone**                                     | **Hostinger hPanel** _(not yet moved to Cloudflare)_                                 | **Cloudflare DNS** (free zone)                                                               |
| **Email (`kontakt@terapiaspokojnie.pl`)**        | **Hostinger Email** (`mx1`/`mx2.hostinger.com`)                                      | Keep on Hostinger during web cutover (zero mail downtime); optional separate migration later |
| **Source Code & CI**                             | GitHub `daksamit/terapiaspokojnie.pl` (`.github/workflows/deploy.yml`)               | Auto-deploy `main` → production, `develop` → preview                                         |
| **Domain Registrar**                             | **In progress: transferring from Hostinger → Hostido.pl**                            | **Hostido.pl** (complete registrar transfer first before changing nameservers to Cloudflare) |

> **Golden Rule:** Never combine **website cutover** and **email migration** in the same step. Move DNS + web first while keeping Hostinger mail untouched and verified; only evaluate moving the mailbox later as an independent step.

---

## 2. Phase 1 — Deploy & QA on `*.pages.dev` (Zero Production Impact)

1. **Publish repo & configure CI (owner action):**
   - Review working tree, commit, and push `main` to `daksamit/terapiaspokojnie.pl` (public repo — no secrets).
   - In GitHub → _Settings → Secrets and variables → Actions_, add:
     - `CLOUDFLARE_API_TOKEN` (scoped to Cloudflare Pages Edit)
     - `CLOUDFLARE_ACCOUNT_ID`
   - Push triggers `.github/workflows/deploy.yml` → deploys `dist/` to `https://spokojnie.pages.dev` (`develop` → `https://develop.spokojnie.pages.dev`).
   - _Manual alternative:_ `bunx wrangler login && bun run deploy` (creates the `spokojnie` Pages project on first run).
2. **Pre-cutover verification on `https://spokojnie.pages.dev`:**
   - [ ] Check all routes on desktop & mobile: `/`, `/o-mnie-psychoterapia-online`, `/cennik-psychoterapii`, `/blog-psychoterapia`, all 3 blog posts, `/polityka-prywatnosci`, and `/404`.
   - [ ] Verify mobile menu Solid island, WhatsApp floating button, `mailto:` / `tel:` links, and no-JS fallback.
   - [ ] Verify `/robots.txt`, `/sitemap.xml`, security headers (`public/_headers`), and legacy 301s (`public/_redirects`, e.g., `/strona-g-owna` → `/`).
   - [ ] Run Google Rich Results Test on `/` (WebSite, ProfessionalService, Person, FAQPage), `/cennik-psychoterapii` (OfferCatalog), and an article (BlogPosting + BreadcrumbList).
   - [ ] Run Lighthouse (mobile & desktop) and confirm Performance / Accessibility / Best Practices / SEO scores.
   - [ ] Complete remaining pre-launch `TODO(owner)` items (legal details in `/polityka-prywatnosci`, brand `public/favicon.svg`, and optional M3 Resend contact form).

---

## 3. Phase 2 — Finish Hostinger → Hostido Transfer, Then Move DNS to Cloudflare (Mail-First, Zero Downtime)

> **Current status:** `terapiaspokojnie.pl` is currently transferring from **Hostinger** to **Hostido.pl**, and **DNS has not been switched to Cloudflare yet**. Wait until the registrar transfer completes before changing nameservers.

0. **Complete registrar transfer (`Hostinger → Hostido.pl`):**
   - [ ] Finish transfer (AuthInfo code + email confirmation) and confirm `terapiaspokojnie.pl` is active in the **Hostido.pl** panel.
   - [ ] Confirm existing Hostinger nameservers and `kontakt@terapiaspokojnie.pl` mail remain unaffected after transfer completes.
1. **Audit & export Hostinger DNS:**
   - In Hostinger hPanel, screenshot/export **every** existing DNS record for `terapiaspokojnie.pl`.
2. **Add `terapiaspokojnie.pl` zone in Cloudflare (Free plan):**
   - Replicate all **mail records** exactly, set to **DNS only (grey cloud — never proxied)**:
     - `MX`: `mx1.hostinger.com`, `mx2.hostinger.com` (matching priorities)
     - `TXT` (SPF): keep Hostinger mail include, **drop** any old `builder-mail` include
     - `CNAME` / `TXT` (DKIM): copy exact selectors from Hostinger
     - `TXT` (`_dmarc`): copy exact DMARC policy
     - `CNAME` / `SRV` (`autoconfig`, `autodiscover`), and any `CAA` records
   - Temporarily keep the existing web `A` / `CNAME` record pointing to Hostinger until mail is confirmed working through Cloudflare DNS.
3. **Lower TTLs & switch nameservers in Hostido.pl:**
   - Lower TTLs in Hostinger if possible and wait for expiry.
   - Once the Hostido transfer is complete, change nameservers in the **Hostido.pl** panel to the two nameservers Cloudflare assigns.
   - Wait for Cloudflare zone status to become **Active**.
4. **Verify mail before touching web records:**
   - [ ] Send an email **from** `kontakt@terapiaspokojnie.pl` to an external Gmail/Outlook account and inspect headers (`SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`).
   - [ ] Reply **to** `kontakt@terapiaspokojnie.pl` from the external account and confirm delivery.

---

## 4. Phase 3 — Point `terapiaspokojnie.pl` to Cloudflare Pages

1. **Attach custom domains in Cloudflare Pages (`spokojnie` → Custom domains):**
   - Add `terapiaspokojnie.pl` (Cloudflare automatically creates the apex CNAME flattening record).
   - Add `www.terapiaspokojnie.pl` (so HTTPS certificates cover `www` before redirecting).
2. **Enforce canonical `www → apex` 301 redirect:**
   - In Cloudflare Dashboard → _Rules → Redirect Rules_, add a single rule:
     - When `Hostname equals www.terapiaspokojnie.pl`
     - Static/Dynamic 301 redirect to `concat("https://terapiaspokojnie.pl", http.request.uri.path)` with **Preserve query string** enabled.
3. **SSL/TLS & HTTPS hardening:**
   - Set SSL/TLS encryption mode to **Full (strict)**.
   - Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.
   - Once HTTPS is verified on apex and `www`, optionally enable HSTS.
4. **Live smoke tests:**
   - [ ] `https://terapiaspokojnie.pl` returns `200` with new Astro site.
   - [ ] `http://terapiaspokojnie.pl`, `http://www.terapiaspokojnie.pl`, `https://www.terapiaspokojnie.pl` all `301` → `https://terapiaspokojnie.pl`.
   - [ ] Old Hostinger demo URLs (`/classic-cap-hpeszv`, `/strona-g-owna`, etc.) return `301` → `/`.
   - [ ] Re-verify `kontakt@terapiaspokojnie.pl` send/receive one final time.

---

## 5. Phase 4 — Post-Cutover SEO & Cleanup

- [ ] **Google Search Console:** Verify `terapiaspokojnie.pl` (Domain property via Cloudflare DNS TXT), submit `https://terapiaspokojnie.pl/sitemap.xml`, and inspect key URLs.
- [ ] **Analytics:** Enable cookie-free **Cloudflare Web Analytics** on the zone.
- [ ] **Hostinger cleanup:** Downgrade/cancel only the **Website Builder / web hosting** plan once stable; **keep the Hostinger email plan active** unless mail is intentionally migrated later.

---

## 6. Future Domain Plan: `kkoziol.pl` (at Hostido.pl)

### Why Hostido.pl is a Good Choice

- Transparent, competitive `.pl` registration and renewal pricing in Poland.
- Clean panel for setting custom nameservers (Cloudflare DNS).

### Critical SEO Rule: Never Serve Duplicate Content on Both Domains

Running the same site simultaneously on `terapiaspokojnie.pl` and `kkoziol.pl` splits authority and risks duplicate-content issues. Choose **one** canonical role:

#### Option A — Recommended: Keep `terapiaspokojnie.pl` Primary, 301-Redirect `kkoziol.pl`

Best default because `terapiaspokojnie.pl` already has indexed URLs, history, brand identity (_Spokojnie_), and the Polish keyword `"terapia"` in the domain:

1. Register `kkoziol.pl` at **Hostido.pl**.
2. Add `kkoziol.pl` as a free DNS zone in **Cloudflare** and set Cloudflare nameservers in the Hostido.pl panel.
3. Create a proxied placeholder DNS record (`A` `192.0.2.1` or `AAAA` `100::`, orange cloud) for `@` and `www`.
4. Add a **Cloudflare Redirect Rule (301 Permanent)**:
   - `Hostname in {kkoziol.pl, www.kkoziol.pl}` → `https://terapiaspokojnie.pl/` (or preserve path if matching routes).
5. **Optional extras for `kkoziol.pl`:**
   - Use `kontakt@kkoziol.pl` as a clean personal email alias (free via **Cloudflare Email Routing** forwarding to `kontakt@terapiaspokojnie.pl`, or via Hostido mail).
   - Protects her personal name brand on business cards, spoken referrals, and LinkedIn without fragmenting SEO.

#### Option B — Only If Intentionally Rebranding Primary Domain to `kkoziol.pl`

Only choose this if the practice shifts permanently from _"Spokojnie"_ to _"Katarzyna Kozioł"_ as the main domain:

1. Update `site` in `astro.config.mjs`, `SITE.url` in `src/site.ts`, and `Sitemap:` in `public/robots.txt` to `https://kkoziol.pl`.
2. Attach `kkoziol.pl` to Cloudflare Pages and configure 1:1 `301` redirects from `https://terapiaspokojnie.pl/*` → `https://kkoziol.pl/$1`.
3. Submit **Change of Address** in Google Search Console and keep `terapiaspokojnie.pl` renewed & redirecting for at least 12–24 months.

### Optional Future Cost Optimization: Consolidating Email Off Hostinger

If you later have a **Hostido.pl** hosting/mail plan anyway, you can migrate `kontakt@terapiaspokojnie.pl` from Hostinger to Hostido in a **separate maintenance window** (create mailbox on Hostido → migrate historical emails via IMAPSync → swap MX/SPF/DKIM in Cloudflare DNS → cancel Hostinger completely). Do this only _after_ Phase 4 is completely settled.
