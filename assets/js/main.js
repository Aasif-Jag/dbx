const nav = document.querySelector('.nav');
const burger = nav.querySelector('.nav__burger');
const desktop = nav.querySelector('.nav__dropdown');
const desktopButton = desktop.querySelector('button');
const mobileButton = nav.querySelector('.nav__mobile-dropdown-btn');

let hoverOpened = false;
function setDesktop(open) {
  hoverOpened = false;
  desktopButton.setAttribute('aria-expanded', String(open));
  desktop.classList.toggle('is-open', open);
}

function setMobileProgrammes(open) {
  mobileButton.setAttribute('aria-expanded', String(open));
  mobileButton.classList.toggle('is-open', open);
  mobileButton.nextElementSibling.classList.toggle('is-open', open);
}

function setMobile(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  burger.classList.toggle('is-open', open);
  nav.classList.toggle('nav--open', open);
  if (!open) setMobileProgrammes(false);
}

burger.addEventListener('click', () => setMobile(!nav.classList.contains('nav--open')));
mobileButton.addEventListener('click', () => setMobileProgrammes(!mobileButton.classList.contains('is-open')));
desktopButton.addEventListener('click', event => {
  setDesktop(!desktop.classList.contains('is-open') || (event.detail > 0 && hoverOpened));
});
desktop.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse' && !desktop.classList.contains('is-open')) {
    setDesktop(true);
    hoverOpened = true;
  }
});
desktop.addEventListener('pointerleave', () => {
  if (!desktop.contains(document.activeElement)) setDesktop(false);
});
desktop.addEventListener('focusout', event => {
  if (!desktop.contains(event.relatedTarget)) setDesktop(false);
});
document.addEventListener('click', event => {
  if (!desktop.contains(event.target)) setDesktop(false);
  if (!nav.contains(event.target) || event.target.closest('.nav__mobile a')) setMobile(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('nav--open')) {
    setMobile(false);
    burger.focus();
  } else if (desktop.classList.contains('is-open')) {
    setDesktop(false);
    desktopButton.focus();
  }
});
matchMedia('(max-width: 1024px)').addEventListener('change', () => {
  setMobile(false);
  setDesktop(false);
});

// Carry only the campaign code through the enquiry journey.
const campaign = new URLSearchParams(location.search).get('utm_campaign');
if (campaign && /^[a-z0-9_-]{1,80}$/i.test(campaign)) {
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    url.searchParams.set('utm_campaign', campaign);
    link.href = url.href;
  });
}
