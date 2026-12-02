/* ZEREOS compact launcher and independent service windows. */
(() => {
  'use strict';
  const nav = document.getElementById('toolNav');
  const topActions = document.querySelector('.top-actions');
  if (!nav || !topActions) return;
  nav.classList.add('compact-launcher');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'servicesMenuToggle';
  toggle.className = 'btn services-menu-toggle';
  toggle.textContent = '☷ الخدمات';
  toggle.setAttribute('aria-controls', 'toolNav');
  toggle.setAttribute('aria-expanded', 'false');
  topActions.insertBefore(toggle, topActions.firstChild);

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('.nav-item')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });

  const closeService = () => {
    const home = nav.querySelector('.nav-item[data-page="script"]');
    if (typeof window.showToolPage === 'function') window.showToolPage('script');
    else home?.click();
  };
  document.querySelectorAll('.z-page').forEach(page => {
    if (page.querySelector('.service-window-close')) return;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn service-window-close';
    close.textContent = '× إغلاق النافذة';
    close.setAttribute('aria-label', 'إغلاق نافذة الخدمة والعودة لمساحة العمل');
    close.addEventListener('click', closeService);
    page.insertBefore(close, page.firstChild);
    page.addEventListener('click', event => {
      if (event.target === page) closeService();
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      const openPage = [...document.querySelectorAll('.z-page')].find(page => !page.hidden && !page.classList.contains('hidden'));
      if (openPage) closeService();
    }
  });
})();
