import './page/typography.js';
import './page/navigation-menu.js';
import './page/accessibility.js';
import './page/gallery.js';
import './page/research-cards.js';

function openLinkedManuscript() {
  const manuscript = document.getElementById(location.hash.slice(1));
  if (manuscript instanceof HTMLDetailsElement && manuscript.classList.contains('film-manuscript')) {
    manuscript.open = true;
  }
}
openLinkedManuscript();
window.addEventListener('hashchange', openLinkedManuscript);
document.querySelectorAll('[data-open-manuscript]').forEach(link => {
  link.addEventListener('click', () => {
    const manuscript = document.getElementById(link.hash.slice(1));
    if (manuscript instanceof HTMLDetailsElement) manuscript.open = true;
  });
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
