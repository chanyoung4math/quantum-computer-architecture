// 마흐-젠더 간섭계 하나
import { mat, box, rbox, tube, part } from './kit.js';

const A = 0.72, C = 0.13, Y = 0.12, r = 0.075;
const path = pts => [-1, 1].map(s => tube(pts.map(([x, z]) => [x, Y, s * z]), r, 60, 12, 0.35));
const straight = (x1, x2, z) => [-1, 1].map(s => { const g = tube([[x1, Y, s * z], [(x1 + x2) / 2, Y, s * z], [x2, Y, s * z]], r, 4, 12); return g; });

export default {
  view: { target: [0, 0, 0], from: [-0.35, 0.95, 1] },
  maxPolar: Math.PI * 0.48,
  parts: [
    { id: 'input', name: '입력 도파로', value: '두 갈래 길', text: '광자 하나가 위쪽 길에 있으면 |0⟩, 아래쪽 길에 있으면 |1⟩로 정할 수 있습니다. 이 방식을 이중 레일 부호화라고 합니다.' },
    { id: 'phi', name: '외부 위상 φ', value: 'Z축 회전', text: '한쪽 길의 위상만 늦춥니다. 블로흐 구에서 Z축 회전에 해당합니다.' },
    { id: 'dc1', name: '방향성 결합기 1', value: '50:50', text: '두 도파로가 아주 가까워지면 빛이 옆 길로 스며듭니다. 길이를 맞추면 정확히 반씩 나뉘어, 광자가 두 길에 동시에 있는 중첩이 됩니다.' },
    { id: 'theta', name: '내부 위상 θ', value: '분배 비율', text: '두 길 사이의 위상차를 조절합니다. 두 번째 결합기에서 어느 쪽으로 나올지가 이 값으로 정해집니다.' },
    { id: 'dc2', name: '방향성 결합기 2', value: '50:50', text: '나뉘었던 빛이 다시 만나 간섭합니다. θ와 φ를 함께 조절하면 한 큐비트의 게이트를 만들 수 있습니다.' },
    { id: 'output', name: '출력 도파로', value: '결과', text: '두 출력의 확률은 θ에 따라 sin²(θ/2)와 cos²(θ/2)로 나뉩니다. 이 출력이 다음 간섭계나 검출기로 갑니다.' },
    { id: 'chip', name: '산화규소와 기판', value: '재료', text: '굴절률이 낮은 산화규소가 도파로를 감싸 빛을 가둡니다. 도파로가 보이도록 윗면은 걷어 냈습니다.' },
  ],
  build: () => ({
    chip: part([mat.silicon, rbox(8.6, 0.3, 3, 0, -0.2, 0, 0.05)], [mat.etched, box(8.5, 0.05, 2.9, 0, -0.03, 0)]),
    input: part([mat.white, straight(-4.3, -2.5, A)]),
    phi: part([mat.gold, rbox(0.95, 0.1, 0.34, -3.4, 0.26, -A, 0.03), box(0.12, 0.05, 0.6, -3.8, 0.24, -1.1), box(0.12, 0.05, 0.6, -3.0, 0.24, -1.1)]),
    dc1: part([mat.cyan, path([[-2.5, A], [-2.3, A], [-1.75, C], [-1.55, C], [-1.35, C], [-0.8, A], [-0.6, A]])]),
    theta: part([mat.white, straight(-0.6, 0.6, A)], [mat.gold, rbox(0.95, 0.1, 0.34, 0, 0.26, -A, 0.03), box(0.12, 0.05, 0.6, -0.4, 0.24, -1.1), box(0.12, 0.05, 0.6, 0.4, 0.24, -1.1)]),
    dc2: part([mat.cyan, path([[0.6, A], [0.8, A], [1.35, C], [1.55, C], [1.75, C], [2.3, A], [2.5, A]])]),
    output: part([mat.white, straight(2.5, 4.3, A)]),
  }),
};
