import * as T from '../vendor/three.module.min.js';

export function makeTable(c) {
  const renderer = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.7));
  renderer.setClearColor('#0b1b30');
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2('#10233d', .021);
  const camera = new T.PerspectiveCamera(38, 1.6, .1, 100);
  camera.position.set(0, 12.4, 15.7); camera.lookAt(0, 0, .2);
  const brass = new T.MeshStandardMaterial({ color: '#c99738', metalness: .76, roughness: .3 });
  const gold = new T.MeshStandardMaterial({ color: '#f1cc76', metalness: .68, roughness: .26 });
  const bronze = new T.MeshStandardMaterial({ color: '#5a3921', metalness: .68, roughness: .39 });
  const blue = new T.MeshStandardMaterial({ color: '#152b47', metalness: .36, roughness: .6 });
  const dark = new T.MeshStandardMaterial({ color: '#0b2034', metalness: .4, roughness: .45 });
  const ivory = new T.MeshStandardMaterial({ color: '#f7eed8', metalness: .16, roughness: .4 });
  const colors = ['#ffbd4f', '#b998ee', '#74e0d6'];
  const glow = colors.map(color => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4, metalness: .3, roughness: .25 }));
  scene.add(new T.HemisphereLight('#d5e6ff', '#5a3921', 2.3));
  const key = new T.DirectionalLight('#ffda94', 4.4); key.position.set(-6, 10, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9; key.shadow.normalBias = .035;
  scene.add(key);
  const rim = new T.PointLight('#76bfea', 70, 25); rim.position.set(3, 5, -5); scene.add(rim);
  const warm = new T.PointLight('#ffd15d', 55, 20); warm.position.set(-2, 3, 2); scene.add(warm);

  function mesh(geo, mat, parent, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    parent.add(m); return m;
  }
  function torus(radius, tube, mat, parent, y = 0) {
    const m = mesh(new T.TorusGeometry(radius, tube, 8, 96), mat, parent, 0, y, 0);
    m.rotation.x = Math.PI / 2; return m;
  }
  const table = new T.Group(); table.position.z = 1.25; scene.add(table);
  mesh(new T.CylinderGeometry(14, 14, .8, 96), blue, table, 0, -.95);
  for (let r = 6.5; r <= 12; r += 2.6) torus(r, .022, bronze, table, -.52);
  mesh(new T.CylinderGeometry(5.17, 5.36, .46, 96), bronze, table, 0, -.44);
  mesh(new T.CylinderGeometry(5.05, 5.05, .16, 96), brass, table, 0, -.15);
  mesh(new T.CylinderGeometry(4.91, 4.91, .1, 96), dark, table, 0, -.035);
  torus(4.96, .055, gold, table, .07);
  torus(4.74, .02, brass, table, .07);
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36;
    const m = mesh(new T.BoxGeometry(i % 6 === 0 ? .04 : .018, .035, i % 6 === 0 ? .22 : .1), gold, table, Math.sin(a) * 4.84, .08, Math.cos(a) * 4.84);
    m.rotation.y = a;
  }
  const rings = [];
  const tokenGroups = [];
  const radii = [2.05, 3.16, 4.25];
  const ringAngles = [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    const group = new T.Group(); table.add(group); rings.push(group);
    torus(radii[r], .135, brass, group, .15 + r * .014);
    torus(radii[r] - .23, .018, gold, group, .12);
    torus(radii[r] + .23, .025, bronze, group, .12);
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18;
      const tick = mesh(new T.BoxGeometry(.035, .035, i % 3 ? .1 : .21), i % 3 ? bronze : gold, group, Math.sin(a) * radii[r], .3, Math.cos(a) * radii[r]);
      tick.rotation.y = a;
    }
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 - Math.PI / 2;
      const x = Math.cos(a) * radii[r], z = Math.sin(a) * radii[r];
      const socket = mesh(new T.CylinderGeometry(.3, .34, .13, 6), bronze, group, x, .27, z);
      socket.rotation.y = a;
      const light = mesh(new T.TorusGeometry(.225, .026, 6, 24), glow[r], group, x, .35, z);
      light.rotation.x = Math.PI / 2;
    }
    const tokens = new T.Group(); table.add(tokens); tokenGroups.push(tokens);
  }
  torus(.9, .07, gold, table, .13);
  const rose = mesh(new T.OctahedronGeometry(.5), gold, table, 0, .5);
  const halo = mesh(new T.TorusGeometry(.69, .027, 6, 64), glow[0], table, 0, .35);
  halo.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const needle = mesh(new T.ConeGeometry(.11, .85, 3), i % 2 ? bronze : gold, table, Math.sin(a) * 1.1, .14, Math.cos(a) * 1.1);
    needle.rotation.z = Math.PI / 2; needle.rotation.y = -a;
  }
  const beamMat = new T.MeshBasicMaterial({ color: '#ffe7a0', transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false });
  const beam = mesh(new T.BoxGeometry(.075, .045, 9.55), beamMat, table, 0, .39);
  const beamGlow = mesh(new T.BoxGeometry(.36, .025, 9.65), new T.MeshBasicMaterial({ color: '#ffb829', transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false }), table, 0, .38);
  const meridian = new T.PointLight('#ffcc55', 18, 8); meridian.position.set(0, 1.8, -2); table.add(meridian);
  const enemyRoot = new T.Group(); scene.add(enemyRoot);
  const models = [];
  const anchorVec = new T.Vector3();
  const particles = [];
  let enemyKey = '';
  let tokenKey = '';
  let flash = 0;
  let w = 1280, h = 800;

  function disposeGroup(group) {
    group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    group.clear();
  }
  function makeConstruct(e, index, count) {
    const body = new T.Group(); body.position.set((index - (count - 1) / 2) * 3.15, .2, -2.6);
    enemyRoot.add(body);
    const colored = new T.MeshStandardMaterial({ color: colors[index % 3], emissive: colors[index % 3], emissiveIntensity: .22, metalness: .6, roughness: .25 });
    const core = mesh(new T.IcosahedronGeometry(e.boss ? .7 : .47, 0), colored, body, 0, 1.25);
    const orbit = mesh(new T.TorusGeometry(e.boss ? .99 : .75, .065, 8, 48), gold, body, 0, 1.25);
    orbit.rotation.x = .3; orbit.rotation.y = .2;
    mesh(new T.CylinderGeometry(.7, .85, .18, 8), bronze, body, 0, .15);
    torus(.8, .035, brass, body, .28);
    mesh(new T.ConeGeometry(.32, .56, 4), gold, body, 0, 2.08).rotation.z = Math.PI;
    if (e.shape === 'seraph' || e.shape === 'moth') {
      for (const sign of [-1, 1]) for (let j = 0; j < 3; j++) {
        const wing = mesh(new T.BoxGeometry(.18, 1.3 - j * .2, .17), j % 2 ? ivory : brass, body, sign * (.6 + j * .19), 1.1 + j * .16, 0);
        wing.rotation.z = sign * (.55 + j * .13);
      }
    } else if (e.shape === 'jackal') {
      for (const sign of [-1, 1]) {
        const ear = mesh(new T.ConeGeometry(.19, .8, 4), gold, body, sign * .38, 1.95); ear.rotation.z = -sign * .3;
        mesh(new T.BoxGeometry(.18, .75, .22), brass, body, sign * .45, .65);
      }
      mesh(new T.ConeGeometry(.34, .7, 4), bronze, body, 0, 1.35, .48).rotation.x = Math.PI / 2;
    } else if (e.shape === 'sentinel') {
      mesh(new T.BoxGeometry(1.15, 1.05, .5), brass, body, 0, 1.1, -.15);
      mesh(new T.BoxGeometry(.55, .25, .56), colored, body, 0, 1.68, .1);
      for (const sign of [-1, 1]) mesh(new T.BoxGeometry(.3, .9, .35), bronze, body, sign * .75, .9);
    } else {
      const o = mesh(new T.TorusGeometry(.85, .045, 8, 48), colored, body, 0, 1.25); o.rotation.y = Math.PI / 2;
      for (let n = 0; n < 6; n++) {
        const a = n * Math.PI / 3;
        mesh(new T.OctahedronGeometry(.13), gold, body, Math.cos(a) * .87, 1.25 + Math.sin(a) * .87, 0);
      }
    }
    models.push({ body, core, orbit });
  }
  function rebuildTokens(s) {
    tokenGroups.forEach(disposeGroup);
    for (let r = 0; r < 3; r++) for (const token of s.rings[r]) {
      const a = token.slot * Math.PI / 3 - Math.PI / 2;
      const group = new T.Group(); group.position.set(Math.cos(a) * radii[r], .44, Math.sin(a) * radii[r]);
      tokenGroups[r].add(group);
      mesh(new T.CylinderGeometry(.27, .32, .16, 12), gold, group);
      mesh(new T.OctahedronGeometry(.22), glow[r], group, 0, .25);
      const crown = mesh(new T.TorusGeometry(.3, .024, 5, 24), glow[r], group, 0, .2); crown.rotation.x = Math.PI / 2;
      if (token.slot === 0) {
        const ray = mesh(new T.CylinderGeometry(.023, .055, 1.55, 8), beamMat, group, 0, .8);
        ray.castShadow = false;
      }
    }
  }
  const dustGeo = new T.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 170; i++) positions.push(Math.sin(i * 127.3) * 13, 1 + ((i * 73) % 90) / 15, Math.cos(i * 71.7) * 12);
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({ color: '#f2d394', size: .025, transparent: true, opacity: .6 })); scene.add(dust);

  function resize() {
    w = c.clientWidth; h = c.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  return {
    resize,
    burst(kind) {
      flash = kind === 'syzygy' ? 1 : .3;
      for (let i = 0; i < (kind === 'syzygy' ? 44 : 12); i++) {
        const a = i * 2.39996;
        const p = mesh(new T.OctahedronGeometry(.04), glow[i % 3], scene, 0, .7, 1.25);
        particles.push({ p, vx: Math.cos(a) * (.8 + i % 5), vy: 1 + i % 3, vz: Math.sin(a) * 2.5, life: 1 });
      }
    },
    update(s, t, dt = 1 / 60) {
      const ek = s.enemies.map(e => e.id).join(',');
      if (ek !== enemyKey) { disposeGroup(enemyRoot); models.length = 0; enemyKey = ek; s.enemies.forEach((e, i) => makeConstruct(e, i, s.enemies.length)); }
      const tk = s.rings.map(r => r.map(v => `${v.uid}:${v.slot}`).join(',')).join('|');
      if (tk !== tokenKey) { rebuildTokens(s); tokenKey = tk; }
      for (let i = 0; i < 3; i++) {
        ringAngles[i] += (s.angles[i] - ringAngles[i]) * Math.min(1, dt * 9);
        rings[i].rotation.y = -ringAngles[i];
        tokenGroups[i].rotation.y = (s.angles[i] - ringAngles[i]);
      }
      models.forEach((m, i) => {
        m.body.visible = s.enemies[i]?.hp > 0 || s.phase === 'reward';
        m.body.position.y = .15 + Math.sin(t * 1.1 + i * 2) * .07;
        m.core.rotation.y = t * .32; m.core.rotation.z = t * .13; m.orbit.rotation.z = t * .25 + i;
      });
      rose.rotation.y = t * .22; halo.rotation.z = t * .12;
      beamMat.opacity = .65 + Math.sin(t * 2) * .15 + flash * .2;
      beamGlow.scale.x = 1 + flash * 4; meridian.intensity = 18 + flash * 45;
      flash = Math.max(0, flash - dt * 1.4);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.life -= dt;
        p.p.position.x += p.vx * dt; p.p.position.y += p.vy * dt; p.p.position.z += p.vz * dt; p.vy -= dt * 3;
        p.p.scale.setScalar(Math.max(0, p.life));
        if (p.life <= 0) { scene.remove(p.p); p.p.geometry.dispose(); particles.splice(i, 1); }
      }
      renderer.render(scene, camera);
    },
    projectEnemy(index) {
      if (!models[index]) return null;
      models[index].body.getWorldPosition(anchorVec); anchorVec.y += 2.65; anchorVec.project(camera);
      return { x: (anchorVec.x + 1) * w / 2, y: (1 - anchorVec.y) * h / 2 };
    },
    dispose() {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !Array.isArray(o.material)) o.material.dispose(); });
      renderer.dispose();
    }
  };
}
