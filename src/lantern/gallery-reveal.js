import { getGalleryOffset } from '../page/gallery-passage.js';
import { galleryReadPoint } from './gallery-focus.js';

// Angles and placement belong to the wall. Only the beam coordinates change.
export function createGalleryReveal() {
  const wall = document.querySelector('[data-beam-gallery]');
  const passage = wall?.querySelector('#gallery-passage');
  const help = wall?.querySelector('[data-beam-help]');
  const toggle = wall?.querySelector('[data-gallery-show-all]');
  const frames = [...(wall?.querySelectorAll('.frame-recess') ?? [])]
    .map((frame) => ({ frame, figure: frame.closest('.gallery-frame'), img: frame.querySelector('img'), lit: false }));
  let enabled = false;
  let track;
  const setEnabled = (active) => {
    if (!wall || active === enabled) return;
    enabled = active;
    wall.classList.toggle('beam-enabled', active);
    if (help) help.hidden = !active;
    if (toggle) toggle.hidden = !active;
  };

  return {
    measure() {
      const scroll = window.scrollY;
      const r = passage?.getBoundingClientRect();
      if (r) track = { top: r.top + scroll, bottom: r.bottom + scroll, left: r.left, width: r.width };
      for (const entry of frames) {
        const rect = entry.img.getBoundingClientRect();
        Object.assign(entry, { left: rect.left - getGalleryOffset(entry.figure), top: rect.top + scroll, width: rect.width, height: rect.height });
      }
    },
    getFocus(scroll, height) {
      const y = galleryReadPoint(track, scroll, height);
      if (y === null) return null;
      const center = track.left + track.width / 2;
      let weightedX = 0;
      let sum = 0;
      for (const frame of frames) {
        const x = frame.left + getGalleryOffset(frame.figure) + frame.width / 2;
        const distance = Math.abs(x - center);
        if (!Number.isFinite(x) || distance > track.width * .56) continue;
        const weight = 1 / Math.max(30, distance);
        weightedX += x * weight;
        sum += weight;
      }
      return { x: sum ? weightedX / sum : center, y };
    },
    getHeldPosition(x, documentY) {
      if (!track || documentY < track.top || documentY > track.bottom) return null;
      return Math.max(0, Math.min(1, (x - track.left) / track.width));
    },
    update(x, docY, lanternRadius, active) {
      setEnabled(active);
      if (!enabled || wall.classList.contains('show-gallery-all')) return;
      const radius = Math.min(240, Math.max(122, lanternRadius * .63));
      for (const entry of frames) {
        const px = x - entry.left - getGalleryOffset(entry.figure);
        const py = docY - entry.top;
        const distance = Math.hypot(Math.max(0, -px, px - entry.width), Math.max(0, -py, py - entry.height));
        const lit = distance < radius;
        if (lit !== entry.lit) {
          entry.lit = lit;
          entry.frame.classList.toggle('frame-in-light', lit);
        }
        if (!lit) continue;
        entry.frame.style.setProperty('--frame-light-radius', radius.toFixed(1) + 'px');
        entry.frame.style.setProperty('--frame-light-x', px.toFixed(1) + 'px');
        entry.frame.style.setProperty('--frame-light-y', py.toFixed(1) + 'px');
      }
    },
    dispose() {
      setEnabled(false);
      for (const { frame } of frames) {
        frame.classList.remove('frame-in-light');
        for (const prop of ['--frame-light-radius', '--frame-light-x', '--frame-light-y']) frame.style.removeProperty(prop);
      }
    },
  };
}
