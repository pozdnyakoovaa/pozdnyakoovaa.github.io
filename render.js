const cards = [
  { section: 'broadcast', id: '1:8236', name: 'Система телеграфики КХЛ: клубные цвета, счёт матча, статистика и титры', file: 'khl-broadcast/overview.png?v=7c02fabec9aa', bg: '#fff' },
  { section: 'museum', id: '1:8293', name: 'Иллюстративная система музея-заповедника «Щелыково»', file: 'shchelykovo/illustrations.png', bg: '#fff' },
  { section: 'museum', id: '1:8294', name: 'Анимация пиктограмм «Щелыково»', video: 'shchelykovo/icon-animation.mp4', poster: 'shchelykovo/icon-animation.jpg', bg: '#fff' },
  { section: 'museum', id: '1:8295', name: 'Пиктограммы музея-заповедника «Щелыково»', file: 'shchelykovo/icons.png', bg: '#fff' },
  { section: 'khl', id: '1:8242', name: 'Аккредитации КХЛ', video: 'khl-restyling/accreditations.mp4', poster: 'khl-restyling/accreditations.jpg' },
  { section: 'khl', id: '1:8243', name: 'Графический модуль КХЛ', video: 'khl-restyling/brand-module.mp4', poster: 'khl-restyling/brand-module.jpg' },
  { section: 'khl', id: '1:8244', name: 'Графическая система КХЛ на ноутбуке', file: 'khl-restyling/laptop-f4e5285b5f33.jpg' },
  { section: 'khl', id: '1:8245', name: 'Паттерны КХЛ',
    slides: [4, 1, 2, 3].map(index => ({
      file: `khl-restyling/pattern-0${index}`,
      src: `./assets/khl-restyling/pattern-0${index}.png`,
      width: 1056, height: 1524,
      alt: `Паттерн КХЛ — вариант ${index}`, label: `Показать паттерн ${index}`,
    })) },
  { section: 'khl', id: '1:8246', name: 'Схема графического модуля КХЛ', file: 'khl-restyling/diagram.png' },
  { section: 'khl', id: '1:8247', name: 'Брелок КХЛ', video: 'khl-restyling/keychain.mp4', poster: 'khl-restyling/keychain.jpg' },
  { id: '1:8325', source: '1:7542', name: 'Фотографии коллекции Андрей Кириленко × Jogel',
    slides: [
      { file: 'jogel/hero-ball', src: './assets/jogel/hero-ball-900.jpg', srcset: './assets/jogel/hero-ball-900.jpg 900w, ./assets/jogel/hero-ball-1800.jpg 1800w, ./assets/jogel/hero-ball-2528.jpg 2528w', width: 3792, height: 2544, alt: 'Андрей Кириленко с мячом в одежде коллекции', label: 'Показать фотографию с мячом' },
      { file: 'jogel-slide-group', alt: 'Групповая фотография в одежде коллекции', label: 'Показать групповую фотографию' },
    ] },
  { id: '1:8326', source: '1:7546', name: 'Фиолетовый и голубой паттерн коллекции', bg: '#2f167c',
    file: 'jogel/pattern.png' },
  { id: '1:8327', source: '1:8100', name: 'Jogel и AK47 — Discipline. Defense. Dominance.',
    file: 'jogel/signature.jpg' },
  { id: '1:8328', source: '1:8144', name: 'Нашивка с маркировкой коллекции AK47', bg: '#2f167c',
    file: 'jogel/label.jpg' },
  { id: '1:8329', source: '1:8146', name: 'Портрет Андрея Кириленко в футболке коллекции', bg: '#2f167c',
    slides: [
      { file: 'jogel/portrait-original', src: './assets/jogel/portrait-original-900.jpg', srcset: './assets/jogel/portrait-original-900.jpg 900w, ./assets/jogel/portrait-original-1792.jpg 1792w', width: 1792, height: 2400, alt: 'Портрет с мячом из исходного макета', label: 'Показать портрет с мячом' },
      { file: 'jogel/portrait-front', src: './assets/jogel/portrait-front-900.jpg', srcset: './assets/jogel/portrait-front-900.jpg 900w, ./assets/jogel/portrait-front-1696.jpg 1696w', width: 1696, height: 2528, alt: 'Модель в баскетбольной майке спереди', label: 'Показать майку спереди' },
      { file: 'jogel/portrait-back', src: './assets/jogel/portrait-back-900.jpg', srcset: './assets/jogel/portrait-back-900.jpg 900w, ./assets/jogel/portrait-back-1696.jpg 1696w', width: 1696, height: 2528, alt: 'Модель в футболке со спины', label: 'Показать футболку со спины' },
    ] },
  { id: '1:8330', source: '1:8149', name: 'Знак AK47 на чёрном фоне',
    file: 'jogel/mark.jpg' },
];

// Original media stay in the working archive; the public site uses web versions.
const original = false;

function addSlider(frame, card) {
  frame.classList.add('slider');
  frame.setAttribute('role', 'group');
  frame.setAttribute('aria-roledescription', 'Слайдер фотографий');

  const surface = document.createElement('button');
  surface.type = 'button';
  surface.className = 'slider-surface';
  const dots = document.createElement('div');
  dots.className = 'slider-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Выбор фотографии');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');

  let current = 0;
  let desired = 0;
  let revision = 0;
  const ready = [];
  const images = card.slides.map((slide, index) => {
    const img = document.createElement('img');
    img.className = `slider-photo${index === 0 ? ' is-active' : ''}`;
    img.alt = slide.alt;
    img.width = slide.width ?? 2528;
    img.height = slide.height ?? 1696;
    img.decoding = 'async';
    img.draggable = false;
    img.setAttribute('aria-hidden', String(index !== 0));
    surface.append(img);
    return img;
  });

  function ensureImage(index) {
    if (!ready[index]) {
      const img = images[index];
      const slide = card.slides[index];
      if (slide.src) {
        img.src = slide.src;
        if (slide.srcset) {
          img.srcset = slide.srcset;
          img.sizes = `${(card.w / 2600 * 100).toFixed(4)}vw`;
        }
      }
      else {
        const largest = Math.min(1800, slide.width ?? 2528);
        img.sizes = `${(card.w / 2600 * 100).toFixed(4)}vw`;
        img.srcset = `./assets/${slide.file}-900.jpg 900w, ./assets/${slide.file}-${largest}.jpg ${largest}w`;
        img.src = `./assets/${slide.file}-900.jpg`;
      }
      ready[index] = img.decode().catch(error => { ready[index] = null; throw error; });
    }
    return ready[index];
  }

  const buttons = card.slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot';
    dot.setAttribute('aria-label', slide.label);
    dot.setAttribute('aria-pressed', String(index === current));
    dot.addEventListener('click', () => { void show(index); });
    dots.append(dot);
    return dot;
  });

  function updateLabels() {
    surface.setAttribute('aria-label', `${card.slides[current].alt}. Нажмите, чтобы сменить фотографию`);
    frame.dataset.slide = card.slides[current].file;
  }

  async function show(index) {
    desired = index;
    const request = ++revision;
    frame.setAttribute('aria-busy', 'true');
    try {
      await ensureImage(index);
      if (request !== revision) return;
      current = index;
      images.forEach((img, i) => {
        img.classList.toggle('is-active', i === current);
        img.setAttribute('aria-hidden', String(i !== current));
        buttons[i].setAttribute('aria-pressed', String(i === current));
      });
      updateLabels();
      status.textContent = card.slides[current].alt;
    } catch {
      if (request === revision) {
        desired = current;
        status.textContent = 'Фотография не загрузилась. Попробуйте ещё раз.';
      }
    } finally {
      if (request === revision) frame.removeAttribute('aria-busy');
    }
  }

  surface.addEventListener('click', () => { void show((desired + 1) % images.length); });
  frame.append(surface, dots, status);
  updateLabels();
  // Load slider photos only near their frame, including the first image.
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      card.slides.forEach((_, index) => { void ensureImage(index).catch(() => {
        if (!index) status.textContent = 'Фотография не загрузилась. Нажмите, чтобы сменить кадр.';
      }); });
      observer.disconnect();
    }
  }, { rootMargin: '400px' });
  observer.observe(frame);
}

function addVideo(frame, card) {
  const video = document.createElement('video');
  video.className = 'frame-media';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = `./assets/${card.poster}`;
  video.setAttribute('aria-label', card.name);
  frame.append(video);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function reconcile() {
    video.controls = reducedMotion.matches;
    if (!visible || document.hidden || reducedMotion.matches) {
      video.pause();
      return;
    }
    if (!video.getAttribute('src')) video.src = `./assets/${card.video}`;
    void video.play().catch(() => { video.controls = true; });
  }
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0;
    reconcile();
  }, { threshold: [0, .01] }).observe(video);
  document.addEventListener('visibilitychange', reconcile);
  reducedMotion.addEventListener('change', reconcile);
  // In reduced-motion mode the poster stays still; playback is explicitly chosen.
  video.addEventListener('play', () => {
    if (!video.getAttribute('src')) {
      video.src = `./assets/${card.video}`;
      void video.play().catch(() => {});
    }
  });
  if (reducedMotion.matches) {
    video.controls = true;
    video.src = `./assets/${card.video}`;
  }
}

for (const card of cards) {
  // Geometry belongs to the static slot generated from Figma, never to media code.
  const section = card.section ?? 'jogel';
  const board = document.querySelector(`#case-${section} .bento`);
  if (!board) throw new Error(`Missing ${section} media board`);
  const matches = board.querySelectorAll(`[data-figma-node="${card.id}"]`);
  if (matches.length !== 1) throw new Error(`Expected one ${section} slot for ${card.id}`);
  const frame = matches[0];
  card.w = Number(frame.dataset.mediaWidth);
  card.h = Number(frame.dataset.mediaHeight);
  frame.replaceChildren();
  frame.classList.remove('media-placeholder');
  frame.removeAttribute('aria-hidden');
  if (card.source) frame.dataset.sourceNode = card.source;
  frame.style.setProperty('--bg', card.bg ?? '#000');
  frame.setAttribute('aria-label', card.name);
  if (card.video) {
    addVideo(frame, card);
    continue;
  }
  if (card.slides) {
    addSlider(frame, card);
    continue;
  }
  const img = document.createElement('img');
  img.className = 'frame-media';
  img.alt = card.name;
  img.decoding = 'async';
  img.loading = 'lazy';
  const file = card.file;
  img.src = `./assets/${file}`;
  frame.append(img);
}
