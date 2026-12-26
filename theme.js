// Read the choice before the first paint on every page.
(() => {
  const key = 'bennett-mende-theme';
  const root = document.documentElement;
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  let toggle;

  function apply(night) {
    root.dataset.theme = night ? 'night' : 'sunset';
    chromeColor.content = night ? '#0c1c37' : '#fff0db';
    toggle?.setAttribute('aria-checked', String(night));
  }

  function restore() {
    try { apply(localStorage.getItem(key) === 'night'); }
    catch { apply(root.dataset.theme === 'night'); }
  }
  restore();
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });

  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'theme-toggle';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-label', root.lang === 'de' ? 'Nachtmodus' : 'Night mode');
    toggle.setAttribute('aria-checked', String(root.dataset.theme === 'night'));
    toggle.innerHTML = `
      <svg class="sun-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="4.6"/>
        <path d="M12 2v2.3M12 19.7V22M2 12h2.3M19.7 12H22M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5"
              fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
      </svg>
      <svg class="moon-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11 2.8a9.3 9.3 0 1 0 10.2 11.6.85.85 0 0 0-1.1-1 7 7 0 0 1-8.3-9.5.8.8 0 0 0-.8-1.1Z"/>
      </svg>`;
    document.querySelector('.dwg-header').append(toggle);
    toggle.addEventListener('click', () => {
      apply(root.dataset.theme !== 'night');
      try { localStorage.setItem(key, root.dataset.theme); }
      catch { /* The switch also works with browser storage disabled. */ }
    });
  });
})();
