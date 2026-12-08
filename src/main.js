import './page/typography.js';
import './page/navigation-menu.js';
import './page/accessibility.js';
import './page/gallery.js';
import './page/research-cards.js';

function openLinkedManuscript(hash = location.hash) {
  const target = document.getElementById(hash.slice(1));
  if (!(target instanceof HTMLDetailsElement)) return;
  if (target.classList.contains('film-manuscript')) {
    const group = target.closest('.comic-support');
    if (group) group.open = true;
    target.open = true;
  } else if (target.classList.contains('comic-support')) {
    target.open = true;
  }
}
openLinkedManuscript();
window.addEventListener('hashchange', () => openLinkedManuscript());
document.querySelectorAll('[data-open-manuscript]').forEach(link => {
  link.addEventListener('click', () => openLinkedManuscript(link.hash));
});

const page = document.documentElement;
const revealPage = () => page.classList.remove('is-loading');

if (!page.classList.contains('lite-mode')) {
  const useStaticGallery = () => {
    page.classList.add('static-gallery');
    const gallery = document.querySelector('#gallery-passage');
    gallery?.setAttribute('aria-label', 'Artwork gallery');
    gallery?.setAttribute('aria-describedby', 'gallery-static-help');
    gallery?.removeAttribute('tabindex');
  };
  import('./immersive.js').then(({ startLanternExperience, initializeGalleryPassage }) => {
    const experience = startLanternExperience();
    if (!experience) {
      useStaticGallery();
      revealPage();
      return;
    }
    initializeGalleryPassage();
    experience.loaded.finally(revealPage);
    import.meta.hot?.dispose(experience.dispose);
  }).catch(() => {
    useStaticGallery();
    revealPage();
  });
} else {
  revealPage();
}
