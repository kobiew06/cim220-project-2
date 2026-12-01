// The wall's vertical travel follows the page, independently of the
// horizontal motion of the frames or any pointer-held lantern.
export function galleryReadPoint(track, scroll, viewportHeight) {
  if (!track || !(viewportHeight > 0)) return null;
  const y = scroll + viewportHeight * .43;
  const margin = Math.min(14, (track.bottom - track.top) * .05);
  if (y < track.top + margin || y > track.bottom - margin) return null;
  return y;
}

export function galleryArtworkLight(distance, radius) {
  const t = Math.max(0, Math.min(1, 1 - distance / radius));
  // Quantise opacity rather than repainting a gradient for each moving frame.
  return (18 + Math.round(14 * t * t * (3 - 2 * t))) / 32;
}
