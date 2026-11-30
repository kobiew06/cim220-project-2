const page = document.documentElement;
const panel = document.querySelector('.site-accessibility');
const summary = panel?.querySelector('summary');
const brighter = panel?.querySelector('[data-cave-mode="brighter"]');
const lite = panel?.querySelector('[data-cave-mode="lite"]');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const gallery = document.querySelector('#gallery-passage');
const refreshKey = 'cim220-mode-reload';
const optionKey = (key) => 'cim220-' + key;
function save(key, value) {
  try {
    localStorage.setItem(optionKey(key), String(value));
    return true;
  } catch { return false; }
}

if (panel && summary && brighter && lite) {
  brighter.checked = page.classList.contains('brighter-view');
  lite.checked = page.classList.contains('lite-mode');
  if (lite.checked && gallery) {
    gallery.setAttribute('aria-label', 'Artwork gallery');
    gallery.setAttribute('aria-describedby', 'gallery-static-help');
    gallery.removeAttribute('tabindex');
  }

  brighter.addEventListener('change', () => {
    page.classList.toggle('brighter-view', brighter.checked);
    save('brighter', brighter.checked);
  });
  lite.addEventListener('change', () => {
    if (!save('lite', lite.checked)) {
      // Browsers that block storage still allow this choice via a URL value.
      const url = new URL(location.href);
      url.searchParams.set('lite', lite.checked ? '1' : '0');
      location.replace(url);
      return;
    }
    try { sessionStorage.setItem(refreshKey, '1'); } catch { /* optional focus restore */ }
    const url = new URL(location.href);
    if (url.searchParams.has('lite')) {
      url.searchParams.delete('lite');
      history.replaceState(null, '', url);
    }
    location.reload();
  });

  const closeOutside = (event) => {
    if (panel.open && !panel.contains(event.target)) panel.open = false;
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !panel.open) return;
    event.preventDefault();
    panel.open = false;
    summary.focus({ preventScroll: true });
  });
  try {
    if (sessionStorage.getItem(refreshKey)) {
      sessionStorage.removeItem(refreshKey);
      panel.open = true;
      lite.focus({ preventScroll: true });
    }
  } catch { /* focus remains in natural document order */ }
  motionPreference.addEventListener('change', () => {
    try {
      if (localStorage.getItem(optionKey('lite')) !== null || new URLSearchParams(location.search).has('lite')) return;
    } catch { /* system preference remains the default */ }
    location.reload();
  });
}
