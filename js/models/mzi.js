// 마흐-젠더 간섭계 하나
import { mat, box, rbox, tube, part } from './kit.js';

const A = 0.72, C = 0.13, Y = 0.12, r = 0.075;
const path = pts => [-1, 1].map(s => tube(pts.map(([x, z]) => [x, Y, s * z]), r, 60, 12, 0.35));
const straight = (x1, x2, z) => [-1, 1].map(s => { const g = tube([[x1, Y, s * z], [(x1 + x2) / 2, Y, s * z], [x2, Y, s * z]], r, 4, 12); return g; });

export default {
  view: { target: [0, 0, 0], from: [-0.35, 0.95, 1] },
  maxPolar: Math.PI * 0.48,
  parts: [
    { id: 'input', name: "Input waveguides", value: "Two paths", text: "One photon in the upper path can mean |0⟩, and in the lower path |1⟩. This is called dual-rail encoding." },
    { id: 'phi', name: "External phase φ", value: "Z rotation", text: "Delays the phase of one path only. On the Bloch sphere this is a rotation about the Z axis." },
    { id: 'dc1', name: "Directional coupler 1", value: "50:50", text: "When two waveguides run very close, light leaks from one to the other. At the right length it splits evenly, leaving the photon in a superposition of both paths." },
    { id: 'theta', name: "Internal phase θ", value: "Splitting ratio", text: "Sets the phase difference between the two paths. That decides which way the light leaves the second coupler." },
    { id: 'dc2', name: "Directional coupler 2", value: "50:50", text: "The two paths meet again and interfere. Together, θ and φ make single-qubit gates." },
    { id: 'output', name: "Output waveguides", value: "Result", text: "The two output probabilities follow sin²(θ/2) and cos²(θ/2). The light then goes to the next interferometer or a detector." },
    { id: 'chip', name: "Oxide and substrate", value: "Material", text: "Low-index silicon oxide surrounds the waveguides and confines the light. The top layer is removed here so you can see them." },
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
