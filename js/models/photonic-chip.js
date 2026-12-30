// 광집적회로: 광원 → 간섭계 그물 → 검출기
import { THREE, mat, box, rbox, cyl, tube, ribbon, part } from './kit.js';

const N = 6, GAP = 0.56, Y = 0.1;
const Z = k => (k - (N - 1) / 2) * GAP;
const X0 = -1.55, COLS = 6, CW = 0.86;
const smooth = t => t * t * (3 - 2 * t);

// 열마다 이웃한 두 도파로가 두 번 가까워진다 (방향성 결합기 2개 = MZI 1개)
function zAt(k, x) {
  const c = Math.floor((x - X0) / CW);
  if (c < 0 || c >= COLS) return Z(k);
  const mate = (k + c) % 2 === 0 ? k + 1 : k - 1;
  if (mate < 0 || mate >= N) return Z(k);
  const u = (x - X0) / CW - c;
  const near = Math.max(...[0.22, 0.78].map(m => { const d = Math.abs(u - m); return d < 0.05 ? 1 : d < 0.2 ? smooth(1 - (d - 0.05) / 0.15) : 0; }));
  const mid = (Z(k) + Z(mate)) / 2, side = Math.sign(k - mate);
  return Z(k) + (mid + side * 0.045 - Z(k)) * near;
}
const mesh = k => { const p = []; for (let x = X0; x <= X0 + COLS * CW + 0.001; x += 0.043) p.push([x, Y, zAt(k, x)]); return tube(p, 0.026, 260, 6); };
const all = [...Array(N).keys()];
const heaters = [];
for (let c = 0; c < COLS; c++) for (let k = c % 2; k + 1 < N; k += 2) heaters.push([X0 + (c + 0.5) * CW, Z(k)]);
const torus = (r, x, z, t = 0.026) => { const g = new THREE.TorusGeometry(r, t, 8, 36); g.rotateX(Math.PI / 2); g.translate(x, Y, z); return g; };
const xEnd = X0 + COLS * CW;

export default {
  view: { target: [0.1, 0, 0.1], from: [-0.25, 1, 1] },
  maxPolar: Math.PI * 0.48,
  parts: [
    { id: 'coupler', name: '광섬유 결합부', value: '입력', text: '광섬유의 빛을 칩 안의 훨씬 가는 도파로로 옮깁니다. 여기서 잃는 빛이 전체 손실에서 큰 몫을 차지합니다.' },
    { id: 'source', name: '미세 고리 광원', value: '상태 생성', text: '고리 안을 도는 펌프 빛이 비선형 효과로 광자쌍이나 압착광을 만듭니다. 빛이 여러 번 돌며 세져서 작은 크기로도 충분합니다.' },
    { id: 'filter', name: '펌프 필터', value: '잡음 제거', text: '밝은 펌프 빛만 걸러 냅니다. 남은 펌프 광자 하나도 신호로 잘못 셀 수 있어 매우 강하게 막아야 합니다.' },
    { id: 'mesh', name: '간섭계 그물', value: '선형 광학 회로', text: '마흐-젠더 간섭계를 격자처럼 이은 회로입니다. 충분히 이으면 N개 모드 사이의 어떤 유니터리 변환도 만들 수 있습니다. 여기서는 6개 모드입니다.' },
    { id: 'heater', name: '위상 변조기', value: '제어', text: '도파로를 살짝 데우거나 전기장을 걸어 굴절률을 바꿉니다. 이 위상들의 값이 곧 회로의 프로그램입니다.' },
    { id: 'detector', name: '단일광자 검출기', value: '약 2~4 K', text: '초전도 나노와이어(SNSPD)입니다. 광자 하나가 닿으면 그 자리의 초전도가 잠깐 깨지며 전기 신호가 생깁니다. 검출기 때문에 이 부분은 냉각이 필요합니다.' },
    { id: 'pads', name: '전극 패드', value: '연결', text: '위상 변조기와 검출기를 바깥 전자장치에 연결합니다.' },
    { id: 'chip', name: '실리콘 기판', value: '재료', text: '반도체 공장의 공정을 그대로 쓸 수 있습니다. 도파로는 실리콘이나 질화규소로 만들고 둘레를 산화규소로 감쌉니다.' },
  ],
  build: () => ({
    chip: part([mat.silicon, rbox(8.6, 0.22, 4.5, 0.2, -0.06, 0, 0.04)], [mat.etched, box(8.4, 0.02, 4.3, 0.2, 0.06, 0)]),
    coupler: part([mat.alu, rbox(0.7, 0.42, 3.4, -4.35, 0.06, 0, 0.05)], [mat.yellow, all.map(k => { const c = cyl(0.05, 1, 0, 0, 0, 12); c.rotateZ(Math.PI / 2); c.translate(-5.1, Y, Z(k)); return c; })]),
    source: part([mat.cyan, all.map(k => torus(0.17, -3.2, Z(k) - 0.215, 0.032))], [mat.white, all.map(k => box(1.45, 0.045, 0.045, -3.28, Y, Z(k)))]),
    filter: part([mat.pink, all.flatMap(k => [-2.35, -2.05].map(x => torus(0.1, x, Z(k) - 0.14)))], [mat.white, all.map(k => box(1, 0.045, 0.045, -2.05, Y, Z(k)))]),
    mesh: part([mat.white, all.map(mesh)]),
    heater: part([mat.gold, heaters.map(([x, z]) => rbox(0.2, 0.05, 0.11, x, Y + 0.05, z, 0.015))]),
    detector: part([mat.cyan, all.flatMap(k => { const p = []; for (let i = 0; i < 7; i++) { const x = xEnd + 0.2 + i * 0.085; p.push([x, Z(k) + (i % 2 ? 0.14 : -0.14)], [x, Z(k) + (i % 2 ? -0.14 : 0.14)]); } return ribbon(p, 0.028, 0.045, Y); })], [mat.white, all.map(k => box(0.26, 0.045, 0.045, xEnd + 0.1, Y, Z(k)))]),
    pads: part([mat.gold, [-1, 1].flatMap(s => Array.from({ length: 15 }, (_, i) => box(0.19, 0.04, 0.26, -1.5 + i * 0.38, 0.085, s * 1.95)))]),
  }),
};
