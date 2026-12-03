const rail = document.querySelector('#research-cards');
const controls = document.querySelector('.research-controls');

if (rail && controls) {
  const cards = [...rail.children];
  const previous = controls.querySelector('[data-research-step="-1"]');
  const next = controls.querySelector('[data-research-step="1"]');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const update = () => {
    const end = rail.scrollWidth - rail.clientWidth;
    previous.setAttribute('aria-disabled', rail.scrollLeft <= 2);
    next.setAttribute('aria-disabled', rail.scrollLeft >= end - 2);
  };
  const move = (step) => {
    const current = rail.scrollLeft;
    const end = rail.scrollWidth - rail.clientWidth;
    const start = cards[0].getBoundingClientRect().left;
    const points = cards.map((card) => Math.min(end, card.getBoundingClientRect().left - start));
    const target = step < 0
      ? points.findLast((point) => point < current - 2)
      : points.find((point) => point > current + 2);
    if (target == null) return;
    const instant = reduceMotion.matches || document.documentElement.classList.contains('lite-mode');
    rail.scrollTo({ left: target, behavior: instant ? 'instant' : 'smooth' });
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', update, { passive: true });
  rail.addEventListener('keydown', (event) => {
    if (event.target !== rail || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  new ResizeObserver(update).observe(rail);
  controls.hidden = false;
  update();
}
