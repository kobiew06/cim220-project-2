export const caveRevealStart = 0.56;
export const caveRevealEnd = 0.88;
export const caveTouchInertiaExponent = 1.25;

// Lenis applies the last touch direction to the inertial scroll at release.
export function caveSwipeSkipsReveal({ scroll, target, deltaY, velocity, isRelease, length }) {
  if (!(length > 0) || !(deltaY > 0)) return false;
  const end = Math.ceil(length * caveRevealEnd);
  const distance = isRelease ? Math.abs(velocity) ** caveTouchInertiaExponent : deltaY;
  return scroll < end && Math.max(scroll, target) + distance >= end;
}

export function desktopWheelStartsCave(deltaX, deltaY, zoom = false) {
  return !zoom && deltaY > 0 && deltaY > Math.abs(deltaX);
}
