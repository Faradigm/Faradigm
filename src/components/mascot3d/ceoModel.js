import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * The CEO as a real 3D figure (26 Nov 2026, on request: "make it into a 3D character"), drawn with three.js into a
 * small transparent canvas that sits where the drawn figure was (Mascot3D.jsx, look="model"). This file is loaded on
 * its own, after the page, so three.js never slows the first paint.
 *
 * The figure: his photo (public/mascot/ceo-head.webp) wrapped onto the front of a rounded head, a grey back of the head,
 * and a toy-like body in his outfit (cyan shirt with a lit "DC" badge, belt and gold buckle, navy trousers, glossy brown
 * boots), lit by a soft room light, a key light from the upper left and a cyan rim light. Jointed at the shoulders,
 * elbows, hips and knees, posed every frame from the phase Mascot3D.jsx gives it (arrive, wave, power, hop, shades,
 * leave). The vertical moves (springing up, hops, the zap) are CSS on the wrapper; this file does the 3D ones: turning
 * toward the screen and the pointer, the arms, the bobbling head, the sunglasses, the fist's crackle, the spin.
 * Units: he stands on y = 0 and is about 3.4 tall.
 */

const FACE = '/mascot/ceo-head.webp'; // 167 × 225
const ASPECT = 225 / 167;
const CSS_W = 136;
const CSS_H = 220;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;
const back = (t) => { const c = 1.9; const x = clamp(t, 0, 1) - 1; return 1 + (c + 1) * x ** 3 + c * x ** 2; }; // ease-out with overshoot
const mix = (a, b, t) => a + (b - a) * t;

/** A capsule hanging down from its joint: total length `len`, radius `r`. */
function limb(len, r, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(len - 2 * r, 0.001), 6, 16), mat);
  m.position.y = -len / 2;
  return m;
}

/** The "DC" badge as a texture: navy plate, cyan edge, a yellow bolt and white italic DC. */
function badgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const grad = g.createLinearGradient(0, 0, 0, 160);
  grad.addColorStop(0, '#2A27A0'); grad.addColorStop(1, '#03022F');
  rr(6, 6, 244, 148, 30); g.fillStyle = grad; g.fill();
  g.lineWidth = 10; g.strokeStyle = '#5CC4F4'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.22)'; rr(24, 18, 208, 14, 7); g.fill();
  g.fillStyle = '#FFD23F';
  g.beginPath(); g.moveTo(70, 28); g.lineTo(38, 92); g.lineTo(66, 92); g.lineTo(56, 136); g.lineTo(98, 70); g.lineTo(70, 70); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.font = 'italic 800 92px Archivo, system-ui, sans-serif'; g.textBaseline = 'middle';
  g.fillText('DC', 104, 86);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function createCeoModel(host, { scale = 1 } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2) * scale);
  renderer.setSize(CSS_W, CSS_H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the brand cyan and his skin tones true
  renderer.toneMappingExposure = 1;
  renderer.domElement.className = 'm3-canvas';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(22, CSS_W / CSS_H, 0.1, 50);
  camera.position.set(0, 1.78, 9.6);
  camera.lookAt(0, 1.78, 0);
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight(0x5cc4f4, 2.6);
  rim.position.set(4, 3, -4);
  const fist = new THREE.PointLight(0x5cc4f4, 0, 2.2, 1.6); // lights him up while he charges
  scene.add(key, rim, fist);

  // ---------- materials ----------
  const mat = {
    shirt: new THREE.MeshPhysicalMaterial({ color: 0x0f93d4, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(0x9fe4ff), sheenRoughness: 0.5 }),
    pants: new THREE.MeshStandardMaterial({ color: 0x24359a, roughness: 0.72 }),
    boot: new THREE.MeshPhysicalMaterial({ color: 0x6e4428, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    sole: new THREE.MeshStandardMaterial({ color: 0x22120a, roughness: 0.8 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd99c7c, roughness: 0.58 }),
    belt: new THREE.MeshStandardMaterial({ color: 0x3e2616, roughness: 0.5 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe8b530, metalness: 1, roughness: 0.22 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf2faff, roughness: 0.5 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x7d7874, roughness: 0.95 }),
    lens: new THREE.MeshPhysicalMaterial({ color: 0x0b0c13, metalness: 0.5, roughness: 0.12, clearcoat: 1 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x0a0a10, roughness: 0.35 }),
  };
  const badgeMat = new THREE.MeshStandardMaterial({ map: badgeTexture(), roughness: 0.35, emissive: new THREE.Color(0x5cc4f4), emissiveIntensity: 0 });
  // The photo keeps its own colours (a little of it glows by itself) and the lights only add roundness
  const faceMat = new THREE.MeshStandardMaterial({ roughness: 0.85, transparent: true, alphaTest: 0.4, envMapIntensity: 0.3, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.32 });
  new THREE.TextureLoader().load(FACE, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    faceMat.map = t;
    faceMat.emissiveMap = t;
    faceMat.needsUpdate = true;
  });

  // ---------- the rig ----------
  const root = new THREE.Group(); // turns toward the screen and the pointer, spins when he zaps out
  scene.add(root);
  const torso = new THREE.Group(); // pivots at the hips
  torso.position.y = 1.08;
  root.add(torso);

  // Hips (the seat of the trousers), the shirt (a lathed barrel, flattened front to back), belt and buckle
  const hips = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.12], [0.22, -0.1], [0.285, -0.02], [0.3, 0.12], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 32), mat.pants);
  hips.scale.z = 0.74;
  torso.add(hips);
  const shirt = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.05], [0.29, 0.06], [0.305, 0.25], [0.33, 0.5], [0.36, 0.72], [0.33, 0.86], [0.2, 0.94], [0, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)), 40), mat.shirt);
  shirt.scale.z = 0.72;
  torso.add(shirt);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.3, 0.09, 40), mat.belt);
  belt.position.y = 0.1;
  belt.scale.z = 0.75;
  torso.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.04), mat.gold);
  buckle.position.set(0, 0.1, 0.235);
  torso.add(buckle);
  // Buttons down the front, the collar round the neck, and the badge on his chest
  for (const y of [0.42, 0.58, 0.74]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), mat.white);
    b.position.set(0, y, 0.33 * 0.72 + 0.012 + (y - 0.42) * 0.035);
    torso.add(b);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 28), mat.white);
  collar.rotation.x = Math.PI / 2 - 0.25;
  collar.position.set(0, 0.92, 0.02);
  torso.add(collar);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), badgeMat);
  badge.position.set(-0.13, 0.7, 0.36 * 0.72 + 0.006);
  badge.rotation.y = -0.18;
  torso.add(badge);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.2, 20), mat.skin);
  neck.position.y = 0.98;
  torso.add(neck);

  // Arms: shoulder → upper arm → elbow → forearm, cuff and hand. `armR` is on the viewer's right (x > 0).
  const makeArm = (sx) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * 0.34, 0.8, 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat.shirt);
    shoulder.add(cap, limb(0.36, 0.088, mat.shirt));
    const elbow = new THREE.Group();
    elbow.position.y = -0.34;
    shoulder.add(elbow);
    elbow.add(limb(0.3, 0.078, mat.shirt));
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.05, 16), mat.white);
    cuff.position.y = -0.28;
    elbow.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), mat.skin);
    hand.scale.set(0.95, 1.08, 0.9);
    hand.position.y = -0.38;
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), mat.skin);
    thumb.position.set(-sx * 0.07, 0.03, 0.05);
    hand.add(thumb);
    elbow.add(hand);
    torso.add(shoulder);
    return { shoulder, elbow, hand };
  };
  const armR = makeArm(1);
  const armL = makeArm(-1);

  // Legs: hip → thigh → knee → shin → boot
  const makeLeg = (sx) => {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.155, 1.06, 0);
    hip.add(limb(0.52, 0.125, mat.pants));
    const knee = new THREE.Group();
    knee.position.y = -0.48;
    hip.add(knee);
    knee.add(limb(0.46, 0.115, mat.pants));
    const shaft = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.12, 6, 16), mat.boot);
    shaft.position.y = -0.42;
    knee.add(shaft);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), mat.boot);
    foot.scale.set(1, 0.62, 1.45);
    foot.position.set(0, -0.5, 0.07);
    knee.add(foot);
    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20), mat.sole);
    sole.scale.set(1, 1, 1.45);
    sole.position.set(0, -0.565, 0.07);
    knee.add(sole);
    root.add(hip);
    return { hip, knee };
  };
  const legR = makeLeg(1);
  const legL = makeLeg(-1);

  // Head: pivots at the neck. The photo is wrapped onto the front of a sphere by straight-on projection (so the face
  // is undistorted from the front and rounds away at the sides), with a grey back of the head behind it.
  const neckJoint = new THREE.Group();
  neckJoint.position.y = 1.02;
  torso.add(neckJoint);
  const head = new THREE.Group();
  head.position.y = 0.6;
  head.scale.set(1, ASPECT, 1);
  neckJoint.add(head);
  const R = 0.5;
  const shellGeo = new THREE.SphereGeometry(R, 64, 48, Math.PI / 2 - 1.4, 2.8, 0, Math.PI);
  const pos = shellGeo.attributes.position;
  const uv = shellGeo.attributes.uv;
  for (let i = 0; i < pos.count; i += 1) uv.setXY(i, pos.getX(i) / (2 * R) + 0.5, pos.getY(i) / (2 * R) + 0.5);
  const face = new THREE.Mesh(shellGeo, faceMat);
  const backHead = new THREE.Mesh(new THREE.SphereGeometry(R * 0.8, 40, 28), mat.hair);
  backHead.position.set(0, 0.07, -0.12);
  head.add(face, backHead);

  // Sunglasses for the "shades" gag, placed on his eyes as measured on the photo (x 62.4 and 115, y 113.6, tilted 7.7°)
  const shades = new THREE.Group();
  const eyeY = (0.5 - 113.6 / 225) * 2 * R;
  for (const ex of [62.4, 115]) {
    const x = (ex / 167 - 0.5) * 2 * R;
    const z = Math.sqrt(Math.max(R * R - x * x - eyeY * eyeY, 0)) + 0.02;
    // A thin oval lens, lying on the curve of his face (the head is stretched 1.35× upward, so it is drawn flatter)
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.018, 32), mat.lens);
    lens.scale.set(1, 1, 0.6);
    lens.rotation.x = Math.PI / 2;
    const tilt = new THREE.Group();
    tilt.rotation.y = Math.atan2(x, z);
    tilt.add(lens);
    lens.position.set(0, 0, 0);
    tilt.position.set(x, eyeY, z - 0.005);
    shades.add(tilt);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.02), mat.frame);
  bridge.position.set((88.7 / 167 - 0.5) * 2 * R, eyeY + 0.04, R + 0.01);
  shades.add(bridge);
  shades.rotation.z = -7.7 * Math.PI / 180;
  shades.visible = false;
  head.add(shades);

  // The crackle round his fist while he charges: four jagged little bolts, re-drawn every few frames
  const crackGeo = new THREE.BufferGeometry();
  crackGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(4 * 3 * 2 * 3), 3));
  const crackle = new THREE.LineSegments(crackGeo, new THREE.LineBasicMaterial({ color: 0xd8f7ff, transparent: true }));
  crackle.visible = false;
  scene.add(crackle);
  const handPos = new THREE.Vector3();
  const drawCrackle = (c) => {
    const p = crackGeo.attributes.position;
    let k = 0;
    for (let b = 0; b < 4; b += 1) {
      const a = (b / 4) * Math.PI * 2 + Math.random() * 0.8;
      let x = c.x + Math.cos(a) * 0.1;
      let y = c.y + Math.sin(a) * 0.1;
      for (let s = 0; s < 3; s += 1) {
        const nx = x + Math.cos(a) * 0.07 + (Math.random() - 0.5) * 0.08;
        const ny = y + Math.sin(a) * 0.07 + (Math.random() - 0.5) * 0.08;
        p.setXYZ(k, x, y, c.z + 0.05); p.setXYZ(k + 1, nx, ny, c.z + 0.05);
        k += 2; x = nx; y = ny;
      }
    }
    p.needsUpdate = true;
  };

  // ---------- posing ----------
  let st = { phase: 'off', side: 'left', shades: false, t0: performance.now() };
  let look = { x: 0, y: 0 };
  let bobbleAt = -10;
  let spin = 0;

  function pose(now) {
    const t = (now - st.t0) / 1000;
    const S = st.side === 'left' ? 1 : -1; // the screen is to his +x at the left corner
    const scr = S > 0 ? armR : armL; // the arm on the screen side
    const oth = S > 0 ? armL : armR;
    // Rest pose: arms a little away from the body, elbows soft and forward
    armR.shoulder.rotation.set(0, 0, 0.12); armL.shoulder.rotation.set(0, 0, -0.12);
    armR.elbow.rotation.set(-0.25, 0, 0.05); armL.elbow.rotation.set(-0.25, 0, -0.05);
    legR.hip.rotation.set(0, 0, 0); legL.hip.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    neckJoint.rotation.set(0, 0, 0);
    shades.visible = st.shades;
    shades.position.y = 0;
    crackle.visible = false;
    fist.intensity = 0;
    badgeMat.emissiveIntensity = 0;
    torso.scale.y = 1 + Math.sin(now / 520) * 0.008; // breathing

    // He faces a little toward the screen, and turns his body and head toward the pointer
    // (at most about 35° in all, so his face always stays toward the viewer: the photo only covers the front)
    root.rotation.y = S * 0.2 + look.x * 0.1;
    neckJoint.rotation.y = clamp(look.x * 0.3, -0.3, 0.3);
    neckJoint.rotation.x = clamp(look.y * 0.3, -0.25, 0.3);

    if (st.phase === 'arrive') {
      const u = (t - 0.14) / 0.95;
      const up = u < 0.42 ? 1 : u < 0.64 ? mix(1, -0.08, (u - 0.42) / 0.22) : u < 0.8 ? mix(-0.08, 0.15, (u - 0.64) / 0.16) : mix(0.15, 0, (u - 0.8) / 0.2);
      armR.shoulder.rotation.z = 0.12 + up * 1.05;
      armL.shoulder.rotation.z = -0.12 - up * 1.05;
      if (t > 0.72 && bobbleAt < st.t0 / 1000) bobbleAt = now / 1000;
    } else if (st.phase === 'wave') {
      scr.shoulder.rotation.z = S * 1.75;
      scr.elbow.rotation.set(0, 0, S * (0.95 + 0.38 * Math.sin(t * Math.PI * 2 / 0.68)));
      neckJoint.rotation.z = Math.sin(t * Math.PI * 2 / 2.2) * 0.08;
    } else if (st.phase === 'power') {
      scr.shoulder.rotation.z = S * (2.2 + 0.22 * Math.sin(t * Math.PI * 2 / 1));
      scr.elbow.rotation.set(0, 0, S * 0.5);
      scr.hand.updateWorldMatrix(true, false);
      scr.hand.getWorldPosition(handPos);
      fist.position.copy(handPos).add(new THREE.Vector3(0, 0, 0.3));
      fist.intensity = 3.5 + Math.random() * 3;
      badgeMat.emissiveIntensity = 0.35 + 0.35 * Math.sin(t * Math.PI * 2 / 0.5);
      crackle.visible = true;
      if (Math.floor(now / 55) !== drawCrackle.last) { drawCrackle.last = Math.floor(now / 55); drawCrackle(handPos); }
      crackle.material.opacity = 0.6 + Math.random() * 0.4;
      neckJoint.rotation.z = Math.sin(t * Math.PI * 2 / 1) * 0.06;
    } else if (st.phase === 'hop') {
      const u = (t % 0.85) / 0.85;
      const b = t < 1.7 ? Math.sin(Math.PI * u) ** 2 : 0;
      armR.shoulder.rotation.z = 0.12 + b * 1.1;
      armL.shoulder.rotation.z = -0.12 - b * 1.1;
      legR.hip.rotation.z = b * 0.22;
      legL.hip.rotation.z = -b * 0.22;
      if (t < 1.7 && u > 0.7 && bobbleAt < now / 1000 - 0.5) bobbleAt = now / 1000;
    } else if (st.phase === 'shades') {
      // Hands on his hips, elbows out and back, leaning back a touch; the sunglasses drop on with a bounce
      armR.shoulder.rotation.set(0.35, 0, 0.75); armR.elbow.rotation.set(0, 0, -1.6);
      armL.shoulder.rotation.set(0.35, 0, -0.75); armL.elbow.rotation.set(0, 0, 1.6);
      torso.rotation.x = -0.06;
      shades.position.y = (1 - back(t / 0.6)) * 0.9;
      neckJoint.rotation.x += t > 0.6 && t < 1.6 ? Math.sin((t - 0.6) * Math.PI) * 0.12 : 0;
    } else if (st.phase === 'leave') {
      armR.shoulder.rotation.z = 0.12 + ease(t / 0.3) * 0.5;
      armL.shoulder.rotation.z = -0.12 - ease(t / 0.3) * 0.5;
    }
    if (oth !== scr && st.phase === 'wave') oth.shoulder.rotation.z = -S * 0.1;

    // The spin as he zaps out, and the bobble of his big head on its spring
    spin = st.phase === 'leave' ? ease(t / 0.55) * Math.PI * 4 : 0;
    root.rotation.y += spin;
    const bt = now / 1000 - bobbleAt;
    if (bt >= 0 && bt < 1.4) neckJoint.rotation.z += Math.exp(-3.6 * bt) * Math.sin(bt * Math.PI * 2 / 0.34) * 0.2;
  }

  // ---------- the loop: runs only while he is on screen ----------
  let raf = 0;
  let running = false;
  const frame = (now) => {
    pose(now);
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  };

  return {
    /** phase: off | arrive | wave | power | hop | shades | leave | rest */
    setState(next) {
      if (next.phase !== st.phase) st = { ...st, ...next, t0: performance.now() };
      else st = { ...st, ...next };
    },
    /** Where the pointer is from his point of view, each -1 to 1. */
    setLook(x, y) { look = { x, y }; },
    bobble() { bobbleAt = performance.now() / 1000; },
    setActive(on) {
      if (on && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!on && running) { running = false; cancelAnimationFrame(raf); }
    },
    renderOnce() { frame(performance.now()); },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => { o.geometry?.dispose(); });
      Object.values(mat).forEach((m) => m.dispose());
      badgeMat.map?.dispose(); badgeMat.dispose(); faceMat.map?.dispose(); faceMat.dispose();
      envTex.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
