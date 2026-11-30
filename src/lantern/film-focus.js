// Keep the automatic lantern by the screening, never in front of it.
export function filmLanternFocus(box, scroll, width, height) {
  if (!box || !(height > 0) || !(width > 0)) return null;
  const readingPoint = scroll + height * .43;
  if (readingPoint < box.top || readingPoint > box.bottom) return null;
  if (box.left >= 104) {
    return { x: box.left - 60, y: readingPoint, swayX: 7, swayY: 13 };
  }
  // The narrow mount has no side gutter. Float above its left corner.
  // If even that edge is offscreen, the screen is still composited in front.
  return { x: Math.min(box.left + 42, width * .28), y: box.top - 52, swayX: 7, swayY: 8 };
}
