// 배경의 별(원자). 모델이 있는 자리와 글자 위에는 찍지 않는다
function random(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const TINT = ['255,255,255', '255,255,255', '255,255,255', '205,222,255', '255,232,214'];

export function stars(section, index) {
  const canvas = document.createElement('canvas');
  canvas.className = 'stars';
  canvas.setAttribute('aria-hidden', 'true');
  section.prepend(canvas);
  const spiral = section.classList.contains('hero');

  const draw = () => {
    const box = section.getBoundingClientRect(), w = box.width, h = box.height;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = w * ratio; canvas.height = h * ratio;
    const g = canvas.getContext('2d');
    g.scale(ratio, ratio);
    const rel = e => { const r = e.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; };
    const view = section.querySelector('.view'), v = view && rel(view);
    const texts = [...section.querySelectorAll('h1, h2, .lead, .info, .parts, p, dl')].map(rel);
    if (section.matches('.hero')) texts.push(...[...document.querySelectorAll('.top > a, .top nav')].map(rel));
    const rnd = random(11 + index * 97);
    // 모델 둘레의 타원 안은 완전히 비운다
    const depth = (x, y) => v ? Math.hypot((x - v.x - v.w / 2) / (v.w * 0.5), (y - v.y - v.h / 2) / (v.h * 0.56)) : 9;

    const dot = (x, y, size, alpha) => {
      const d = depth(x, y);
      if (d < 1 || texts.some(t => x > t.x - 10 && x < t.x + t.w + 10 && y > t.y - 8 && y < t.y + t.h + 8)) return;
      alpha *= Math.min(1, (d - 1) * 6 + 0.15) * Math.min(1, y / 24, (h - y) / 24);
      const c = TINT[Math.floor(rnd() * TINT.length)];
      if (size > 1.25) {
        const glow = g.createRadialGradient(x, y, 0, x, y, size * 4.5);
        glow.addColorStop(0, `rgba(${c},${alpha * 0.5})`);
        glow.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = glow;
        g.fillRect(x - size * 4.5, y - size * 4.5, size * 9, size * 9);
      }
      g.fillStyle = `rgba(${c},${Math.min(1, alpha * 1.35)})`;
      g.beginPath(); g.arc(x, y, size, 0, 7); g.fill();
    };
    const size = () => 0.35 + 1.6 * rnd() ** 7;

    for (let i = 0, n = w * h / 3800; i < n; i++) dot(rnd() * w, rnd() * h, size(), 0.3 + rnd() * 0.6);

    if (spiral && v) {                     // 컴퓨터를 감싸는 나선 팔 두 개
      const cx = v.x + v.w / 2, cy = v.y + v.h / 2;
      for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 1500; i++) {
        const t = rnd() ** 0.8 * 4.6;
        const r = Math.min(v.w, v.h * 0.8) * 0.5 * Math.exp(0.2 * t) * (1 + (rnd() + rnd() + rnd() - 1.5) * 0.13);
        const a = t + arm * Math.PI + 0.5;
        dot(cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r * 0.92, size() * 1.15, 0.35 + rnd() * 0.65);
      }
    }
  };
  section.addEventListener('ready', draw);  // 부품 목록이 채워지면 그 자리를 비우고 다시 그린다
  let wait, last = '';
  new ResizeObserver(() => {
    const now = `${section.clientWidth}x${section.clientHeight}`;
    if (now === last) return;
    last = now; clearTimeout(wait); wait = setTimeout(draw, 80);
  }).observe(section);
  document.fonts?.ready.then(draw);
}
