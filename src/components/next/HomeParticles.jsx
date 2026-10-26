import { useEffect, useRef, useState } from 'react';
import { introOut, onIntroOut, heroRevealed, markHeroRevealed } from '../../lib/intro.js';
import { gsap, ScrollTrigger } from '../../lib/motion.js';

// The opening showcase: the field alone on screen as the logo's + and − terminals, until the first scroll. `fit` is the
// half-width it needs, so it is scaled down to fit narrow screens.
const SHOWCASE = { shape: 7, x: 0, y: 0, s: 1, fit: 3.9, o: 1, tilt: 0, size: 11 };
// The terminals: centres at ±CX, ring radius, and the arm length and thickness of the + and −
const CX = 2.2, RR = 1, ARM = 0.56, BAR = 0.14;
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
  uniform float uTime, uSize, uPR, uPush, uMorph, uBurst, uClickT, uFlash; uniform vec3 uMouse, uClick;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    // Each particle leaves at its own moment and flies straight to its place in the next shape, so the field re-forms
    // where it is instead of spreading over the page (as in the preview). Only the opening hand-over (uBurst) swirls
    // round, blooms outward and flares on the way.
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
    vAlpha = (.45 + .55 * (.5 + .5 * sin(uTime * 1.7 + aRand * 60.))) * (1. + m * .9) * (1. + uFlash);
  }`;
// The opening's live current (the arcs across the gap and the pulses along the rail), one colour, faded by uArc
const ARC_VERT = `
  attribute float aA; attribute float aS; uniform float uPR, uDot, uArc; varying float vA;
  void main(){
    vA = aA * uArc;
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uDot * aS * uPR * (8. / -mv.z);
  }`;
const ARC_FRAG = `
  varying float vA;
  void main(){
    float a = pow(smoothstep(.5, 0., length(gl_PointCoord - .5)), 1.7);
    gl_FragColor = vec4(.82, .94, 1., a * vA);
  }`;

// A lightning path between two points: midpoint displacement, each level about half as rough as the last
function bolt(a, b, amp) {
  let pts = [a, b];
  for (let lv = 0; lv < 6; lv++, amp *= 0.55) {
    const next = [pts[0]];
    for (let j = 0; j < pts.length - 1; j++) {
      const p = pts[j], q = pts[j + 1], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1, off = (Math.random() - 0.5) * amp;
      next.push([(p[0] + q[0]) / 2 - (dy / len) * off, (p[1] + q[1]) / 2 + (dx / len) * off, (p[2] + q[2]) / 2 + (Math.random() - 0.5) * amp * 0.5], q);
    }
    pts = next;
  }
  return pts;
}
// The bolt's two ends, on the facing edges of the + and − rings
const boltEnd = (sx) => { const th = (Math.random() - 0.5) * 0.9; return [sx * (CX - RR * Math.cos(th)), RR * Math.sin(th), 0]; };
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
  // 0 sphere · 1 current line · 2 capacitor plates · 3 ring · 4 (unused) · 5 wide dust · 6 wave · 7 terminals
  const shapes = Array.from({ length: 8 }, () => new Float32Array(N * 3));
  // Each particle's part in the terminals: 0 dust · 1 + ring · 2 + sign · 3 + fill · 4 − ring · 5 − sign · 6 rail
  const roles = new Uint8Array(N);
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
    // 7 terminals, drawn as the logo's rail: line, + node (ring, faint fill, bright +), gap, − node (ring, bright −), line
    { const f = i / N, role = f < 0.26 ? 0 : f < 0.36 ? 1 : f < 0.46 ? 2 : f < 0.53 ? 3 : f < 0.64 ? 4 : f < 0.7 ? 5 : 6;
      let x, y, z = gauss() * 0.04;
      if (role === 0) { x = rnd(13); y = rnd(7); z = -2 - Math.random() * 8; }
      else if (role === 1 || role === 4) { const r = RR + gauss() * 0.03; x = (role === 1 ? -CX : CX) + r * Math.cos(t); y = r * Math.sin(t); }
      else if (role === 2 || role === 5) { const across = role === 5 || u < 0.5; x = (role === 2 ? -CX : CX) + (across ? rnd(ARM) : rnd(BAR / 2)); y = across ? rnd(BAR / 2) : rnd(ARM); }
      else if (role === 3) { const r = RR * 0.92 * Math.sqrt(Math.random()); x = -CX + r * Math.cos(t); y = r * Math.sin(t); }
      else { x = (Math.random() < 0.5 ? -1 : 1) * (CX + RR + 0.06 + Math.random() ** 0.8 * 11); y = gauss() * 0.025; z = gauss() * 0.02; }
      roles[i] = role;
      shapes[7].set([x, y, z], o); }
  }
  return { shapes, roles };
}

/**
 * The 3D particle field from the story preview, as the home page's background: one fixed WebGL layer under every
 * section. After the opening intro it has the screen to itself as the logo's + and − terminals, with current running
 * along the rail and arcing across the gap (docs/opening-previews, option A); the first scroll (or the button) bursts
 * it back into a sphere behind the hero while the hero builds in. From there it re-forms for each dark section
 * as that section reaches the middle of the window, each particle flying straight to its new place (the preview's way).
 * Light sections keep their backgrounds and cover it; it is not drawn while only they are on screen. The change of
 * shape runs on the GPU. Left out (and the hero shown at once) for reduced motion.
 */
export default function HomeParticles({ children }) {
  const ref = useRef(null);
  const revealRef = useRef(null);
  // wait: intro still playing · show: the terminals alone · done: the page is in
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

    import('three').then((THREE) => {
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
      const { shapes, roles } = buildShapes(N);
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
      // The opening's own colours, as the brand rail: white + and − on cyan rings (a touch of red in the −); the field
      // blends back to its usual colours as the terminals burst
      const showColors = colors.slice();
      const pick = (...cs) => cs[Math.floor(Math.random() * cs.length)];
      const [cyan, light, white] = palette;
      for (let i = 0; i < N; i++) {
        const role = roles[i];
        const c = role === 1 ? pick(cyan, light, light) : role === 4 ? pick(light, cyan, light, red)
          : role === 2 || role === 5 ? pick(white, white, white, light) : role === 3 || role === 6 ? cyan : null;
        if (c) showColors.set([c.r, c.g, c.b], i * 3);
      }
      const live = (heroRevealed() ? colors : showColors).slice();
      const fieldColours = (duration) => {
        const p = { k: 0 };
        gsap.to(p, {
          k: 1, duration, ease: 'power2.inOut',
          onUpdate: () => {
            for (let j = 0; j < live.length; j++) live[j] = showColors[j] + (colors[j] - showColors[j]) * p.k;
            geo.attributes.aColor.needsUpdate = true;
          },
        });
      };
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(from, 3));
      geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3));
      geo.setAttribute('aColor', new THREE.BufferAttribute(live, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20); // never culled; skips measuring every change
      const uniforms = {
        uTime: { value: 0 }, uSize: { value: narrow ? 8 : 10 }, uPR: { value: PR }, uH: { value: innerHeight },
        uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPush: { value: 0 }, uOpacity: { value: 0 }, uMorph: { value: 0 },
        uBurst: { value: 0 }, uClick: { value: new THREE.Vector3(99, 99, 0) }, uClickT: { value: 99 },
        uBand: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 },
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const group = new THREE.Group();
      group.add(new THREE.Points(geo, mat));
      scene.add(group);

      // The opening's live current, in the same group so it moves with the terminals: sparks that arc across the gap
      // (most on one bolt, the rest on a fainter second one), and pulses of current running in along the left line
      // towards + and out along the right line from −
      const ARCS = narrow ? 520 : 1000, DOTS = narrow ? 8 : 14, PULSES = 5, AN = ARCS + DOTS * PULSES * 2;
      const arcPos = new Float32Array(AN * 3), arcA = new Float32Array(AN), arcS = new Float32Array(AN), arcU = new Float32Array(AN);
      for (let i = 0; i < AN; i++) {
        arcS[i] = 0.6 + Math.random() * 0.7;
        // A spark's place along its bolt; a pulse dot's offset within its pulse
        arcU[i] = i < ARCS ? Math.random() : (Math.random() - 0.5) * 0.5;
      }
      const arcGeo = new THREE.BufferGeometry();
      arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3));
      arcGeo.setAttribute('aA', new THREE.BufferAttribute(arcA, 1));
      arcGeo.setAttribute('aS', new THREE.BufferAttribute(arcS, 1));
      arcGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
      const arcUniforms = { uPR: { value: PR }, uDot: { value: narrow ? 5 : 6 }, uArc: { value: 0 } };
      const arcMat = new THREE.ShaderMaterial({ uniforms: arcUniforms, vertexShader: ARC_VERT, fragmentShader: ARC_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const arcs = new THREE.Points(arcGeo, arcMat);
      arcs.visible = false;
      group.add(arcs);
      let showT = 0, nextBolt = 0, on = false, flash = 0, bolts = [];
      const runCurrent = (dt) => {
        showT += dt;
        // A new bolt every few frames; at first it only catches now and then, then it holds
        if (showT >= nextBolt) {
          nextBolt = showT + 0.06 + Math.random() * 0.05;
          on = showT > 2.8 && Math.random() < 0.25 + 0.75 * Math.min(1, (showT - 2.8) / 2.4);
          if (on) { bolts = [bolt(boltEnd(-1), boltEnd(1), 0.9), bolt(boltEnd(-1), boltEnd(1), 1.2)]; flash = 1; }
        }
        flash *= Math.exp(-dt * 6);
        uniforms.uFlash.value = flash * 0.35;
        const pulsesIn = Math.min(1, Math.max(0, showT - 2));
        for (let i = 0, o = 0; i < AN; i++, o += 3) {
          if (i < ARCS) {
            if (on) {
              const second = i % 10 < 3, pts = bolts[second ? 1 : 0];
              const f = arcU[i] * (pts.length - 1), j = Math.min(pts.length - 2, f | 0), r = f - j, p = pts[j], q = pts[j + 1];
              arcPos[o] = p[0] + (q[0] - p[0]) * r + (Math.random() - 0.5) * 0.07;
              arcPos[o + 1] = p[1] + (q[1] - p[1]) * r + (Math.random() - 0.5) * 0.07;
              arcPos[o + 2] = p[2] + (q[2] - p[2]) * r;
              arcA[i] = (0.7 + Math.random() * 0.6) * (second ? 0.55 : 1);
            } else {
              // Between strikes the sparks wait on the two facing edges
              const sx = arcU[i] < 0.5 ? -1 : 1;
              arcPos[o] = sx * (CX - RR) + (Math.random() - 0.5) * 0.12; arcPos[o + 1] = (Math.random() - 0.5) * 0.24; arcPos[o + 2] = 0;
              arcA[i] = showT > 2.8 ? 0.2 : 0;
            }
          } else {
            const k = i - ARCS, side = k < DOTS * PULSES ? -1 : 1, pulse = Math.floor((k % (DOTS * PULSES)) / DOTS);
            const phase = (((pulse / PULSES + side * showT * 0.09) % 1) + 1) % 1, d = phase * 11 + arcU[i];
            arcPos[o] = side * (CX + RR + 0.06 + Math.max(0, d)); arcPos[o + 1] = (Math.random() - 0.5) * 0.04; arcPos[o + 2] = 0;
            arcA[i] = pulsesIn * Math.max(0, 1 - d / 11) * 0.9;
          }
        }
        arcGeo.attributes.position.needsUpdate = true;
        arcGeo.attributes.aA.needsUpdate = true;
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
        const sc = cfg.fit ? Math.min(cfg.s, halfW / cfg.fit) : cfg.s * (narrow ? 0.7 : 1);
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

      // The hand-over: the terminals blow apart and gather into the sphere behind the hero as it builds in
      revealRef.current = () => {
        lockUntil = performance.now() + 1100; // a trackpad's follow-through must not carry the page past the hero
        setShape(SECTIONS[0], 3.4, 2.6);
        fieldColours(1.6);
        gsap.to(arcUniforms.uArc, { value: 0, duration: 0.35, onComplete: () => { arcs.visible = false; uniforms.uFlash.value = 0; } });
        uniforms.uClick.value.set(0, 0, 0); uniforms.uClickT.value = 0;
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
        if (arcs.visible && cur === SHOWCASE) runCurrent(dt);
        group.position.set(base.x, base.y, 0);
        // The terminals face the viewer, swaying only slightly; every other shape turns slowly
        if (cur !== SHOWCASE) group.rotation.y += dt * (0.12 + Math.min(Math.abs(vel) * 0.004, 0.6));
        if (cur?.shape === 1 || cur === SHOWCASE) group.rotation.y *= 0.96; // the beam settles facing the viewer
        group.rotation.x = base.tilt + Math.sin(t * 0.2) * (cur === SHOWCASE ? 0.05 : 0.15);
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

      // Once the intro uncovers the page: the terminals, unless the visitor has already moved on (a #link, a return)
      const start = () => {
        if (heroRevealed() || scrollY > 40 || location.hash) { live.set(colors); geo.attributes.aColor.needsUpdate = true; reveal(); unlock(); return; }
        setPhase('show');
        setShape(SHOWCASE, 2, 3.2);
        arcs.visible = true;
        arcUniforms.uArc.value = 1;
        setTimeout(() => { ready = true; }, 700);
      };
      const offIntro = introOut() ? (start(), null) : onIntroOut(start);

      cleanup = () => {
        offIntro?.();
        revealRef.current = null;
        gsap.ticker.remove(tick);
        gsap.killTweensOf([uniforms.uMorph, uniforms.uOpacity, uniforms.uSize, base, group.scale, arcUniforms.uArc]);
        ScrollTrigger.removeEventListener('refresh', measure);
        removeEventListener('pointermove', move);
        removeEventListener('pointerdown', down);
        document.removeEventListener('pointerleave', leave);
        removeEventListener('resize', resize);
        geo.dispose(); mat.dispose(); arcGeo.dispose(); arcMat.dispose(); renderer.dispose();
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
