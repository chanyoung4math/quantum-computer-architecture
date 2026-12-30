// 희석 냉동기 (초전도 양자컴퓨터 본체)
import { THREE, mat, box, rbox, cyl, tube, part } from './kit.js';

const Y = { rt: 3.7, k50: 2.62, k4: 1.55, still: 0.5, cp: -0.35, mxc: -1.2 };
const R = { rt: 1.8, k50: 1.62, k4: 1.48, still: 1.3, cp: 1.16, mxc: 1.06 };

// 가장자리에 구멍이 뚫린 원판
function plate(r, y, t = 0.1) {
  const s = new THREE.Shape().absarc(0, 0, r, 0, Math.PI * 2);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.26;
    s.holes.push(new THREE.Path().absarc(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.13, 0, Math.PI * 2, true));
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 48 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y - t / 2, 0);
  return g;
}
const rim = (r, y, t = 0.1) => { const g = new THREE.CylinderGeometry(r + 0.022, r + 0.022, t, 128, 1, true); g.translate(0, y, 0); return g; };
const rods = (r, y1, y2, n = 3, th = 0.035) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2 + 0.78;
  return cyl(th, y1 - y2, Math.cos(a) * r, (y1 + y2) / 2, Math.sin(a) * r, 12);
});
const nuts = (r, y, n = 12) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2;
  return cyl(0.032, 0.05, Math.cos(a) * r, y + 0.08, Math.sin(a) * r, 6);
});
const stage = (k, below) => [plate(R[k], Y[k]), rim(R[k], Y[k]), nuts(R[k] * 0.92, Y[k])].concat(below ? [rods(R[below] * 0.88, Y[k], Y[below])] : []);

// 네 묶음, 묶음마다 케이블 10가닥
const lines = [];
for (const a0 of [0.52, 1.57, 3.67, 5.76]) for (let i = 0; i < 10; i++) {
  const row = i % 5, col = i < 5 ? 0 : 1;
  lines.push({ a: a0 + (row - 2) * 0.085, d: 0.7 + col * 0.12 });
}
const levels = ['rt', 'k50', 'k4', 'still', 'cp', 'mxc'];
const pos = (l, k, y) => { const r = R[k] * 0.94 * l.d; return [Math.cos(l.a) * r, y, Math.sin(l.a) * r]; };

function coax() {
  return lines.flatMap(l => levels.slice(1).map((k, i) => {
    const top = levels[i], y1 = Y[top], y2 = Y[k], h = y1 - y2;
    const p = pos(l, top, y1), q = pos(l, k, y2);
    const sway = 0.09, tx = -Math.sin(l.a) * sway, tz = Math.cos(l.a) * sway;
    const mid = f => [p[0] + (q[0] - p[0]) * f, y1 - h * f, p[2] + (q[2] - p[2]) * f];
    const m1 = mid(0.4), m2 = mid(0.6);
    return tube([p, mid(0.2), [m1[0] + tx, m1[1], m1[2] + tz], [m2[0] + tx, m2[1], m2[2] + tz], mid(0.8), q], 0.017, 18, 6);
  }));
}
const pads = () => lines.flatMap(l => ['k4', 'cp', 'mxc'].map(k => {
  const [x, , z] = pos(l, k, 0);
  return cyl(0.042, 0.2, x, Y[k] - 0.16, z, 8);
}));

function coil(r, y1, y2, turns, th) {
  const pts = [];
  for (let i = 0; i <= turns * 14; i++) {
    const a = i / 14 * Math.PI * 2;
    pts.push([Math.cos(a) * r, y1 + (y2 - y1) * i / (turns * 14), Math.sin(a) * r]);
  }
  return tube(pts, th, turns * 36, 8);
}
const shift = (g, x, z) => { g.translate(x, 0, z); return g; };

export default {
  view: { target: [0, 0.72, 0], from: [0.5, 0.2, 1] },
  round: true,
  maxPolar: Math.PI * 0.6,
  parts: [
    { id: 'pulse', name: '펄스튜브 냉각기', value: '냉각', text: '헬륨 기체를 압축하고 팽창시켜 50 K와 4 K 스테이지를 식힙니다. 액체 헬륨을 채워 넣지 않아도 되는 “건식” 냉동기의 출발점입니다.' },
    { id: 'rt', name: '상온 플랜지', value: '300 K', text: '진공 용기의 뚜껑입니다. 상온에 있는 제어 장비의 신호선이 모두 이 판을 지나 안으로 들어갑니다.' },
    { id: 'k50', name: '50 K 스테이지', value: '약 50 K', text: '바깥에서 들어오는 열복사와 케이블을 타고 오는 열을 가장 먼저 막아냅니다. 냉각 능력이 수십 W로 가장 큽니다.' },
    { id: 'k4', name: '4 K 스테이지', value: '약 4 K', text: '액체 헬륨과 비슷한 온도로, NbTi 같은 초전도 케이블을 여기서부터 쓸 수 있습니다. 읽기 신호를 키우는 저잡음 증폭기(HEMT)도 이 층에 놓입니다.' },
    { id: 'still', name: '스틸', value: '약 1 K', text: '³He를 증발시켜 순환시키는 층입니다. 이 순환이 아래쪽 냉각을 계속 돌아가게 합니다.' },
    { id: 'cp', name: '콜드 플레이트', value: '약 100 mK', text: '스틸과 혼합 챔버 사이의 중간 온도 층입니다. 케이블의 열잡음을 한 번 더 줄입니다.' },
    { id: 'mxc', name: '혼합 챔버 플레이트', value: '약 10 mK', text: '냉동기에서 가장 차가운 판입니다. 5 GHz 큐비트의 들뜸 에너지는 약 240 mK에 해당하므로, 그보다 훨씬 차가워야 큐비트가 바닥상태에 머뭅니다.' },
    { id: 'dilution', name: '희석 유닛', value: '냉각', text: '³He 원자가 진한 상에서 묽은 상으로 넘어가며 열을 빼앗습니다. 나선형 열교환기가 내려오는 ³He를 미리 식히고, 맨 아래 혼합 챔버에서 냉각이 일어납니다.' },
    { id: 'coax', name: '동축 케이블', value: '신호', text: '큐비트를 제어하는 마이크로파 펄스와 읽기 신호가 지나는 길입니다. 열은 적게 전하고 신호는 잘 보내야 해서 스테인리스강이나 NbTi를 씁니다.' },
    { id: 'atten', name: '감쇠기', value: '신호', text: '상온에서 따라 내려온 열잡음을 층마다 줄입니다. 한 설계 예에서는 4 K, 콜드 플레이트, 혼합 챔버에 20 dB씩 둡니다.' },
    { id: 'shield', name: '자기 차폐 통', value: '보호', text: '외부 자기장과 적외선을 막습니다. 안쪽이 보이도록 앞부분을 잘라낸 모습입니다.' },
    { id: 'qpu', name: '양자 프로세서', value: '약 10 mK', text: '큐비트가 새겨진 칩입니다. 위의 거대한 구조는 모두 손톱만 한 이 칩을 차갑고 조용하게 두기 위한 것입니다.' },
  ],
  build() {
    const shield = new THREE.CylinderGeometry(0.56, 0.56, 1.35, 48, 1, true, Math.PI * 0.42, Math.PI * 1.36);
    shield.translate(0, -2.12, 0);
    const wall = part([mat.alu.clone(), shield, cyl(0.57, 0.05, 0, -2.8, 0, 48), cyl(0.6, 0.06, 0, -1.43, 0, 48)]);
    wall.children[0].material.side = THREE.DoubleSide;
    return {
      pulse: part(
        [mat.steel, cyl(0.3, 0.5, -0.62, 4.06, -0.5), cyl(0.2, 0.34, -0.62, 4.46, -0.5), cyl(0.13, 1, -0.75, 3.15, -0.5), cyl(0.1, 1, -0.47, 3.15, -0.5), cyl(0.09, 1, -0.68, 2.1, -0.5), cyl(0.07, 1, -0.47, 2.1, -0.5)],
        [mat.copper, cyl(0.29, 0.09, -0.61, 2.73, -0.5), cyl(0.25, 0.09, -0.58, 1.66, -0.5)],
        [mat.dark, rbox(0.34, 0.24, 0.34, -0.62, 4.74, -0.5)]),
      rt: part([mat.steel, plate(R.rt, Y.rt, 0.16), rim(R.rt, Y.rt, 0.16), nuts(R.rt * 0.94, Y.rt + 0.03, 20), rods(R.k50 * 0.88, Y.rt, Y.k50),
        cyl(0.2, 0.3, 0.7, 3.92, 0.55), cyl(0.27, 0.05, 0.7, 4.08, 0.55), cyl(0.2, 0.3, 0.72, 3.92, -0.6), cyl(0.27, 0.05, 0.72, 4.08, -0.6), cyl(0.2, 0.3, -0.55, 3.92, 0.75), cyl(0.27, 0.05, -0.55, 4.08, 0.75)]),
      k50: part([mat.gold, ...stage('k50', 'k4')]),
      k4: part([mat.gold, ...stage('k4', 'still')], [mat.dark, [0, 1, 2, 3].map(i => rbox(0.2, 0.1, 0.13, -0.3 + i * 0.22, 1.66, 0.42, 0.02))]),
      still: part([mat.gold, ...stage('still', 'cp')]),
      cp: part([mat.gold, ...stage('cp', 'mxc')]),
      mxc: part([mat.gold, ...stage('mxc')]),
      dilution: part(
        [mat.steel, cyl(0.24, 0.3, 0.05, 0.72, -0.12, 32), cyl(0.05, 0.75, 0.05, 1.15, -0.12), shift(coil(0.17, 0.38, -0.28, 6, 0.026), 0.05, -0.12)],
        [mat.copper, shift(coil(0.21, -0.42, -0.86, 5, 0.034), 0.05, -0.12), cyl(0.27, 0.24, 0.05, -1.0, -0.12, 32)]),
      coax: part([mat.copper, coax()]),
      atten: part([mat.steel, pads()]),
      shield: wall,
      qpu: part(
        [mat.gold, box(0.09, 0.5, 0.3, 0, -1.7, -0.16), rbox(0.66, 0.78, 0.07, 0, -2.15, 0, 0.03), [-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => { const c = cyl(0.028, 0.1, 0, 0, 0, 10); c.rotateX(Math.PI / 2); c.translate(s * 0.27, -2.4 + i * 0.125, 0.07); return c; }))],
        [mat.dark, box(0.36, 0.36, 0.04, 0, -2.15, 0.045)],
        [mat.cyan, [0, 1, 2].flatMap(i => [0, 1, 2].map(j => box(0.05, 0.05, 0.012, -0.1 + i * 0.1, -2.25 + j * 0.1, 0.07)))]),
    };
  },
};
