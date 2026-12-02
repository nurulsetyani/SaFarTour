// Globe rute SaFarTour — sumber; dibundel dengan esbuild ke assets/js/globe.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, SphereGeometry, Mesh, ShaderMaterial,
  BufferGeometry, Float32BufferAttribute, Points, Vector3, QuadraticBezierCurve3,
  TubeGeometry, Color, PlaneGeometry, AdditiveBlending, RingGeometry, MeshBasicMaterial, DoubleSide,
} from 'three';
import LAND from './land-dots.js';

const GOLD = new Color('#E8A53A');
const GOLD_GLOW = new Color('#F5C85A');
const PALE = new Color('#FBF1D9');

const OFFICES = {
  pangkalpinang: { lat: -2.13, lon: 106.11 },
  jakarta:       { lat: -6.40, lon: 106.82 },
  makkah:        { lat: 21.42, lon: 39.83 },
};
const ROUTES = [
  ['pangkalpinang', 'makkah', 0.0],
  ['jakarta', 'makkah', 0.45],
];
// Titik pusat pandang: di antara Indonesia dan Arab Saudi
const VIEW = { lat: 10, lon: 73 };

const toVec = (lat, lon, r = 1) => {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

export function mountGlobe(host, { labels = {} } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 4.7);

  const world = new Group();
  scene.add(world);

  // Bola dasar: gelap, dengan pinggiran emas tipis
  const body = new Mesh(new SphereGeometry(0.995, 64, 64), new ShaderMaterial({
    uniforms: { cRim: { value: GOLD } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 cRim; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.-max(dot(vN,vV),0.),2.6);
        vec3 base = vec3(0.105,0.082,0.06);
        gl_FragColor = vec4(base + cRim*f*0.55, 1.); }`,
  }));
  world.add(body);

  // Cahaya atmosfer: bidang menghadap kamera, memudar halus di luar bola
  const halo = new Mesh(new PlaneGeometry(3.2, 3.2), new ShaderMaterial({
    uniforms: { c: { value: GOLD } },
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 c; varying vec2 vP;
      void main(){ float r = length(vP);
        float outer = 1. - smoothstep(1.0, 1.22, r);
        float a = outer * smoothstep(0.85, 1.0, r) * 0.42;
        gl_FragColor = vec4(c, a); }`,
  }));
  halo.position.z = -0.05;
  scene.add(halo);

  // Titik-titik daratan
  const pos = new Float32Array(LAND.length / 2 * 3);
  for (let i = 0, j = 0; i < LAND.length; i += 2, j += 3) {
    const v = toVec(LAND[i] / 10, LAND[i + 1] / 10, 1.0);
    pos[j] = v.x; pos[j + 1] = v.y; pos[j + 2] = v.z;
  }
  const dotGeo = new BufferGeometry();
  dotGeo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const dotMat = new ShaderMaterial({
    uniforms: { c: { value: PALE }, size: { value: 2 * renderer.getPixelRatio() } },
    transparent: true, depthWrite: false,
    vertexShader: `uniform float size; varying float vFace;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.);
        vec3 n = normalize(normalMatrix*position); vFace = dot(n, normalize(-mv.xyz));
        gl_PointSize = size; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; varying float vFace;
      void main(){ vec2 p = gl_PointCoord-.5; if(dot(p,p)>.25) discard;
        float a = smoothstep(0.0, 0.45, vFace) * 0.62; gl_FragColor = vec4(c, a); }`,
  });
  world.add(new Points(dotGeo, dotMat));

  // Rute: tabung tipis dengan cahaya yang bergerak
  const arcs = [];
  for (const [a, b, delay] of ROUTES) {
    const p0 = toVec(OFFICES[a].lat, OFFICES[a].lon, 1.003);
    const p2 = toVec(OFFICES[b].lat, OFFICES[b].lon, 1.003);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    const lift = 1 + p0.distanceTo(p2) * 0.42;
    const curve = new QuadraticBezierCurve3(p0, mid.normalize().multiplyScalar(lift), p2);
    const mat = new ShaderMaterial({
      uniforms: { t: { value: reduce ? 1.2 : 0 }, c: { value: GOLD_GLOW }, still: { value: reduce ? 1 : 0 } },
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: `varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float t; uniform vec3 c; uniform float still; varying float vU;
        void main(){
          float drawn = step(vU, t);
          float head = exp(-pow((t - vU) * 9., 2.));
          float a = drawn * 0.38 + head * 1.0 * (1.-still);
          if (still > .5) a = 0.7;
          gl_FragColor = vec4(c, a); }`,
    });
    const tube = new Mesh(new TubeGeometry(curve, 96, 0.0055, 6, false), mat);
    world.add(tube);
    arcs.push({ mat, delay });
  }

  // Penanda kantor: titik + cincin berdenyut
  const pins = [];
  for (const [key, o] of Object.entries(OFFICES)) {
    const p = toVec(o.lat, o.lon, 1.004);
    const n = p.clone().normalize();
    const dot = new Mesh(new RingGeometry(0, 0.016, 24), new MeshBasicMaterial({ color: GOLD_GLOW, side: DoubleSide }));
    const ring = new Mesh(new RingGeometry(0.022, 0.03, 40), new MeshBasicMaterial({ color: GOLD, side: DoubleSide, transparent: true, depthWrite: false }));
    for (const m of [dot, ring]) { m.position.copy(p); m.lookAt(p.clone().add(n)); world.add(m); }
    pins.push({ key, p, ring, phase: key === 'makkah' ? 0 : key === 'jakarta' ? 0.33 : 0.66 });
  }

  // Label HTML yang mengikuti titik kantor
  const labelEls = {};
  for (const [key, text] of Object.entries(labels)) {
    const el = document.createElement('span');
    el.className = 'globe-label';
    el.textContent = text;
    el.dataset.city = key;
    host.appendChild(el);
    labelEls[key] = el;
  }

  // Orientasi & interaksi
  const base = { y: -(VIEW.lon + 90) * Math.PI / 180 , x: VIEW.lat * Math.PI / 180 };
  let rotY = base.y, rotX = base.x, dragY = 0, vel = 0, dragging = false, lastX = 0, idle = 0;
  world.rotation.order = 'XYZ';

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; vel = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = (e.clientX - lastX) / host.clientWidth * 3.2; lastX = e.clientX;
    dragY += dx; vel = dx;
  });
  const end = () => { dragging = false; idle = 0; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.style.cursor = 'grab';

  let w = 0, h = 0;
  const resize = () => {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    camera.aspect = w / h; camera.updateProjectionMatrix();
    dotMat.uniforms.size.value = Math.max(1.4, Math.min(2.2, w / 290)) * renderer.getPixelRatio();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  const tmp = new Vector3(), camDir = new Vector3();
  const placeLabels = () => {
    camDir.copy(camera.position).normalize();
    for (const pin of pins) {
      const el = labelEls[pin.key]; if (!el) continue;
      tmp.copy(pin.p).applyMatrix4(world.matrixWorld);
      const facing = tmp.clone().normalize().dot(camDir);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * w, y = (-tmp.y * 0.5 + 0.5) * h;
      const flip = x > w * 0.62;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` + (flip ? ' translateX(calc(-100% - 1.4rem))' : '');
      el.style.opacity = facing > 0.25 ? 1 : 0;
    }
  };

  let running = false, raf = 0, last = performance.now(), clock = 0;
  const frame = now => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!reduce) clock += dt;
    if (!dragging) {
      dragY += vel; vel *= 0.92;
      idle += dt;
      if (idle > 1.2) dragY *= 0.97; // kembali pelan ke rute
    }
    const sway = reduce ? 0 : Math.sin(clock * 0.18) * 0.16;
    world.rotation.set(rotX, rotY + dragY + sway, 0);
    world.updateMatrixWorld();

    for (const a of arcs) {
      if (reduce) continue;
      const cyc = (clock * 0.22 + a.delay) % 1.6; // 1.0 = gambar, 0.6 = jeda
      a.mat.uniforms.t.value = Math.min(cyc, 1.15);
    }
    for (const pin of pins) {
      const k = reduce ? 0.5 : (clock * 0.6 + pin.phase) % 1;
      pin.ring.scale.setScalar(1 + k * 1.6);
      pin.ring.material.opacity = 0.9 * (1 - k);
    }
    renderer.render(scene, camera);
    placeLabels();
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '80px' }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  host.classList.add('is-ready');
  return { start, stop };
}
