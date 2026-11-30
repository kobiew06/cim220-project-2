const header = document.querySelector('.site-header');
const nav = header?.querySelector('nav');
const toggle = header?.querySelector('.nav-toggle');
if (nav && toggle) {
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = (open, restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (restoreFocus) toggle.focus({ preventScroll: true });
  };
  const preferences = header.querySelector('.site-accessibility');
  header.classList.add('has-mobile-menu');
  toggle.addEventListener('click', () => {
    if (preferences) preferences.open = false;
    setOpen(!isOpen());
  });
  preferences?.addEventListener('toggle', () => {
    if (preferences.open) setOpen(false);
  });
  nav.addEventListener('click', (event) => {
    if (isOpen() && event.target.closest('a')) setOpen(false, nav.contains(document.activeElement));
  });
  const closeOutside = (event) => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  };
  window.addEventListener('resize', () => {
    if (isOpen() && !toggle.getClientRects().length) setOpen(false);
  });
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen() || event.defaultPrevented) return;
    event.preventDefault();
    setOpen(false, true);
  });
}
