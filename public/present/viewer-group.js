const find = (id) => document.getElementById(id);
const slide = find('slide');
const message = find('message');
const controls = find('controls');
const prev = find('prev');
const next = find('next');
const fullscreen = find('fullscreen');
const count = find('count');
const title = find('slide-title');
const accessible = find('accessible-slide');
const links = find('slide-links');
let deck = [];
let current = 0;
let turn = 0;
const manifestURL = new URL('./deck-group.json?edition=group-presenters-20261208', import.meta.url);
const siteDir = new URL('../', manifestURL);
const imageCache = new Map();

function sourceURL(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    // Keep same-site images only. The /present form in the manifest also
    // works when hosted under a repository base path.
    const corrected = value.startsWith('/present/') ? value.slice(9) : value;
    const url = new URL(corrected, manifestURL);
    url.search = manifestURL.search;
    return url.origin === manifestURL.origin && url.pathname.startsWith(new URL('./', manifestURL).pathname) ? url : null;
  } catch { return null; }
}

function linkURL(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const moviePath = value.startsWith('/#') ? value.slice(1) : value;
    const url = new URL(moviePath, moviePath.startsWith('#') ? siteDir : manifestURL);
    return ['https:', 'http:'].includes(url.protocol) ? url : null;
  } catch { return null; }
}

function fromHash() {
  const match = location.hash.match(/^#slide-([1-9]\d*)$/);
  return match ? Number(match[1]) - 1 : 0;
}

function preload(index) {
  const src = deck[index]?.src;
  if (!src) return null;
  const key = src.href;
  if (!imageCache.has(key)) {
    const image = new Image();
    image.src = key;
    imageCache.set(key, image);
    if (imageCache.size > 6) imageCache.delete(imageCache.keys().next().value);
  }
  return imageCache.get(key);
}

function updateLinks(items) {
  links.replaceChildren();
  for (const item of items ?? []) {
    const url = linkURL(item?.url);
    const label = typeof item?.label === 'string' ? item.label.trim() : '';
    if (!url || !label) continue;
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = url.href;
    link.textContent = label;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    li.append(link);
    links.append(li);
  }
  links.hidden = !links.childElementCount;
}

async function show(index, updateHash = true) {
  current = Math.max(0, Math.min(index, deck.length - 1));
  const selected = deck[current];
  const run = ++turn;
  if (updateHash) history.replaceState(null, '', '#slide-' + (current + 1));
  prev.disabled = current === 0;
  next.disabled = current === deck.length - 1;
  count.textContent = 'Slide ' + (current + 1) + ' of ' + deck.length;
  title.textContent = selected.title;
  accessible.textContent = selected.alt || selected.title;
  updateLinks(selected.links);
  find('speaker-cue').textContent = selected.cue;
  find('cue-panel').hidden = !selected.cue;
  slide.hidden = true;
  message.hidden = false;
  message.textContent = 'Loading slide…';
  const candidate = preload(current);
  try {
    await candidate.decode();
    if (run !== turn) return;
    slide.src = selected.src.href;
    slide.alt = selected.alt || selected.title;
    slide.hidden = false;
    message.hidden = true;
  } catch {
    if (run !== turn) return;
    message.textContent = 'This slide image could not be loaded. You can still download the PDF.';
  }
  preload(current + 1);
  preload(current - 1);
}

prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
window.addEventListener('hashchange', () => deck.length && show(fromHash(), false));

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input,textarea,select'))) return;
  if (!deck.length) return;
  let dest;
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key)) dest = current + 1;
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) dest = current - 1;
  if (event.key === 'Home') dest = 0;
  if (event.key === 'End') dest = deck.length - 1;
  if (dest === undefined) return;
  event.preventDefault();
  if (dest >= 0 && dest < deck.length && dest !== current) show(dest);
});

if (document.documentElement.requestFullscreen && document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* Continue in normal window mode when blocked. */ }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  });
}

try {
  const response = await fetch(manifestURL);
  if (!response.ok) throw new Error('Deck unavailable');
  const document = await response.json();
  if (!Array.isArray(document?.slides) || !document.slides.length) throw new Error('No slides');
  deck = document.slides.map((entry, i) => ({
    src: sourceURL(entry?.src),
    title: typeof entry?.title === 'string' ? entry.title.trim() : 'Slide ' + (i + 1),
    alt: typeof entry?.alt === 'string' ? entry.alt : '',
    cue: typeof entry?.cue === 'string' ? entry.cue : '',
    links: Array.isArray(entry?.links) ? entry.links : [],
  }));
  controls.hidden = false;
  show(fromHash(), false);
} catch {
  message.textContent = 'The slides could not be loaded. You can still download the PDF.';
}
