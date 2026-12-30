// 조셉슨 접합 확대
import { mat, box, rbox, ball, part } from './kit.js';

const pairs = list => list.flatMap(([x, y, z]) => [ball(0.085, x - 0.1, y, z), ball(0.085, x + 0.1, y, z)]);

export default {
  view: { target: [0, 0.1, 0], from: [0.8, 0.75, 1] },
  maxPolar: Math.PI * 0.49,
  parts: [
    { id: 'top', name: "Top electrode", value: "Superconductor", text: "The aluminium layer deposited second. The area where it overlaps the bottom electrode, across the oxide, sets the strength of the junction." },
    { id: 'barrier', name: "Oxide barrier", value: "Insulator", text: "Aluminium oxide (AlOx) 1 to 2 nm thick. It does not conduct, yet Cooper pairs pass through it by quantum tunnelling. Drawn thicker than scale so you can see it." },
    { id: 'bottom', name: "Bottom electrode", value: "Superconductor", text: "The aluminium layer deposited first. Its surface is exposed to oxygen to grow a thin oxide before the second layer goes on top." },
    { id: 'pairs', name: "Cooper pairs", value: "Charge carriers", text: "Pairs of electrons in the superconductor. A current I = I_c sin φ flows without any voltage, set by the phase difference φ between the electrodes." },
    { id: 'substrate', name: "Substrate", value: "Material", text: "The silicon or sapphire that supports the electrodes." },
  ],
  build: () => ({
    substrate: part([mat.silicon, rbox(6, 0.4, 3.8, 0, -0.42, 0, 0.05)]),
    bottom: part([mat.film, rbox(3.7, 0.36, 0.95, -0.95, -0.04, 0, 0.05), rbox(1, 0.36, 2.6, -2.35, -0.04, 0, 0.05)]),
    barrier: part([mat.pink, rbox(1.16, 0.12, 1.08, 0.36, 0.2, 0, 0.03), box(0.1, 0.36, 1.08, 0.94, -0.02, 0)]),
    top: part([mat.alu, rbox(1.14, 0.34, 0.86, 0.4, 0.43, 0, 0.05), rbox(0.34, 0.84, 0.86, 1.15, 0.18, 0, 0.05), rbox(1.2, 0.36, 0.86, 1.5, -0.04, 0, 0.05), rbox(1, 0.36, 2.6, 2.35, -0.04, 0, 0.05)]),
    pairs: part([mat.cyan, pairs([[-2.35, 0.2, -0.85], [-2.3, 0.2, 0.8], [-1.5, 0.2, 0.15], [-0.7, 0.2, -0.2], [0.3, 0.66, 0.1], [1.75, 0.2, -0.12], [2.35, 0.2, 0.75], [2.4, 0.2, -0.8]])]),
  }),
};
