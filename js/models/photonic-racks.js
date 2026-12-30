// 모듈형 광자 양자컴퓨터. Xanadu Aurora의 구성을 단순화
import { THREE, mat, box, rbox, cyl, tube, part } from './kit.js';

const RX = [-3, -1.5, 0, 1.5], W = 1.2, D = 1.3, H = 3.6;
const front = D / 2;
const frame = x => [-1, 1].flatMap(a => [-1, 1].map(b => box(0.07, H, 0.07, x + a * W / 2, 0, b * D / 2)))
  .concat([-H / 2, H / 2].map(y => rbox(W + 0.12, 0.08, D + 0.12, x, y, 0, 0.02)));
const unit = (x, y, h) => rbox(W - 0.12, h, D - 0.12, x, y, 0, 0.03);
const slots = (x, y0, n, gap) => Array.from({ length: n }, (_, i) => [x, y0 + i * gap]);

const src = slots(-1.5, -1.45, 6, 0.5), ref = slots(0, -1.45, 3, 0.42), qpu = slots(1.5, -1.3, 5, 0.58);
const delays = [[-0.27, 0.32], [0.27, 0.32], [-0.27, 0.84], [0.27, 0.84], [-0.27, 1.36], [0.27, 1.36]];
const link = (a, b, sag, z = 0.24) => tube([[a[0], a[1], front], [a[0] + (b[0] - a[0]) * 0.2, a[1] - sag * 0.6, front + z], [a[0] + (b[0] - a[0]) * 0.8, b[1] - sag, front + z], [b[0], b[1], front]], 0.022, 30, 7);

export default {
  view: { target: [0.15, -0.05, 0], from: [-0.42, 0.3, 1] },
  maxPolar: Math.PI * 0.5,
  parts: [
    { id: 'laser', name: '레이저', value: '상온', text: '모든 것의 시작점입니다. 광원 칩을 켜는 펌프 빛과, 마지막 측정에서 기준이 되는 국소 발진기 빛을 만듭니다.' },
    { id: 'source', name: '광원 모듈', value: '상온', text: '미세 고리 공진기에서 압착광을 만들고 서로 얽습니다. 일부를 측정해 원하는 양자 상태가 나왔는지 확인하는데, 성공은 확률적입니다.' },
    { id: 'pnr', name: '광자수 분해 검출기', value: '약 12 mK', text: '광자가 몇 개 왔는지 세는 초전도 센서입니다. Aurora에서 극저온이 필요한 부분은 이 검출기뿐이라 별도 냉동기에 둡니다.' },
    { id: 'refinery', name: '선별 모듈', value: '상온', text: '검출 결과를 받아 성공한 상태만 골라 보내는 빠른 광 스위치입니다. 확률적인 광원을 여러 개 묶어 쓸 만한 상태를 안정적으로 내보냅니다.' },
    { id: 'delay', name: '광섬유 지연선', value: '상온', text: '감아 둔 광섬유가 메모리 역할을 합니다. 검출 결과가 나올 때까지 빛을 붙잡아 두고, 서로 다른 시각의 빛을 만나게 해 시간 방향으로도 얽힘을 잇습니다.' },
    { id: 'qpu', name: '측정 모듈 (QPU)', value: '상온', text: '들어온 빛을 간섭시켜 큰 클러스터 상태로 엮고 바로 측정합니다. 어떤 기준으로 측정할지를 바꾸는 것이 곧 게이트입니다.' },
    { id: 'fiber', name: '광섬유 연결', value: '네트워크', text: '모듈과 모듈, 랙과 랙을 잇습니다. 큐비트가 이미 빛이라 신호 변환 없이 연결되는 점이 광학 방식의 큰 장점입니다.' },
    { id: 'control', name: '제어 전자장치', value: '상온', text: '검출 결과를 실시간으로 해석해 스위치와 다음 측정 기준을 정합니다. 빛이 지연선을 도는 동안 계산을 끝내야 합니다.' },
    { id: 'rack', name: '서버 랙', value: '19인치 규격', text: 'Aurora는 표준 랙 4개에 들어갑니다. 랙을 더 이어 붙이는 방식으로 확장하는 것이 목표입니다.' },
  ],
  build() {
    const discs = delays.map(([x, y]) => { const c = cyl(0.23, 0.06, 0, 0, 0, 36); c.rotateX(Math.PI / 2); c.translate(x, y, front - 0.02); return c; });
    return {
      rack: part([mat.white, RX.flatMap(frame)]),
      laser: part([mat.dark, [-1.4, -0.9, -0.4].map(y => unit(-3, y, 0.4))], [mat.pink, [-1.4, -0.9, -0.4].flatMap(y => [-0.3, 0, 0.3].map(dx => { const c = cyl(0.055, 0.06, 0, 0, 0, 16); c.rotateX(Math.PI / 2); c.translate(-3 + dx, y, front - 0.03); return c; }))]),
      control: part([mat.silicon, [0.25, 0.65, 1.05, 1.45].map(y => unit(-3, y, 0.32))], [mat.cyan, [0.25, 0.65, 1.05, 1.45].flatMap(y => [0, 1, 2, 3, 4, 5].map(i => box(0.05, 0.05, 0.02, -3.4 + i * 0.1, y, front - 0.05)))]),
      source: part([mat.alu, src.map(([x, y]) => unit(x, y, 0.38))], [mat.gold, src.flatMap(([x, y]) => [-0.36, -0.12, 0.12, 0.36].map(d => box(0.17, 0.17, 0.03, x + d, y, front - 0.05)))]),
      refinery: part([mat.alu, ref.map(([x, y]) => unit(x, y, 0.33))], [mat.cyan, ref.map(([x, y]) => box(0.8, 0.1, 0.03, x, y, front - 0.05))]),
      delay: part([mat.white, discs, box(W - 0.1, 1.7, 0.05, 0, 0.84, front - 0.12)], [mat.yellow, delays.flatMap(([x, y]) => [0.1, 0.15, 0.2].map(r => { const g = new THREE.TorusGeometry(r, 0.024, 8, 40); g.translate(x, y, front + 0.03); return g; }))]),
      qpu: part([mat.dark, qpu.map(([x, y]) => unit(x, y, 0.42))], [mat.gold, qpu.map(([x, y]) => box(0.3, 0.26, 0.03, x, y, front - 0.05))], [mat.light, qpu.map(([x, y]) => box(0.14, 0.12, 0.04, x, y, front - 0.045))]),
      pnr: part([mat.steel, cyl(0.52, 2.5, 3.1, -0.45, 0, 48), cyl(0.58, 0.1, 3.1, 0.82, 0, 48), cyl(0.58, 0.06, 3.1, -0.3, 0, 48), cyl(0.2, 0.4, 3.0, 1.05, -0.1), cyl(0.12, 0.3, 3.35, 1, 0.15)], [mat.dark, cyl(0.54, 0.1, 3.1, -1.74, 0, 48), rbox(0.26, 0.22, 0.26, 3.0, 1.34, -0.1)]),
      fiber: part([mat.yellow,
        [-1.4, -0.9, -0.4].flatMap((y, i) => [0, 1].map(k => link([-2.7 + k * 0.1, y], [-1.95 + k * 0.05, src[i * 2 + k][1]], 0.12))),
        src.map(([x, y], i) => link([x + 0.48, y], [delays[i][0] + (i % 2 ? 0.2 : -0.2), delays[i][1]], 0.14, 0.2 + i * 0.025)),
        ref.flatMap(([x, y], i) => [0, 1].map(k => link([x + 0.45, y + k * 0.06], [1.1, qpu[Math.min(4, i + k * 2)][1]], 0.16, 0.22 + k * 0.05))),
        [0, 1, 2, 3].map(i => tube([[-1.3 + i * 0.1, H / 2 - 0.3, front - 0.1], [-1.3 + i * 0.1, H / 2 + 0.25, 0.3], [0.6, H / 2 + 0.5 + i * 0.05, 0.1 + i * 0.1], [2.5, H / 2 + 0.2, 0.05 + i * 0.08], [3.3 + i * 0.04, 1.1, 0.12 + i * 0.05]], 0.022, 50, 7))]),
    };
  },
};
