import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { caveTouchInertiaExponent, caveTravelDirection, isVerticalTravel } from './cave-handoff.js';
import { caveRevealEnd, mobileLayout } from './scroll-mode.js';

const enterCaveLink = document.querySelector('.cave-controls a');
const entrance = document.querySelector('.cave-entrance');
const project = document.querySelector('#project');
const header = document.querySelector('.site-header');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let lenis;
const allowVirtualScroll = (gesture) => {
  const { event } = gesture;
  if (document.documentElement.classList.contains('is-loading')) return false;
  const touch = event.type.startsWith('touch');
  const eligible = touch
    ? mobileLayout.matches && (event.type === 'touchmove' || event.type === 'touchend')
    : event.type === 'wheel';
  const exempt = touch ? '[data-lenis-prevent], [data-lenis-prevent-touch]' : '[data-lenis-prevent], [data-lenis-prevent-wheel]';
  if (eligible && isVerticalTravel(gesture.deltaX, gesture.deltaY, event.ctrlKey) &&
      !event.target?.closest?.(exempt)) {
    const delta = event.type === 'touchend'
      ? Math.sign(gesture.deltaY) * Math.abs(lenis?.velocity ?? 0) ** caveTouchInertiaExponent
      : gesture.deltaY;
    if (requestCaveTravel(delta)) {
      if (event.cancelable) event.preventDefault();
      // Lenis must still see the touch lifecycle, but not apply this delta.
      gesture.deltaX = 0;
      gesture.deltaY = 0;
      return touch;
    }
  }
  if (!touch) return true;
  if (!mobileLayout.matches || entrance.hidden) return false;
  if (lenis?.isLocked || window.scrollY < Math.ceil(entrance.offsetHeight * caveRevealEnd)) return true;
  if (event.type !== 'touchend') return false;
  // Clear Lenis's touch state without applying its momentum below the cave.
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
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  lenis.resize();
  if (target === document.body && canTravel() && window.scrollY <= caveTravelBounds(window.scrollY).title) {
    playCaveTravel('out');
    return;
  }
  scrollTo(target === document.body ? 0 : target, {
    duration: reducedMotion.matches ? 0 : mobileLayout.matches ? 0.55 : 0.7,
    force: true,
  });
};
header.addEventListener('click', navigateToSection);

const enterCave = (event) => {
  if (!isPlainClick(event)) return;
  event.preventDefault();
  // Lenis also handles anchor clicks at window level.
  event.stopPropagation();
  if (lenis.isLocked) return;
  playCaveTravel('in');
};
enterCaveLink.addEventListener('click', enterCave);

function playCaveTravel(direction) {
  lenis.resize();
  // Do not focus the title: that draws its focus highlight for wheel/touch.
  const destination = direction === 'in' ? caveTravelBounds(window.scrollY).title : 0;
  scrollTo(destination, { duration: caveTravelDuration, lock: true });
}

function canTravel() {
  return lenis && !lenis.isLocked && !lenis.userData.siteNavigation && !reducedMotion.matches &&
    !entrance.hidden && !document.documentElement.classList.contains('is-loading');
}

function caveTravelBounds(scroll) {
  const length = entrance.offsetHeight;
  const caveEnd = Math.ceil(length * caveRevealEnd);
  const margin = parseFloat(getComputedStyle(project).scrollMarginTop) || 0;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const title = Math.max(caveEnd, project.getBoundingClientRect().top + scroll - margin - padding);
  return { caveEnd, title };
}

function requestCaveTravel(deltaY) {
  if (!canTravel()) return false;
  const scroll = window.scrollY;
  // Keep normal scrolling in the rest of the page, including the gallery.
  if (scroll > entrance.offsetHeight + window.innerHeight) return false;
  const direction = caveTravelDirection({ scroll, deltaY, ...caveTravelBounds(scroll) });
  if (!direction) return false;
  playCaveTravel(direction);
  return true;
}

const startEntranceWithKey = (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      event.target?.closest?.('a,button,input,textarea,select,summary,[contenteditable]')) return;
  const step = { ArrowDown: 40, ArrowUp: -40, PageDown: window.innerHeight, PageUp: -window.innerHeight };
  const delta = event.key === ' ' ? window.innerHeight * (event.shiftKey ? -1 : 1) : step[event.key];
  if (!delta) return;
  if (lenis.isLocked || requestCaveTravel(delta)) event.preventDefault();
};
window.addEventListener('keydown', startEntranceWithKey);

function scrollTo(target, { duration, lock = false, force = false } = {}) {
  lenis.scrollTo(target, {
    duration,
    immediate: duration === 0,
    force,
    easing: duration === undefined ? undefined : gsap.parseEase('sine.inOut'),
    lock,
    userData: { siteNavigation: true },
  });
}

export function nudgeLanternScroll(delta) {
  if (!Number.isFinite(delta) || Math.abs(delta) < 1 || lenis.isLocked) return false;
  if (requestCaveTravel(delta)) return true;
  const current = lenis.actualScroll;
  const destination = Math.max(0, Math.min(lenis.limit, Math.round(current + delta)));
  if (destination === current) return false;
  lenis.scrollTo(destination, { immediate: true, userData: { siteNavigation: true } });
  return true;
}

const trackCaveBoundary = () => {
  const scroll = window.scrollY;
  const before = previousScroll;
  previousScroll = scroll;
  if (scroll === before || !canTravel()) return;
  // Catch native momentum/scrollbar travel when there is no cancelable
  // wheel or touch event at the title boundary.
  if (Math.min(scroll, before) > entrance.offsetHeight) return;
  const { title, caveEnd } = caveTravelBounds(scroll);
  if (scroll < before && scroll > 1 && before >= title - 1 && scroll < title - 1) playCaveTravel('out');
  else if (scroll > before && scroll < caveEnd && before <= 1) playCaveTravel('in');
};
window.addEventListener('scroll', trackCaveBoundary, { passive: true });

// Update scrolling before the camera and lantern render on each frame.
const tick = (seconds) => lenis.raf(seconds * 1000);
gsap.ticker.add(tick, false, true);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    gsap.ticker.remove(tick);
    mobileLayout.removeEventListener('change', configure);
    header.removeEventListener('click', navigateToSection);
    enterCaveLink.removeEventListener('click', enterCave);
    window.removeEventListener('scroll', trackCaveBoundary);
    window.removeEventListener('keydown', startEntranceWithKey);
    lenis.destroy();
  });
}
