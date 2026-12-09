const script = document.querySelector('script[data-ga4]');
if (script) {
  const id = script.dataset.ga4;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(tag);
}
document.addEventListener('click', function (event) {
  const link = event.target.closest('a[href^="tel:"]');
  if (link && typeof window.gtag === 'function') window.gtag('event', 'call_click');
});
if (document.body.dataset.page !== 'thank-you') sessionStorage.removeItem('lead_submitted');

function validateField(el) {
  const errEl = el.getAttribute('aria-describedby') ? document.getElementById(el.getAttribute('aria-describedby')) : null;
  let msg = '';
  const val = (el.value || '').trim();
  if (el.required && !val) {
    msg = el.tagName === 'SELECT' ? 'Please choose a shelter type.' : 'This field is required.';
  } else if (el.name === 'phone' && val.replace(/\D/g, '').length < 10) {
    msg = 'Enter a 10-digit phone number.';
  } else if (el.name === 'zip' && !/^\d{5}$/.test(val)) {
    msg = 'Enter a 5-digit ZIP code.';
  }
  el.setCustomValidity(msg);
  el.classList.toggle('is-invalid', Boolean(msg));
  el.setAttribute('aria-invalid', String(Boolean(msg)));
  if (errEl) errEl.textContent = msg;
  return !msg;
}

document.querySelectorAll('form[name=quote]').forEach(form => {
  const pageUrl = form.querySelector('[name=page_url]');
  if (pageUrl) pageUrl.value = location.href;
  const fields = form.querySelectorAll('input[required], select[required]');
  fields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => { if (field.classList.contains('is-invalid')) validateField(field); });
    field.addEventListener('change', () => { if (field.classList.contains('is-invalid')) validateField(field); });
  });
  form.addEventListener('submit', event => {
    let firstInvalid = null;
    fields.forEach(field => {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      event.preventDefault();
      firstInvalid.focus();
      return;
    }
    sessionStorage.removeItem('lead_submitted');
    const response = form.querySelector('[name="g-recaptcha-response"]');
    if (response && response.value.trim()) sessionStorage.setItem('lead_submitted', '1');
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && !submitBtn.disabled) {
      submitBtn.dataset.origText = submitBtn.textContent;
      submitBtn.textContent = 'Sending request…';
      submitBtn.disabled = true;
    }
  });
});

if (document.body.dataset.page === 'thank-you' && sessionStorage.getItem('lead_submitted') === '1') {
  if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead');
  sessionStorage.removeItem('lead_submitted');
}

const menu = document.querySelector('details.menu');
if (menu) {
  const summary = menu.querySelector('summary');
  menu.addEventListener('click', event => { if (event.target.closest('nav a')) menu.open = false; });
  document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; if (summary) summary.focus(); }
  });
}

const heroActions = document.querySelector('.hero');
const sticky = document.querySelector('.sticky');
if (heroActions && sticky && 'IntersectionObserver' in window) {
  const links = sticky.querySelectorAll('a');
  new IntersectionObserver(entries => {
    const hidden = entries[0].isIntersecting;
    sticky.classList.toggle('is-hidden', hidden);
    sticky.setAttribute('aria-hidden', String(hidden));
    links.forEach(link => { if (hidden) link.setAttribute('tabindex', '-1'); else link.removeAttribute('tabindex'); });
  }).observe(heroActions);
}

const siteHeader = document.querySelector('header');
if (siteHeader) {
  const updateHeader = () => siteHeader.classList.toggle('is-compact', window.scrollY > 40);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
  siteHeader.querySelectorAll('nav a:not(.button)').forEach(link => {
    const url = new URL(link.href);
    if (!url.hash && url.pathname !== '/' && location.pathname.startsWith(url.pathname)) link.setAttribute('aria-current', 'page');
  });
}

const checkItems = document.querySelectorAll('.check-item');
const checkCounter = document.querySelector('.checklist-progress');
if (checkItems.length) {
  const updateCount = () => {
    const checked = document.querySelectorAll('.check-item[aria-checked="true"]').length;
    if (checkCounter) checkCounter.textContent = checked + ' of ' + checkItems.length + ' questions checked';
  };
  checkItems.forEach(button => button.addEventListener('click', () => {
    button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
    updateCount();
  }));
  updateCount();
}
document.querySelectorAll('.print-list').forEach(button => button.addEventListener('click', () => window.print()));
