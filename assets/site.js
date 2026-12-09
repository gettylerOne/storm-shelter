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
document.querySelectorAll('form[name=quote]').forEach(form => {
  form.querySelector('[name=page_url]').value = location.href;
  form.addEventListener('submit', () => {
    sessionStorage.removeItem('lead_submitted');
    const response = form.querySelector('[name="g-recaptcha-response"]');
    if (response && response.value.trim()) sessionStorage.setItem('lead_submitted', '1');
  });
});
if (document.body.dataset.page === 'thank-you' && sessionStorage.getItem('lead_submitted') === '1') { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead'); sessionStorage.removeItem('lead_submitted'); }

const menu = document.querySelector('details.menu');
if (menu) {
  menu.addEventListener('click', event => { if (event.target.closest('nav a')) menu.open = false; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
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

// Leave native constraint validation in charge of the message and focus.
document.querySelectorAll('form[name=quote] [name=zip]').forEach(zip => {
  const update = () => {
    zip.classList.toggle('is-invalid', !zip.validity.valid);
    zip.setAttribute('aria-invalid', String(!zip.validity.valid));
  };
  zip.addEventListener('blur', update);
  zip.addEventListener('invalid', update);
  zip.addEventListener('input', () => { if (zip.classList.contains('is-invalid')) update(); });
});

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

document.querySelectorAll('.check-item').forEach(button => button.addEventListener('click', () => button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'))));
document.querySelectorAll('.print-list').forEach(button => button.addEventListener('click', () => window.print()));
