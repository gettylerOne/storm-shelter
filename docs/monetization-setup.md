# Monetization, CallRail & Multi-Partner Setup Guide

Complete this checklist in order before starting your CallRail trial and flipping the site out of preview mode.

## 1. Set Up Your Lead Ledger (10 minutes)
Every form submission automatically triggers `netlify/functions/submission-created.mjs` after Netlify's honeypot and Akismet spam checks pass.

1. Create a Google Sheet with columns: `lead_id`, `submitted_at`, `routed_partner`, `name`, `phone`, `zip`, `service`, `timeline`, `consent_calls_texts`, `consent_text_version`, `source_url`.
2. In **Extensions → Apps Script**, deploy a simple `doPost(e)` Web App (or use Make/Zapier) that appends `JSON.parse(e.postData.contents)` as a new row.
3. In **Netlify → Site configuration → Environment variables**, add:
   - `LEAD_LEDGER_WEBHOOK_URL`: your Google Apps Script / Make / Zapier webhook URL.
   - `PARTNER_ROUTES_JSON` (optional, for multi-partner routing by shelter type):
     ```json
     {
       "default": { "name": "Partner A LLC", "webhook": "https://hooks.example.com/partner-a" },
       "Underground storm shelters": { "name": "Partner B LLC", "webhook": "https://hooks.example.com/partner-b" }
     }
     ```
   - Note: Only route a lead to partner(s) explicitly covered by the form's TCPA consent disclosure.

## 2. Configure CallRail (Start Trial Once Ready)
1. Provision a local **Birmingham `(205)`** tracking number in CallRail.
2. Enable **Call Recording** and configure the pre-recording greeting to play **before** recording starts:
   > "Thanks for calling Birmingham Storm Shelters, an independent referral service. This call may be recorded. Connecting you to a local installer now."
3. Enable a **Whisper Message** heard only by the answering installer:
   > "New lead from Birmingham Storm Shelters."
4. Set a **Qualified Call** automation rule (e.g., first-time caller, duration >= 60 seconds) so your monthly billing reports match your partner agreement.
5. Copy your CallRail Dynamic Number Insertion (DNI) script URL (`https://cdn.callrail.com/companies/.../swap.js`).
6. In `site.config.json`:
   - Set `phone.display` to your CallRail `(205)` number and `phone.confirmed` to `true`.
   - Set `legal.callTrackingProvider` to `"CallRail"`.
   - Set `callrail.enabled` to `true` and paste the DNI script URL into `callrail.swapScriptUrl`.
   - `build.mjs` will automatically inject the script and allow `cdn.callrail.com` / `js.callrail.com` in the `netlify.toml` Content-Security-Policy.

## 3. Flip Launch & SEO Flags in `site.config.json`
1. Fill `partnerInstaller` (`name`, `licenseNumber`, `licenseAuthority`, `verifiedOn`, `insuranceVerifiedOn`).
2. Approve Tyler's note (`ownerNote.approved: true`).
3. Confirm AEMA tax-credit dates and set `indexTaxCredit: true` to include `/tax-credit/` in `sitemap.xml` and remove `noindex`.
4. Set `indexing: true`, add your GA4 measurement ID if desired, and run:
   ```bash
   node build.mjs && node check.mjs --launch
   ```
5. Connect `birminghamstormshelters.com` as primary in Netlify and `stormsheltersbirmingham.com` as a domain alias (301 redirect is already configured in `netlify.toml`), then submit `https://birminghamstormshelters.com/sitemap.xml` in Google Search Console.
