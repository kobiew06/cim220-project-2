document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
  const rel = e.key === 'ArrowLeft' ? 'prev' : e.key === 'ArrowRight' ? 'next' : '';
  if (!rel) return;
  const link = document.querySelector('nav a[rel="' + rel + '"]');
  if (link) { e.preventDefault(); location.assign(link.href); }
});
