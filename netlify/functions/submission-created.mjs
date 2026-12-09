// Netlify event-triggered function: runs automatically on every verified
// submission of the "quote" Netlify Form (after reCAPTCHA & honeypot checks).
// Zero external dependencies; uses Node 18+ built-in fetch.
//
// Configure in Netlify Dashboard -> Site configuration -> Environment variables:
//   LEAD_LEDGER_WEBHOOK_URL  - Webhook URL to log every lead (e.g. Google Apps Script -> Sheet, Zapier, Make)
//   PARTNER_ROUTES_JSON      - Optional JSON map of shelter type -> partner webhook URL & name, e.g.:
//                              {"default":{"name":"Partner A","webhook":"https://..."},"Garage-floor shelters":{"name":"Partner B","webhook":"https://..."}}

export async function handler(event) {
  try {
    const body = JSON.parse(event.body || '{}');
    const payload = body.payload || {};
    if (payload.form_name && payload.form_name !== 'quote') {
      return { statusCode: 200, body: 'Ignored non-quote form' };
    }

    const data = payload.data || {};
    const service = (data.service || '').trim();
    const consentGranted = data.consent_calls_texts === 'yes';

    let routes = {};
    if (process.env.PARTNER_ROUTES_JSON) {
      try {
        routes = JSON.parse(process.env.PARTNER_ROUTES_JSON);
      } catch (err) {
        console.error('Invalid PARTNER_ROUTES_JSON:', err.message);
      }
    }

    const matchedRoute = routes[service] || routes.default || null;

    const leadRecord = {
      lead_id: payload.id || `lead_${Date.now()}`,
      submitted_at: payload.created_at || new Date().toISOString(),
      source_url: data.page_url || payload.site_url || '',
      name: (data.name || '').trim(),
      phone: (data.phone || '').trim(),
      zip: (data.zip || '').trim(),
      service,
      timeline: (data.timeline || '').trim() || 'Not specified',
      consent_calls_texts: consentGranted ? 'yes' : 'no',
      consent_text_version: data.consent_text_version || '',
      routed_partner: matchedRoute?.name || 'Unassigned (default Netlify notification)',
    };

    const requests = [];

    // 1. Log every lead to the billing/reporting ledger (Google Sheet / webhook)
    if (process.env.LEAD_LEDGER_WEBHOOK_URL) {
      requests.push(
        fetch(process.env.LEAD_LEDGER_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadRecord),
        })
      );
    }

    // 2. Forward lead to the matched paying partner's webhook/CRM/SMS bridge
    if (matchedRoute?.webhook) {
      requests.push(
        fetch(matchedRoute.webhook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadRecord),
        })
      );
    }

    const results = await Promise.allSettled(requests);
    results.forEach((r, idx) => {
      if (r.status === 'rejected') {
        console.error(`Webhook #${idx + 1} failed:`, r.reason);
      } else if (!r.value.ok) {
        console.error(`Webhook #${idx + 1} returned HTTP ${r.value.status}`);
      }
    });

    return { statusCode: 200, body: JSON.stringify({ ok: true, lead_id: leadRecord.lead_id }) };
  } catch (err) {
    console.error('submission-created error:', err);
    return { statusCode: 500, body: 'Lead routing error' };
  }
}
