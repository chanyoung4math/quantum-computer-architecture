// 3D 뷰어: 모델 표시, 처음 한 바퀴 회전, 드래그, 부품 테두리(hover/선택)
import * as THREE from '../vendor/three.bundle.min.js';

const OUTLINE_PX = 3;
const TURN_MS = 7000;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const quadVert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const quadFrag = `
  uniform sampler2D mask; uniform vec2 px; uniform float radius; uniform vec3 color; varying vec2 vUv;
  void main(){
    float inside = texture2D(mask, vUv).r;
    float near = 0., gap = 0.;
    for (int i = 0; i < 24; i++) {
      float a = 6.2831853 * float(i) / 24.;
      vec2 d = vec2(cos(a), sin(a)) * px;
      near = max(near, texture2D(mask, vUv + d * radius).r);
      gap = max(gap, texture2D(mask, vUv + d * radius * .35).r);
    }
    // 부품 바로 바깥은 어두운 선, 그 바깥은 흰 테두리. 흰 부품도 구분된다
    near = max(near, gap);
    float edge = near * (1. - inside), dark = gap * (1. - inside);
    gl_FragColor = vec4(mix(color, vec3(.03, .05, .22), dark), max(edge, inside * .14));
  }`;

export class Viewer {
  constructor(canvas, model, { spin = false, onHover = () => {}, onPick = () => {} } = {}) {
    this.canvas = canvas;
    this.model = model;
    this.onHover = onHover;
    this.active = null;
    this.dirty = true;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.03).texture;
    this.scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 7, 6);
    const rim = new THREE.DirectionalLight(0xbfd4ff, 1.4);
    rim.position.set(-6, 2, -5);
    this.scene.add(key, rim);

    this.pivot = new THREE.Group();
    this.parts = new Map();
    for (const [id, group] of Object.entries(model.build())) {
      group.traverse(o => { o.userData.part = id; });
      this.parts.set(id, group);
      this.pivot.add(group);
    }
    this.scene.add(this.pivot);
    const { min, max } = new THREE.Box3().setFromObject(this.pivot);
    this.corners = [min.x, max.x].flatMap(x => [min.y, max.y].flatMap(y => [min.z, max.z].map(z => new THREE.Vector3(x, y, z))));
    if (model.round) this.corners = this.corners.map(c => new THREE.Vector3(c.x * 0.72, c.y, c.z * 0.72));  // 둥근 모델은 상자 모서리가 비어 있다

    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
    this.controls = new THREE.OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableZoom = false;       // 휠은 페이지 스크롤에 양보하고 버튼으로 확대
    this.controls.enableDamping = !calm.matches;
    this.controls.minPolarAngle = 0.15;
    this.controls.maxPolarAngle = model.maxPolar ?? Math.PI * 0.62;
    canvas.style.touchAction = 'pan-y';     // 모바일에서 세로 스크롤 유지
    this.controls.addEventListener('change', () => { this.dirty = true; });
    this.frame();

    this.setupOutline();
    this.setupPointer(onPick);

    this.turn = spin && !calm.matches ? { start: null } : null;
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement);
    this.io = new IntersectionObserver(([e]) => {
      this.renderer.setAnimationLoop(e.isIntersecting ? t => this.tick(t) : null);
    });
    this.io.observe(canvas);
  }

  frame() {
    const v = this.model.view;
    this.controls.target.set(...v.target);
    const dir = new THREE.Vector3(...v.from).normalize();
    // 모델을 감싸는 상자의 꼭짓점이 모두 화면에 들어올 때까지 물러난다
    const place = d => { this.camera.position.copy(this.controls.target).addScaledVector(dir, d); this.camera.lookAt(this.controls.target); this.camera.updateMatrixWorld(); };
    const fits = () => this.corners.every(c => { const p = c.clone().project(this.camera); return Math.abs(p.x) < 0.95 && p.y < 0.9 && p.y > -0.86; });
    let near = 1, far = 80;
    for (let i = 0; i < 24; i++) { const mid = (near + far) / 2; place(mid); if (fits()) far = mid; else near = mid; }
    place(far * (this.zoom ?? 1));
    this.controls.update();
    this.dirty = true;
  }

  setupOutline() {
    this.maskTarget = new THREE.WebGLRenderTarget(4, 4, { samples: 4 });
    this.maskMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false });
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: quadVert, fragmentShader: quadFrag,
        transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
        uniforms: {
          mask: { value: this.maskTarget.texture },
          px: { value: new THREE.Vector2() },
          radius: { value: OUTLINE_PX },
          color: { value: new THREE.Color(1, 1, 1) },
        },
      }));
    this.quad.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quad);
    this.quadCamera = new THREE.Camera();
  }

  setupPointer(onPick) {
    const ray = new THREE.Raycaster();
    const at = new THREE.Vector2();
    const hit = e => {
      const r = this.canvas.getBoundingClientRect();
      at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
      ray.setFromCamera(at, this.camera);
      const found = ray.intersectObject(this.pivot, true).find(h => !h.object.userData.ghost);
      return found?.object.userData.part ?? null;
    };
    let down = null;
    this.canvas.addEventListener('pointerdown', e => {
      down = [e.clientX, e.clientY];
      this.turn = null;                     // 손으로 잡으면 자동 회전을 멈춘다
      this.canvas.classList.add('grabbing');
    });
    addEventListener('pointerup', () => this.canvas.classList.remove('grabbing'));
    this.canvas.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      this.onHover(hit(e), e);
    });
    this.canvas.addEventListener('pointerleave', () => this.onHover(null));
    this.canvas.addEventListener('click', e => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) onPick(hit(e));
    });
  }

  // 테두리를 그릴 부품. null 이면 없음, 'all' 이면 모델 전체
  setActive(id) {
    if (id === this.active) return;
    this.active = id;
    this.dirty = true;
  }

  zoomBy(f) {
    this.zoom = THREE.MathUtils.clamp((this.zoom ?? 1) * f, 0.4, 1.4);
    const off = this.camera.position.clone().sub(this.controls.target);
    const base = off.length() / (this.lastZoom ?? 1);
    this.camera.position.copy(this.controls.target).add(off.setLength(base * this.zoom));
    this.lastZoom = this.zoom;
    this.controls.update();
  }

  reset() {
    this.turn = null;
    this.zoom = this.lastZoom = 1;
    this.pivot.rotation.y = 0;
    this.frame();
  }

  resize() {
    const box = this.canvas.parentElement;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.maskTarget.setSize(w * ratio, h * ratio);
    const u = this.quad.material.uniforms;
    u.px.value.set(1 / (w * ratio), 1 / (h * ratio));
    u.radius.value = OUTLINE_PX * ratio;
    const before = this.camera.aspect;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (!this.sized || Math.abs(before - w / h) > 0.02) { this.sized = true; this.lastZoom = this.zoom ?? 1; this.frame(); }
    this.render();
  }

  tick(t) {
    if (this.turn) {
      this.turn.start ??= t;
      const k = Math.min((t - this.turn.start) / TURN_MS, 1);
      const eased = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      this.pivot.rotation.y = eased * Math.PI * 2;
      this.dirty = true;
      if (k === 1) { this.pivot.rotation.y = 0; this.turn = null; }
    }
    this.controls.update();
    if (this.dirty) this.render();
  }

  render() {
    this.dirty = false;
    const { renderer, scene, camera } = this;
    renderer.autoClear = true;
    renderer.render(scene, camera);
    if (!this.active) return;

    const shown = [...this.parts].map(([id, g]) => [g, g.visible, this.active === 'all' || id === this.active]);
    shown.forEach(([g, , on]) => { g.visible = on; });
    scene.overrideMaterial = this.maskMaterial;
    renderer.setRenderTarget(this.maskTarget);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    scene.overrideMaterial = null;
    shown.forEach(([g, was]) => { g.visible = was; });

    renderer.autoClear = false;
    renderer.render(this.quadScene, this.quadCamera);
  }
}
