# Birmingham Storm Shelters template

Run `node build.mjs` to generate `public/` and Netlify headers. Run `node check.mjs` for draft validation (placeholders permitted). Run `node check.mjs --launch` for the additional launch gate; it checks public output for placeholders and malformed consent text, and validates required partner and legal fields, the privacy email, and the confirmed phone number. Indexing defaults to false and blocks the launch check until `indexing` is set to true in `site.config.json`. Do not launch or route leads until a partner is named and all placeholders are resolved.

## Before launch

- Configure this greeting to play **before recording starts**: “Thanks for calling Birmingham Storm Shelters, an independent referral service. This call may be recorded. Connecting you to a local installer now.”
- Replace `[PARTNER LEGAL NAME]`, `[TYLER'S LEGAL NAME / LLC NAME]`, `[PRIVACY_EMAIL]`, `[DATE]`, and `[CALL-TRACKING PROVIDER]` with verified values. Complete the partner license number, authority and verified date only after checking them; recheck quarterly and when the partner changes. Add insurance verification date only after checking the certificate.
- Privacy, terms and consent are attorney-review drafts. [ATTORNEY] Review consent, retention periods, applicable privacy laws, opt-out timing, limitation of liability and governing law before launch. Confirm the stated retention and response practices can be met.
- Decide whether leads route through Netlify email notifications or a later function. Pass consent_calls_texts and consent_text_version with every lead; a missing or absent consent_calls_texts field means no consent. Retain the submission timestamp and page URL. The buyer agreement and any routing must treat a missing field as no consent for autodialed or texted contact.
- Netlify provides reCAPTCHA v2; no siteKey is configured. Test rejection of submissions without the CAPTCHA on a deploy preview and confirm the CSP permits the widget. The generated CSP allows www.google.com and www.gstatic.com when reCAPTCHA is enabled. Review CSP when enabling integrations.
- GA4 is disabled; add a real measurement ID and enable it only when ready, then mark generate_lead as a key event. Review analytics retention settings and privacy copy.
- Confirm partner coverage, tax-credit dates with AEMA, buyer agreement and all public claims before launch. The tax-credit page remains noindex and excluded from sitemap and llms.txt. FAQ schema is retained without an expectation of rich results. N7: review operational and search performance after launch.

When preview mode comes off, confirm Netlify re-detects the `quote` form with reCAPTCHA before sending traffic.

## Changing the phone number

Edit `phone.display` in `site.config.json`, set `phone.confirmed` to `true`, set `indexing` to `true`, and rebuild with `node build.mjs` after completing the other launch requirements.
