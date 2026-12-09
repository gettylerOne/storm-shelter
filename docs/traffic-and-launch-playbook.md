# Traffic, Indexing & Google Ads Playbook — Birmingham Storm Shelters

This playbook covers the exact steps to take `birminghamstormshelters.com` from preview mode to live on Google, start generating calls/quotes quickly with a small Google Search Ads test, and build free organic rankings over Months 1–6.

---

## 1. Go-Live & Launch Gate Checklist

Running `node check.mjs --launch` currently flags **4 remaining blockers** in `site.config.json`:

1. **`indexing` is `false`** → Change to `true` when ready for Google to crawl and index the site.
2. **`partnerInstaller.name` is `[PARTNER LEGAL NAME]`** → Replace with your partner installer's real legal name (and fill `licenseNumber`, `licenseAuthority`, `verifiedOn`, and `insuranceVerifiedOn` to unlock the verified credentials card and auto-hide the pre-launch placeholders).
3. **`legal.callTrackingProvider` is `[CALL-TRACKING PROVIDER]`** → Set to `"CallRail"` (or your chosen provider).
4. **`phone.confirmed` is `false`** → Set `phone.display` to your live `(205)` CallRail tracking number and set `phone.confirmed` to `true`.

### Recommended Additional Launch Toggles in `site.config.json`
- **`indexTaxCredit`: `true`** — Verify current AEMA tax-credit dates, then flip to `true` so `/tax-credit/` is included in `sitemap.xml` and eligible to rank for *"Alabama storm shelter tax credit"*.
- **`ga4.enabled`: `true`** & **`ga4.measurementId`: `"G-XXXXXXXXXX"`** — Replace with your real GA4 property ID so `call_click` and `generate_lead` events are tracked automatically by `assets/site.js`.
- **`callrail.enabled`: `true`** & **`callrail.swapScriptUrl`** — Paste your CallRail DNI script URL so `build.mjs` injects it and updates the `netlify.toml` Content-Security-Policy automatically.
- **`ownerNote.approved`: `true`** — Removes the draft label on Tyler's owner note.

### Verify Locally Before Pushing Live
```powershell
node build.mjs
node check.mjs --launch
```
Both commands must exit with code `0` and print `Launch placeholder gate passed.`

---

## 2. Netlify Domain & Google Indexing Setup (Day 1)

### A. Netlify Custom Domains & Redirects
1. In **Netlify → Domain management**, set `birminghamstormshelters.com` as the **primary domain** and enable HTTPS (Let's Encrypt).
2. Add `stormsheltersbirmingham.com` and `www.stormsheltersbirmingham.com` as **domain aliases**. `netlify.toml` already forces `301` redirects from both to `https://birminghamstormshelters.com/:splat`.
3. Confirm `https://birminghamstormshelters.com/robots.txt` shows `Allow: /` and `Sitemap: https://birminghamstormshelters.com/sitemap.xml`, and that the `X-Robots-Tag: noindex, nofollow` header is gone.

### B. Google Search Console & Bing Webmaster Tools
1. Go to [Google Search Console](https://search.google.com/search-console) and add `birminghamstormshelters.com` as a **Domain property** (verified via DNS TXT record at your registrar).
2. Under **Sitemaps**, submit `https://birminghamstormshelters.com/sitemap.xml`.
3. Use **URL Inspection → Request Indexing** on your highest-value pages on Day 1:
   - `/`
   - `/tax-credit/`
   - `/cost-guide/`
   - `/services/underground-storm-shelters/`
   - `/services/garage-floor-shelters/`
   - `/services/above-ground-safe-rooms/`
   - `/areas/hoover-al/` and `/areas/vestavia-hills-al/`
4. Import the same verified site into [Bing Webmaster Tools](https://www.bing.com/webmasters) (takes 2 minutes via Google Search Console import).

---

## 3. Starter Google Search Ads Campaign (Fast Proof of Concept)

Organic SEO on a brand-new domain typically takes **3–6 months** to hit page 1 for competitive local terms. A small, tightly controlled Google Search Ads test proves call/quote conversion rates and real cost-per-lead in **7–14 days**.

### A. Campaign Settings (Do Not Skip These)
- **Campaign Type:** Search only (turn **OFF** Display Network and **OFF** Search Partners to start).
- **Location Targeting:** Birmingham, AL + 25–30 mile radius (or target Jefferson, Shelby, and St. Clair counties).
- **Location Option (Critical):** Select **Presence: People in or regularly in your targeted locations** (NOT "Presence or interest").
- **Bidding:** Start with **Maximize Clicks** (with a max CPC cap, e.g., $6–$10) until you record 15–20 conversions, then switch to **Maximize Conversions**.
- **Starter Budget:** $25–$40/day for a 14-day test ($350–$560 total) to collect real call + form data.
- **Conversion Tracking:**
  - Import GA4 `generate_lead` and `call_click` events into Google Ads, **plus** connect CallRail's native Google Ads integration so only qualified calls (e.g., >= 60 seconds) count as primary conversions.
  - *Note on CSP:* If you later add a direct Google Ads `gtag.js` conversion tag (`AW-...`), allow `https://www.googleadservices.com` and `https://googleads.g.doubleclick.net` in `build.mjs`'s `netlify.toml` CSP generator.

### B. Ad Groups, Keywords & Landing Pages
Use **Exact Match `[keyword]`** and **Phrase Match `"keyword"`** only—avoid Broad Match on a small test budget.

| Ad Group | Landing Page | Starter Keywords |
| :--- | :--- | :--- |
| **1. Core Birmingham Shelters** | `/` | `[storm shelters birmingham al]`, `"storm shelters birmingham"`, `[tornado shelters birmingham al]`, `"storm shelter installation birmingham"`, `"storm shelter installers near me"`, `"storm shelter companies birmingham"` |
| **2. Underground & Garage Shelters** | `/services/garage-floor-shelters/` or `/services/underground-storm-shelters/` | `[underground storm shelters birmingham]`, `"underground storm shelter alabama"`, `[garage storm shelter birmingham]`, `"in ground garage storm shelter"`, `"inground tornado shelter installation"` |
| **3. Above-Ground Safe Rooms** | `/services/above-ground-safe-rooms/` | `[above ground storm shelter birmingham]`, `"above ground safe room alabama"`, `"steel safe room installation birmingham"`, `"tornado safe room for garage"` |
| **4. Cost & Tax Credit (High Intent)** | `/cost-guide/` or `/tax-credit/` | `"storm shelter cost alabama"`, `"how much does a storm shelter cost"`, `"alabama storm shelter tax credit"`, `"storm shelter prices birmingham"` |

*(Optional: Add city-modified phrase match keywords like `"storm shelters hoover al"`, `"storm shelters trussville al"`, `"storm shelters alabaster al"`, `"storm shelters vestavia hills"` pointing to their matching `/areas/<city>-al/` pages.)*

### C. Essential Negative Keyword List (Add Before Launching)
In this niche, severe weather triggers huge spikes in people looking for **free public shelters**. Add these campaign-level negatives on Day 1 so you don't pay for non-buyers:

```text
free
public
community
open
open now
near me open
locations open
map
list
homeless
animal
dog
cat
pet
women
womens
domestic
diy
plans
blueprint
how to build
build your own
used
craigslist
facebook marketplace
jobs
hiring
careers
salary
rent
rental
```

### D. Compliant Responsive Search Ad (RSA) Copy
Keep ad copy accurate to your referral model (no fabricated ratings, no "FEMA-approved" claims):
- **Headlines (up to 30 chars):**
  - `Storm Shelters Birmingham, AL`
  - `Request a Local Shelter Quote`
  - `Underground & Garage Shelters`
  - `Above-Ground Safe Rooms`
  - `Up to $3,000 AL Tax Credit`
  - `No Cost to Request a Quote`
  - `Compare Local Shelter Options`
  - `FEMA P-361 & ICC 500 Guide`
- **Descriptions (up to 90 chars):**
  - `Independent referral service connecting Birmingham homeowners with a local installer.`
  - `Compare underground, garage-floor & safe room options. No cost and no obligation.`
  - `Get a written quote from a local Birmingham-area installer. Ask about the AL tax credit.`

---

## 4. 30-60-90 Day Organic SEO & Authority Plan

1. **Days 1–30 (Index + Entity Setup):**
   - Submit sitemap in Google Search Console & Bing; verify all 34 indexable pages are crawled (excluding `/404.html` and `/thank-you/`).
   - Create branded social/entity profiles (Facebook Page, YouTube channel, LinkedIn Company Page) pointing to `https://birminghamstormshelters.com/`.
   - **Do not** create a fake Google Business Profile at a home/virtual address.
2. **Days 31–60 (Backlinks + Real Proof):**
   - Publish 2–3 short YouTube videos (screen-recorded slides + voiceover) on *"Alabama Storm Shelter Tax Credit ($3,000)"*, *"Garage-Floor vs. Above-Ground Safe Rooms in Birmingham"*, and *"6 Questions to Ask Any Storm Shelter Installer"*, linking to the matching pages.
   - Pitch your `/tax-credit/` and `/guides/register-and-alerts/` pages as free homeowner resources to Birmingham real estate agents, HOA newsletters, and local weather/preparedness blogs.
   - Replace the 4 `#local-proof` placeholder cards with real partner credentials, 3–4 authentic Birmingham install photos, and realistic starting price ranges once your partner is signed.
3. **Days 61–90 (Search Console Optimization):**
   - Open Google Search Console → **Performance** and find queries where you rank **positions 6–20** with impressions.
   - Expand those specific pages (especially `/tax-credit/`, `/cost-guide/`, and top-performing `/areas/*-al/` pages) with additional FAQs answering the exact questions searchers are typing.
