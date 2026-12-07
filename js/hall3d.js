// Sun study: a simple model of a glass hall in open veld, lit by the real sun for Roshnee.
import * as THREE from './three.module.min.js';
import { skyColour } from './sun.js';

export async function initHall(canvas, getTier) {
  const tier = getTier(), isPhone = innerWidth <= 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier === 'low' ? 1 : isPhone ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const maxTex = renderer.capabilities.maxTextureSize;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.5, 900);
  const fog = new THREE.Fog(0xcfd8de, 70, 420); scene.fog = fog;

  // environment maps for reflections: bright sky by day, dark room with warm points by night
  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = (top, bottom, points) => {
    const s = new THREE.Scene();
    const g = new THREE.SphereGeometry(50, 24, 12), c = [];
    for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / 50, col = new THREE.Color(bottom).lerp(new THREE.Color(top), (y + 1) / 2); c.push(col.r, col.g, col.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    if (points) for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); m.position.set(Math.cos(i * 2.4) * 30, 8 + (i % 3) * 6, Math.sin(i * 2.4) * 30); s.add(m); }
    return pm.fromScene(s, 0.02).texture;
  };
  const envDay = envScene(0x9cc3e0, 0x8a8a6a), envNight = envScene(0x0b0f1d, 0x050608, true);

  // veld
  const gg = new THREE.PlaneGeometry(900, 900, 90, 90), gc = [], ga = new THREE.Color(0x6f7444), gb = new THREE.Color(0x9a9058), gx = new THREE.Color();
  for (let i = 0; i < gg.attributes.position.count; i++) { const x = gg.attributes.position.getX(i), y = gg.attributes.position.getY(i); const k = .5 + .25 * Math.sin(x * .021 + Math.cos(y * .017) * 2) + .25 * Math.sin(y * .013 - x * .007); gx.copy(ga).lerp(gb, k); gc.push(gx.r, gx.g, gx.b); }
  gg.setAttribute('color', new THREE.Float32BufferAttribute(gc, 3));
  const ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const trees = new THREE.Mesh(new THREE.CylinderGeometry(330, 330, 7, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x3e4630, roughness: 1, side: THREE.BackSide }));
  trees.position.y = 3.5; scene.add(trees);
  // paving around the hall
  const apron = new THREE.Mesh(new THREE.BoxGeometry(44, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0xd9d4c9, roughness: .8 }));
  apron.position.y = 0.05; apron.receiveShadow = true; scene.add(apron);

  const L = 36, D = 16, Hh = 6.6, steel = new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: .45, metalness: .6 });
  // gloss white floor
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ec, roughness: .14, metalness: 0, envMapIntensity: .55 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(L, 0.16, D), floorMat); floor.position.y = 0.12; floor.receiveShadow = true; scene.add(floor);
  // white runway down the middle and a stage at the east end
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(22, 0.02, 1.6), white); runway.position.set(-2, 0.21, 0); runway.receiveShadow = true; scene.add(runway);
  const stage = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 7), white); stage.position.set(15, 0.5, 0); stage.castShadow = stage.receiveShadow = true; scene.add(stage);

  // mullions (instanced steel), glass planes
  const mull = [], box = (x, y, z, w, h, d) => mull.push([x, y, z, w, h, d]);
  const T = 0.12;
  for (let x = -L / 2; x <= L / 2 + 0.01; x += 3) { box(x, Hh / 2, D / 2, T, Hh, T); }
  for (const y of [0.25, 2.6, Hh]) { box(0, y, D / 2, L, T, T); box(-L / 2, y, 0, T, T, D); box(L / 2, y, 0, T, T, D); }
  for (let z = -D / 2; z <= D / 2 + 0.01; z += 2.67) { box(-L / 2, Hh / 2, z, T, Hh, T); box(L / 2, Hh / 2, z, T, Hh, T); }
  box(0, Hh, -D / 2, L, .35, .35); // roof edge beam
  for (let x = -L / 2; x <= L / 2 + .01; x += 6) box(x, Hh + .5, 0, .25, .25, D + .4); // roof trusses (visible chords)
  const mGeo = new THREE.BoxGeometry(1, 1, 1), mInst = new THREE.InstancedMesh(mGeo, steel, mull.length), mtx = new THREE.Matrix4();
  mull.forEach(([x, y, z, w, h, d], i) => { mtx.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); mInst.setMatrixAt(i, mtx); });
  mInst.castShadow = true; scene.add(mInst);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xd6e7ef, transparent: true, opacity: .14, roughness: .04, metalness: 0, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1 });
  const gS = new THREE.Mesh(new THREE.PlaneGeometry(L, Hh), glass); gS.position.set(0, Hh / 2, D / 2); scene.add(gS);
  for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(D, Hh), glass); g.rotation.y = Math.PI / 2; g.position.set(sx * L / 2, Hh / 2, 0); scene.add(g); }
  // north side: black louvred shutter panels
  const louvre = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: .6, metalness: .3 });
  for (let x = -L / 2 + 1.5; x < L / 2; x += 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(2.8, Hh, .2), louvre); p.position.set(x, Hh / 2, -D / 2); p.castShadow = p.receiveShadow = true; scene.add(p); }
  // roof: casts shadow, never drawn, so the camera sees inside (a cutaway)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(L + .8, .2, D + .8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  roof.position.y = Hh + .7; roof.castShadow = true; scene.add(roof);

  // round tables with white cloths
  const cloth = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: .85, emissive: 0xffc98a, emissiveIntensity: 0 });
  const tGeo = new THREE.CylinderGeometry(.85, 1.0, .78, 28), tables = [];
  for (let ix = 0; ix < 6; ix++) for (const z of [-5.2, -2.6, 2.6, 5.2]) tables.push([-14 + ix * 4.6, z]);
  const tInst = new THREE.InstancedMesh(tGeo, cloth, tables.length);
  tables.forEach(([x, z], i) => { mtx.makeTranslation(x, .6, z); tInst.setMatrixAt(i, mtx); });
  tInst.castShadow = tInst.receiveShadow = true; scene.add(tInst);
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a35c, roughness: .3, metalness: 1 });
  const cGeo = new THREE.CylinderGeometry(.07, .05, .5, 8), cInst = new THREE.InstancedMesh(cGeo, gold, tables.length);
  tables.forEach(([x, z], i) => { mtx.makeTranslation(x, 1.25, z); cInst.setMatrixAt(i, mtx); }); scene.add(cInst);

  // crystal ring chandeliers
  const crystal = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: .1, metalness: .2, emissive: 0xffd9a0, emissiveIntensity: 0, transparent: true, opacity: .9 });
  const lamps = [];
  for (const x of [-9, 0, 9]) {
    const g = new THREE.Group(); g.position.set(x, 4.9, 0);
    [[1.3, 0], [.95, -.45], [.6, -.85]].forEach(([r, y]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .04, 6, 40), gold); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring);
      const drops = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .96, .38, 32, 1, true), crystal); drops.position.y = y - .2; g.add(drops);
    });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 6), gold); rod.position.y = .8; g.add(rod);
    scene.add(g);
    const pl = new THREE.PointLight(0xffd29a, 0, 26, 1.6); pl.position.set(x, 4.2, 0); scene.add(pl); lamps.push(pl);
  }

  // sun, sky light
  const sun = new THREE.DirectionalLight(0xffffff, 3), sky = new THREE.HemisphereLight(0xbfd8ee, 0x6d6a4a, .8);
  const sm = tier !== 'low' && maxTex >= 4096 ? 2048 : 1024;
  sun.castShadow = true; sun.shadow.mapSize.set(sm, sm); Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 40, far: 140 });
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = .03; scene.add(sun, sun.target, sky);
  const disc = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 12), new THREE.MeshBasicMaterial({ color: 0xfff3dc, fog: false })); scene.add(disc);
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hx = hc.getContext('2d'), hg = hx.createRadialGradient(64, 64, 0, 64, 64, 64);
  hg.addColorStop(0, 'rgba(255,236,200,.9)'); hg.addColorStop(.3, 'rgba(255,200,140,.35)'); hg.addColorStop(1, 'rgba(255,200,140,0)'); hx.fillStyle = hg; hx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(hc), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.set(90, 90, 1); scene.add(halo);

  const sc = document.createElement('canvas'); sc.width = 4; sc.height = 256; const sx = sc.getContext('2d'), skyTex = new THREE.CanvasTexture(sc); skyTex.colorSpace = THREE.SRGBColorSpace;
  const css = c => `rgb(${c.map(v => Math.round(Math.min(1, v) * 255)).join(',')})`;
  function paintSky(alt) {
    const hz = skyColour(alt), up = skyColour(Math.max(alt + 22, alt * 1.6)), top = alt > -4 ? up.map(v => v * .82) : skyColour(-12);
    const g = sx.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, css(top)); g.addColorStop(.55, css(up.map((v, i) => (v + hz[i]) / 2))); g.addColorStop(1, css(hz.map(v => v * 1.06)));
    sx.fillStyle = g; sx.fillRect(0, 0, 4, 256); skyTex.needsUpdate = true; return hz;
  }
  // state
  let W = 1, H = 1, on = false, dirty = true, alt = 40, az = 0, night = 0;
  const camAt = new THREE.Vector3(1, 2.2, -1.5);
  function placeCam() {
    const portrait = H > W * 1.05, dist = portrait ? 50 : W / H < 1.4 ? 42 : 37, a = -0.5 + 0.1 * Math.max(0, Math.min(1, (az - 60) / 240));
    cam.position.set(Math.sin(a) * dist, portrait ? 19 : 11.5, Math.cos(a) * dist); cam.lookAt(camAt);
  }
  function apply() {
    const r = Math.PI / 180, ca = Math.cos(alt * r), dir = new THREE.Vector3(Math.sin(az * r) * ca, Math.sin(alt * r), -Math.cos(az * r) * ca);
    const c = paintSky(alt), col = new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);
    scene.background = skyTex; fog.color.copy(col).lerp(new THREE.Color(0xffffff), alt > 0 ? .25 : 0);
    const day = Math.max(0, Math.min(1, (alt + 1) / 9));
    sun.position.copy(dir).multiplyScalar(90); sun.intensity = 3.2 * day;
    const warm = Math.max(0, Math.min(1, 1 - (alt - 2) / 14));
    sun.color.setRGB(1, 1 - .28 * warm, 1 - .55 * warm);
    sky.color.copy(col); sky.intensity = .25 + .75 * Math.max(0, Math.min(1, (alt + 6) / 20));
    disc.position.copy(dir).multiplyScalar(600); halo.position.copy(dir).multiplyScalar(590); disc.visible = halo.visible = alt > -3;
    disc.material.color.setRGB(1, .95 - .2 * warm, .86 - .4 * warm);
    // after sunset the chandeliers and tables come on and the glass becomes a mirror of the room
    lamps.forEach(l => { l.intensity = 70 * night; });
    crystal.emissiveIntensity = 2.2 * night; cloth.emissiveIntensity = .07 * night;
    scene.environment = night > .5 ? envNight : envDay;
    glass.opacity = .14 + .5 * night; glass.color.setRGB(.84 - .7 * night, .9 - .72 * night, .94 - .66 * night);
    renderer.toneMappingExposure = .95 + .35 * night;
    placeCam(); dirty = true;
  }
  function render() { if (!on && !dirty) return; renderer.render(scene, cam); dirty = false; }
  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = H > W ? 46 : 34; cam.updateProjectionMatrix(); placeCam(); dirty = true; if (on) render();
  }
  new ResizeObserver(resize).observe(canvas.parentElement);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.documentElement.classList.remove('iy-3d'); });
  canvas.addEventListener('webglcontextrestored', () => { document.documentElement.classList.add('iy-3d'); dirty = true; render(); });

  resize(); apply();
  await (renderer.compileAsync ? renderer.compileAsync(scene, cam) : Promise.resolve(renderer.compile(scene, cam)));
  renderer.render(scene, cam);

  return {
    setSun(s, hoursAfterSunset) { alt = s.alt; az = s.az; night = Math.max(0, Math.min(1, (hoursAfterSunset + .1) / .5)); apply(); if (on) requestAnimationFrame(render); },
    visible(v) { if (v && !on) { on = true; dirty = true; requestAnimationFrame(render); } else if (!v) on = false; },
    render() { dirty = true; renderer.render(scene, cam); dirty = false; }
  };
}
