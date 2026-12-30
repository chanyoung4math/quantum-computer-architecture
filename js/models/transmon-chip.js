// 트랜스몬 칩: 큐비트 2 x 3, 결합기, 읽기 공진기
import { mat, box, rbox, cyl, tube, ribbon, part } from './kit.js';

const X = [-1.7, 0, 1.7], Z = [-0.75, 0.75];
const T = 0.1;                         // 금속막 윗면 높이
const cross = (x, z, l, w, h, y) => [box(l, h, w, x, y, z), box(w, h, l, x, y, z)];
const qubits = X.flatMap(x => Z.map(z => [x, z]));

function meander(x, z, s) {            // 큐비트 끝에서 공급선까지 구불구불
  const pts = [[x, z + s * 0.62], [x, z + s * 0.74]];
  let side = 1;
  for (let i = 0; i < 3; i++) {
    const zz = z + s * (0.74 + i * 0.18);
    pts.push([x + side * 0.42, zz], [x + side * 0.42, zz + s * 0.18]);
    side = -side;
  }
  pts.push([x, z + s * 1.28], [x, z + s * 1.4]);
  return pts;
}
const res = qubits.map(([x, z]) => meander(x, z, Math.sign(z)));
const drives = qubits.map(([x, z]) => { const s = Math.sign(z); return [[x + 0.62, z + s * 1.95], [x + 0.62, z + s * 0.42], [x + 0.4, z + s * 0.42]]; });

export default {
  view: { target: [0, 0, 0.1], from: [0.35, 1.15, 1] },
  maxPolar: Math.PI * 0.48,
  parts: [
    { id: 'qubit', name: '트랜스몬 큐비트', value: '큐비트', text: '십자 모양 금속판이 큰 축전기 역할을 합니다. 조셉슨 접합과 합쳐져 비선형 LC 회로가 되고, 가장 낮은 두 에너지 준위를 |0⟩과 |1⟩로 씁니다.' },
    { id: 'jj', name: '조셉슨 접합', value: '비선형성', text: '십자 끝의 작은 점입니다. 준위 간격을 서로 다르게 만들어, 한 전이만 골라서 제어할 수 있게 합니다. 아래 “소자”에서 확대해 볼 수 있습니다.' },
    { id: 'coupler', name: '결합기', value: '2큐비트 게이트', text: '이웃한 큐비트를 연결합니다. 조절 가능한 결합기는 게이트를 거는 동안만 상호작용을 켜고, 나머지 시간에는 꺼 둡니다.' },
    { id: 'resonator', name: '읽기 공진기', value: '측정', text: '구불구불한 선은 마이크로파 공진기입니다. 큐비트 상태에 따라 공진 주파수가 조금 달라져, 큐비트를 직접 건드리지 않고 상태를 읽습니다.' },
    { id: 'feedline', name: '공급선', value: '측정', text: '여러 공진기를 한 줄로 읽는 선입니다. 공진기마다 주파수를 다르게 두어 큐비트 여러 개를 동시에 측정합니다.' },
    { id: 'drive', name: '제어선', value: '1큐비트 게이트', text: '큐비트 주파수에 맞춘 마이크로파 펄스를 보냅니다. 펄스의 세기와 길이, 위상이 회전 각도와 회전축을 정합니다. 공급선과 만나는 곳은 작은 다리(에어브리지)로 넘어갑니다.' },
    { id: 'film', name: '접지면', value: '회로', text: '칩을 덮는 초전도 금속막입니다. 회로는 이 막을 깎아 내어 만들고, 남은 부분은 전기적 기준면이 됩니다.' },
    { id: 'substrate', name: '기판', value: '재료', text: '실리콘이나 사파이어를 씁니다. 표면과 경계면의 결함이 큐비트 수명을 줄이기 때문에 재료 품질이 중요합니다.' },
    { id: 'package', name: '패키지와 본딩 와이어', value: '연결', text: '칩을 고정하고 가는 금속 선으로 바깥 회로와 잇습니다. 큐비트가 많아지면 칩을 뒤집어 붙이는 플립칩 방식을 많이 씁니다.' },
  ],
  build() {
    const wires = [];
    for (let i = 0; i < 15; i++) for (const s of [-1, 1]) {
      const x = -2.66 + i * 0.38;
      wires.push(tube([[x, 0.1, s * 2.84], [x, 0.3, s * 2.98], [x, 0.14, s * 3.14]], 0.013, 10, 5));
    }
    return {
      package: part([mat.gold, rbox(7.4, 0.16, 7, 0, -0.2, 0, 0.06), box(7.2, 0.22, 0.42, 0, -0.03, 3.26), box(7.2, 0.22, 0.42, 0, -0.03, -3.26), box(0.42, 0.22, 6.1, 3.4, -0.03, 0), box(0.42, 0.22, 6.1, -3.4, -0.03, 0)], [mat.steel, wires],
        [mat.dark, [-1, 1].flatMap(a => [-1, 1].map(b => cyl(0.1, 0.03, a * 3.42, 0.1, b * 3.26, 6)))]),
      substrate: part([mat.silicon, box(6.1, 0.16, 5.86, 0, -0.03, 0)]),
      film: part([mat.film, box(5.9, 0.03, 5.68, 0, 0.065, 0)],
        [mat.etched, qubits.flatMap(([x, z]) => cross(x, z, 1.24, 0.34, 0.012, 0.079)), res.flatMap(p => ribbon(p, 0.085, 0.01, 0.079)), drives.flatMap(p => ribbon(p, 0.13, 0.01, 0.079)), [-1, 1].map(s => box(5.9, 0.01, 0.17, 0, 0.079, s * 2.2))]),
      qubit: part([mat.cyan, qubits.flatMap(([x, z]) => cross(x, z, 1.04, 0.17, 0.05, T))]),
      jj: part([mat.pink, qubits.map(([x, z]) => box(0.12, 0.07, 0.1, x - 0.57, T + 0.01, z))]),
      coupler: part([mat.gold, Z.flatMap(z => [-0.85, 0.85].map(x => rbox(0.36, 0.05, 0.12, x + 0.02, T, z, 0.02))), X.map(x => rbox(0.12, 0.05, 0.3, x, T, 0, 0.02))]),
      resonator: part([mat.white, res.flatMap(p => ribbon(p, 0.034, 0.03, T))]),
      feedline: part([mat.yellow, [-1, 1].map(s => box(5.9, 0.035, 0.075, 0, T, s * 2.2))]),
      drive: part([mat.steel, drives.flatMap(p => ribbon(p, 0.05, 0.035, T + 0.02)), drives.map(p => rbox(0.09, 0.05, 0.42, p[0][0], T + 0.07, Math.sign(p[0][1]) * 2.2, 0.02))]),
    };
  },
};
