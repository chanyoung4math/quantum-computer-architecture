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
    { id: 'qubit', name: "Transmon qubit", value: "Qubit", text: "The cross-shaped metal acts as a large capacitor. With a Josephson junction it forms a nonlinear LC circuit, and its two lowest energy levels serve as |0⟩ and |1⟩." },
    { id: 'jj', name: "Josephson junction", value: "Nonlinearity", text: "The small dot at the end of each cross. It makes the energy levels unevenly spaced, so a single transition can be controlled on its own. It is enlarged in the next section." },
    { id: 'coupler', name: "Coupler", value: "Two-qubit gates", text: "Connects neighbouring qubits. A tunable coupler turns the interaction on only during a gate and keeps it off the rest of the time." },
    { id: 'resonator', name: "Readout resonator", value: "Measurement", text: "The winding line is a microwave resonator. Its frequency shifts slightly with the qubit state, so the state can be read without touching the qubit directly." },
    { id: 'feedline', name: "Feedline", value: "Measurement", text: "Reads several resonators through one line. Each resonator has its own frequency, so many qubits can be measured at once." },
    { id: 'drive', name: "Drive line", value: "Single-qubit gates", text: "Sends microwave pulses tuned to the qubit frequency. Their amplitude, length and phase set the angle and axis of rotation. Small airbridges carry the line over the feedline." },
    { id: 'film', name: "Ground plane", value: "Circuit", text: "A superconducting metal film covering the chip. The circuit is made by etching this film, and what remains is the electrical reference." },
    { id: 'substrate', name: "Substrate", value: "Material", text: "Silicon or sapphire. Defects at its surfaces and interfaces shorten qubit lifetime, so material quality matters." },
    { id: 'package', name: "Package and wire bonds", value: "Connection", text: "Holds the chip and connects it to the outside with thin metal wires. Larger processors often use flip-chip bonding instead." },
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
