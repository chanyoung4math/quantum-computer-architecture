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
    { id: 'pulse', name: "Pulse tube cooler", value: "Cooling", text: "Compresses and expands helium gas to cool the 50 K and 4 K stages. It is what makes the refrigerator “dry”: nobody has to refill liquid helium." },
    { id: 'rt', name: "Room-temperature flange", value: "300 K", text: "The lid of the vacuum vessel. Every signal line from the control electronics enters the machine through this plate." },
    { id: 'k50', name: "50 K stage", value: "about 50 K", text: "The first barrier against heat radiation from outside and heat travelling down the cables. It has the most cooling power, tens of watts." },
    { id: 'k4', name: "4 K stage", value: "about 4 K", text: "Close to the temperature of liquid helium, cold enough for superconducting NbTi cables from here down. The low-noise HEMT amplifiers that boost the readout signal also sit here." },
    { id: 'still', name: "Still", value: "about 1 K", text: "Evaporates ³He to keep it circulating. That circulation is what keeps the cooling below running." },
    { id: 'cp', name: "Cold plate", value: "about 100 mK", text: "An intermediate stage between the still and the mixing chamber. It removes another share of the thermal noise in the cables." },
    { id: 'mxc', name: "Mixing chamber plate", value: "about 10 mK", text: "The coldest plate. A 5 GHz qubit has an excitation energy equivalent to about 240 mK, so it must be far colder than that to stay in its ground state." },
    { id: 'dilution', name: "Dilution unit", value: "Cooling", text: "³He atoms absorb heat as they cross from a concentrated phase into a dilute one. The spiral heat exchangers precool incoming ³He, and the cooling happens in the mixing chamber at the bottom." },
    { id: 'coax', name: "Coaxial cables", value: "Signal", text: "Carry the microwave pulses that control the qubits and the signals that read them. They must pass signals well but heat poorly, so they are made of stainless steel or NbTi." },
    { id: 'atten', name: "Attenuators", value: "Signal", text: "Reduce the thermal noise that follows the signal down from room temperature. One published design places 20 dB at the 4 K, cold plate and mixing chamber stages." },
    { id: 'shield', name: "Magnetic shield", value: "Protection", text: "Blocks stray magnetic fields and infrared light. The front is cut away here so you can see inside." },
    { id: 'qpu', name: "Quantum processor", value: "about 10 mK", text: "The chip that holds the qubits. The whole structure above exists to keep this fingernail-sized chip cold and quiet." },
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
