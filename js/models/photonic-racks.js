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
    { id: 'laser', name: "Lasers", value: "Room temperature", text: "Where everything starts. They make the pump light that drives the source chips and the local oscillator light used as a reference in the final measurement." },
    { id: 'source', name: "Source modules", value: "Room temperature", text: "Microring resonators make squeezed light and entangle it. Part of the light is measured to check whether the desired state was produced, and success is random." },
    { id: 'pnr', name: "Photon-number detectors", value: "about 12 mK", text: "Superconducting sensors that count how many photons arrive. They are the only part of Aurora that needs deep cooling, so they sit in separate refrigerators." },
    { id: 'refinery', name: "Refinery modules", value: "Room temperature", text: "Fast optical switches that use the detector results to pass on only the successful states. Combining many random sources gives a steady supply of usable ones." },
    { id: 'delay', name: "Fibre delay lines", value: "Room temperature", text: "Coiled fibre works as memory. It holds light until the detector result arrives, and lets light from different moments meet, extending entanglement through time." },
    { id: 'qpu', name: "Measurement modules (QPU)", value: "Room temperature", text: "Interfere the incoming light to weave a large cluster state, then measure it straight away. Choosing the measurement basis is how a gate is performed." },
    { id: 'fiber', name: "Fibre links", value: "Network", text: "Connect modules and racks. The qubits are already light, so no signal conversion is needed. This is a major advantage of photonics." },
    { id: 'control', name: "Control electronics", value: "Room temperature", text: "Interpret detector results in real time and set the switches and the next measurement basis. They must finish while the light is still in the delay line." },
    { id: 'rack', name: "Server racks", value: "19-inch standard", text: "Aurora fits in four standard racks, apart from its cryogenic detectors. The goal is to scale by connecting more of them." },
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
