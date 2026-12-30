// 아직 페이지가 없는 구조의 갤러리용 모델
import { THREE, mat, box, rbox, cyl, ball, part } from './kit.js';

const cone = (x, z, s) => { const g = new THREE.CylinderGeometry(0.34, 0.03, 1.5, 24, 1, true); if (s < 0) g.rotateX(Math.PI); g.translate(x, s * 0.75, z); return g; };
const grid = [-1.5, -0.5, 0.5, 1.5].flatMap(x => [-1, 0, 1].map(z => [x, z]));

export const semiconductor = {
  view: { target: [0, 0.1, 0], from: [0.7, 0.55, 1] },
  parts: [],
  build: () => ({
    all: part(
      [mat.silicon, rbox(4.4, 0.5, 3, 0, -1, 0, 0.03), rbox(4.4, 0.34, 3, 0, -0.38, 0, 0.03)],
      [mat.pink, box(4.4, 0.12, 3, 0, -0.65, 0)],
      [mat.gold, [-1.5, -0.75, 0, 0.75, 1.5].map(x => rbox(0.3, 0.34, 2.2, x, 0.02, -0.4, 0.03))],
      [mat.alu, [-1.12, -0.37, 0.37, 1.12].map(x => rbox(0.36, 0.62, 1.7, x, 0.12, -0.65, 0.03))],
      [mat.cyan, [-1.12, -0.37, 0.37, 1.12].map(x => ball(0.2, x, 0.12, 0.72))],
      [mat.white, [-1.12, -0.37, 0.37, 1.12].flatMap((x, i) => { const s = i % 2 ? -1 : 1; const tip = new THREE.ConeGeometry(0.11, 0.24, 16); if (s < 0) tip.rotateX(Math.PI); tip.translate(x, 0.12 + s * 0.52, 0.72); return [cyl(0.035, 0.8, x, 0.12, 0.72), tip]; })]),
  }),
};
export const neutralAtom = {
  view: { target: [0, 0, 0], from: [0.6, 0.45, 1] },
  parts: [],
  build: () => ({
    all: part([mat.light, grid.map(([x, z]) => ball(0.17, x, 0, z))],
      [new THREE.MeshStandardMaterial({ color: 0xff6aa0, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, emissive: 0xff2a75, emissiveIntensity: 0.4 }), grid.flatMap(([x, z]) => [cone(x, z, 1), cone(x, z, -1)])]),
  }),
};
export const trappedIon = {
  view: { target: [0, 0, 0], from: [0.55, 0.42, 1] },
  parts: [],
  build: () => {
    const rod = (y, z) => { const g = cyl(0.27, 3.6, 0, 0, 0, 32); g.rotateZ(Math.PI / 2); g.translate(0, y, z); return g; };
    const cap = s => { const g = cyl(0.3, 0.7, 0, 0, 0, 32, 0.05); g.rotateZ(s > 0 ? Math.PI / 2 : -Math.PI / 2); g.translate(s * 1.95, 0, 0); return g; };
    return { all: part([mat.gold, rod(0.72, 0.72), rod(-0.72, 0.72), rod(0.72, -0.72), rod(-0.72, -0.72)], [mat.steel, cap(1), cap(-1)],
      [mat.dark, [-1, 1].map(s => rbox(0.16, 2.3, 2.3, s * 1.66, 0, 0, 0.05))],
      [mat.cyan, [-1.0, -0.62, -0.3, 0, 0.3, 0.62, 1.0].map(x => ball(0.11, x, 0, 0))]) };
  },
};
