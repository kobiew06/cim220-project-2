// The wall's vertical travel follows the page, independently of the
// horizontal motion of the frames or any pointer-held lantern.
export function galleryReadPoint(track, scroll, viewportHeight) {
  if (!track || !(viewportHeight > 0)) return null;
  const y = scroll + viewportHeight * .43;
  const margin = Math.min(14, (track.bottom - track.top) * .05);
  if (y < track.top + margin || y > track.bottom - margin) return null;
  return y;
}
