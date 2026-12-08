import filmConfig from './film.config.json';

const raw = import.meta.env.VITE_CAVE_FILM_URL || filmConfig.youtubeUrl || '';
let id = '';
try {
  const url = new URL(raw);
  if (url.protocol === 'https:') {
    if (url.hostname === 'youtu.be') {
      id = url.pathname.split('/')[1] || '';
    } else if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') || '' : '';
    }
  }
} catch { /* Without a configured URL the presentation note stays visible. */ }

if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
  const player = document.querySelector('[data-film-player]');
  const link = document.querySelector('[data-film-link]');
  const note = document.querySelector('[data-film-note]');
  const disclosure = player?.closest('details');
  if (player && link && note && disclosure) {
    link.href = `https://www.youtube.com/watch?v=${id}`;
    link.hidden = false;
    note.hidden = true;
    const syncPlayer = () => {
      if (!disclosure.open) {
        // A hidden iframe can keep playing. Removing it also ends playback.
        player.replaceChildren();
        player.hidden = true;
        return;
      }
      if (player.firstElementChild) return;
      const frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0';
      frame.title = 'The Cave: 59-second film proof of concept';
      frame.loading = 'lazy';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      player.append(frame);
      player.hidden = false;
    };
    disclosure.addEventListener('toggle', syncPlayer);
    syncPlayer();
  }
}


for (const player of document.querySelectorAll('[data-screening-video]')) {
  const videoId = player.dataset.screeningVideo;
  const control = player.querySelector('button');
  if (!control || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) continue;
  control.hidden = false;
  control.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&playsinline=1&rel=0';
    frame.title = player.dataset.screeningTitle;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
    frame.focus({ preventScroll: true });
  }, { once: true });
}
