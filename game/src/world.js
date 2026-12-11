import * as T from '../vendor/three.module.min.js';

export function orrery3D(c) {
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
  camera.position.set(0, 9.3, 18.6); camera.lookAt(0, 0, 1.7);
  const brass = new T.MeshStandardMaterial({ color: '#c99738', metalness: .76, roughness: .3 });
  const gold = new T.MeshStandardMaterial({ color: '#f1cc76', metalness: .68, roughness: .26 });
  const bronze = new T.MeshStandardMaterial({ color: '#5a3921', metalness: .68, roughness: .39 });
  const blue = new T.MeshStandardMaterial({ color: '#152b47', metalness: .36, roughness: .6 });
  const dark = new T.MeshStandardMaterial({ color: '#0b2034', metalness: .4, roughness: .45 });
  const ivory = new T.MeshStandardMaterial({ color: '#f7eed8', metalness: .16, roughness: .4 });
  const colors = ['#ff9e26', '#ac62ff', '#19d8e7'];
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
  const table = new T.Group(); table.position.z = .35; table.scale.set(1.18, 1, .86); scene.add(table);
  mesh(new T.CylinderGeometry(32, 32, .8, 96), blue, table, 0, -.95);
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
      const a = i * Math.PI / 3 + Math.PI / 2;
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
  const impact = new T.Group(); scene.add(impact);
  const lightMap = document.createElement('canvas');
  lightMap.width = lightMap.height = 128;
  const ctx = lightMap.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [[0,1],[.1,.88],[.32,.31],[.68,.07],[1,0]]) gradient.addColorStop(r, `rgba(255,255,255,${a})`);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
  const flare = new T.CanvasTexture(lightMap);
  function shine(parent, color, size, x, y, z) {
    const star = new T.Sprite(new T.SpriteMaterial({ map: flare, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    star.position.set(x, y, z); star.scale.setScalar(size); parent.add(star);
    return star;
  }
  const sage = new T.Group(); sage.position.set(-7.9, .08, 1.38); sage.rotation.y = .96; sage.scale.setScalar(.86); scene.add(sage);
  const cobalt = new T.MeshStandardMaterial({ color: '#123a9c', metalness: .33, roughness: .36 });
  const enamel = new T.MeshStandardMaterial({ color: '#1e72bb', metalness: .5, roughness: .3 });
  const night = new T.MeshBasicMaterial({ color: '#07152b' });
  const gem = new T.MeshBasicMaterial({ color: '#89faff' });
  mesh(new T.CylinderGeometry(1.19, 1.29, .25, 24), bronze, sage);
  torus(1.15, .064, gold, sage, .15); torus(.96, .022, glow[2], sage, .17);
  mesh(new T.CylinderGeometry(.49, .89, 1.61, 12), cobalt, sage, 0, 1.05);
  for (const [r,y] of [[.87,.33],[.81,.46],[.62,1.39],[.65,1.51]]) torus(r,.045,gold,sage,y);
  for (let i=0; i<12; i++) {
    const a = i * Math.PI / 6;
    const fold = mesh(new T.ConeGeometry(.23, 1.48, 4), i % 2 ? enamel : cobalt, sage, Math.sin(a)*.62, 1.1, Math.cos(a)*.62);
    fold.rotation.order = 'YXZ'; fold.rotation.y = a; fold.rotation.x = -.23;
  }
  mesh(new T.CylinderGeometry(.43, .82, .52, 10), brass, sage, 0, 1.95);
  torus(.81, .06, gold, sage, 1.72);
  mesh(new T.OctahedronGeometry(.2), glow[2], sage, 0, 1.89, .68);
  mesh(new T.SphereGeometry(.69, 14, 12), cobalt, sage, 0, 2.56, -.08);
  mesh(new T.ConeGeometry(.67, .95, 12), cobalt, sage, 0, 2.98, -.14).rotation.x = -.44;
  const visor = mesh(new T.SphereGeometry(.49, 16, 12), night, sage, 0, 2.54, .38);
  visor.scale.set(1, 1.14, .64);
  const hood = mesh(new T.TorusGeometry(.53,.074,8,24), gold, sage, 0, 2.54, .41);
  hood.scale.y = 1.12; hood.rotation.x = -.22;
  for (const sign of [-1,1]) {
    mesh(new T.OctahedronGeometry(.083), gem, sage, sign*.19, 2.59, .68).scale.y = 1.56;
    mesh(new T.SphereGeometry(.34, 10, 7), gold, sage, sign*.73, 1.93, .01);
    mesh(new T.CylinderGeometry(.24,.19,.85,10), enamel, sage, sign*.83, 1.6, .25).rotation.x = -.51;
    mesh(new T.SphereGeometry(.21,10,8), gold, sage, sign*.86, 1.41, .57);
  }
  const rod = new T.Group(); rod.position.set(.88, -.26, .72); rod.rotation.z = -.14; sage.add(rod);
  mesh(new T.CylinderGeometry(.055,.083,2.86,10), gold, rod, 0, 1.56);
  for (const y of [.25,1.22,1.73,2.67,2.81]) torus(.105,.046,brass,rod,y);
  mesh(new T.SphereGeometry(.26,16,12), gem, rod, 0,3.29);
  const crown = mesh(new T.TorusGeometry(.48,.056,8,40), gold, rod, 0,3.29);
  crown.rotation.y = -.95;
  torus(.55,.034,gold,rod,3.29).rotation.x = 1.1;
  shine(rod, '#36dfff', 2.4, 0,3.3,.15);
  const ward = new T.Group(); sage.add(ward);
  const veil = new T.ShaderMaterial({ transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`varying float edge; void main(){vec4 v=modelViewMatrix*vec4(position,1.); edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-v.xyz))); gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying float edge; void main(){gl_FragColor=vec4(.1,.65,1.,.045+.92*pow(edge,2.6));}` });
  const dome = mesh(new T.SphereGeometry(1,48,32), veil, ward, 0,1.73);
  dome.scale.set(1.9,2.11,1.9); dome.castShadow = false;
  torus(1.45,.018,glow[2],ward,.41);
  let enemyKey = '';
  let tokenKey = '';
  let flash = 0;
  let w = 1280, h = 800;

  function disposeGroup(group) {
    group.traverse(o => {
      if (o.geometry && !o.isSprite) o.geometry.dispose();
      if (o.isSprite || o.userData.local) o.material.dispose();
    });
    group.clear();
  }
  function makeConstruct(e, index, count) {
    const body = new T.Group(); body.position.set((index - (count - 1) / 2) * 4.5, .2, -2.07);
    body.scale.y = .94;
    enemyRoot.add(body);
    const colored = new T.MeshStandardMaterial({ color: colors[index % 3], emissive: colors[index % 3], emissiveIntensity: .22, metalness: .6, roughness: .25 });
    const core = mesh(new T.IcosahedronGeometry(e.boss ? .7 : .47, 0), colored, body, 0, 1.25);
    core.userData.local = true;
    torus(.83,.033,glow[index % 3],body,.23);
    shine(body,colors[index % 3],1.15,0,1.32,.52).material.opacity = .34;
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
      const a = token.slot * Math.PI / 3 + Math.PI / 2;
      const group = new T.Group(); group.position.set(Math.cos(a) * radii[r], .44, Math.sin(a) * radii[r]);
      tokenGroups[r].add(group);
      mesh(new T.CylinderGeometry(.27, .32, .16, 12), gold, group);
      mesh(new T.OctahedronGeometry(.25), token.spent && token.slot !== 0 ? bronze : glow[r], group, 0, .25);
      const crown = mesh(new T.TorusGeometry(.3, .024, 5, 24), glow[r], group, 0, .2); crown.rotation.x = Math.PI / 2;
      if (token.slot === 0) {
        shine(group,colors[r],1,0,.29,.12).material.opacity = .35;
      }
    }
  }
  const dustGeo = new T.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 640; i++) positions.push(Math.sin(i * 127.3) * 13, .4 + ((i * 73) % 90) / 15, Math.cos(i * 71.7) * 12);
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({ color: '#f2d394', size: .025, transparent: true, opacity: .6 })); scene.add(dust);

  // Both live strikes and archive poses sample this clock in scene coordinates.
  let age = 1;
  function arc(r, slot, index) {
    const a = slot * Math.PI / 3 + Math.PI / 2;
    const p = table.localToWorld(new T.Vector3(Math.cos(a)*radii[r], .69, Math.sin(a)*radii[r]));
    const q = models[index].body.position.clone(); q.y = 1.38; q.z += .44;
    const mid = p.clone().lerp(q,.52); mid.y += index === 1 ? 1.15 : 2.85;
    mid.x += Math.abs(q.x) < .1 ? 1.75 : -Math.sign(q.x)*1.22;
    const color = r === 1 ? '#1268ff' : '#ffac13';
    const curve = new T.QuadraticBezierCurve3(p,mid,q);
    for (const [radius, tint, opacity] of [[.21,color,.15],[.085,color,.83],[.035,r === 1 ? '#b2faff' : '#fff9df',1]]) {
      const line = mesh(new T.TubeGeometry(curve,36,radius,6,false),new T.MeshBasicMaterial({color:tint, toneMapped:false, transparent:true, opacity, blending:radius === .085 ? T.NormalBlending : T.AdditiveBlending,depthWrite:false}),impact);
      line.renderOrder = 1 - radius;
      line.castShadow = false; line.userData = { local:true, opacity };
    }
    shine(impact,color,1.1,...p.toArray()); shine(impact,color,1.4,...q.toArray());
    for (let i=0; i<20; i++) {
      const angle = i*2.39996 + index;
      const shard = mesh(new T.OctahedronGeometry(.036), i%3 ? glow[0] : gem, impact);
      shard.castShadow = false; shard.rotation.z = angle - Math.PI/2;
      shard.userData = { start:q, v:new T.Vector3(Math.cos(angle),Math.sin(angle),Math.sin(i*91)).multiplyScalar(1.6+i%5) };
    }
  }

  function resize() {
    w = c.clientWidth; h = c.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  return {
    resize,
    burst(fx, elapsed = 0) {
      disposeGroup(impact); age = elapsed;
      flash = fx.kind === 'syzygy' ? 1 : .3;
      const hits = fx.strikes || [];
      models.forEach((m,i) => { m.hit = hits.some(h => h.index === i); });
      for (let i=0; hits.length && i<Math.max(hits.length,fx.orbits?.length || 0); i++) {
        const h = hits[i % hits.length];
        if (models[h.index]) arc(fx.orbits?.[i] ?? h.ring, h.slot, h.index);
      }
    },
    update(s, t, dt = 1 / 60, snap = false) {
      const ek = s.enemies.map(e => e.id).join(',');
      if (ek !== enemyKey) { disposeGroup(impact); disposeGroup(enemyRoot); models.length = 0; enemyKey = ek; s.enemies.forEach((e, i) => makeConstruct(e, i, s.enemies.length)); }
      sage.visible = s.phase === 'combat'; ward.visible = s.block > 0;
      enemyRoot.visible = impact.visible = sage.visible;
      age += dt;
      const tk = s.rings.map(r => r.map(v => `${v.uid}:${v.slot}:${v.spent}`).join(',')).join('|');
      if (tk !== tokenKey) { rebuildTokens(s); tokenKey = tk; }
      for (let i = 0; i < 3; i++) {
        ringAngles[i] += (s.angles[i] - ringAngles[i]) * (snap ? 1 : Math.min(1, dt * 13));
        rings[i].rotation.y = -ringAngles[i];
        tokenGroups[i].rotation.y = (s.angles[i] - ringAngles[i]);
      }
      models.forEach((m, i) => {
        m.body.visible = s.enemies[i]?.hp > 0 || (m.hit && age < .46);
        m.body.rotation.x = m.hit ? -.32 * Math.sin(Math.min(1,age/.62) * Math.PI) : 0;
        m.body.rotation.z = m.hit ? .12 * Math.sin(Math.min(1,age/.62) * Math.PI) : 0;
        m.body.position.y = .15 + Math.sin(t * 1.1 + i * 2) * .07;
        m.core.rotation.y = t * .32; m.core.rotation.z = t * .13; m.orbit.rotation.z = t * .25 + i;
      });
      rose.rotation.y = t * .22; halo.rotation.z = t * .12;
      beamMat.opacity = .65 + Math.sin(t * 2) * .15 + flash * .2;
      beamGlow.scale.x = 1 + flash * 1.5; meridian.intensity = 9 + flash * 7;
      flash = Math.max(0, flash - dt * 1.4);
      if (age >= .85 && impact.children.length) disposeGroup(impact);
      for (const obj of impact.children) {
        const { start,v,opacity } = obj.userData;
        const fade = Math.min(1,(.85-age)*2);
        if (!v) obj.material.opacity = (opacity || 1)*fade;
        else {
          obj.position.copy(start).addScaledVector(v,age);
          obj.position.y -= 2*age*age; obj.scale.set(fade,fade*3.6,fade);
        }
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
