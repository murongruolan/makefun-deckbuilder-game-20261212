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
  const robe = cobalt.clone(), enamel = brass.clone();
  const jewel = new T.MeshBasicMaterial({toneMapped:false});
  const night = new T.MeshBasicMaterial({ color: '#07152b' });
  const gem = new T.MeshBasicMaterial({ color: '#89faff' });
  mesh(new T.CylinderGeometry(1.19, 1.29, .25, 24), bronze, sage);
  torus(1.15,.064,gold,sage,.15); torus(.96,.04,jewel,sage,.17);
  mesh(new T.CylinderGeometry(.49,.89,1.61,12),robe,sage,0,1.05);
  for (const [r,y] of [[.87,.33],[.81,.46],[.62,1.39],[.65,1.51]]) torus(r,.045,gold,sage,y);
  for (let i=0; i<12; i++) {
    const a = i * Math.PI / 6;
    const fold = mesh(new T.ConeGeometry(.23,1.48,4),i%2 ? enamel : robe,sage,Math.sin(a)*.62,1.1,Math.cos(a)*.62);
    fold.rotation.order = 'YXZ'; fold.rotation.y = a; fold.rotation.x = -.23;
  }
  mesh(new T.CylinderGeometry(.43, .82, .52, 10), brass, sage, 0, 1.95);
  torus(.81, .06, gold, sage, 1.72);
  mesh(new T.OctahedronGeometry(.2),jewel,sage,0,1.89,.68);
  mesh(new T.SphereGeometry(.69,14,12),robe,sage,0,2.56,-.08);
  const crests = [
    [[0,88],[24,27],[61,59],[45,0]],
    [[0,18],[37,29],[59,51],[74,83],[71,38],[47,0]],
    [[0,68],[17,30],[51,76],[44,37],[82,52],[49,0]]
  ].map(([tip,...side])=>{
    const shape = new T.Shape([tip,...side,...side.slice().reverse().map(([x,y])=>[-x,y])].map(([x,y])=>new T.Vector2(x/100,y/100)));
    const m=mesh(new T.ExtrudeGeometry(shape,{depth:.1,bevelSize:.03,bevelThickness:.04}),[enamel,gold],sage,0,2.97,.27);
    m.rotation.y=-.53;
    mesh(new T.OctahedronGeometry(.135),ivory,m,0,.21,.15).scale.y=1.38;
    return m;
  });
  const visor = mesh(new T.SphereGeometry(.49, 16, 12), night, sage, 0, 2.54, .38);
  visor.scale.set(1, 1.14, .64);
  const hood = mesh(new T.TorusGeometry(.53,.074,8,24), gold, sage, 0, 2.54, .41);
  hood.scale.y = 1.12; hood.rotation.x = -.22;
  for (const sign of [-1,1]) {
    mesh(new T.OctahedronGeometry(.083),jewel,sage,sign*.19,2.59,.68).scale.y=1.56;
    mesh(new T.SphereGeometry(.34, 10, 7), gold, sage, sign*.73, 1.93, .01);
    mesh(new T.CylinderGeometry(.24,.19,.85,10), enamel, sage, sign*.83, 1.6, .25).rotation.x = -.51;
    mesh(new T.SphereGeometry(.21,10,8), gold, sage, sign*.86, 1.41, .57);
  }
  const rod = new T.Group(); rod.position.set(.88, -.26, .72); rod.rotation.z = -.14; sage.add(rod);
  mesh(new T.CylinderGeometry(.055,.083,2.86,10), gold, rod, 0, 1.56);
  for (const y of [.25,1.22,1.73,2.67,2.81]) torus(.105,.046,brass,rod,y);
  mesh(new T.SphereGeometry(.26,16,12),jewel,rod,0,3.29);
  const crown = mesh(new T.TorusGeometry(.48,.056,8,40), gold, rod, 0,3.29);
  crown.rotation.y = -.95;
  torus(.55,.034,gold,rod,3.29).rotation.x = 1.1;
  const orb=shine(rod,0xffffff,2.6,0,3.3,.15);
  const ward = new T.Group(); sage.add(ward);
  const veil = new T.ShaderMaterial({ transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`varying float edge; void main(){vec4 v=modelViewMatrix*vec4(position,1.); edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-v.xyz))); gl_Position=projectionMatrix*v;}`,
    uniforms:{tint:{value:jewel.color}},
    fragmentShader:`uniform vec3 tint; varying float edge; void main(){gl_FragColor=vec4(tint,.07+.96*pow(edge,2.6));}` });
  const dome = mesh(new T.SphereGeometry(1,48,32), veil, ward, 0,1.73);
  dome.scale.set(1.9,2.05,1.9); dome.castShadow = false;
  torus(1.45,.026,jewel,ward,.41);
  let avatar;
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
  const fire = new T.MeshBasicMaterial({ color:'#ff4012', toneMapped:false });
  const glass = ['#fb4e87','#625aff','#09bcf2','#ffc250'].map(color =>
    new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.56,flatShading:true,roughness:.26}));

  function makeConstruct(e, index, count) {
    const body = new T.Group(), wings = [];
    enemyRoot.add(body);
    const boss = e.boss, red = !!e.corona, pillar = e.shape === 'pylon';
    body.position.set((index-(count-1)/2)*(pillar ? 4.96 : 4.5), .2, boss ? .56 : -2.07);
    if (boss) body.scale.set(1.45,1.16,1.45);
    else if (!pillar) body.scale.setScalar(.91);
    let wheel;
    const shard = (mat,x,y,z,w,h,angle=0,parent=body) => {
      const blade = mesh(new T.OctahedronGeometry(1),mat,parent,x,y,z);
      blade.scale.set(w,h,w*.72); blade.rotation.z = angle;
      return blade;
    };
    const band = (mat,y,a,b,h) => mesh(new T.CylinderGeometry(a,b,h,8),mat,body,0,y);
    const eye = (mat,x,y,z,r) => mesh(new T.IcosahedronGeometry(r,1),mat,body,x,y,z);
    const sides = [-1,1];
    const hue = red || pillar ? fire : glow[0];
    band(bronze,.08,.82,.92,.15);
    torus(.81,.04,gold,body,.16);
    if (boss || e.shape === 'sentinel') {
      // Interlocking armour, split visor and a floating pair of kite shields.
      for (const k of sides) {
        shard(cobalt,k*.29,.64,0,.33,.62,-k*.1);
        shard(gold,k*.32,.62,.17,.21,.5,-k*.18);
        eye(brass,k*.58,1.38,.01,.37);
        shard(gold,k*.64,1.52,.16,.32,.42,-k*.51);
        if (boss) {
          shard(brass,k*.89,1.08,.15,.16,.49,k*.72);
          eye(hue,k*1.19,.77,.18,.15);
          shard(gold,k*1.22,1.04,.16,.07,.76,-k*.09);
        } else {
          shard(gold,k*1.04,1.23,.26,.52,1.08,-k*.14);
          shard(cobalt,k*1.04,1.24,.39,.42,.88,-k*.14);
          shard(gem,k*1.04,1.24,.66,.09,.52,-k*.14);
        }
      }
      band(brass,1.28,.72,.42,.78);
      for (let j=0;j<3;j++) shard(j%2 ? gold : boss ? night : cobalt,0,1.18+j*.15,.48+j*.06,.63,.38);
      band(gold,1.91,.33,.39,.6);
      band(night,1.96,.39,.41,.21);
      for (const k of sides) {
        shard(boss ? hue : gem,k*.15,1.95,.37,.047,.13,-k*1.22);
        shard(gold,k*.36,2.13,0,.11,.41,-k*.36);
      }
      shard(gold,0,2.13,.37,.08,.43);
      shard(boss ? hue : gem,0,1.37,.84,.17,.26);
      shine(body,boss ? '#ff550c' : '#34dcff',1.1,0,1.38,.94);
    } else if (e.shape === 'jackal') {
      body.rotation.y = .42;
      eye(brass,0,1.13,-.29,.77).scale.set(1,.83,1.57);
      for (const k of sides) {
        for (const end of sides) {
          const z = end*.74;
          eye(bronze,k*.64,1.06,z,.38);
          shard(gold,k*.84,.86,z,.3,.64,k*.82);
          eye(brass,k*1.21,.55,z,.21);
          shard(brass,k*1.1,.38,z+.13,.18,.48,-k*.4);
          shard(ivory,k*1.03,.13,z+.42,.14,.46).rotation.x = 1.34;
        }
        shard(gold,k*.51,1.77,.43,.23,.65,-k*.44);
        shard(brass,k*.76,1.09,1.07,.18,.7,-k*.79);
        shard(glow[0],k*1.19,1.42,1.32,.1,.79,-k*.36);
        shard(ivory,k*1.29,1.46,1.32,.1,.83,-k*.36);
      }
      eye(bronze,0,1.35,.72,.65);
      shard(brass,0,1.31,1.13,.53,.55);
      for (const k of sides) shard(glow[0],k*.27,1.47,1.42,.09,.24,-k*1.17);
      shard(glow[0],0,1.12,1.48,.18,.2);
      shine(body,'#ff6300',1.65,0,1.23,1.61);
    } else if (pillar) {
      for (let i=0;i<3;i++) band(i===1 ? fire : gold,.27+i*.16,.63-i*.09,.72-i*.09,.15);
      shard(fire,0,1.49,0,.56,1.07);
      shard(glow[0],0,1.5,.2,.32,.89);
      torus(.7,.045,gold,body,1.46).rotation.x = 1.13;
      for (const k of sides) shard(gold,k*.46,1.28,0,.14,.84,-k*.35);
      shine(body,'#ff3800',2.8,0,1.57,.71);
    } else {
      shard(gold,0,1.33,0,.44,1.16);
      shard(glow[1],0,1.39,.25,.29,.87);
      eye(gold,0,2.05,0,.28);
      for (const k of sides) shard(gem,k*.28,2.33,0,.055,.43,-k*.68);
      shine(body,'#c44aff',1.4,0,1.42,.5);
    }
    if (boss || ['moth','seraph'].includes(e.shape)) {
      for (const k of sides) {
        const fan = new T.Group(); wings.push(fan); body.add(fan);
        fan.position.set(k*(boss ? .53 : .12),1.38,-.18);
        for (let j=0;j<5;j++) {
          const a = (boss ? 1.06 : .94)+j*.35, len = (boss ? 1.32 : .96)-j*.105;
          const x = k*Math.sin(a)*len, y = Math.cos(a)*len;
          shard(gold,x,y,0,.27,len,-k*a,fan);
          shard(red ? j%2 ? fire : glow[0] : glass[(j+2)%4],x,y,.095,.214,len*.87,-k*a,fan);
          shard(ivory,x*1.52,y*1.52,.16,.047,len*.31,-k*a,fan);
        }
      }
    }
    if (boss || e.shape === 'orb') {
      wheel = new T.Group(); body.add(wheel);
      wheel.position.set(0,boss ? 1.73 : 1.36,-.5);
      wheel.rotation.x = -.37;
      if (boss) {
        mesh(new T.CircleGeometry(.95,64),night,wheel);
        shine(body,red ? '#ff3300' : '#ffbf36',7.4,0,1.66,-.92);
      }
      for (const r of [.95,1.1]) torus(r,.046,r===.95 ? hue : gold,wheel).rotation.x = 0;
      for (let j=0;j<24;j++) {
        const a = j*Math.PI/12;
        shard(j%2 ? gold : hue,Math.sin(a)*1.16,Math.cos(a)*1.16,0,.064,j%2 ? .31 : .15,-a,wheel);
      }
    }
    models.push({ body,wheel,wings,pillar,boss });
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
    const q = models[index].body.position.clone(); q.y = 1.38; q.z += models[index].boss ? 1.16 : .44;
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
      if (avatar!==s.stargazer) {
        avatar=s.stargazer;
        const i=avatar==='nerissa'?2:avatar==='cassian'?1:0;
        crests.forEach((m,j)=>m.visible=i===j);
        robe.color.set([0xd64a04,0x5921aa,0x008e92][i]);
        enamel.color.set(colors[i]);
        enamel.emissive.copy(enamel.color).multiplyScalar(.42);
        jewel.color.set([0xffbf24,0xcc7bff,0x2ffff0][i]);
        orb.material.color.copy(jewel.color);
      }
      const ek = s.enemies.map(e => e.id).join(',');
      if (ek !== enemyKey) {
        disposeGroup(impact); disposeGroup(enemyRoot); models.length = 0; enemyKey = ek;
        s.enemies.forEach((e, i) => makeConstruct(e, i, s.enemies.length));
        const red = s.enemies.some(e => e.corona);
        blue.color.set(red ? '#39091c' : '#152b47');
        dark.color.set(red ? '#300c1e' : '#0b2034');
        scene.fog.color.set(red ? '#62081c' : '#10233d');
        rim.color.set(red ? '#ff3607' : '#76bfea'); rim.intensity = red ? 260 : 70;
        dust.material.size = red ? .059 : .025;
      }
      sage.visible = s.phase === 'combat'; ward.visible = s.block > 0 || s.ward > 0;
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
        const recoil = m.hit ? Math.sin(Math.min(1,age/.62)*Math.PI) : 0;
        m.body.rotation.x = -.1 * recoil;
        m.body.rotation.z = (m.boss ? .025 : .09) * recoil;
        m.body.position.y = .15 + Math.sin(t * 1.1 + i * 2) * .07;
        if (m.pillar) m.body.position.z = -.98 + Math.sin(t+i)*.43;
        if (m.wheel) m.wheel.rotation.z = t*.39;
        m.wings.forEach((wing,j) => { wing.rotation.y = (j ? 1 : -1)*(.18+.24*Math.sin(2.6*t)); });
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
    dispose() {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !Array.isArray(o.material)) o.material.dispose(); });
      renderer.dispose();
    }
  };
}
