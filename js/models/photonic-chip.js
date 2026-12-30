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
    { id: 'coupler', name: "Fibre coupler", value: "Input", text: "Moves light from an optical fibre into the much narrower waveguides on the chip. Light lost here is a large share of the total loss." },
    { id: 'source', name: "Microring sources", value: "State generation", text: "Pump light circulating in the ring makes photon pairs or squeezed light through a nonlinear effect. The light builds up over many round trips, so a small ring is enough." },
    { id: 'filter', name: "Pump filters", value: "Noise removal", text: "Remove only the bright pump light. A single leftover pump photon could be counted as signal, so the filtering must be very strong." },
    { id: 'mesh', name: "Interferometer mesh", value: "Linear optical circuit", text: "A grid of Mach–Zehnder interferometers. With enough of them, it can perform any unitary transformation between N modes. This one has 6 modes." },
    { id: 'heater', name: "Phase shifters", value: "Control", text: "Change the refractive index by gently heating the waveguide or applying an electric field. The phase values are the program of the circuit." },
    { id: 'detector', name: "Single-photon detectors", value: "about 2 to 4 K", text: "Superconducting nanowires (SNSPDs). One photon briefly breaks superconductivity where it lands and creates an electrical signal. This part needs cooling." },
    { id: 'pads', name: "Contact pads", value: "Connection", text: "Connect the phase shifters and detectors to outside electronics." },
    { id: 'chip', name: "Silicon substrate", value: "Material", text: "Can be made with existing semiconductor factory processes. The waveguides are silicon or silicon nitride, surrounded by silicon oxide." },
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
