# Birmingham Storm Shelters template

Run `node build.mjs` to generate `public/` and Netlify headers. Run `node check.mjs` for site validation. Run `node check.mjs --launch` for the additional launch gate; it checks public output for placeholders and malformed consent text, and validates required partner and legal fields plus the privacy email.

Form-only launch is valid with `indexing: true` and `phone.confirmed: false`. In that state the site is Google-indexable, the Netlify quote form is live, and no tracking phone, `tel:` links, or call-tracking provider appear. Add CallRail later by setting `phone.display`, `phone.confirmed: true`, `legal.callTrackingProvider`, and the CallRail script fields, then rebuild.

## Before launch

- Privacy, terms and consent are attorney-review drafts. Review consent, retention periods, applicable privacy laws, opt-out timing, limitation of liability and governing law before launch. Confirm the stated retention and response practices can be met.
- Decide whether leads route through Netlify email notifications or a later function. Pass consent_calls_texts and consent_text_version with every lead; a missing or absent consent_calls_texts field means no consent. Retain the submission timestamp and page URL. The buyer agreement and any routing must treat a missing field as no consent for autodialed or texted contact.
- Quote forms use Netlify's honeypot (`netlify-honeypot="bot-field"`) and Netlify's automatic Akismet spam filtering. Do not add `data-netlify-recaptcha` while the home page has two `quote` forms; Netlify reCAPTCHA v2 allows only one widget per page.
- Confirm partner coverage, tax-credit dates with AEMA, buyer agreement and all public claims before launch. The tax-credit page was checked against AEMA and ALDOR on December 30, 2026. With `indexTaxCredit: true`, it is indexable and included in sitemap.xml and llms.txt. Netlify deploy previews retain the automatic `X-Robots-Tag: noindex` header; do not override it with an index header. FAQ schema is retained without an expectation of rich results.

When preview mode comes off, confirm Netlify re-detects the `quote` form before sending traffic. Enable **Forms > Enable form detection** in the Netlify UI, then redeploy. After deploy, submit both the hero form and the bottom form and confirm each reaches `/thank-you/` and appears in verified submissions.

## Adding a phone number later

Edit `phone.display` in `site.config.json`, set `phone.confirmed` to `true`, set `legal.callTrackingProvider`, and rebuild with `node build.mjs`. Configure the CallRail greeting to play **before recording starts**: "Thanks for calling Birmingham Storm Shelters, an independent referral service. This call may be recorded. Connecting you to a local installer now."
