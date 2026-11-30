// Velocity eases in from the inner edge so the lantern still feels easy to aim.
export function edgeVelocity(y, height) {
  if (!(height > 0)) return 0;
  const zone = Math.min(116, height * 0.18);
  const topInset = Math.min(48, zone * 0.65);
  const bottomInset = Math.min(24, zone * 0.65);
  const up = Math.max(0, Math.min(1, (zone - y) / (zone - topInset)));
  const down = Math.max(0, Math.min(1, (y - height + zone) / (zone - bottomInset)));
  return 720 * (down ** 1.7 - up ** 1.7);
}
