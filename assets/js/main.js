/* ============================================================
   DBX London — main.js
   Global scripts loaded on every page.
   ============================================================ */

/* ─── MOBILE NAV TOGGLE ───────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  const nav    = document.querySelector('.nav');
  const burger = document.querySelector('.nav__burger');

  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav--open');
    burger.classList.toggle('is-open', isOpen);
    burger.setAttribute('aria-expanded', isOpen);
  });

  document.querySelectorAll('.nav__mobile-links a, .nav__mobile-sub a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('nav--open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ─── MOBILE NAV DROPDOWN TOGGLE ───────────────────────── */
  document.querySelectorAll('.nav__mobile-dropdown-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const sub    = btn.nextElementSibling;
      const isOpen = btn.classList.toggle('is-open');
      sub.classList.toggle('is-open', isOpen);
    });
  });

  /* ─── FAQ ACCORDION ─────────────────────────────────────── */
  document.querySelectorAll('.faq-item__q').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer   = btn.nextElementSibling;
      const isOpen   = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', !isOpen);
      answer.classList.toggle('is-open', !isOpen);
    });
  });
});
