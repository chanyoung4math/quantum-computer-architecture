// 모델을 만드는 공통 재료와 도형
import * as THREE from '../../vendor/three.bundle.min.js';
export { THREE };

const std = o => new THREE.MeshStandardMaterial(o);
export const mat = {
  gold:   std({ color: 0xe9b04a, metalness: 1, roughness: 0.27 }),
  goldDim:std({ color: 0xc98f35, metalness: 1, roughness: 0.42 }),
  steel:  std({ color: 0xd5dbe4, metalness: 1, roughness: 0.3 }),
  copper: std({ color: 0xd98458, metalness: 1, roughness: 0.32 }),
  alu:    std({ color: 0xc3ccd8, metalness: 0.9, roughness: 0.38 }),
  dark:   std({ color: 0x3d4458, metalness: 0.4, roughness: 0.45 }),
  silicon:std({ color: 0x56628a, metalness: 0.75, roughness: 0.25 }),
  film:   std({ color: 0xa9b6cc, metalness: 0.85, roughness: 0.34 }),
  etched: std({ color: 0x27305a, metalness: 0.3, roughness: 0.5 }),
  white:  std({ color: 0xf4f6fa, metalness: 0, roughness: 0.5 }),
  yellow: std({ color: 0xffd21f, metalness: 0, roughness: 0.45 }),
  cyan:   std({ color: 0x4fd8f2, metalness: 0, roughness: 0.35 }),
  light:  std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4 }),
  pink:   std({ color: 0xff4d8d, emissive: 0xff2a75, emissiveIntensity: 0.35, roughness: 0.4 }),
  glass:  new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }),
};

const at = (geo, x, y, z) => { geo.translate(x, y, z); return geo; };
export const box = (w, h, d, x = 0, y = 0, z = 0) => at(new THREE.BoxGeometry(w, h, d), x, y, z);
export const rbox = (w, h, d, x = 0, y = 0, z = 0, r = 0.04) => at(new THREE.RoundedBoxGeometry(w, h, d, 3, r), x, y, z);
export const cyl = (r, h, x = 0, y = 0, z = 0, seg = 24, r2 = r) => at(new THREE.CylinderGeometry(r2, r, h, seg), x, y, z);
export const ball = (r, x = 0, y = 0, z = 0) => at(new THREE.SphereGeometry(r, 24, 16), x, y, z);
export const tube = (pts, r, steps = 24, sides = 8, tension = 0.5) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension), steps, r, sides);

// 축에 나란한 선분들로 된 납작한 배선
export function ribbon(pts, w, h, y) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [x1, z1] = pts[i - 1], [x2, z2] = pts[i];
    out.push(box(Math.abs(x2 - x1) + w, h, Math.abs(z2 - z1) + w, (x1 + x2) / 2, y, (z1 + z2) / 2));
  }
  return out;
}

// [재료, 도형들] 묶음을 부품 하나로 합친다
export function part(...sets) {
  const g = new THREE.Group();
  for (const [m, ...geos] of sets) {
    const list = geos.flat(Infinity).map(x => {
      const n = x.index ? x.toNonIndexed() : x;
      for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
      return n;
    });
    g.add(new THREE.Mesh(THREE.mergeGeometries(list), m));
  }
  return g;
}
