import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * The Products tile's 3D power module (MXR150050B-DC style): blue front panel with three spinning fans,
 * handles, a live output display and the logo. Drag left or right to turn it; as the tile scrolls up the page the lid
 * lifts to show the boards, capacitors, magnetics and heat sinks inside.
 *
 * Loaded on demand by ModuleScene.jsx, so three.js stays out of the main bundle.
 * startModule(host, { logoUrl, reduce, onReady }) -> { setRunning(bool), dispose() }
 */
export function startModule(host, { logoUrl, reduce, onReady }) {
  const small = window.innerWidth < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.className = 'absolute inset-0 block size-full';
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const camera = new THREE.PerspectiveCamera(small ? 30 : 26, 1, 0.1, 100);
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(5, 8, 6); scene.add(sun);

  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'); const rg = sg.createRadialGradient(64, 64, 2, 64, 64, 64);
  rg.addColorStop(0, 'rgba(26,14,74,.32)'); rg.addColorStop(1, 'rgba(26,14,74,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.72; scene.add(shadow);

  // ---- the module ------------------------------------------------------------------------------
  const pivot = new THREE.Group(); scene.add(pivot);
  const unit = new THREE.Group(); pivot.add(unit);
  const W = 4.4, H = 1.3, D = 3.4;
  const alu = new THREE.MeshPhysicalMaterial({ color: 0xC8CBD5, metalness: 0.85, roughness: 0.32, clearcoat: 0.3 });
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x1D46C9, metalness: 0.25, roughness: 0.38, clearcoat: 0.8 });
  const black = new THREE.MeshStandardMaterial({ color: 0x15151C, roughness: 0.5, metalness: 0.3 });

  // an open tray (base, sides, back) so the boards show when the lid lifts; the blue panel closes the front
  const wall = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), alu); m.position.set(x, y, z); unit.add(m); };
  wall(W, 0.05, D, 0, -H / 2 + 0.025, 0); wall(0.05, H, D, -W / 2 + 0.025, 0, 0); wall(0.05, H, D, W / 2 - 0.025, 0, 0); wall(W, H, 0.05, 0, 0, -D / 2 + 0.025);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W + 0.02, 0.05, D + 0.02, 2, 0.02), alu); lid.position.y = H / 2 + 0.02; unit.add(lid);
  const front = new THREE.Mesh(new RoundedBoxGeometry(W + 0.5, H + 0.06, 0.08, 2, 0.02), blue); front.position.z = D / 2 + 0.04; unit.add(front);
  // rack-ear mounting holes
  for (const s of [-1, 1]) for (const y of [-0.38, 0.38]) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 20), black); hole.rotation.x = Math.PI / 2; hole.position.set(s * (W / 2 + 0.16), y, D / 2 + 0.06); unit.add(hole);
  }
  // handles
  for (const s of [-1, 1]) {
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.42, 0), new THREE.Vector3(0, -0.42, 0.26), new THREE.Vector3(0, 0, 0.32), new THREE.Vector3(0, 0.42, 0.26), new THREE.Vector3(0, 0.42, 0)]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(path, 40, 0.055, 14), black); handle.position.set(s * (W / 2 - 0.05), 0, D / 2 + 0.08); unit.add(handle);
  }
  // fans: guard ring, spinning blades, hub, guard bars
  const fans = [];
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x2A2A33, roughness: 0.6 });
  [-1.15, 0, 1.15].forEach((x) => {
    const g = new THREE.Group(); g.position.set(x + 0.35, 0, D / 2 + 0.085);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 12, 48), black));
    const well = new THREE.Mesh(new THREE.CircleGeometry(0.44, 40), new THREE.MeshStandardMaterial({ color: 0x0B0B12, roughness: 0.9 })); well.position.z = -0.02; g.add(well);
    const blades = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.36, 0.015), bladeMat); b.position.y = 0.22; b.rotation.y = 0.5;
      const arm = new THREE.Group(); arm.add(b); arm.rotation.z = (i / 7) * Math.PI * 2; blades.add(arm);
    }
    g.add(blades);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x3A3A44 })); hub.rotation.x = Math.PI / 2; hub.position.z = 0.02; g.add(hub);
    for (const r of [0.18, 0.31]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 40), black); t.position.z = 0.04; g.add(t); }
    for (let i = 0; i < 4; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.014, 0.014), black); bar.rotation.z = (i * Math.PI) / 4; bar.position.z = 0.04; g.add(bar); }
    unit.add(g); fans.push(blades);
  });
  // display with a live output figure, status LEDs and buttons
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 128;
  const dg = dc.getContext('2d'); const dtex = new THREE.CanvasTexture(dc);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: dtex })); display.position.set(-1.62, 0.12, D / 2 + 0.085); unit.add(display);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.29), black); bezel.position.set(-1.62, 0.12, D / 2 + 0.082); unit.add(bezel);
  [0x22C55E, 0xEAB308, 0xDC2626].forEach((c, i) => { const led = new THREE.Mesh(new THREE.CircleGeometry(0.025, 16), new THREE.MeshBasicMaterial({ color: c })); led.position.set(-1.74 + i * 0.12, -0.12, D / 2 + 0.085); unit.add(led); });
  for (const x of [-1.7, -1.54]) { const btn = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshStandardMaterial({ color: 0x2B5BE0 })); btn.position.set(x, -0.3, D / 2 + 0.085); unit.add(btn); }
  // the logo: the supplied artwork on a white label, never retyped
  let disposed = false;
  new THREE.TextureLoader().load(logoUrl, (tex) => {
    if (disposed) { tex.dispose(); return; }
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const ratio = tex.image.height / tex.image.width;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.26), new THREE.MeshStandardMaterial({ color: 0xffffff })); plate.position.set(0.35, -0.53, D / 2 + 0.086);
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88 * ratio), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); logo.position.set(0.35, -0.53, D / 2 + 0.088);
    unit.add(plate, logo);
    // and on the lid: a white label lying on its top, a child of the lid so it lifts and tilts with it
    const topW = 2.3;
    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(topW + 0.3, topW * ratio + 0.26), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    const topLogo = new THREE.Mesh(new THREE.PlaneGeometry(topW, topW * ratio), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    for (const [m, y] of [[topPlate, 0.027], [topLogo, 0.029]]) { m.rotation.x = -Math.PI / 2; m.position.set(0, y, 0.2); lid.add(m); }
  });
  // inside: power board, capacitors, magnetics, heat sinks
  const inside = new THREE.Group(); unit.add(inside);
  const board = new THREE.Mesh(new THREE.BoxGeometry(W - 0.3, 0.04, D - 0.5), new THREE.MeshStandardMaterial({ color: 0x1E1660, roughness: 0.6 })); board.position.y = -0.2; inside.add(board);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 24), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x0093DD : 0x2A2A33, metalness: 0.4, roughness: 0.4 })); c.position.set(-1.6 + i * 0.32, 0.03, -0.9); inside.add(c); }
  for (let i = 0; i < 2; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0xB06A3B, metalness: 0.7, roughness: 0.35 })); t.position.set(0.6 + i * 0.95, 0.07, -0.6); inside.add(t); }
  for (const x0 of [-1.4, 0.5]) for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 1.3), alu); f.position.set(x0 + i * 0.12, 0.07, 0.65); inside.add(f); }

  // ---- interaction: drag left or right to turn it about its upright axis; the lid opens as the stage
  // moves up the screen. The drag moves a target angle; each frame the model eases toward it, so turning stays smooth however
  // unevenly pointer events arrive. On release the drag's recent speed carries on and fades out.
  const SPEED = 0.0085; // radians per dragged pixel
  let yaw = 0.12, yawT = 0.12, vel = 0, drag = null, touched = false, open = 0;
  let dist = 10, fitFor = -1; // camera distance, and the lid opening it was fitted for
  const onDown = (e) => {
    if (e.button > 0) return;
    drag = { id: e.pointerId, x: e.clientX, samples: [[performance.now(), yawT]] };
    vel = 0; touched = true;
    host.setPointerCapture?.(e.pointerId); // keeps the drag even when the pointer leaves the stage
  };
  const onMove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    yawT += (e.clientX - drag.x) * SPEED;
    drag.x = e.clientX;
    const now = performance.now();
    drag.samples.push([now, yawT]);
    while (drag.samples.length > 2 && now - drag.samples[0][0] > 100) drag.samples.shift();
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    // release speed from the last ~100 ms of movement (radians per second); a pause before letting go means no fling
    const [t0, a0] = drag.samples[0], now = performance.now();
    vel = now - t0 > 0 && now - drag.samples[drag.samples.length - 1][0] < 80 ? ((yawT - a0) / (now - t0)) * 1000 : 0;
    vel = Math.max(-12, Math.min(12, vel));
    drag = null;
  };
  const readScroll = () => {
    const r = host.getBoundingClientRect(), vh = window.innerHeight;
    open = Math.min(1, Math.max(0, (vh * 0.55 - r.top) / (vh * 0.3)));
  };
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);
  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    fitFor = -1; // reframe for the new shape
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  // ---- frame ------------------------------------------------------------------------------------
  const ease = (t) => t * t * (3 - 2 * t);
  const box = new THREE.Box3(), dir = new THREE.Vector3(), corner = new THREE.Vector3(), camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
  const turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  let t = 0, last = performance.now(), raf = 0, running = true, first = true;
  function frame(now) {
    raf = 0;
    if (!running || disposed) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now; t += dt;
    const o = ease(open);
    // turn about the middle of the module, lid included
    pivot.position.set(0, o * 0.5 + (reduce ? 0 : Math.sin(t * 1.1) * 0.04), -o * 0.3);
    unit.position.set(0, -o * 0.5, o * 0.3);
    // turning: follow the drag, or coast after a fling, or (until someone has turned it) a slow idle spin
    if (!drag) {
      if (Math.abs(vel) > 0.02) { yawT += vel * dt; vel *= Math.exp(-dt * 3.2); }
      else { vel = 0; if (!touched && !reduce) yawT += dt * 0.25; }
    }
    yaw += (yawT - yaw) * (1 - Math.exp(-dt * 16));
    pivot.rotation.y = yaw;
    // framed for the tile's wide stage so the module fits at every angle it can be turned to; the fit only
    // depends on how far the lid is open, so the camera holds still while it spins
    if (Math.abs(o - fitFor) > 0.002) {
      fitFor = o;
      pivot.rotation.y = 0; pivot.updateMatrixWorld(true);
      box.setFromObject(unit); pivot.rotation.y = yaw;
      dir.set(Math.sin(0.5) * 9.6, 2.9 + o * 2.6, Math.cos(0.5) * 9.6).normalize(); // the camera stays on this line
      camera.position.copy(pivot.position).add(dir); camera.lookAt(pivot.position); camera.updateMatrixWorld();
      camRight.setFromMatrixColumn(camera.matrixWorld, 0); camUp.setFromMatrixColumn(camera.matrixWorld, 1);
      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect;
      let fit = 0;
      for (let k = 0; k < 24; k++) {
        turn.setFromAxisAngle(UP, (k / 24) * Math.PI * 2);
        for (let i = 0; i < 8; i++) {
          corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(pivot.position).applyQuaternion(turn);
          const toward = corner.dot(dir);
          fit = Math.max(fit, toward + Math.abs(corner.dot(camUp)) / tanV, toward + Math.abs(corner.dot(camRight)) / tanH);
        }
      }
      dist = fit * 0.86; // the box is a little larger than the module itself, so slightly inside it still fits
    }
    camera.position.copy(pivot.position).addScaledVector(dir, dist);
    camera.lookAt(pivot.position);
    lid.position.set(0, H / 2 + 0.02 + o * 1.3, -o * 0.6); lid.rotation.x = -o * 0.35;
    inside.position.y = o * 0.15;
    if (!reduce) fans.forEach((b, i) => { b.rotation.z -= dt * (9 + i); });
    const kw = 49.6 + Math.sin(t * 0.9) * 0.4;
    dg.fillStyle = '#05060C'; dg.fillRect(0, 0, 256, 128);
    dg.fillStyle = '#5CC1F2'; dg.font = '500 54px "IBM Plex Mono", monospace'; dg.fillText(kw.toFixed(1), 24, 74);
    dg.font = '500 22px "IBM Plex Mono", monospace'; dg.fillText('kW', 186, 74);
    dg.fillStyle = '#7C76A8'; dg.fillText('OUT 1500V', 24, 110); dtex.needsUpdate = true;
    renderer.render(scene, camera);
    if (first) { first = false; onReady?.(); }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  return {
    setRunning(on) {
      running = on;
      if (on && !raf && !disposed) { last = performance.now(); raf = requestAnimationFrame(frame); }
    },
    dispose() {
      disposed = true; running = false; cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', readScroll);
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        for (const m of [].concat(obj.material || [])) { m.map?.dispose(); m.dispose(); }
      });
      envTex.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
