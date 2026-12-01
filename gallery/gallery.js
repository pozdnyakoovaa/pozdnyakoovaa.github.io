// Data and styles are scoped to the existing gallery mount; no case hydration.
const response = await fetch(new URL('./gallery-layout.json?v=adbc4dbb8d8b', import.meta.url));
if (!response.ok) throw new Error(`Gallery layout unavailable (${response.status})`);
const layout = await response.json();
const mounts = document.querySelectorAll('.gallery-content[data-gallery-mount]');
if (mounts.length !== 1) throw new Error('Expected one gallery mount');
if (layout.slots.length !== 16 || new Set(layout.slots.map(slot => slot.key)).size !== 16) {
  throw new Error('Expected 16 unique gallery slots');
}
const canvas = document.createElement('div');
canvas.className = 'gallery-canvas';
canvas.dataset.figmaNode = layout.source.node;
canvas.style.aspectRatio = `${layout.canvas.width} / ${layout.canvas.height}`;
const captions = [];
const localize = [];
const language = () => document.documentElement.lang.startsWith('en') ? 'en' : 'ru';
const text = pair => pair[language()];
const url = path => new URL(path, import.meta.url).href;
const ui = {
  next: { ru: 'Следующий кадр', en: 'Next image' },
  choose: { ru: 'Показать кадр', en: 'Show image' },
  slide: { ru: 'Кадр', en: 'Image' },
  slider: { ru: 'Слайдер изображений', en: 'Image slideshow' },
  error: { ru: 'Не удалось загрузить медиа. Попробуйте ещё раз.', en: 'Could not load media. Please try again.' },
};
function image(asset, slot, lazy = true) {
  const img = document.createElement('img');
  img.className = 'gallery-media';
  img.width = asset.width;
  img.height = asset.height;
  img.loading = lazy ? 'lazy' : 'eager';
  img.decoding = 'async';
  img.draggable = false;
  img.src = url(asset.src);
  localize.push(() => { img.alt = text(asset.alt || slot.media.alt); });
  return img;
}
function statusNode(frame) {
  const status = document.createElement('span');
  status.className = 'gallery-status';
  status.setAttribute('role', 'status');
  frame.append(status);
  return status;
}
function mountSlider(frame, slot) {
  const slides = slot.media.slides;
  if (slides.length < 2) throw new Error(`Gallery slider needs at least two images: ${slot.key}`);
  frame.setAttribute('role', 'group');
  const surface = document.createElement('button');
  surface.type = 'button';
  surface.className = 'gallery-slider-surface';
  const photos = slides.map((slide, i) => {
    const img = image(slide, slot);
    img.classList.toggle('gallery-active', i === 0);
    img.setAttribute('aria-hidden', String(i !== 0));
    surface.append(img);
    return img;
  });
  const dots = document.createElement('div');
  dots.className = 'gallery-dots';
  const buttons = slides.map((_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gallery-dot';
    button.setAttribute('aria-pressed', String(i === 0));
    button.addEventListener('click', () => { void show(i); });
    dots.append(button);
    return button;
  });
  const status = statusNode(frame);
  let current = 0, desired = 0, revision = 0, failed = false;
  function labels() {
    frame.setAttribute('aria-roledescription', text(ui.slider));
    frame.setAttribute('aria-label', text(slot.media.alt));
    surface.setAttribute('aria-label', `${text(ui.next)}. ${text(ui.slide)} ${current + 1} / ${slides.length}`);
    buttons.forEach((button, i) => button.setAttribute('aria-label', `${text(ui.choose)} ${i + 1}`));
    status.textContent = failed ? text(ui.error) : '';
  }
  async function show(index) {
    desired = index;
    const request = ++revision;
    frame.setAttribute('aria-busy', 'true');
    try {
      photos[index].loading = 'eager';
      await photos[index].decode();
      if (request !== revision) return;
      current = index;
      failed = false;
      photos.forEach((img, i) => {
        img.classList.toggle('gallery-active', i === current);
        img.setAttribute('aria-hidden', String(i !== current));
        buttons[i].setAttribute('aria-pressed', String(i === current));
      });
      frame.dataset.slide = String(current);
    } catch {
      if (request !== revision) return;
      desired = current;
      failed = true;
    } finally {
      if (request === revision) { frame.removeAttribute('aria-busy'); labels(); }
    }
  }
  surface.addEventListener('click', () => { void show((desired + 1) % slides.length); });
  frame.dataset.slide = '0';
  frame.append(surface, dots);
  localize.push(labels);
}
function mountVideo(frame, slot) {
  const video = document.createElement('video');
  video.className = 'gallery-media';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = url(slot.media.poster);
  video.src = url(slot.media.src);
  const status = statusNode(frame);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, failed = false;
  const shouldPlay = () => visible && !document.hidden && !reduced.matches;
  function labels() {
    video.setAttribute('aria-label', text(slot.media.alt));
    status.textContent = failed ? text(ui.error) : '';
  }
  function sync() {
    if (shouldPlay()) {
      void video.play().then(() => { if (!shouldPlay()) video.pause(); }).catch(() => { labels(); });
    } else video.pause();
    labels();
  }
  video.addEventListener('error', () => { failed = true; labels(); });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(frame);
  frame.append(video);
  localize.push(labels);
}
for (const slot of layout.slots) {
  const figure = document.createElement('figure');
  figure.className = 'gallery-item';
  figure.dataset.galleryItem = slot.key;
  figure.style.setProperty('--gallery-x', `${slot.x / layout.canvas.width * 100}%`);
  figure.style.setProperty('--gallery-y', `${slot.y / layout.canvas.height * 100}%`);
  figure.style.setProperty('--gallery-width', `${slot.width / layout.canvas.width * 100}%`);
  figure.style.setProperty('--gallery-ratio', `${slot.width} / ${slot.height}`);
  const frame = document.createElement('div');
  frame.className = 'gallery-frame';
  frame.dataset.mediaSlot = slot.key;
  frame.dataset.figmaNode = slot.figmaNode;
  frame.dataset.mediaWidth = slot.width;
  frame.dataset.mediaHeight = slot.height;
  frame.dataset.mediaType = slot.media.type;
  if (slot.media.type === 'image') {
    const img = image(slot.media, slot);
    const status = statusNode(frame);
    let failed = false;
    img.addEventListener('error', () => { failed = true; status.textContent = text(ui.error); });
    localize.push(() => { status.textContent = failed ? text(ui.error) : ''; });
    frame.append(img);
  } else if (slot.media.type === 'slider') mountSlider(frame, slot);
  else if (slot.media.type === 'video') mountVideo(frame, slot);
  else frame.setAttribute('aria-hidden', 'true');
  figure.append(frame);
  if (slot.caption) {
    const caption = document.createElement('figcaption');
    caption.className = 'gallery-caption';
    caption.dataset.figmaNode = slot.caption.figmaNode;
    caption.style.setProperty('--gallery-caption-gap', `${slot.caption.gap / layout.canvas.width * 100}cqw`);
    caption.style.setProperty('--gallery-caption-offset', `${slot.caption.offsetX / slot.width * 100}%`);
    caption.style.setProperty('--gallery-caption-width', `${slot.caption.width / slot.width * 100}%`);
    captions.push([caption, slot.caption.text]);
    figure.append(caption);
  }
  canvas.append(figure);
}
function updateLanguage() {
  for (const [caption, copy] of captions) caption.textContent = text(copy);
  for (const update of localize) update();
}
updateLanguage();
new MutationObserver(updateLanguage).observe(document.documentElement, {
  attributes: true, attributeFilter: ['lang'],
});
mounts[0].replaceChildren(canvas);
