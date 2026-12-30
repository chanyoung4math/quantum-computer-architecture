// 페이지 공통: 3D 무대, 갤러리, 참고문헌
import { references } from '../data/references.js';
import { stars } from './stars.js';

document.querySelectorAll('.stage, .band, .prose').forEach(stars);

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

/* 3D 무대: <div class="stage" data-model="cryostat" data-spin> */
async function setupStage(stage) {
  const [{ Viewer }, { default: model }] = await Promise.all([import('./viewer.js'), import(`./models/${stage.dataset.model}.js`)]);
  const view = stage.querySelector('.view'), info = stage.querySelector('.info'), list = stage.querySelector('.parts');
  const hint = [...info.childNodes];
  const canvas = el('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const tag = el('span', { className: 'tag', hidden: true });
  view.append(canvas, tag);

  let picked = null, viewer;
  const buttons = new Map();
  const show = id => {
    viewer.setActive(id);
    buttons.forEach((b, k) => b.classList.toggle('on', k === id));
    const p = model.parts.find(q => q.id === id);
    info.replaceChildren(...(p ? [el('h3', { textContent: p.name }), el('p', { textContent: p.text })] : hint));
  };
  const pick = id => {
    picked = id === picked ? null : id;
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === picked));
    show(picked);
  };
  const hover = (id, e) => {
    show(id ?? picked);
    tag.hidden = !id;
    canvas.classList.toggle('over', !!id);
    if (!id) return;
    const r = view.getBoundingClientRect();
    tag.textContent = model.parts.find(q => q.id === id).name;
    const x = e.clientX - r.left, flip = x > r.width - 190;
    tag.style.transform = `translate(${x + (flip ? -16 : 16)}px, ${e.clientY - r.top + 14}px) translateX(${flip ? '-100%' : '0'})`;
  };

  try {
    viewer = new Viewer(canvas, model, { spin: 'spin' in stage.dataset, onHover: hover, onPick: id => id ? pick(id) : picked && pick(picked) });
  } catch (err) {
    console.error(err);
    canvas.remove();
    view.append(el('p', { className: 'nogl', textContent: 'This browser cannot show the 3D model. Turn on WebGL to see it. You can still read about each part from the list.' }));
    viewer = { setActive() {} };
  }

  for (const p of model.parts) {
    const b = el('button', { type: 'button' }, el('span', { textContent: p.name }), el('small', { textContent: p.value }));
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('mouseenter', () => show(p.id));
    b.addEventListener('mouseleave', () => show(picked));
    b.addEventListener('focus', () => b.matches(':focus-visible') && show(p.id));
    b.addEventListener('blur', () => show(picked));
    b.addEventListener('click', () => pick(p.id));
    buttons.set(p.id, b);
    list.append(el('li', {}, b));
  }

  if (viewer.reset) {
    const tool = (label, text, fn) => { const b = el('button', { type: 'button', textContent: text, title: label, onclick: fn }); b.setAttribute('aria-label', label); return b; };
    view.append(el('div', { className: 'tools' },
      tool('Zoom in', '+', () => viewer.zoomBy(0.8)), tool('Zoom out', '−', () => viewer.zoomBy(1.25)), tool('Reset view', 'Reset view', () => viewer.reset())));
  }
  stage.viewer = viewer;
  stage.dispatchEvent(new Event('ready'));
}

const lazy = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  lazy.unobserve(e.target);
  setupStage(e.target);
}), { rootMargin: '400px' });
document.querySelectorAll('.stage').forEach(s => lazy.observe(s));

/* 갤러리 */
const gallery = document.querySelector('.gallery');
if (gallery) {
  const { architectures } = await import('../data/architectures.js');
  for (const a of architectures) {
    const pic = el('span', { className: 'pic' },
      el('img', { src: `img/${a.id}.webp`, alt: '', width: 1000, height: 800, loading: 'lazy' }),
      el('img', { src: `img/${a.id}-outline.webp`, alt: '', width: 1000, height: 800, loading: 'lazy', className: 'outline' }));
    const words = el('span', { className: 'words' }, el('strong', { textContent: a.name }), el('span', { textContent: a.text }));
    if (!a.href) words.append(el('em', { textContent: 'Coming soon' }));
    const item = a.href ? el('a', { href: a.href }, pic, words) : el('div', {}, pic, words);
    item.dataset.field = a.id;
    gallery.append(el('li', { className: a.href ? 'open' : '' }, item));
  }
}

/* 참고문헌: <div class="refs" data-topic="photonic">, data-topic 이 없으면 전체 */
const TYPES = { paper: 'Paper', article: 'Article', book: 'Book' };
const TOPICS = { superconducting: 'Superconducting', photonic: 'Photonic', semiconductor: 'Semiconductor', 'neutral-atom': 'Neutral atom', 'trapped-ion': 'Trapped ion', general: 'General' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = d => { const [, m, dd] = d.split('-'); return m ? `${dd ? `${+dd} ` : ''}${MONTHS[m - 1]}` : ''; };

for (const box of document.querySelectorAll('.refs')) {
  const topic = box.dataset.topic;
  const mine = references
    .filter(r => !topic || r.topics.includes(topic) || r.topics.includes('general'))
    .sort((a, b) => b.date.localeCompare(a.date));
  const out = el('div', { className: 'years' });
  const draw = type => {
    const years = Map.groupBy ? Map.groupBy(mine.filter(r => !type || r.type === type), r => r.date.slice(0, 4))
      : mine.filter(r => !type || r.type === type).reduce((m, r) => m.set(r.date.slice(0, 4), [...(m.get(r.date.slice(0, 4)) ?? []), r]), new Map());
    out.replaceChildren(...[...years].map(([y, rs]) => el('section', {}, el('h3', { textContent: y }),
      el('ol', {}, ...rs.map(r => {
        const meta = el('p', { className: 'meta' }, el('time', { dateTime: r.date, textContent: day(r.date) }), el('span', { textContent: TYPES[r.type] }));
        if (!topic) meta.append(el('span', { textContent: r.topics.map(t => TOPICS[t]).join(', ') }));
        return el('li', {}, meta, el('div', {},
          el('a', { href: r.url, textContent: r.title }),
          el('p', { textContent: `${r.authors.replace(/\.$/, '')}. ${r.venue}` }),
          el('p', { className: 'note', textContent: r.note })));
      })))));
  };
  const bar = el('div', { className: 'filter' });
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Filter by type');
  for (const [k, label] of [['', 'All'], ['paper', 'Papers'], ['article', 'Articles'], ['book', 'Books']]) {
    const n = mine.filter(r => !k || r.type === k).length;
    const b = el('button', { type: 'button', textContent: `${label} ${n}` });
    b.setAttribute('aria-pressed', !k);
    b.onclick = () => { bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(k); };
    bar.append(b);
  }
  draw('');
  box.replaceChildren(bar, out);
}
