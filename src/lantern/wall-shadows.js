const strength = (d, limit) => Math.max(0, Math.min(1, (1 - d / limit) * 2));
export function createWallShadows() {
  const marks = [...document.querySelectorAll('[data-wall-shadow]')].map((element) => ({ element }));
  return {
    measure() {
      for (const mark of marks) {
        const r = mark.element.getBoundingClientRect();
        Object.assign(mark, { left: r.left, top: r.top + window.scrollY, width: r.width, height: r.height });
      }
    },
    update(x, y, radius, active) {
      for (const { element, left, top, width, height } of marks) {
        const localX = x - left;
        const localY = y - top;
        const distance = Math.hypot(Math.max(0, -localX, localX - width), Math.max(0, -localY, localY - height));
        const reach = Math.min(215, radius * .62);
        if (!active || !(distance < reach)) {
          if (element.style.getPropertyValue('--shadow-strength') !== '0') element.style.setProperty('--shadow-strength', '0');
          continue;
        }
        element.style.setProperty('--shadow-x', localX.toFixed(1) + 'px');
        element.style.setProperty('--shadow-y', localY.toFixed(1) + 'px');
        element.style.setProperty('--shadow-radius', reach.toFixed(1) + 'px');
        element.style.setProperty('--shadow-strength', strength(distance, reach).toFixed(3));
      }
    },
    dispose() {
      for (const { element } of marks) {
        for (const property of ['--shadow-x', '--shadow-y', '--shadow-radius', '--shadow-strength']) element.style.removeProperty(property);
      }
    },
  };
}
