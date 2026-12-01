export const caveRevealStart = 0.56;
export const caveRevealEnd = 0.88;
export const caveTouchInertiaExponent = 1.25;

export function caveTravelDirection({ scroll, deltaY, caveEnd, title }) {
  if (!(caveEnd > 0) || !(title >= caveEnd)) return null;
  if (deltaY > 0 && scroll < caveEnd) return 'in';
  if (deltaY < 0 && scroll > 1 && (scroll <= title + 1 || scroll + deltaY <= title + 1)) return 'out';
  return null;
}

export function isVerticalTravel(deltaX, deltaY, zoom = false) {
  return !zoom && Math.abs(deltaY) > Math.abs(deltaX);
}
