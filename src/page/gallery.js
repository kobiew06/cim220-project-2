function linkLabel(element, label) {
  const arrow = document.createElement('span');
  arrow.className = 'text-arrow text-arrow--out';
  arrow.setAttribute('aria-hidden', 'true');
  element.replaceChildren(document.createTextNode(label + ' '), arrow);
}

const dialog = document.querySelector('.art-viewer');
const figures = [...document.querySelectorAll('[data-gallery-item]')];

if (dialog && figures.length && typeof dialog.showModal === 'function') {
  const fullImage = dialog.querySelector('.art-viewer-image');
  const title = dialog.querySelector('#art-viewer-title');
  const description = dialog.querySelector('.art-viewer-description');
  const credit = dialog.querySelector('.art-viewer-credit');
  const count = dialog.querySelector('.art-viewer-count');
  const source = dialog.querySelector('.art-viewer-source');
  let current = 0;
  let returnFocus;

  const show = (index) => {
    current = (index + figures.length) % figures.length;
    const figure = figures[current];
    const image = figure.querySelector('img');
    fullImage.src = image.currentSrc || image.src;
    fullImage.alt = image.alt;
    title.textContent = figure.dataset.title;
    description.textContent = figure.dataset.description;
    credit.textContent = figure.dataset.credit;
    count.textContent = current + 1 + ' / ' + figures.length;
    if (source) {
      source.hidden = !figure.dataset.source;
      source.href = figure.dataset.source ?? '#artwork';
      linkLabel(source, 'View at ' + figure.dataset.sourceLabel);
    }
  };

  figures.forEach((figure, index) => {
    const opener = document.createElement('button');
    opener.type = 'button';
    opener.className = 'gallery-opener';
    linkLabel(opener, 'View image');
    opener.setAttribute('aria-label', 'View ' + figure.dataset.title);
    opener.setAttribute('aria-haspopup', 'dialog');
    figure.querySelector('figcaption').append(opener);
    const open = () => {
      if (dialog.open) return;
      returnFocus = opener;
      show(index);
      dialog.showModal();
    };
    opener.addEventListener('click', open);
    const image = figure.querySelector('img');
    image.classList.add('gallery-clickable');
    const frame = figure.querySelector('.frame-recess') || image;
    frame.addEventListener('click', open);
  });

  const wall = document.querySelector('[data-beam-gallery]');
  const showAll = wall?.querySelector('[data-gallery-show-all]');
  showAll?.addEventListener('click', () => {
    const showing = wall.classList.toggle('show-gallery-all');
    showAll.setAttribute('aria-pressed', String(showing));
  });
  dialog.querySelector('[data-gallery-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-gallery-prev]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-gallery-next]').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }));
}
