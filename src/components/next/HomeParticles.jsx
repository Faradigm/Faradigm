import { useEffect, useRef, useState } from 'react';
import { introOut, onIntroOut, heroRevealed, markHeroRevealed } from '../../lib/intro.js';
import { gsap, ScrollTrigger } from '../../lib/motion.js';

const SCROLL_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'End', 'Spacebar']);
const HALF_VIEW = Math.tan((22.5 * Math.PI) / 180) * 9; // half the window's height in world units, at the field's depth
// The dark sections the field shows behind (light ones keep their backgrounds and cover it)
const DARK = ['#home', '#trusted', '#why', 'section[aria-labelledby="where-title"]', '#process', '#name'];

const VERT = `
  attribute vec3 aTo; attribute vec3 aColor; attribute float aScale, aRand, aWA, aWB;
  uniform float uTime, uSize, uPR, uPush, uMorph, uBurst, uClickT; uniform vec3 uMouse, uClick;
  uniform vec4 uFA, uFB; uniform vec2 uColA, uColB;
  varying vec3 vColor; varying float vAlpha;
  // A shape's live parts. Flowing particles (w) run along F.xy and wrap within ±F.z, moved by the phase F.w (current
  // along a line, the logo strip, the card row). In a column (C.x), the flowing particles stretch to the column's
  // half-length C.y and the rest ride its lower end (the charging head).
  vec3 live(vec3 p, float w, vec4 F, vec2 C){
    if (w > .01 && F.z > 0.) { float s = dot(p.xy, F.xy); p.xy += F.xy * (mod(s + F.w * w + F.z, 2. * F.z) - F.z - s); }
    if (C.x > .5) { if (w > .5) p.y *= C.y; else p.y -= C.y; }
    return p;
  }
  void main(){
    // Each particle leaves at its own moment, swirls round and blooms outward on the way, then settles
    float k = clamp(uMorph * 1.7 - aRand * .7, 0., 1.);
    vec3 p = mix(live(position, aWA, uFA, uColA), live(aTo, aWB, uFB, uColB), k * k * (3. - 2. * k));
    float m = sin(k * 3.14159);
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
  }`;
const FRAG = `
  uniform float uOpacity, uPR, uH; uniform vec4 uBand;
  varying vec3 vColor; varying float vAlpha;
  void main(){
    // Only inside the dark sections (two bands, CSS px from the top of the window), fading out towards a light one
    float y = uH - gl_FragCoord.y / uPR;
    float band = max(smoothstep(uBand.x, uBand.x + 90., y) * smoothstep(uBand.y, uBand.y - 90., y),
                     smoothstep(uBand.z, uBand.z + 90., y) * smoothstep(uBand.w, uBand.w - 90., y));
    if (band <= 0.) discard;
    float a = pow(smoothstep(.5, 0., length(gl_PointCoord - .5)), 1.7);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity * band);
  }`;

const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
const ball = (r) => { const th = Math.acos(rnd()), t = Math.random() * Math.PI * 2; return [r * Math.sin(th) * Math.cos(t), r * Math.sin(th) * Math.sin(t), r * Math.cos(th)]; };

/**
 * Every shape, built for the page as it is laid out now (g: sizes in world units, measured from the sections), each
 * N points plus a flow weight per point. Each one is drawn from what its section shows.
 */
function buildShapes(N, g) {
  const make = (fn) => {
    const p = new Float32Array(N * 3), w = new Float32Array(N);
    for (let i = 0; i < N; i++) { const [x, y, z, f = 0] = fn(i, Math.random()); p.set([x, y, z], i * 3); w[i] = f; }
    return { p, w };
  };
  return {
    // The opening: a spiral galaxy, a bright core and three arms that loosen towards the rim
    galaxy: make((i, u) => {
      if (u < 0.16) { const [x, y, z] = ball(Math.random() ** 2 * 0.9); return [x, y * 0.6, z]; }
      const r = 0.4 + Math.random() ** 1.4 * 5.2, a = (i % 3) * (Math.PI * 2 / 3) + r * 1.05 + gauss() * (0.18 + r * 0.05);
      return [r * Math.cos(a), gauss() * 0.16 * (1.2 - r / 6), r * Math.sin(a)];
    }),
    // Hero, "Direct current": a + and a − terminal (as on the brand rail), current streaming from one to the other
    // and field lines arching between them
    hero: make((i, u) => {
      const d = g.poleGap;
      if (u < 0.5) { const [x, y, z] = ball(0.6 * Math.cbrt(Math.random())); return [x + (u < 0.25 ? -d : d), y, z]; }
      if (u < 0.72) return [rnd(d), gauss() * 0.06, gauss() * 0.06, 1];
      const s = rnd(), h = (0.35 + Math.floor(Math.random() * 4) * 0.35) * (Math.random() < 0.5 ? 1 : -1);
      return [s * d, h * (1 - s * s) + gauss() * 0.03, gauss() * 0.15];
    }),
    // Trusted by: a band riding with the logo strip, a softer haze around it moving at half its pace
    trust: make((i, u) => (u < 0.7
      ? [rnd(g.trustL), gauss() * g.trustH, gauss() * 0.4, 1]
      : [rnd(g.trustL), gauss() * g.trustH * 4, gauss() * 1.2, 0.5])),
    // Why FaraDigm: a charged cluster behind each pillar, current running along the rail above them
    why: make((i, u) => {
      if (u < 0.6) { const c = g.whyPts[i % g.whyPts.length], [x, y, z] = ball(g.whyR * Math.cbrt(Math.random())); return [c.x + x, c.y + y * 0.8, z]; }
      if (u < 0.85 && g.whyRailY !== 99) return [rnd(g.whyRailL), g.whyRailY + gauss() * 0.04, gauss() * 0.05, 1];
      const c = g.whyPts[i % g.whyPts.length], [x, y, z] = ball(g.whyR * 1.9); return [c.x + x, c.y + y * 0.7, z];
    }),
    // Where it goes to work: a ribbon under the card row that slides sideways with the cards, dust drifting behind
    where: make((i, u) => {
      const x = rnd(g.whereL);
      return u < 0.6 ? [x, Math.sin(x * 0.55) * 0.22 + gauss() * 0.09, gauss() * 0.25, 1] : [x, gauss() * 2.2 + 1.6, rnd(2.5), 0.5];
    }),
    // The ultracapacitor: a cylindrical cell with its + and − terminals, charge rising inside it
    cell: make((i, u) => {
      const R = 0.75, h = 1.15, t = Math.random() * Math.PI * 2;
      if (u < 0.5) { const yy = rnd(h); return [R * Math.cos(t), Math.random() < 0.3 ? Math.round(yy * 3) / 3 : yy, R * Math.sin(t)]; } // the can, with seams
      if (u < 0.64) { const rr = R * Math.sqrt(Math.random()); return [rr * Math.cos(t), u < 0.58 ? h : -h, rr * Math.sin(t)]; } // top and bottom
      if (u < 0.76) { const side = u < 0.7 ? -0.34 : 0.34; return [side + 0.13 * Math.cos(t), h + Math.random() * 0.38, 0.13 * Math.sin(t)]; } // terminals
      const rr = 0.6 * Math.sqrt(Math.random()); return [rr * Math.cos(t), rnd(h), rr * Math.sin(t), 1]; // charge
    }),
    // How we work: the charging line, current pouring down the cable to a bright charging head with sparks
    process: make((i, u) => {
      if (u < 0.45) return [gauss() * 0.05, rnd(), gauss() * 0.05, 1];
      if (u < 0.65) return [gauss() * 0.3, rnd(), gauss() * 0.3, 1];
      const [x, y, z] = ball(u < 0.85 ? 0.32 * Math.cbrt(Math.random()) : 0.5 + Math.random() * 0.6);
      return [x, y, z];
    }),
    // The name, before: two clouds, FARADS and PARADIGM, either side of the +
    split: make((i, u) => {
      const [x, y, z] = ball(Math.cbrt(Math.random()));
      return [(u < 0.5 ? -1 : 1) * g.nameGap + x * g.nameRx, y * g.nameRy, z * 0.6];
    }),
    // The name, after: one word in a charged orbit
    merged: make((i, u) => {
      if (u < 0.62) { const a = Math.random() * Math.PI * 2; return [Math.cos(a) * g.ringX * (1 + gauss() * 0.03), Math.sin(a) * g.ringY * (1 + gauss() * 0.05), gauss() * 0.12]; }
      const [x, y, z] = ball(Math.cbrt(Math.random()));
      return [x * g.ringX * 0.8, y * g.ringY * 0.45, z * 0.4];
    }),
  };
}

/**
 * The 3D particle field from the story preview, as the home page's background: one fixed WebGL layer under every
 * section. After the opening intro it has the screen to itself as a spiral galaxy; the first scroll (or the button)
 * bursts it into the hero. From there each dark section has a shape taken from its content and placed on its layout
 * (the hero's + and − terminals, the logo strip, the three pillars, the card row, an ultracapacitor cell that pours
 * into the charging line, the name), and
 * the change from one to the next is tied to the scroll, so it runs forward and back with the page and lines up with
 * the section's own animation. It fades out towards light sections, which cover it, and is not drawn while only they
 * are on screen. The shapes change on the GPU. Left out (and the hero shown at once) for reduced motion.
 */
export default function HomeParticles({ children }) {
  const ref = useRef(null);
  const revealRef = useRef(null);
  // wait: intro still playing · show: the galaxy alone · done: the page is in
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

      const N = narrow ? 3200 : 6500;
      const colors = new Float32Array(N * 3), scales = new Float32Array(N), rands = new Float32Array(N);
      const palette = ['#0098DE', '#5CC4F4', '#FFFFFF', '#3B38C9'].map((c) => new THREE.Color(c));
      const red = new THREE.Color('#FF5C61');
      for (let i = 0; i < N; i++) {
        const c = Math.random() < 0.08 ? red : palette[Math.floor(Math.random() * (Math.random() < 0.6 ? 2 : 4))];
        colors.set([c.r, c.g, c.b], i * 3);
        scales[i] = 0.35 + Math.random() ** 3 * 1.6;
        rands[i] = Math.random();
      }
      const attr = (n) => new THREE.BufferAttribute(new Float32Array(N * n), n);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', attr(3));
      geo.setAttribute('aTo', attr(3));
      geo.setAttribute('aWA', attr(1));
      geo.setAttribute('aWB', attr(1));
      geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
      geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geo.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30); // never culled; skips measuring every change
      const uniforms = {
        uTime: { value: 0 }, uSize: { value: 10 }, uPR: { value: PR }, uH: { value: innerHeight },
        uMouse: { value: new THREE.Vector3(99, 99, 0) }, uPush: { value: 0 }, uOpacity: { value: 0 }, uMorph: { value: 0 },
        uBurst: { value: 0 }, uClick: { value: new THREE.Vector3(99, 99, 0) }, uClickT: { value: 99 },
        uFA: { value: new THREE.Vector4() }, uFB: { value: new THREE.Vector4() },
        uColA: { value: new THREE.Vector2() }, uColB: { value: new THREE.Vector2() },
        uBand: { value: new THREE.Vector4() },
      };
      const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const group = new THREE.Group();
      group.add(new THREE.Points(geo, mat));
      scene.add(group);

      /* ── Layout: where each section is and how its content sits, read on every ScrollTrigger refresh ── */
      let W = innerWidth, H = innerHeight, ppu = H / (2 * HALF_VIEW);
      const wx = (px) => (px - W / 2) / ppu;
      const wy = (px) => (H / 2 - px) / ppu;
      const docRect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, cx: r.left + r.width / 2, w: r.width, h: r.height }; };
      const outer = (el) => (el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el);
      // A point's place in the window at scroll y: it moves with the page, except while its section is held (pinned
      // or sticky) between `start` and `end`, where it stays at `base`
      const pinned = (base, start, end) => (y) => base - (y < start ? y - start : y > end ? y - end : 0);

      let stops = [], bands = [], shapes = null, pairKey = '';
      const showcase = { id: 'galaxy', a: 0, b: 0, x: 0, sy: () => H / 2, o: 1, size: 12, tilt: 1.05, F: [0, 0, 0, 0], spin: true };
      const measure = () => {
        W = innerWidth; H = innerHeight; ppu = H / (2 * HALF_VIEW);
        const $ = (s) => document.querySelector(s);
        const hold = (r) => { let a = r.top - 0.35 * H, b = r.bottom - 0.65 * H; if (b < a) a = b = (r.top + r.bottom) / 2 - H / 2; return [a, b]; };
        const g = {};
        const next = [];
        const home = $('#home');
        if (home) {
          const r = docRect(outer(home));
          g.poleGap = ((narrow ? 0.3 : 0.14) * W) / ppu;
          const [a, b] = hold(r);
          next.push({ id: 'hero', a, b, x: narrow ? 0 : wx(0.76 * W), sy: (y) => r.top + (narrow ? 0.3 : 0.42) * H - y, o: 1, size: 12, tilt: 0, F: [1, 0, g.poleGap, 0], speed: 2.2 });
        }
        const trusted = $('#trusted'), tTrack = $('#trusted [data-m=track]');
        if (trusted && tTrack) {
          const r = docRect(outer(trusted)), t = docRect(tTrack);
          g.trustL = W / 2 / ppu + 1.5; g.trustH = Math.max(t.h, 60) / ppu / 4;
          const [a, b] = hold(r);
          let last = null;
          // Moves exactly as far as the logo strip does (its loop restarts every half width: that jump is skipped)
          const follow = (stop) => {
            const x = gsap.getProperty(tTrack, 'xPercent') / 100 * t.w;
            if (last !== null) { let dx = x - last; if (Math.abs(dx) > t.w / 4) dx -= Math.sign(dx) * t.w / 2; stop.F[3] += dx / ppu; }
            last = x;
          };
          next.push({ id: 'trust', a, b, x: 0, sy: (y) => (t.top + t.bottom) / 2 - y, o: 0.9, size: 10, tilt: 0, F: [1, 0, g.trustL, 0], follow, reset: () => { last = null; } });
        }
        const why = $('#why'), list = $('#why ul'), rail = $('#why .why-surge');
        if (why && list) {
          const r = docRect(outer(why)), l = docRect(list), cy = (l.top + l.bottom) / 2;
          g.whyPts = [...list.children].map((li) => { const c = docRect(li); return { x: wx(c.cx) - wx(l.cx), y: (cy - (c.top + c.bottom) / 2) / ppu }; });
          if (!g.whyPts.length) g.whyPts = [{ x: 0, y: 0 }];
          g.whyR = Math.min(l.w / g.whyPts.length / 2, 140) / ppu * 0.55;
          g.whyRailL = l.w / 2 / ppu; g.whyRailY = rail && !narrow ? (cy - docRect(rail).top) / ppu : 99;
          const [a, b] = hold(r);
          next.push({ id: 'why', a, b, x: wx(l.cx), sy: (y) => cy - y, o: 1, size: 13, tilt: 0, F: [1, 0, g.whyRailL, 0], speed: 1.4 });
        }
        const where = $('section[aria-labelledby="where-title"]'), wTrack = where?.querySelector('[data-m=track]');
        if (where && wTrack) {
          const r = docRect(where), t = docRect(wTrack);
          g.whereL = W / 2 / ppu + 2;
          // On wide screens the section is sticky: the row stays put while the cards slide, so the ribbon does too
          const box = where.firstElementChild, sticky = where.dataset.run !== undefined && box;
          const below = t.bottom + 40;
          const sy = sticky ? pinned(t.bottom - docRect(box).top + 40, r.top, r.bottom - H) : (y) => below - y;
          const [a, b] = hold(r);
          const follow = (stop, dt) => { stop.drift = (stop.drift || 0) + dt * 0.15; stop.F[3] = gsap.getProperty(wTrack, 'x') / ppu + stop.drift; };
          next.push({ id: 'where', a, b, x: 0, sy, o: 0.85, size: 10, tilt: 0, F: [1, 0, g.whereL, 0], follow });
        }
        const proc = $('#process'), line = $('#process .fupl-line'), head = $('#process .fupl-head');
        if (proc && line) {
          const r = docRect(outer(proc)), l = docRect(line), hx = head ? head.getBoundingClientRect() : null;
          const x = wx(hx ? hx.left + hx.width / 2 : l.cx);
          // The cable runs from the top of the timeline down to the charging head, which rides 70% down the window
          // while the steps charge (Process.jsx, useCharge)
          const ends = (y) => { const top = l.top - y; return [top, Math.min(Math.max(0.7 * H, top + 24), l.bottom - y)]; };
          // First the cell, just inside the top of the section as it comes up (its terminals clear of the fade at the
          // edge); it pours into the cable as the steps start charging
          next.push({ id: 'cell', a: r.top - 0.8 * H, b: r.top - 0.5 * H, x, sy: (y) => Math.max(r.top - y, 0) + 1.6 * ppu + 40, o: 1, size: 11, tilt: 0.3, F: [0, 1, 1.15, 0], speed: 0.8, spin: true });
          const [, b] = hold(r), a = Math.min(r.top - 0.2 * H, b);
          next.push({
            id: 'process', a, b, x, sy: (y) => { const [t0, t1] = ends(y); return (t0 + t1) / 2; }, o: 0.95, size: 10, tilt: 0,
            F: [0, -1, 1, 0], speed: 0.9, col: (y) => { const [t0, t1] = ends(y); return Math.max((t1 - t0) / 2 / ppu, 0.05); },
          });
        }
        const name = $('#name');
        if (name) {
          const r = docRect(outer(name)), st = ScrollTrigger.getAll().find((s) => s.pin === name);
          g.nameGap = 0.2 * W / ppu; g.nameRx = (narrow ? 0.18 : 0.15) * W / ppu; g.nameRy = 0.55;
          g.ringX = (narrow ? 0.44 : 0.3) * W / ppu; g.ringY = 1.15;
          const [a, b] = hold(r);
          let sy, cut1, cut2;
          if (st) {
            // Held at the middle of the window while FARADS and PARADIGM fall away and join (Equation.jsx): the two
            // clouds draw together over the same stretch of scroll
            sy = pinned(H / 2, st.start, st.end);
            cut1 = st.start + (st.end - st.start) * 0.1; cut2 = st.start + (st.end - st.start) * 0.55;
          } else {
            const c = docRect(name); sy = (y) => (c.top + c.bottom) / 2 - y;
            cut1 = (a + b) / 2; cut2 = cut1 + 0.25 * H;
          }
          next.push({ id: 'split', a, b: Math.max(a, cut1), x: 0, sy, o: 0.8, size: 10, tilt: 0, F: [0, 0, 0, 0] });
          next.push({ id: 'merged', a: cut2, b: Math.max(b, cut2), x: 0, sy, o: 0.9, size: 10, tilt: 0, F: [0, 0, 0, 0] });
        }
        stops = next.sort((p, q) => p.a - q.a);
        bands = DARK.map((s) => { const el = $(s); return el && docRect(outer(el)); }).filter(Boolean).sort((p, q) => p.top - q.top);
        bands.forEach((r, i) => { const n = bands[i + 1]; r.join = n && n.top - r.bottom < 2; });
        shapes = buildShapes(N, { poleGap: 1.7, trustL: 9, trustH: 0.1, whyPts: [{ x: 0, y: 0 }], whyR: 0.5, whyRailL: 4, whyRailY: 99, whereL: 9, nameGap: 2.5, nameRx: 1.6, nameRy: 0.55, ringX: 3.5, ringY: 1.15, ...g });
        pairKey = ''; // upload the current pair again, rebuilt
      };
      measure();
      ScrollTrigger.addEventListener('refresh', measure);

      const upload = (A, B) => {
        const key = `${A.id}>${B.id}`;
        if (key === pairKey) return;
        pairKey = key;
        geo.attributes.position.array.set(shapes[A.id].p);
        geo.attributes.aTo.array.set(shapes[B.id].p);
        geo.attributes.aWA.array.set(shapes[A.id].w);
        geo.attributes.aWB.array.set(shapes[B.id].w);
        ['position', 'aTo', 'aWA', 'aWB'].forEach((n) => { geo.attributes[n].needsUpdate = true; });
        A.reset?.(); B.reset?.();
      };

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

      // The opening and the hand-over are timed; everything after follows the scroll
      const fade = { v: 0 }, handover = { v: -1 };
      revealRef.current = () => {
        lockUntil = performance.now() + 1600; // a trackpad's follow-through must not carry the page past the hero
        handover.v = 0;
        gsap.to(handover, { v: 1, duration: 1.8, ease: 'power2.inOut' });
        uniforms.uClick.value.set(0, 0, 0); uniforms.uClickT.value = 0;
        reveal();
        setTimeout(unlock, 1650);
      };

      let shown = true, t = 0, spin = 0;
      const tick = (_, dtMs) => {
        if (!shapes || !stops.length) return;
        const dt = Math.min(dtMs / 1000, 0.05);
        const y = scrollY;
        // Which two shapes, and how far from one to the other
        let A, B, k;
        if (!heroRevealed() || handover.v < 0) { A = B = showcase; k = 0; }
        else if (handover.v < 1) { A = showcase; [B] = stops; k = handover.v; }
        else {
          let i = stops.findIndex((s) => y < s.a);
          if (i === -1) i = stops.length;
          if (i === 0) { A = B = stops[0]; k = 0; }
          else if (i === stops.length || y <= stops[i - 1].b) { A = B = stops[i - 1]; k = 0; }
          else { A = stops[i - 1]; B = stops[i]; k = Math.min(Math.max((y - A.b) / Math.max(B.a - A.b, 1), 0), 1); }
        }
        upload(A, B);
        const e = k * k * (3 - 2 * k);
        // The dark bands on screen (edges left where they are, so the fade sits on the section's own edge)
        const on = [];
        if (A === showcase) on.push([-1e4, 1e4]);
        else for (let j = 0, prev = -2; j < bands.length; j++) {
          const r = bands[j];
          if (r.bottom <= y || r.top >= y + H) continue;
          if (prev === j - 1 && bands[prev].join) on[on.length - 1][1] = r.bottom - y; // neighbours make one band
          else on.push([r.top - y, r.bottom - y]);
          prev = j;
        }
        if (!on.length || fade.v < 0.005) {
          if (shown) { renderer.clear(); shown = false; } // nothing to draw over the light sections
          return;
        }
        shown = true;
        const [b0 = [0, 0], b1 = [0, 0]] = on;
        uniforms.uBand.value.set(b0[0], b0[1], b1[0], b1[1]);
        t += dt;
        uniforms.uTime.value = t;
        uniforms.uClickT.value += dt;
        // The live parts of the two shapes (only these two run)
        for (const s of A === B ? [A] : [A, B]) { if (s.follow) s.follow(s, dt); else if (s.speed) s.F[3] += dt * s.speed; }
        uniforms.uFA.value.fromArray(A.F); uniforms.uFB.value.fromArray(B.F);
        uniforms.uColA.value.set(A.col ? 1 : 0, A.col ? A.col(y) : 0);
        uniforms.uColB.value.set(B.col ? 1 : 0, B.col ? B.col(y) : 0);
        uniforms.uMorph.value = k;
        uniforms.uBurst.value = A === showcase ? 3.4 : 1.4;
        uniforms.uOpacity.value = (A.o + (B.o - A.o) * e) * (narrow ? 0.8 : 1) * fade.v;
        uniforms.uSize.value = (A.size + (B.size - A.size) * e) * (narrow ? 0.8 : 1);
        group.position.set(A.x + (B.x - A.x) * e, wy(A.sy(y)) + (wy(B.sy(y)) - wy(A.sy(y))) * e, 0);
        // The galaxy and the cell turn; every other shape faces the viewer (it is laid out on the page) and only
        // rocks gently. Turning into or out of one, the field winds to or from the nearest whole turn.
        if (A.spin || B.spin) spin += dt * (A === showcase ? 0.22 : 0.5);
        const rest = Math.round(spin / (Math.PI * 2)) * Math.PI * 2, angA = A.spin ? spin : rest, angB = B.spin ? spin : rest;
        group.rotation.y = angA + (angB - angA) * e + Math.sin(t * 0.3) * 0.08;
        group.rotation.x = A.tilt + (B.tilt - A.tilt) * e + Math.sin(t * 0.2) * 0.05;
        camera.position.x += (ndc.x * 0.4 - camera.position.x) * 0.04;
        camera.position.y += (ndc.y * 0.3 - camera.position.y) * 0.04;
        camera.lookAt(camera.position.x * 0.5, camera.position.y * 0.5, 0);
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

      // Once the intro uncovers the page: the galaxy, unless the visitor has already moved on (a #link, a return)
      const start = () => {
        gsap.to(fade, { v: 1, duration: 2.2, ease: 'power2.out' });
        if (heroRevealed() || scrollY > 40 || location.hash) { handover.v = 1; reveal(); unlock(); return; }
        setPhase('show');
        setTimeout(() => { ready = true; }, 700);
      };
      const offIntro = introOut() ? (start(), null) : onIntroOut(start);

      cleanup = () => {
        offIntro?.();
        revealRef.current = null;
        gsap.ticker.remove(tick);
        gsap.killTweensOf([fade, handover]);
        ScrollTrigger.removeEventListener('refresh', measure);
        removeEventListener('pointermove', move);
        removeEventListener('pointerdown', down);
        document.removeEventListener('pointerleave', leave);
        removeEventListener('resize', resize);
        geo.dispose(); mat.dispose(); renderer.dispose();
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
