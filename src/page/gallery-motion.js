export const loopModulo = (value, period) => ((value % period) + period) % period;

export function galleryGeometry(widths, viewport) {
  const widest = Math.max(...widths);
  const total = widths.reduce((sum, value) => sum + value, 0);
  // A recycled frame must be entirely clear of the viewport on both sides.
  const gap = Math.max(Math.max(34, Math.min(88, viewport * .062)),
    (viewport + widest + 80 - total) / widths.length);
  let position = 0;
  const centers = widths.map((width, i) => {
    if (i) position += (widths[i - 1] + width) / 2 + gap;
    return position;
  });
  return { centers, period: total + gap * widths.length };
}

export function loopOffset(center, phase, period) {
  return loopModulo(center - phase + period / 2, period) - period / 2;
}

export function lanternLoopVelocity(position) {
  if (position === null) return 1;
  const signed = Math.max(-1, Math.min(1, position * 2 - 1));
  const edge = Math.max(0, (Math.abs(signed) - .28) / .72);
  return Math.sign(signed) * edge * 2.15;
}
