const titleClearance = 24;

export function measureLanternStops(elements, size, scroll, viewportWidth) {
  const modelRadius = size * .85;
  return elements.map((element) => {
    const isImage = element.tagName === 'IMG';
    const isGroup = element.dataset.lanternStop === 'group';
    let rect;
    if (isImage || isGroup) {
      rect = element.getBoundingClientRect();
    } else {
      const range = document.createRange();
      range.selectNodeContents(element);
      rect = range.getBoundingClientRect();
    }

    const inset = Math.min(56, viewportWidth * .12);
    const center = Math.max(inset, Math.min(viewportWidth - inset, rect.left + rect.width / 2));
    const room = Math.min(center - inset, viewportWidth - inset - center);
    const reachX = isImage || isGroup ? rect.width * .36 : rect.width / 2 + modelRadius + titleClearance;
    const reachY = rect.height * (isImage || isGroup ? .27 : .24);
    return {
      x: center,
      y: rect.top + scroll + rect.height / 2,
      radiusX: Math.max(0, Math.min(reachX, room)),
      radiusY: Math.min(112, reachY),
      size,
      eligible: rect.width > 1 && rect.height > 1,
    };
  });
}

export function findNearestStop(bounds, activeIndex, { scroll, height, mainTop, maxScroll, immediate }) {
  const focus = scroll + height * .42;
  const distance = (index) => Math.abs(bounds[index].y - focus);
  const valid = bounds.flatMap((spot, i) => spot.eligible !== false ? [i] : []);
  if (!valid.length) return null;
  const inView = (index) => bounds[index].y >= scroll + 55 && bounds[index].y <= scroll + height - 48;
  const visible = valid.filter(inView);
  const candidates = visible.length ? visible : valid;
  const atTop = scroll <= mainTop + 2;
  const atBottom = maxScroll > 2 && scroll >= maxScroll - 2;
  const nearest = atTop ? valid[0] : atBottom ? candidates.at(-1)
    : candidates.reduce((best, index) => distance(index) < distance(best) ? index : best);
  if (!valid.includes(activeIndex) || immediate) return nearest;
  if (nearest === activeIndex) return null;
  // Close stops need less hysteresis than distant section changes.
  const separation = Math.abs(bounds[nearest].y - bounds[activeIndex].y);
  const switchMargin = Math.min(47, separation * .26);
  if (atTop || atBottom || !inView(activeIndex) || distance(nearest) + switchMargin < distance(activeIndex)) return nearest;
  return null;
}
