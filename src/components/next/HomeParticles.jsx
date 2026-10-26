import { useEffect, useRef, useState } from 'react';
import { introOut, onIntroOut, heroRevealed, markHeroRevealed } from '../../lib/intro.js';
import { gsap, ScrollTrigger } from '../../lib/motion.js';

// The opening: the field alone in the middle of the screen as the word DC (in the hero's own type), drawn as glowing
// outlines with a wave of current sweeping across them one way and sparks jumping from D to C, until the first scroll.
// `fit` is the word's half-width, so it is scaled down to fit narrow screens.
const SHOWCASE = { shape: 7, x: 0, y: -0.35, s: 1.3, fit: 2.7, o: 1, tilt: 0.1, size: 10 };
// The dark home sections the field lies behind, and the shape it takes in each, placed as in the preview's layout
// (docs/home-story-preview, `layout`): x/y offset, scale, opacity and tilt on wide screens. Shapes that sit behind
// text are kept faint there too. Light sections are left out; they cover the field.
const SECTIONS = [
  { sel: '#home', shape: 0, x: 2.6, y: 0.4, s: 1, o: 1, tilt: 0 },                                // charged sphere beside the headline
  { sel: '#trusted', shape: 1, x: 0, y: -2.7, s: 1, o: 1, tilt: 0 },                              // a beam of current along the bottom
  { sel: '#why', shape: 3, x: -0.6, y: 0, s: 1, o: 0.55, tilt: 0 },                               // a ring between the heading and the cards
  { sel: 'section[aria-labelledby="where-title"]', shape: 5, x: 0, y: 0, s: 1, o: 0.35, tilt: 0 }, // faint dust behind the photos
  { sel: '#process', shape: 6, x: 0, y: -0.6, s: 1, o: 0.55, tilt: 0.45 },                        // a rippling wave
  { sel: '#name', shape: 2, x: 0, y: 0.2, s: 1.15, o: 0.55, tilt: 0 },                            // capacitor plates behind the name
];
const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'End', 'Spacebar']);

const VERT = `
  attribute vec3 aTo; attribute vec3 aColor; attribute float aScale; attribute float aRand;
  uniform float uTime, uSize, uPR, uPush, uMorph, uBurst, uClickT, uDC, uWave, uSplit; uniform vec3 uMouse, uClick;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    // Each particle leaves at its own moment and flies straight to its place in the next shape, so the field re-forms
    // where it is instead of spreading over the page (as in the preview). Only a burst (uBurst, the first gathering
    // after the intro) swirls round, blooms outward and flares on the way.
    float k = clamp(uMorph * 1.7 - aRand * .7, 0., 1.);
    vec3 p = mix(position, aTo, k * k * (3. - 2. * k));
    float m = sin(k * 3.14159) * min(uBurst, 1.);
    float ang = m * (1.5 + aRand * 2.), c = cos(ang), s = sin(ang);
    p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
    p += p / (length(p) + 1e-4) * m * uBurst * (.3 + aRand);
    p += vec3(sin(uTime*.6+aRand*30.), cos(uTime*.5+aRand*20.), sin(uTime*.4+aRand*10.)) * .035;
    vec4 world = modelMatrix * vec4(p, 1.);
    // The pointer pushes particles aside; a click sends a shockwave ring out across the field
    vec2 d = world.xy - uMouse.xy;
    world.xy += normalize(d + 1e-4) * smoothstep(1.8, 0., length(d)) * uPush;
    vec2 q = world.xy - uClick.xy; float r = length(q);
    world.xy += normalize(q + 1e-4) * exp(-pow((r - uClickT * 7.) * 1.4, 2.)) * exp(-uClickT * 1.6) * 1.1;
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPR * (8. / -mv.z) * (1. + m * .6);
    vColor = aColor;
    vAlpha = (.45 + .55 * (.5 + .5 * sin(uTime * 1.7 + aRand * 60.))) * (1. + m * .9);
    // The word DC: letter colours, and the wave of current running left to right along the outlines
    if (uDC > 0.) {
      float dust = step(aTo.z, -1.5), d = uWave - aTo.x, w = (d > 0. && d < 1.2 ? 1. - d / 1.2 : 0.) * (1. - dust);
      vec3 lc = aTo.x < uSplit ? mix(vec3(0., .6, .87), vec3(.36, .77, .96), step(.55, aRand)) : mix(vec3(1., .36, .38), vec3(.23, .22, .79), step(.6, aRand));
      vColor = mix(aColor, mix(mix(lc, vec3(1.), step(.35, w)), vec3(.1, .12, .45), dust), uDC);
      vAlpha = mix(vAlpha, mix(.35 + .65 * w, .35, dust), uDC);
      gl_PointSize *= 1. + uDC * (w * .8 - .2);
    }
  }`;
const SPARK_VERT = `
  attribute float aA; uniform float uPR, uSpark; varying float vA;
  void main(){ vA = aA * uSpark; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = 9. * uPR * (8. / -mv.z); }`;
const SPARK_FRAG = `
  varying float vA;
  void main(){ float a = pow(smoothstep(.5, 0., length(gl_PointCoord - .5)), 1.7); gl_FragColor = vec4(.85, .95, 1., a * vA); }`;
// Jagged lightning between two points (midpoint displacement)
function bolt(a, b, amp) {
  let pts = [a, b];
  for (let lv = 0; lv < 4; lv++, amp *= 0.55) {
    const next = [pts[0]];
    for (let j = 0; j < pts.length - 1; j++) {
      const p = pts[j], q = pts[j + 1];
      next.push([(p[0] + q[0]) / 2 + (Math.random() - 0.5) * 2 * amp, (p[1] + q[1]) / 2 + (Math.random() - 0.5) * 2 * amp, 0], q);
    }
    pts = next;
  }
  return pts;
}
// The word DC in the hero's type (Saira italic 800), sampled from a canvas: the outline points, which letter each is
// on, and where D ends. Five world units wide, centred.
function dcWord() {
  const W = 900, H = 380, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.font = 'italic 800 330px Saira, sans-serif'; cx.textBaseline = 'middle';
  const wD = cx.measureText('D').width, wAll = cx.measureText('DC').width, x0 = (W - wAll) / 2;
  cx.fillStyle = '#fff'; cx.fillText('DC', x0, H / 2 + 10);
  const px = cx.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 128;
  const unit = 5.2 / wAll, step = 3, edge = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
    if (on(x, y) && (!on(x - step, y) || !on(x + step, y) || !on(x, y - step) || !on(x, y + step))) edge.push([(x - W / 2) * unit, (H / 2 - y) * unit, x < x0 + wD ? 0 : 1]);
  }
  return { edge, split: (x0 + wD - W / 2) * unit, xMin: (x0 - W / 2) * unit, xMax: (x0 + wAll - W / 2) * unit };
}
const FRAG = `
  uniform float uOpacity, uPR, uH; uniform vec4 uBand;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    // Drawn only where a dark section is on screen (two bands, in CSS px from the top of the window)
    float y = uH - gl_FragCoord.y / uPR;
    if ((y < uBand.x || y > uBand.y) && (y < uBand.z || y > uBand.w)) discard;
    float a = pow(smoothstep(.5, 0., length(gl_PointCoord - .5)), 1.7);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }`;

function buildShapes(N) {
  const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  // 0 sphere · 1 current line · 2 capacitor plates · 3 ring · 4 (unused) · 5 wide dust · 6 wave
  const shapes = Array.from({ length: 7 }, () => new Float32Array(N * 3));
  for (let i = 0; i < N; i++) {
    const o = i * 3, u = Math.random(), t = Math.random() * Math.PI * 2;
    { const th = Math.acos(rnd()), r = 3 * (0.75 + Math.random() * 0.4);
      shapes[0].set([r * Math.sin(th) * Math.cos(t), r * Math.sin(th) * Math.sin(t), r * Math.cos(th)], o); }
    { const spark = u < 0.18; shapes[1].set([rnd(9), gauss() * (spark ? 0.7 : 0.05), gauss() * (spark ? 0.7 : 0.05)], o); }
    if (u < 0.8) { const side = u < 0.4 ? -1.5 : 1.5, rr = Math.sqrt(Math.random()) * 2.3; shapes[2].set([side + gauss() * 0.03, rr * Math.cos(t), rr * Math.sin(t)], o); }
    else { const a = (Math.floor(Math.random() * 9) / 9) * Math.PI * 2; shapes[2].set([rnd(1.5), 1.6 * Math.cos(a) + gauss() * 0.02, 1.6 * Math.sin(a) + gauss() * 0.02], o); }
    { const rr = 0.55 * Math.sqrt(Math.random()), p = Math.random() * Math.PI * 2;
      shapes[3].set([(2.5 + rr * Math.cos(p)) * Math.cos(t), (2.5 + rr * Math.cos(p)) * Math.sin(t), rr * Math.sin(p)], o); }
    { const th = Math.acos(rnd()), r = 7 + Math.random() * 5;
      shapes[5].set([r * Math.sin(th) * Math.cos(t), r * Math.sin(th) * Math.sin(t), r * Math.cos(th) - 4], o); }
    { const x = rnd(8), z = rnd(4.5); shapes[6].set([x, Math.sin(x * 0.8) * 0.5 + Math.cos(z * 1.1) * 0.35 - 0.5, z], o); }
  }
  return shapes;
}

/**
 * The 3D particle field from the story preview, as the home page's background: one fixed WebGL layer under every
 * section. After the opening intro it has the middle of the screen to itself as the word DC with current running through it; the first scroll
 * (or the button) brings the hero in while the field slides over to the right and gathers into the sphere beside the
 * headline. From there it re-forms for each dark section as that section reaches the middle of the window, each
 * particle flying straight to its new place (the preview's way).
 * Light sections keep their backgrounds and cover it; it is not drawn while only they are on screen. The change of
 * shape runs on the GPU. Left out (and the hero shown at once) for reduced motion.
 */
export default function HomeParticles({ children }) {
  const ref = useRef(null);
  const revealRef = useRef(null);
  // wait: intro still playing · show: the word DC alone · done: the page is in
  const [phase, setPhase] = useState(() => (heroRevealed() ? 'done' : 'wait'));

  useEffect(() => {
    const reveal = () => { markHeroRevealed(); setPhase('done'); };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { reveal(); return undefined; }
    let dead = false;
    let cleanup = () => {};

    // Until the hand-over, a scroll gesture is caught and starts it instead of moving the page
    let ready = false, lockUntil = 0, touchY = 0;
    const locked = () => !heroRevealed() || performance.now() < lockUntil;
    const catchIt = (e, forward) => {
      if (!locked()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (forward && ready && !heroRevealed()) revealRef.current?.();
    };
    const wheel = (e) => catchIt(e, e.deltaY > 4);
    const key = (e) => { if (SCROLL_KEYS.has(e.key) && !e.target.closest?.('input, textarea, select, button')) catchIt(e, true); };
    const tstart = (e) => { touchY = e.touches[0].clientY; };
    const tmove = (e) => catchIt(e, touchY - e.touches[0].clientY > 8);
    const opts = { capture: true, passive: false };
    const unlock = () => {
      removeEventListener('wheel', wheel, opts); removeEventListener('keydown', key, opts);
      removeEventListener('touchstart', tstart, opts); removeEventListener('touchmove', tmove, opts);
    };
    if (!heroRevealed()) {
      addEventListener('wheel', wheel, opts); addEventListener('keydown', key, opts);
      addEventListener('touchstart', tstart, opts); addEventListener('touchmove', tmove, opts);
    }

    import('three').then(async (THREE) => {
      await document.fonts.load('italic 800 330px Saira').catch(() => {});
      if (dead) return;
      const canvas = ref.current;
      const narrow = innerWidth < 861;
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const PR = Math.min(devicePixelRatio, 1.5);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(PR);
      renderer.setSize(innerWidth, innerHeight, false);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
      camera.position.z = 9;

      const N = narrow ? 3800 : 7600; // as in the preview
      const shapes = buildShapes(N);
      const word = dcWord();
      shapes[7] = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const q = word.edge[i % word.edge.length], j = () => (Math.random() - 0.5) * 0.04;
        shapes[7].set(i % 8 === 7 ? [(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, -2 - Math.random() * 4] : [q[0] + j(), q[1] + j(), (Math.random() - 0.5) * 0.24], i * 3);
      }
      const from = new Float32Array(N * 3).map(() => (Math.random() * 2 - 1) * 0.05); // the field bursts out of the centre
      const to = new Float32Array(N * 3);
      const colors = new Float32Array(N * 3), scales = new Float32Array(N), rands = new Float32Array(N);
      const palette = ['#0098DE', '#5CC4F4', '#FFFFFF', '#3B38C9'].map((c) => new THREE.Color(c));
      const red = new THREE.Color('#FF5C61');
      for (let i = 0; i < N; i++) {
        const c = Math.random() < 0.08 ? red : palette[Math.floor(Math.random() * (Math.random() < 0.6 ? 2 : 4))];
        colors.set([c.r, c.g, c.b], i * 3);
        scales[i] = 0.35 + Math.random() ** 3 * 1.6;
        rands[i] = Math.random();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(from, 3));
      geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20); // never culled; skips measuring every change
      const uniforms = {
        uTime: { value: 0 }, uSize: { value: narrow ? 8 : 10 }, uPR: { value: PR }, uH: { value: innerHeight },
        uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPush: { value: 0 }, uOpacity: { value: 0 }, uMorph: { value: 0 },
        uBurst: { value: 0 }, uClick: { value: new THREE.Vector3(99, 99, 0) }, uClickT: { value: 99 },
        uBand: { value: new THREE.Vector4(0, 0, 0, 0) },
        uDC: { value: 0 }, uWave: { value: -99 }, uSplit: { value: word.split },
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const group = new THREE.Group();
      group.add(new THREE.Points(geo, mat));
      scene.add(group);

      // The sparks that jump the gap from D to C while the word is up
      const SP = 500, spPos = new Float32Array(SP * 3), spA = new Float32Array(SP), spU = Float32Array.from({ length: SP }, Math.random);
      const spGeo = new THREE.BufferGeometry();
      spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
      spGeo.setAttribute('aA', new THREE.BufferAttribute(spA, 1));
      spGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
      const spUniforms = { uPR: { value: PR }, uSpark: { value: 0 } };
      const spMat = new THREE.ShaderMaterial({ uniforms: spUniforms, vertexShader: SPARK_VERT, fragmentShader: SPARK_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const sparks = new THREE.Points(spGeo, spMat);
      sparks.visible = false;
      group.add(sparks);
      const nearD = word.edge.filter((q) => q[2] === 0 && q[0] > word.split - 0.6), nearC = word.edge.filter((q) => q[2] === 1 && q[0] < word.split + 0.6);
      let nextSpark = 0, wordT = 0;
      const runWord = (dt) => {
        wordT += dt;
        uniforms.uWave.value = word.xMin + ((wordT * 0.28) % 1) * (word.xMax - word.xMin + 1.5) - 0.75;
        if (wordT < nextSpark) return;
        nextSpark = wordT + 0.12 + Math.random() * 0.2;
        const a = nearD[(Math.random() * nearD.length) | 0], b = nearC[(Math.random() * nearC.length) | 0];
        if (!a || !b) return;
        const pts = bolt([a[0], a[1], 0], [b[0], b[1], 0], 0.35);
        for (let i = 0; i < SP; i++) {
          const f = spU[i] * (pts.length - 1), k = Math.min(pts.length - 2, f | 0), r = f - k, p = pts[k], q = pts[k + 1];
          spPos.set([p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r, 0], i * 3);
          spA[i] = 0.7 + Math.random() * 0.3;
        }
        spGeo.attributes.position.needsUpdate = true;
        spGeo.attributes.aA.needsUpdate = true;
      };
      const base = { x: 0, y: 0, tilt: 0 }; // tweened per section

      // A new shape starts from wherever each particle is now (the same sums as the shader, part-way or not)
      let cur = null;
      let morph;
      const setShape = (cfg, burst = 0, dur = 2) => {
        if (cfg === cur) return;
        cur = cfg;
        const m = uniforms.uMorph.value, B = uniforms.uBurst.value;
        for (let i = 0, o = 0; i < N; i++, o += 3) {
          const r = rands[i];
          const k = Math.min(Math.max(m * 1.7 - r * 0.7, 0), 1), e = k * k * (3 - 2 * k), w = Math.sin(k * Math.PI) * Math.min(B, 1);
          let x = from[o] + (to[o] - from[o]) * e, y = from[o + 1] + (to[o + 1] - from[o + 1]) * e, z = from[o + 2] + (to[o + 2] - from[o + 2]) * e;
          const ang = w * (1.5 + r * 2), c = Math.cos(ang), s = Math.sin(ang);
          [x, z] = [c * x - s * z, s * x + c * z];
          const f = (w * B * (0.3 + r)) / (Math.hypot(x, y, z) + 1e-4);
          from[o] = x + x * f; from[o + 1] = y + y * f; from[o + 2] = z + z * f;
        }
        to.set(shapes[cfg.shape]);
        geo.attributes.position.needsUpdate = true;
        geo.attributes.aTo.needsUpdate = true;
        uniforms.uMorph.value = 0;
        uniforms.uBurst.value = burst;
        morph?.kill();
        morph = gsap.to(uniforms.uMorph, { value: 1, duration: dur, ease: 'none' });
        const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
        const sc = cfg.fit ? Math.min(cfg.s, (halfW * 0.88) / cfg.fit) : cfg.s * (narrow ? 0.7 : 1);
        gsap.to(base, { x: narrow ? 0 : cfg.x, y: cfg.y, tilt: cfg.tilt, duration: 1.8, ease: 'power3.inOut', overwrite: true });
        gsap.to(group.scale, { x: sc, y: sc, z: sc, duration: 1.8, ease: 'power3.inOut', overwrite: true });
        gsap.to(uniforms.uSize, { value: (cfg.size ?? 10) * (narrow ? 0.8 : 1), duration: 1.8, overwrite: true });
        gsap.to(uniforms.uOpacity, { value: cfg.o * (narrow ? 0.6 : 1), duration: 1.4, overwrite: true });
      };

      // Where each dark section runs, in page coordinates (a pinned section's spacer covers its pinned distance)
      let ranges = [];
      const measure = () => {
        ranges = SECTIONS.map((cfg) => {
          let el = document.querySelector(cfg.sel);
          if (!el) return null;
          if (el.parentElement?.classList.contains('pin-spacer')) el = el.parentElement;
          const r = el.getBoundingClientRect();
          return { cfg, top: r.top + scrollY, bottom: r.bottom + scrollY };
        }).filter(Boolean).sort((a, b) => a.top - b.top);
        ranges.forEach((r, i) => { const n = ranges[i + 1]; r.join = n && n.top - r.bottom < 2; }); // neighbours make one band
      };
      measure();
      ScrollTrigger.addEventListener('refresh', measure);

      const ndc = new THREE.Vector2(), tmp = new THREE.Vector3();
      const toWorld = (x, y, out) => {
        tmp.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
        out.copy(camera.position).addScaledVector(tmp, -camera.position.z / tmp.z);
      };
      let pushTo = 0;
      const move = (e) => { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); pushTo = fine ? 0.9 : 0; };
      const leave = () => { pushTo = 0; };
      const down = (e) => { toWorld((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1, uniforms.uClick.value); uniforms.uClickT.value = 0; };
      addEventListener('pointermove', move, { passive: true });
      addEventListener('pointerdown', down, { passive: true });
      document.addEventListener('pointerleave', leave);

      // The hand-over: the hero comes in while the word slides over to the right and gathers into the sphere
      revealRef.current = () => {
        gsap.to(uniforms.uDC, { value: 0, duration: 1.2, ease: 'power2.inOut' });
        gsap.to(spUniforms.uSpark, { value: 0, duration: 0.3, onComplete: () => { sparks.visible = false; } });
        lockUntil = performance.now() + 1100; // a trackpad's follow-through must not carry the page past the hero
        setShape(SECTIONS[0], 0, 2.4);
        reveal();
        setTimeout(unlock, 1150);
      };

      let lastY = scrollY, vel = 0, shown = true, t = 0;
      const tick = (_, dtMs) => {
        const dt = Math.min(dtMs / 1000, 0.05);
        const y = scrollY, H = innerHeight;
        vel = vel * 0.9 + (y - lastY) * 0.1; lastY = y;
        // The bands of dark section now on screen, and the section in the middle of the window
        const bands = [];
        let mid = null;
        for (let i = 0; i < ranges.length; i++) {
          const r = ranges[i];
          if (y + H * 0.5 >= r.top && y + H * 0.5 < r.bottom) mid = r;
          if (r.bottom <= y || r.top >= y + H) continue;
          const b = [Math.max(r.top - y, 0), Math.min(r.bottom - y, H)];
          const last = bands[bands.length - 1];
          if (last && ranges[i - 1]?.join && last[1] >= b[0] - 2) last[1] = b[1];
          else bands.push(b);
        }
        if (heroRevealed() && mid) setShape(mid.cfg);
        if (cur === SHOWCASE) bands.splice(0, bands.length, [0, H]);
        if (!bands.length || uniforms.uOpacity.value < 0.005) {
          if (shown) { renderer.clear(); shown = false; } // nothing to draw over the light sections
          return;
        }
        shown = true;
        const [a = [0, 0], b = [0, 0]] = bands;
        uniforms.uBand.value.set(a[0], a[1], b[0], b[1]);
        t += dt;
        uniforms.uTime.value = t;
        uniforms.uClickT.value += dt;
        group.position.set(base.x, base.y, 0);
        // The word faces the viewer, swaying gently in 3D; every other shape turns
        if (cur === SHOWCASE) { runWord(dt); group.rotation.y = -0.2 + Math.sin(t * 0.25) * 0.15; }
        else group.rotation.y += dt * (0.12 + Math.min(Math.abs(vel) * 0.004, 0.6));
        if (cur?.shape === 1) group.rotation.y *= 0.96; // the beam settles facing the viewer
        group.rotation.x = base.tilt + Math.sin(t * 0.2) * (cur === SHOWCASE ? 0.06 : 0.15);
        camera.position.x += (ndc.x * 0.5 - camera.position.x) * 0.04; // the preview's mouse parallax
        camera.position.y += (ndc.y * 0.35 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);
        uniforms.uPush.value += (pushTo - uniforms.uPush.value) * 0.08;
        toWorld(ndc.x, ndc.y, uniforms.uMouse.value);
        renderer.render(scene, camera);
      };
      gsap.ticker.add(tick);

      const resize = () => {
        camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
        renderer.setSize(innerWidth, innerHeight, false);
        uniforms.uH.value = innerHeight;
      };
      addEventListener('resize', resize);

      // Once the intro uncovers the page: the word DC gathers out of the centre, then the current starts running, unless
      // the visitor has already moved on (a #link, a return)
      const start = () => {
        if (heroRevealed() || scrollY > 40 || location.hash) { reveal(); unlock(); return; }
        setPhase('show');
        setShape(SHOWCASE, 1, 3);
        gsap.to(uniforms.uDC, { value: 1, duration: 1.6, ease: 'power2.out' });
        gsap.delayedCall(2.2, () => { if (cur !== SHOWCASE) return; sparks.visible = true; gsap.to(spUniforms.uSpark, { value: 1, duration: 0.4 }); });
        setTimeout(() => { ready = true; }, 700);
      };
      const offIntro = introOut() ? (start(), null) : onIntroOut(start);

      cleanup = () => {
        offIntro?.();
        revealRef.current = null;
        gsap.ticker.remove(tick);
        gsap.killTweensOf([uniforms.uMorph, uniforms.uOpacity, uniforms.uSize, uniforms.uDC, spUniforms.uSpark, base, group.scale]);
        ScrollTrigger.removeEventListener('refresh', measure);
        removeEventListener('pointermove', move);
        removeEventListener('pointerdown', down);
        document.removeEventListener('pointerleave', leave);
        removeEventListener('resize', resize);
        geo.dispose(); mat.dispose(); spGeo.dispose(); spMat.dispose(); renderer.dispose();
      };
    }).catch(() => { reveal(); unlock(); }); // no WebGL: the page simply comes in

    return () => { dead = true; unlock(); cleanup(); };
  }, []);

  return (
    // A stacking context of its own, so the fixed field sits under every section. The navy is here, not on the canvas:
    // the canvas is painted over what follows the page too (the footer), so it must stay clear outside the dark bands
    <div data-phase={phase} className="home-field relative isolate bg-brand-navy-deep" style={phase === 'done' ? undefined : { '--film': 0 }}>
      <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 size-full" />
      {children}
      <button
        type="button"
        onClick={() => revealRef.current?.()}
        tabIndex={phase === 'show' ? 0 : -1}
        aria-hidden={phase !== 'show'}
        className={`fixed bottom-[clamp(28px,6vh,56px)] left-1/2 z-10 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-3 border-0 bg-transparent font-mono text-[11px] tracking-[.32em] text-white/80 uppercase transition-[opacity,translate] duration-700 ${phase === 'show' ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
      >
        Scroll to power up
        <span aria-hidden="true" className="relative h-12 w-0.5 overflow-hidden bg-white/20"><i className="absolute inset-x-0 top-0 h-1/2 animate-[field-cue_1.6s_ease-in-out_infinite] bg-brand-cyan" /></span>
      </button>
    </div>
  );
}
