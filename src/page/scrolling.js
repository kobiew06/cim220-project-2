import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { caveSwipeSkipsReveal, caveTouchInertiaExponent, desktopWheelStartsCave } from './cave-handoff.js';
import { caveRevealStart, caveRevealEnd, mobileLayout } from './scroll-mode.js';

const enterCaveLink = document.querySelector('.cave-controls a');
const entrance = document.querySelector('.cave-entrance');
const project = document.querySelector('#project');
const header = document.querySelector('.site-header');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let lenis;
let desktopEntranceStarted = false;
const allowVirtualScroll = (gesture) => {
  const { event } = gesture;
  if (document.documentElement.classList.contains('is-loading')) return false;
  if (event.type === 'wheel' &&
    desktopWheelStartsCave(gesture.deltaX, gesture.deltaY, event.ctrlKey) &&
    !event.target?.closest?.('[data-lenis-prevent], [data-lenis-prevent-wheel]') &&
    startDesktopEntrance()) {
    if (event.cancelable) event.preventDefault();
    return false;
  }
  if (!event.type.startsWith('touch')) return true;
  if (!mobileLayout.matches || entrance.hidden) return false;
  // Use the original touch easing in the 3D tunnel. The content and
  // gallery below it still use native vertical scrolling.
  if (lenis?.isLocked) return true;
  const length = entrance.offsetHeight;
  const end = Math.ceil(length * caveRevealEnd);
  if (window.scrollY < end) {
    const skipped = lenis && !lenis.userData.siteNavigation &&
      (event.type === 'touchmove' || event.type === 'touchend') &&
      !event.target?.closest?.('[data-lenis-prevent], [data-lenis-prevent-touch]') &&
      caveSwipeSkipsReveal({
        scroll: window.scrollY, target: lenis.targetScroll, deltaY: gesture.deltaY,
        velocity: lenis.velocity, isRelease: event.type === 'touchend', length,
      });
    if (skipped) {
      // Take over before a single swipe can jump past the entire title
      // transition. Zeroing the gesture keeps Lenis's touch state in sync.
      if (event.cancelable) event.preventDefault();
      gesture.deltaX = 0;
      gesture.deltaY = 0;
      completeCaveReveal(end);
    }
    return true;
  }
  if (event.type !== 'touchend') return false;
  // Clear Lenis's touch state, without applying momentum to the page.
  gesture.deltaX = 0;
  gesture.deltaY = 0;
  return true;
};
const configure = () => {
  lenis?.destroy();
  lenis = new Lenis({
    lerp: 0.12,
    // Keep wheel/trackpad native. Touch synchronisation is scoped above.
    smoothWheel: false,
    virtualScroll: allowVirtualScroll,
    syncTouch: mobileLayout.matches,
    syncTouchLerp: 0.13,
    touchInertiaExponent: caveTouchInertiaExponent,
    anchors: true,
    autoRaf: false,
    respectReducedMotion: false,
  });
  enterCaveLink.hidden = !mobileLayout.matches;
};
configure();
mobileLayout.addEventListener('change', configure);

const caveTravelDuration = 3.5;
const caveRevealDuration = 1.3;
let previousScroll = window.scrollY;

const isPlainClick = (event) => event.button === 0
  && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

const navigateToSection = (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !isPlainClick(event)) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  if (lenis.isLocked) return;
  lenis.resize();
  scrollTo(target, { duration: mobileLayout.matches ? 0.55 : undefined });
};
header.addEventListener('click', navigateToSection);

const enterCave = (event) => {
  if (!isPlainClick(event)) return;
  event.preventDefault();
  // Lenis also handles anchor clicks at window level.
  event.stopPropagation();
  if (lenis.isLocked) return;
  travelToTitle();
};
enterCaveLink.addEventListener('click', enterCave);

function travelToTitle() {
  scrollTo(project, {
    duration: caveTravelDuration,
    lock: true,
    onComplete: () => project.querySelector('h1').focus({ preventScroll: true }),
  });
}

function startDesktopEntrance() {
  if (desktopEntranceStarted || mobileLayout.matches || reducedMotion.matches ||
      entrance.hidden || document.documentElement.classList.contains('is-loading') ||
      !lenis || lenis.isLocked || lenis.userData.siteNavigation ||
      window.scrollY >= Math.ceil(entrance.offsetHeight * caveRevealEnd)) return false;
  desktopEntranceStarted = true;
  travelToTitle();
  return true;
}

const startEntranceWithKey = (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !['ArrowDown', 'PageDown', ' '].includes(event.key) ||
      event.target?.closest?.('a,button,input,textarea,select,summary,[contenteditable]')) return;
  if (startDesktopEntrance()) event.preventDefault();
};
window.addEventListener('keydown', startEntranceWithKey);

function scrollTo(target, { duration, lock = false, onComplete } = {}) {
  lenis.scrollTo(target, {
    duration,
    easing: duration === undefined ? undefined : gsap.parseEase('sine.inOut'),
    lock,
    onComplete,
    userData: { siteNavigation: true },
  });
}

export function nudgeLanternScroll(delta) {
  if (!Number.isFinite(delta) || Math.abs(delta) < 1 || lenis.isLocked) return false;
  const current = lenis.actualScroll;
  const destination = Math.max(0, Math.min(lenis.limit, Math.round(current + delta)));
  if (destination === current) return false;
  lenis.scrollTo(destination, { immediate: true, userData: { siteNavigation: true } });
  return true;
}

const finishCaveReveal = () => {
  const current = window.scrollY;
  const forward = current > previousScroll;
  previousScroll = current;
  if (!forward || entrance.hidden || lenis.userData.siteNavigation) return;
  const length = entrance.offsetHeight;
  const end = Math.ceil(length * caveRevealEnd);
  if (current <= length * caveRevealStart || current >= end) return;
  completeCaveReveal(end);
};
function completeCaveReveal(end) {
  if (lenis.isLocked) return;
  lenis.resize();
  scrollTo(end, { duration: caveRevealDuration, lock: true });
}
window.addEventListener('scroll', finishCaveReveal, { passive: true });

// Update scrolling before the camera and lantern render on each frame.
const tick = (seconds) => lenis.raf(seconds * 1000);
gsap.ticker.add(tick, false, true);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(tick);
    mobileLayout.removeEventListener('change', configure);
    header.removeEventListener('click', navigateToSection);
    enterCaveLink.removeEventListener('click', enterCave);
    window.removeEventListener('scroll', finishCaveReveal);
    window.removeEventListener('keydown', startEntranceWithKey);
    lenis.destroy();
  });
}
