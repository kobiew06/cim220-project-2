import { getGalleryOffset } from '../page/gallery-passage.js';
import { galleryReadPoint, galleryArtworkLight } from './gallery-focus.js';

// Angles and placement belong to the wall. Only the beam coordinates change.
export function createGalleryReveal() {
  const wall = document.querySelector('[data-beam-gallery]');
  const passage = wall?.querySelector('#gallery-passage');
  const help = wall?.querySelector('[data-beam-help]');
  const toggle = wall?.querySelector('[data-gallery-show-all]');
  const frames = [...(wall?.querySelectorAll('.frame-recess') ?? [])]
    .map((frame) => ({ frame, figure: frame.closest('.gallery-frame'), img: frame.querySelector('img'), opacity: null }));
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
      // Follow the wall, not the artwork. The frames glide underneath this
      // stable light; a frame looping back never moves the lantern itself.
      return { x: track.left + track.width / 2, y, swayX: Math.min(36, track.width * .06), swayY: 12 };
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
        const opacity = galleryArtworkLight(distance, radius);
        if (entry.opacity !== opacity) {
          entry.opacity = opacity;
          entry.img.style.setProperty('--gallery-art-opacity', opacity);
        }
      }
    },
    dispose() {
      setEnabled(false);
      for (const { img } of frames) img.style.removeProperty('--gallery-art-opacity');
    },
  };
}
