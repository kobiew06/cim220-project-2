import { galleryGeometry, lanternLoopVelocity, loopModulo, loopOffset } from './gallery-motion.js';

const passage = document.querySelector('#gallery-passage');
const gallery = passage?.closest('[data-beam-gallery]');
const nav = gallery?.querySelector('.gallery-arrows');
const frames = [...(passage?.querySelectorAll('.gallery-frame') ?? [])];
const offsets = new WeakMap();
let setLantern = () => {};

export const getGalleryOffset = (figure) => offsets.get(figure) ?? 0;
export function setGalleryLantern(position) { setLantern(position); }

export function initializeGalleryPassage() {
  if (!nav || frames.length < 2) return;
  const previous = nav.querySelector('[data-wall-prev]');
  const next = nav.querySelector('[data-wall-next]');
  const toggle = nav.querySelector('[data-wall-toggle]');
  const output = nav.querySelector('.gallery-progress');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.querySelector('.art-viewer');
  const count = frames.length;
  const focusables = frames.map(frame => [...frame.querySelectorAll('button,a[href]')]);
  let phase = 0;
  let target = null;
  let targetIndex = null;
  let geometry;
  let glide = 55;
  let compact = false;
  let visible = false;
  let playing = !preference.matches;
  let lanternPosition = null;
  let frameRequest = 0;
  let lastTime = null;
  let resumeAt = 0;
  let center = -1;

  function setControls() {
    toggle.textContent = playing ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' gallery autoplay');
    output.setAttribute('aria-live', playing ? 'off' : 'polite');
  }
  function draw() {
    if (!geometry) return;
    let closest = 0;
    let distance = Infinity;
    frames.forEach((frame, i) => {
      const offset = loopOffset(geometry.centers[i], phase, geometry.period);
      if (Math.abs(offset) < distance) { distance = Math.abs(offset); closest = i; }
      offsets.set(frame, offset);
      frame.style.transform = 'translate3d(' + offset.toFixed(2) + 'px,0,0)';
    });
    if (center !== closest) {
      center = closest;
      output.textContent = [closest + 1, count].map(n => String(n).padStart(2, '0')).join(' / ');
      focusables.forEach((group, j) => group.forEach(el => { el.tabIndex = closest === j ? 0 : -1; }));
    }
  }
  function measure() {
    const widths = frames.map(frame => frame.offsetWidth);
    if (!widths.every(Boolean)) return;
    const width = passage.clientWidth;
    const anchor = Math.max(0, center);
    const offset = geometry ? loopOffset(geometry.centers[anchor], phase, geometry.period) : 0;
    compact = width < 720;
    glide = Math.min(72, Math.max(35, width * .052));
    geometry = galleryGeometry(widths, width);
    phase = geometry.centers[anchor] - offset;
    target = targetIndex = null;
    draw();
  }
  const reading = () => passage.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  function shouldRun() {
    if (!visible || document.hidden || dialog?.open) return false;
    if (!geometry) return false;
    if (lanternPosition !== null) return lanternLoopVelocity(lanternPosition) !== 0;
    return target !== null || (playing && !reading());
  }
  function sync() {
    if (shouldRun()) {
      if (!frameRequest) frameRequest = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      lastTime = null;
    }
  }
  function tick(now) {
    frameRequest = 0;
    if (!shouldRun()) { lastTime = null; return; }
    const elapsed = lastTime === null ? 0 : Math.min(.05, (now - lastTime) / 1000);
    lastTime = now;
    // Keep WebGL and page input responsive on high-refresh phones.
    if (elapsed && elapsed < .026 && compact) {
      lastTime -= elapsed * 1000;
      sync();
      return;
    }
    if (lanternPosition !== null) {
      phase += elapsed * glide * lanternLoopVelocity(lanternPosition);
    } else if (target !== null) {
      const diff = target - phase;
      if (Math.abs(diff) <= .65 || preference.matches) {
        phase = target;
        target = targetIndex = null;
      } else {
        phase += diff * (1 - Math.exp(-elapsed * 8));
      }
    } else if (now >= resumeAt && !reading()) {
      phase += elapsed * glide;
    }
    // Cap the floating-point phase even after a gallery is left open for days.
    if (target === null && Math.abs(phase) > geometry.period * 2) phase = loopModulo(phase, geometry.period);
    draw();
    sync();
  }
  function go(direction) {
    if (dialog?.open || !geometry) return;
    targetIndex = loopModulo((targetIndex ?? Math.max(0, center)) + direction, count);
    const offset = loopOffset(geometry.centers[targetIndex], phase, geometry.period);
    target = phase + offset;
    resumeAt = performance.now() + 2300;
    sync();
  }
  setLantern = (position) => {
    if (lanternPosition === position) return;
    if (position !== null) target = targetIndex = null;
    lanternPosition = position;
    sync();
  };

  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  toggle.addEventListener('click', () => {
    playing = !playing;
    resumeAt = 0;
    setControls();
    sync();
  });
  passage.addEventListener('keydown', (event) => {
    if (event.target !== passage || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(event.key === 'ArrowRight' ? 1 : -1);
  });
  dialog?.addEventListener('close', () => { resumeAt = performance.now() + 900; sync(); });
  passage.addEventListener('focusin', sync);
  passage.addEventListener('focusout', () => queueMicrotask(sync));
  document.addEventListener('visibilitychange', sync);
  preference.addEventListener('change', () => { playing = !preference.matches; setControls(); sync(); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .05 }).observe(passage);
  new ResizeObserver(measure).observe(passage);

  measure();
  passage.classList.add('is-loop-ready');
  nav.hidden = false;
  setControls();
}
