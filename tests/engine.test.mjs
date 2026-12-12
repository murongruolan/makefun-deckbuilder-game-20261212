import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { cardPool, cardOf, fusionOf, FUSIONS } from '../game/src/cards.js';
import { enemyPool, bossPool, makeEnemy, intentOf, enemyTurn, actBoss } from '../game/src/enemies.js';
import { buildMap, nextRooms, routes } from '../game/src/map.js';
import { RELICS, FORGE, EVENTS, modifiers, draftCards, relicOffer } from '../game/src/relics.js';
import * as C from '../game/src/combat.js';
import { checkpoint, restartRun } from '../game/src/main.js';
import { socketIds, scopeLine } from '../game/src/ui.js';

const at = path => new URL('../'+path,import.meta.url);
const read = path => readFileSync(at(path),'utf8');

test('game title, select, README and verification all describe the same playable scope',()=>{
  const scope='3 Stargazers, 120 Cards (+120 Upgrades), 30 Foes, 6 Two-Phase Bosses, 50 Relics, 20 Events';
  const line=scope+', 3 Acts × 15 Floors, Constellation Fusion';
  const title='ASTROLABE GAMBIT — 3D Syzygy Deckbuilder: '+line;
  assert.equal(scopeLine(),scope.toUpperCase().replaceAll(', ',' · '));
  assert.equal(read('README.md').split(/\r?\n/)[0],'# '+title);
  assert.ok(read('game/index.html').includes('<title>'+title+'</title>'));
  assert.ok(read('VERIFICATION.md').includes(line));
  assert.equal(enemyPool().filter(e=>e.elite).length,9);
  assert.equal(enemyPool().filter(e=>!e.elite).length,21);
  assert.deepEqual(C.STARGAZERS.map(g=>[0,1,2].map(r=>g.deck.filter(c=>cardOf(c).ring===r).length)),[[7,3,5],[3,8,4],[4,3,8]]);
});

test('eleven whole sources stay in budget; exactly four documented browser JPEGs',()=>{
  const paths=readdirSync(at('game/'),{recursive:true}).map(p=>p.replaceAll('\\','/'))
    .filter(p=>!p.startsWith('vendor/') && statSync(at('game/'+p)).isFile());
  assert.equal(paths.length,11);
  let bytes=0;
  for(const path of paths) {
    const source=read('game/'+path);
    assert.doesNotMatch(source,/<(select|input|textarea)\b/i);
    bytes+=Buffer.byteLength(source);
  }
  assert.ok(bytes<145500);
  const shots=JSON.parse(read('shots.json'));
  assert.equal(shots.length,4);
  assert.deepEqual(readdirSync(at('screenshots/')).sort(),shots.map(s=>s.name));
  for(const {name} of shots) {
    const jpg=readFileSync(at('screenshots/'+name));
    assert.equal(jpg.readUInt16BE(),0xffd8);
    assert.ok(jpg.length<=240000);
    assert.ok(read('VERIFICATION.md').includes(name+' | '+jpg.length+' |'));
  }
});

// One-ply player: favor immediate damage, a charged third ring and inexpensive cards.
function combatStep(s) {
  const alive=s.enemies.filter(e=>e.hp>0).sort((a,b)=>a.hp-b.hp);
  s.target=s.enemies.indexOf(alive[0]);
  let best=-Infinity, pick=-1;
  for(const [i,ref] of s.hand.entries()) {
    const c=cardOf(ref),cost=C.cardCost(s,c);
    if(cost>s.energy) continue;
    const power=C.cardPower(s,c);
    const hits=(c.hits||1)*(c.all || c.ring===1 ? alive.length : 1);
    const score=(power.damage+power.burn)*hits+power.block*.6+power.draw*3+
      (s.rings[c.ring].some(t=>!t.spent)?0:10)+(c.fused?30:0)-cost*5;
    if(score>best){best=score;pick=i;}
  }
  assert.ok(pick<0?C.endTurn(s):C.playCard(s,pick));
}

for(const g of C.STARGAZERS) for(const seed of [73,20261212]) {
  test('clean 45-floor expedition: '+g.id+' / '+seed,()=>{
    const s=C.createRun(seed,g.id);
    s.phase='map';
    const phases=new Set();
    const rank={event:5,forge:4,merchant:3,combat:2,elite:1,boss:0};
    for(let n=0;n<2000 && !s.ledger;n++){
      if(s.phase==='map'){
        const [room]=nextRooms(s).sort((a,b)=>rank[b.type]-rank[a.type]);
        assert.ok(C.enterRoom(s,room.id));
      } else if(s.phase==='combat'){
        const boss=s.enemies.find(e=>e.phase===2);
        if(boss) phases.add(boss.id);
        combatStep(s);
      } else if(s.phase==='event'){
        assert.ok(C.chooseEvent(s,0)||C.chooseEvent(s,1));
      } else {
        if(s.phase==='reward'){
          C.takeRelic(s);
          const i=s.draft.findIndex(c=>cardOf(c).damage>=8);
          if(i>=0 && s.deck.length<22) C.takeReward(s,i);
          if(!s.deck.some(c=>cardOf(c).fused)) C.fuseCards(s,...socketIds(s,[]).slice(0,2));
          C.buyUpgrade(s,'star-etch');
        } else if(s.phase==='merchant'){
          if(s.hp<s.maxHp-12) C.buyItem(s,'heal');
          C.buyItem(s,'relic');
        } else if(s.phase==='forge'){
          for(const id of ['focus-lens','meridian-tune','solar-temper','deep-reserve','extra-leaf','twin-etch','ward-plating']) C.buyUpgrade(s,id);
        }
        assert.ok(C.leaveRoom(s));
      }
    }
    assert.equal(s.phase,'won');
    assert.equal(s.visited.length,45);
    assert.equal(s.stats.bosses,3);
    assert.equal(s.stats.awakened,3);
    assert.deepEqual([...phases],[1,2,3].map(a=>actBoss(s,a).id));
  });
}

function arena(seed = 73) {
  const s = C.createRun(seed);
  s.relics = ['brass-sextant'];
  s.floor = 1; s.visited = ['1-1-0'];
  C.startCombat(s, ['chrono-seraph']);
  s.enemies[0].hp = s.enemies[0].maxHp = 10000;
  return s;
}

function conserved(s) {
  const all = [...s.draw, ...s.hand, ...s.discard, ...s.exhaust];
  assert.equal(all.filter(c => !c.echo).length, s.deck.length, 'owned cards must be conserved');
  assert.equal(all.filter(c => c.echo).length,s.relics.includes('brass-mnemonic') ? 5 : 0);
  assert.equal(new Set(all.map(c => c.uid)).size, all.length, 'a card cannot occur in two piles');
  assert.ok(s.energy >= 0 && s.hp >= 0 && s.hp <= s.maxHp);
  for (const r of s.rings) { assert.ok(r.length <= 6); assert.equal(new Set(r.map(t => t.slot)).size, r.length); }
}

test('three Stargazers: personal ring, starter relic, HP and exact save round-trip after embarking', () => {
  assert.deepEqual(C.STARGAZERS.map(g=>g.id),['aurelia','cassian','nerissa']);
  for (const [ring,g] of C.STARGAZERS.entries()) {
    const s = C.createRun(73,g.id);
    assert.equal(s.stargazer,g.id);
    assert.equal(s.hp,[72,66,78][ring]);
    assert.equal(s.maxHp,s.hp);
    assert.deepEqual(s.relics,[['sun-heart','moon-thread','tidal-pearl'][ring]]);
    assert.equal(modifiers(s)[['solar','chain','tide'][ring]],[2,2,3][ring]);
    assert.equal(s.deck.length,15);
    assert.deepEqual(s.deck.map(c=>c.id),g.deck);
    const mix = [0,1,2].map(i=>s.deck.filter(c=>cardOf(c).ring===i).length);
    assert.ok(mix.every((n,i)=>n>0 && (i===ring || n<mix[ring])));
    s.phase='map';
    assert.ok(C.enterRoom(s,nextRooms(s)[0].id));
    conserved(s);
    const storage=new Map();
    const store={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
    assert.ok(C.saveRun(s,store));
    assert.deepEqual(C.loadRun(store),s);
  }
});

test('content census: 120 unique cards, 40 per orbit, 120 functional upgrades and three separate fusions', () => {
  const cards = cardPool();
  assert.equal(cards.length, 120); assert.equal(new Set(cards.map(c => c.id)).size, 120);
  assert.equal(new Set(cards.map(c => c.name)).size,120);
  assert.equal(FUSIONS.length,3);
  for (let type = 0; type < 4; type++) assert.equal(cards.filter(c => c.type === type).length, [40,22,40,18][type]);
  for (let ring=0;ring<3;ring++) assert.equal(cards.filter(c=>c.ring===ring).length,40);
  for (const c of cards) {
    const p = cardOf(c.id + '+');
    assert.ok(p.plus && p.name.endsWith('+'));
    assert.notDeepEqual(p, c); assert.ok(c.cost >= 0 && c.cost <= 3 && c.ring >= 0 && c.ring <= 2 && c.tag);
    assert.ok(['cost', 'damage', 'block', 'burn', 'ward', 'draw', 'focus', 'flux', 'frail', 'heal', 'gold', 'energy', 'rotate'].some(key => p[key] !== c[key]), `${c.name}+ must improve an actual effect`);
  }
});

for (const c of cardPool()) for (const plus of [false, true]) {
  test(`effect execution and pile conservation: ${c.name}${plus ? '+' : ''}`, () => {
    const s = arena();
    const ref = s.deck[0]; ref.id = c.id; ref.plus = plus;
    s.draw = s.deck.slice(1).map(v => ({ ...v })); s.hand = [{ ...ref }]; s.discard = []; s.exhaust = []; s.energy = 30;
    const before = s.revision;
    assert.equal(C.playCard(s, 0), true);
    assert.ok(s.revision > before);
    assert.ok(s.rings[c.ring].some(t => t.id === c.id));
    conserved(s);
  });
}

test('Zenith doubles, Eclipse chains, Tide shields and draws', () => {
  for (const [id, damage, block] of [['strike', 8, 0], ['eclipse-prism', 6, 0], ['guard', 0, 8]]) {
    const s = arena(); s.enemies.push(makeEnemy('chrono-seraph'));
    s.hand[0].id = id; const hp = s.enemies[0].hp, other = s.enemies[1].hp, draw = s.draw.length;
    C.playCard(s, 0);
    assert.equal(hp - s.enemies[0].hp, damage); assert.equal(s.block, block);
    if (id === 'eclipse-prism') assert.equal(other - s.enemies[1].hp, 6);
    if (id === 'guard') assert.equal(s.draw.length, draw - 1);
  }
});

test('two-ring and three-ring meridian combos: damage, Ward, draw, single-use', () => {
  for (const count of [2, 3]) {
    const s = arena(); const hp = s.enemies[0].hp;
    for (let r = 0; r < count; r++) C.slotToken(s, r, 'strike');
    C.rotateRings(s, 1);
    assert.equal(s.stats.syzygies, 1); assert.equal(s.enemies[0].hp, hp - (count === 3 ? 34 : 22));
    assert.equal(s.ward, count === 3 ? 18 : 8);
    C.rotateRings(s, 6); assert.equal(s.stats.syzygies, 1, 'spent tokens do not retrigger');
    for (let r = 0; r < count; r++) assert.equal(s.rings[r][0].slot, 0);
  }
});

test('reverse shifts, occupied sockets, ring jams and negative wraparound', () => {
  const s = arena();
  for (let n = 0; n < 14; n++) C.slotToken(s, 0, 'strike');
  assert.equal(s.rings[0].length, 6); assert.equal(new Set(s.rings[0].map(t => t.slot)).size, 6);
  s.jam = 1; const old = JSON.stringify(s.rings);
  assert.equal(C.rotateRings(s), false); assert.equal(JSON.stringify(s.rings), old); assert.equal(s.jam, 0);
  C.rotateRings(s, -1); assert.ok(s.rings[0].every(t => t.slot >= 0 && t.slot < 6));
  s.hand[0].id = 'meridian-key'; s.energy = 3;
  C.playCard(s, 0); conserved(s);
});

test('Burn, Ward, Frail, Focus and Flux each affect the decisive branch', () => {
  const s = arena(); s.enemies[0].pattern = [{ kind: 'attack', value: 10 }];
  s.enemies[0].burn = 4; s.ward = 8; s.block = 2; s.frail = 1;
  const hp = s.hp; enemyTurn(s); assert.equal(s.hp, hp - 3); assert.equal(s.enemies[0].hp, 9996);
  s.hand[0].id = 'strike'; s.focus = 2; s.enemies[0].frail = 1; const before = s.enemies[0].hp;
  C.playCard(s, 0); assert.equal(before - s.enemies[0].hp, 15);
  s.rings = [[], [], []]; s.flux = 3;
  for (let i = 0; i < 3; i++) C.slotToken(s, i, 'strike');
  const damage = s.enemies[0].hp; C.rotateRings(s); assert.equal(s.flux, 0); assert.equal(damage - s.enemies[0].hp, 50);
});

test('all 30 constructs and 6 bosses have deterministic complete intent cycles', () => {
  assert.equal(enemyPool().length, 30); assert.equal(bossPool().length, 6);
  assert.equal(new Set([...enemyPool(),...bossPool()].map(e=>e.id)).size,36);
  const kinds = new Set();
  for (const spec of [...enemyPool(), ...bossPool()]) {
    const s = arena(); s.hp = s.maxHp = 10000; s.enemies = [makeEnemy(spec.id, 2)];
    const labels = [];
    for (let i = 0; i < spec.pattern.length * 2; i++) { kinds.add(intentOf(s.enemies[0]).kind); labels.push(intentOf(s.enemies[0]).label); enemyTurn(s); }
    assert.deepEqual(labels.slice(0, spec.pattern.length).map(x => x.split(' ')[0]), labels.slice(spec.pattern.length).map(x => x.split(' ')[0]));
    assert.equal(s.enemies[0].step, spec.pattern.length * 2);
  }
  assert.equal(kinds.size, 5);
});

test('all 50 relics and all 16 forge transactions are functional and atomic', () => {
  assert.equal(RELICS.length, 50); assert.equal(FORGE.length, 16);
  assert.equal(new Set(RELICS.map(r=>r.id)).size,50);
  for (const r of RELICS) {
    const s = C.createRun(); s.relics = [];
    assert.equal(C.gainRelic(s, r.id), true); assert.equal(C.gainRelic(s, r.id), false);
    assert.equal(modifiers(s)[r.key], r.value);
    if (r.extra) assert.equal(modifiers(s)[r.extra[0]], r.extra[1]);
  }
  for (const u of FORGE) {
    const s = C.createRun(); s.phase = 'forge'; s.gold = 1000; s.hp = 20;
    assert.equal(C.buyUpgrade(s, u.id, s.deck[0].uid), true);
    assert.equal(s.gold, 1000 - u.cost); assert.ok(s.upgrades.includes(u.id));
    assert.equal(C.buyUpgrade(s, u.id), false);
    if (u.key === 'card') assert.equal(s.stats.forged, u.value);
  }
});

test('all 120 cards and 50 relics can be offered in ordinary play', () => {
  const cards = new Set(), relics = new Set();
  for (let seed=1;seed<=120;seed++) {
    const s = C.createRun(seed); s.floor=1;
    s.relics = ['brass-sextant'];
    draftCards(s).forEach(c=>cards.add(c.id));
    relics.add(relicOffer(s).id);
    s.relics=[]; relics.add(relicOffer(s).id);
  }
  assert.equal(cards.size,120); assert.equal(relics.size,50);
});

test('each act fields seven regular opponents and three distinct elite opponents in their own rooms', () => {
  const seen = new Set();
  for (let act=1;act<=3;act++) for (const type of ['combat','elite']) {
    const elite = type==='elite';
    const pool = enemyPool().filter(e=>e.act===act && e.elite===elite);
    assert.equal(pool.length,elite ? 3 : 7);
    for (let seed=1;seed<65536;seed+=2048) {
      const s=C.createRun(seed);
      Object.assign(s,{act,floor:7,roomType:type});
      C.startCombat(s);
      assert.equal(new Set(s.enemies.map(e=>e.id)).size,elite ? 3 : 2);
      for (const e of s.enemies) {
        assert.equal(e.elite,elite); assert.equal(e.act,act); seen.add(e.id);
      }
    }
  }
  assert.equal(seen.size,30);
});

test('each seeded map binds one of two bosses per act to previews, both phases and victory', () => {
  const seen = new Set(), crests = new Set();
  for (let seed=1;seed<=8;seed++) for (let act=1;act<=3;act++) {
    const s=C.createRun(seed);
    const spec=actBoss(s,act);
    assert.equal(spec.act,act);
    assert.equal(buildMap(seed)[act-1][14][0].boss,spec.id);
    Object.assign(s,{phase:'map',act,floor:14});
    assert.ok(C.enterRoom(s,act+'-15-0'));
    const b=s.enemies[0];
    assert.equal(b.id,spec.id); assert.equal(b.phase,1);
    b.hp=b.maxHp/2; C.checkOutcome(s);
    assert.equal(b.phase,2); assert.equal(s.enemies[1],b);
    assert.deepEqual(s.enemies.map(e=>e.id),['pylon',b.id,'pylon']);
    assert.ok(b.block>0 && b.strength>0 && b.corona);
    seen.add(b.id); crests.add(b.corona);
    b.hp=0; assert.ok(C.checkOutcome(s)); assert.equal(s.stats.bosses,1);
  }
  assert.equal(seen.size,6); assert.equal(crests.size,6);
});

test('three-card draft, relic claim, merchant stock and 20 two-choice events', () => {
  const s = arena(); s.enemies.forEach(e => { e.hp = 0; }); C.checkOutcome(s);
  assert.equal(s.draft.length, 3); assert.equal(new Set(s.draft.map(c => c.id)).size, 3);
  const n = s.deck.length; assert.ok(C.takeReward(s, 1)); assert.equal(s.deck.length, n + 1); assert.equal(C.takeReward(s, 0), false);
  assert.ok(C.takeRelic(s)); assert.equal(C.takeRelic(s), false);
  s.phase = 'merchant'; s.gold = 1000;
  for (const kind of ['card', 'relic', 'heal', 'remove']) { assert.ok(C.buyItem(s, kind)); assert.equal(C.buyItem(s, kind), false); }
  assert.equal(EVENTS.length, 20);
  assert.equal(new Set(EVENTS.map(e=>e.name)).size,20);
  for (let index = 0; index < 20; index++) for (let choice = 0; choice < 2; choice++) {
    assert.equal(EVENTS[index].choices.length,2);
    const e = C.createRun(); e.phase = 'event'; e.eventIndex = index; e.gold = 100;
    e.relics = ['brass-sextant'];
    assert.ok(C.chooseEvent(e, choice)); assert.equal(e.phase, 'map');
  }
});

test('seeded 3-act map: every branch reaches its boss; all six room types', () => {
  const map = buildMap(83); assert.deepEqual(map, buildMap(83)); assert.notDeepEqual(map, buildMap(84));
  assert.equal(map.length,3);
  const types = new Set();
  for (const act of map) {
    assert.equal(act.length, 15); assert.equal(act[14].length, 1);
    for (const row of act) for (const node of row) {
      types.add(node.type);
      for (const id of node.next) assert.ok(act[node.floor].some(n => n.id === id));
      if (node.floor < 15) assert.ok(node.next.length);
    }
  }
  assert.equal(types.size, 6);
});

test('deck cycling conserves all UIDs over 100 full turns', () => {
  const s = arena(); s.hp = s.maxHp = 100000;
  for (let t = 0; t < 100; t++) {
    let budget = 20;
    while (budget-- && s.hand.length) {
      const i = s.hand.findIndex(c => C.cardCost(s, cardOf(c)) <= s.energy);
      if (i < 0) break; C.playCard(s, i); conserved(s);
    }
    C.endTurn(s); conserved(s);
  }
});

test('run victory and defeat, act transition and save/restore', () => {
  const s = C.createRun(19); s.phase = 'map';
  assert.equal(C.enterRoom(s, '3-15-0'), false);
  for (let act = 1; act <= 3; act++) {
    for (let floor = 1; floor <= 15; floor++) {
      const n = nextRooms(s)[0]; assert.ok(n); C.enterRoom(s, n.id);
      if (s.roomType === 'boss') { s.enemies[0].hp /= 2; C.checkOutcome(s); }
      if (s.phase === 'combat') { s.enemies.forEach(e => { e.hp = 0; }); C.checkOutcome(s); }
      if (s.phase === 'event') C.chooseEvent(s, 0); else C.leaveRoom(s);
    }
  }
  assert.equal(s.phase, 'won'); assert.equal(s.stats.bosses, 3); assert.equal(s.visited.length, 45);
  const fail = arena(); fail.hp = 1; C.endTurn(fail); assert.equal(fail.phase, 'lost');
  let value; const storage = { setItem: (_, v) => { value = v; }, getItem: () => value };
  assert.ok(C.saveRun(s, storage)); assert.deepEqual(C.loadRun(storage), s);
  value = '{bad'; assert.equal(C.loadRun(storage), null);
});

test('combat avatars follow the selected Stargazer across archive, save, reload and restart', () => {
  const final=checkpoint('finale',20261212);
  assert.equal(checkpoint('combat',20261212).stargazer,'aurelia');
  assert.equal(final.stargazer,'nerissa');
  assert.ok(final.relics.includes('ferryman-token'));
  assert.equal(final.maxHp,86);
  assert.equal(final.maxHp,C.createRun(final.seed,'nerissa').maxHp+modifiers(final).maxHp);
  conserved(final);
  for(const g of C.STARGAZERS) {
    const s=g.id==='nerissa' ? final : C.createRun(73,g.id);
    if(s.phase==='intro') {
      s.phase='map';
      assert.ok(C.enterRoom(s,nextRooms(s)[0].id));
    }
    let saved;
    const store={setItem:(_,v)=>saved=v,getItem:()=>saved};
    assert.ok(C.saveRun(s,store));
    const resumed=C.loadRun(store);
    assert.equal(resumed.stargazer,g.id);
    assert.equal(resumed.maxHp,s.maxHp);
    assert.deepEqual(restartRun(resumed),C.createRun(s.seed+1,g.id));
  }
});

test('archive checkpoints are deterministic, playable and accurately scored', () => {
  for (const name of ['select','combat', 'map', 'draft', 'forge', 'shop', 'summary','finale']) assert.deepEqual(checkpoint(name, 20261212), checkpoint(name, 20261212));
  assert.deepEqual(checkpoint('select',73),C.createRun(73));
  const chart=checkpoint('map',1041);
  assert.equal(chart.deck.map(cardOf).length,28);
  assert.equal(new Set(chart.relics).size,12);
  assert.equal(actBoss(chart,3).id,'astral-viceroy');
  assert.deepEqual(routes(chart).map(n=>n.type),['forge','elite']);
  conserved(checkpoint('combat', 20261212));
  const final = checkpoint('finale',20261212);
  conserved(final);
  assert.deepEqual(final.enemies.map(e => e.hp), [18,148,18]);
  assert.equal(intentOf(final.enemies[1]).label,'ATK 14 × 3');
  assert.equal(C.forecast(final).loss,20);
  assert.equal(final.stats.awakened,3);
  const s = checkpoint('summary', 20261212);
  assert.equal(s.ledger.score, 2840); assert.equal(s.ledger.grade, 'S');
  assert.deepEqual(s.stats.mvp, { name:'Sunlance+', damage:96 });
  assert.deepEqual(s.stats.peak, { multiplier:2.5, damage:234 });
  assert.deepEqual(s.stats.bestBoss,{ act:3, loss:0 });
});

for (const [left,right,id,damage,other,block] of [
  [0,1,'solar-eclipse',24,24,0],
  [2,0,'dawn-tide',20,0,14],
  [1,2,'lunar-veil',14,14,14]
]) test(`Fusion: ${id} consumes two owned UIDs and resolves both orbits on play`, () => {
  const s = C.createRun(172);
  s.relics = ['brass-sextant'];
  s.phase = left === 0 ? 'reward' : 'forge';
  const a = s.deck[left], b = s.deck[right];
  const plan = fusionOf(a,b);
  assert.equal(plan.id,id);
  assert.deepEqual(fusionOf(b,a),plan);
  const remaining = s.deck.filter(c => c !== a && c !== b);
  assert.equal(C.fuseCards(s,a.uid,b.uid),true);
  assert.equal(s.gold,40);
  assert.deepEqual(s.deck.slice(0,-1),remaining);
  assert.equal(s.deck.length,14);
  const ref = s.deck.at(-1);
  assert.ok(ref.plus && ref.uid > 15);
  assert.deepEqual(cardOf(ref),plan);
  assert.ok(!C.forgeCard(s,ref.uid));
  assert.ok(!C.fuseCards(s,ref.uid,remaining[0].uid));
  assert.ok(!C.fuseCards(s,a.uid,b.uid));
  C.startCombat(s,['chrono-seraph','chrono-seraph']);
  C.drawCards(s,5);
  if (!s.hand.some(c => c.uid === ref.uid)) {
    s.discard.push(...s.hand.splice(0)); C.drawCards(s,4);
  }
  const i = s.hand.findIndex(c => c.uid === ref.uid);
  const before = structuredClone(s);
  const preview = C.aimPreview(s,i);
  assert.deepEqual(s,before);
  assert.equal(preview.damage,damage+22);
  assert.ok(C.playCard(s,i));
  assert.equal(s.energy,1);
  assert.equal(s.stats.syzygies,1);
  assert.deepEqual(s.enemies.map(e => 160-e.hp),[damage+22,other+22]);
  if (id === 'solar-eclipse') assert.deepEqual(s.enemies.map(e => e.burn),[3,3]);
  assert.equal(s.stats.mvp.damage,damage+other);
  assert.equal(s.stats.peak.damage,44);
  assert.equal(s.block,block);
  assert.equal(s.ward,8);
  for (const r of plan.orbits) assert.ok(s.rings[r].some(t => t.spent && !t.slot && t.id === id));
  conserved(s);
  let saved;
  const store = { setItem:(_,v) => { saved=v; }, getItem:() => saved };
  C.saveRun(s,store); assert.deepEqual(C.loadRun(store),s);
});

test('Fusion rejects wrong phase, duplicate, missing, same ring, poor and undersized decks without mutation', () => {
  for (const [phase,gold,size,a,b] of [
    ['combat',80,15,1,2],['forge',80,15,1,1],['reward',80,15,1,81],
    ['reward',80,15,1,5],['forge',39,15,1,2],['forge',40,5,1,2]
  ]) {
    const s = C.createRun();
    s.phase = phase; s.gold = gold; s.deck.length = size;
    const before = structuredClone(s);
    assert.equal(C.fuseCards(s,a,b),false);
    assert.deepEqual(s,before);
  }
});

test('Fusion safely replaces full sockets and joins an existing third orbit', () => {
  const s = arena();
  s.hand[0] = { id:'solar-eclipse',plus:true,uid:s.hand[0].uid };
  for (const r of [0,1]) for (let i=0;i<=r*5;i++) C.slotToken(s,r,'strike',true).spent = true;
  C.slotToken(s,2,'guard',true);
  assert.ok(C.playCard(s,0));
  assert.deepEqual(s.rings.map(r => r.length),[2,6,1]);
  assert.deepEqual(s.stats.peak,{ multiplier:2.5, damage:34 });
  C.rotateRings(s,6); assert.equal(s.stats.syzygies,1);
  conserved(s);
});

test('Aim is pure and predicts focused shield, status, overkill, retarget and unavailable plays', () => {
  const s = checkpoint('combat',20261212);
  const before = structuredClone(s);
  assert.deepEqual(C.aimPreview(s,0),{ index:0, damage:28, blocked:0, lethal:true, burn:4, frail:0 });
  assert.equal(C.aimPreview(s,1),null);
  assert.deepEqual(s,before);
  s.target = 1;
  assert.deepEqual(C.aimPreview(s,0),{ index:1, damage:20, blocked:8, lethal:false, burn:4, frail:0 });
  assert.ok(C.playCard(s,0));
  assert.equal(s.enemies[1].hp,42);
  s.energy=0; assert.equal(C.aimPreview(s,0),null);
});

test('Preview matches actual targeted damage through Frail, multi-hit and triggered shifts', () => {
  for (const c of cardPool()) for (const plus of [false,true]) {
    const s = arena();
    Object.assign(s.hand[0],{ id:c.id,plus });
    Object.assign(s.enemies[0],{ frail:2,block:7 });
    s.focus = 3;
    for (const r of [0,2]) C.slotToken(s,r,'strike');
    const before = structuredClone(s);
    const p = C.aimPreview(s,0);
    assert.deepEqual(s,before);
    assert.ok(C.playCard(s,0));
    assert.equal(p?.damage || 0,10000-s.enemies[0].hp,c.name);
    assert.equal(p?.blocked || 0,7-s.enemies[0].block);
    assert.equal(p?.burn || 0,s.enemies[0].burn);
    assert.equal(p?.frail || 0,s.enemies[0].frail-2);
  }
});

test('MVP sums direct strikes only, peak sums one chain, smaller follow-ups never erase records', () => {
  const s = arena();
  s.enemies.push(makeEnemy('chrono-seraph'),makeEnemy('chrono-seraph'));
  s.hand[0].id='binary-star'; s.enemies[1].frail=1;
  assert.ok(C.playCard(s,0));
  assert.deepEqual(s.stats.mvp,{ name:'Binary Star', damage:32 });
  for (const r of [0,2]) C.slotToken(s,r,'strike');
  C.rotateRings(s);
  assert.deepEqual(s.stats.peak,{ multiplier:2.5, damage:111 });
  s.hand[0].id='strike'; C.playCard(s,0);
  assert.equal(s.stats.mvp.damage,32);
  C.slotToken(s,2,'guard');
  C.rotateRings(s); assert.equal(s.stats.peak.damage,111);
  s.energy=3; s.hand[0].id='sunlance'; s.hand[0].plus=true;
  C.playCard(s,0);
  assert.deepEqual(s.stats.mvp,{ name:'Sunlance+', damage:64 });
  C.startCombat(s);
  assert.equal(s.stats.peak.damage,111); assert.equal(s.stats.mvp.damage,64);
});

test('Best boss compares unhealed losses, ignores defeat and prefers the latest tie', () => {
  const s = C.createRun(); s.roomType='boss';
  for (const [act,loss] of [[1,8],[2,12],[3,8]]) {
    s.act=act; C.startCombat(s);
    s.enemies[0].pattern=[{ kind:'attack',value:loss }]; s.enemies[0].strength=0;
    C.endTurn(s); s.enemies[0].hp/=2; C.checkOutcome(s);
    s.enemies[1].hp=0; C.checkOutcome(s);
    assert.deepEqual(s.stats.bestBoss,{ act:act === 3 ? 3 : 1, loss:8 });
  }
  s.hp=1; C.startCombat(s); C.endTurn(s);
  assert.equal(s.phase,'lost'); assert.equal(s.stats.bestBoss.loss,8);
});

for (const act of [1,2,3]) test('Phase II gates overkill once, summons independent pylons and collapses on boss defeat: Act '+act, () => {
  const s = C.createRun(73);
  Object.assign(s,{act, roomType:'boss'});
  C.startCombat(s);
  const boss = s.enemies[0];
  s.focus = 200; s.hand[0].id = 'binary-star';
  assert.equal(C.aimPreview(s,0).damage,boss.maxHp/2);
  assert.equal(C.aimPreview(s,0).lethal,false);
  assert.ok(C.playCard(s,0));
  assert.equal(boss.hp,boss.maxHp/2);
  assert.equal(s.target,1);
  assert.equal(s.enemies[1],boss);
  assert.equal(boss.phase,2);
  assert.equal(boss.block,[10,22,56][act-1]);
  assert.equal(boss.strength,act+1);
  assert.notEqual(s.enemies[0],s.enemies[2]);
  assert.equal(s.enemies[2].name,'Corona Pylon');
  const restored = C.loadRun({getItem:()=>JSON.stringify(s)});
  assert.equal(C.checkOutcome(restored),false);
  assert.equal(restored.stats.awakened,1);
  restored.hand[0].id='strike';
  assert.ok(C.playCard(restored,0));
  assert.equal(restored.phase,'reward');
  assert.equal(restored.stats.bosses,1);
  assert.ok(restored.enemies.every(e=>!e.hp));
});

test('Burn and a turn-ending Syzygy cannot skip the phase or cause untelegraphed hits', () => {
  for (const burn of [0,99]) {
    const s = C.createRun();
    s.roomType='boss'; C.startCombat(s);
    s.enemies[0].hp=81; s.enemies[0].burn=burn;
    if (!burn) { C.slotToken(s,0,'strike'); C.slotToken(s,1,'eclipse-prism'); }
    assert.equal(C.forecast(s).loss,0);
    C.endTurn(s);
    assert.equal(s.stats.awakened,1); assert.equal(s.stats.damageTaken,0);
    assert.deepEqual(s.enemies.map(e=>e.step),[0,0,0]);
    const loss = C.forecast(s).loss;
    assert.ok(loss>0); C.endTurn(s); assert.equal(s.stats.damageTaken,loss);
  }
});

test('clickable socket cycle filters partners, preserves etch UID and refreshes after a fusion', () => {
  const s = checkpoint('draft',20261212);
  const initial = socketIds(s,[]);
  assert.deepEqual(initial,[1,2,5]);
  const b = socketIds(s,initial,1);
  assert.deepEqual(b,[1,3,5]);
  const a = socketIds(s,b,0);
  assert.deepEqual(a,[2,3,5]);
  assert.ok(C.fuseCards(s,...a));
  assert.equal(s.deck.at(-1).id,'lunar-veil');
  const next = socketIds(s,a,2);
  assert.deepEqual(next,[1,4,6]);
  assert.ok(C.buyUpgrade(s,'star-etch',next[2]));
  assert.equal(s.deck.find(c=>c.uid===6).plus,true);
  assert.equal(s.deck.find(c=>c.uid===5).plus,false);
  assert.equal(s.gold,100);
});

test('the Sextant may be exchanged for vitality and later claimed at a relic altar', () => {
  const s = C.createRun();
  s.relics = ['brass-sextant'];
  s.eventIndex = EVENTS.findIndex(e => e.choices.some(c=>c.offer === 'brass-sextant'));
  s.phase = 'event';
  assert.ok(C.chooseEvent(s,1));
  assert.equal(s.maxHp,76);
  assert.equal(s.relics.length,0);
  s.phase = 'event';
  assert.equal(C.chooseEvent(s,1),false);
  assert.equal(s.maxHp,76);
  C.startCombat(s);
  s.enemies[0].hp=0;
  C.checkOutcome(s);
  assert.equal(s.rewardRelic,'brass-sextant');
  assert.ok(C.takeRelic(s));
  assert.equal(modifiers(s).combo,6);
});

test('Mnemonic echoes use fresh UIDs and disappear between combats', () => {
  const s = C.createRun();
  C.gainRelic(s,'brass-mnemonic');
  C.startCombat(s);
  assert.deepEqual(s.discard.map(c=>c.id),s.hand.map(c=>c.id));
  const old = s.discard.map(c=>c.uid);
  conserved(s);
  C.startCombat(s);
  assert.ok(s.discard.every(c=>!old.includes(c.uid)));
  conserved(s);
});

test('aligned card power equals actual hits, guard, burn and draw for every card variant', () => {
  for (const spec of cardPool()) for (const plus of [false, true]) for (const lit of [false, true]) {
    const s = arena();
    s.energy = 8; s.focus = 2; s.relics.push('sun-heart','moon-thread','tidal-pearl','ember-quill','sea-clock');
    s.enemies[0].frail = 1;
    const ref = s.hand[0]; ref.id = spec.id; ref.plus = plus;
    if (lit) { s.bearing = 0; C.slotToken(s, spec.ring, spec.id).spent = true; s.bearing = 5; }
    const c = cardOf(ref), p = C.cardPower(s,c), hp = s.enemies[0].hp, before = s.draw.length;
    assert.equal(p.lit,lit); assert.ok(C.playCard(s,0));
    assert.equal(s.block, p.block, c.name); assert.equal(s.enemies[0].burn,p.burn);
    assert.equal(hp - s.enemies[0].hp, p.hit * (c.hits || 1), c.name);
    assert.equal(before - s.draw.length, p.draw, c.name);
    conserved(s);
  }
});

test('forecast is pure and follows Jam, frailty, lethal burns, Ward, healing and killed intents', () => {
  for (const jam of [0,1]) for (const burn of [0,3,100]) for (const count of [0,2,3]) {
    const s = arena(); s.jam = jam; s.burn = burn; s.block = 5; s.ward = 2; s.frail = 2;
    s.relics.push('clockwork-root'); s.enemies = ['copper-moth','gear-corsair','dial-sentinel'].map(id => makeEnemy(id));
    s.enemies[1].burn = 50;
    for (let i=0;i<count;i++) C.slotToken(s,i,'strike');
    const before = structuredClone(s), prediction = C.forecast(s);
    assert.deepEqual(s,before); assert.ok(C.endTurn(s));
    assert.equal(prediction.loss,s.stats.damageTaken-before.stats.damageTaken);
    assert.equal(prediction.combo?.multiplier, jam || !count ? undefined : count === 2 ? 1.5 : 2.5);
    assert.equal(prediction.combo?.damage, jam || !count ? undefined : count === 2 ? 22 : 34);
  }
});

test('manual dials charge one energy, move only selected rings and cannot replay a chain', () => {
  const s = arena();
  for (let i=0;i<3;i++) C.slotToken(s,i,'strike');
  assert.equal(C.turnDial(s,4),false); assert.equal(s.energy,3);
  assert.ok(C.turnDial(s,0)); assert.deepEqual(s.rings.map(r=>r[0].slot),[0,5,5]);
  assert.ok(C.turnDial(s,2)); assert.equal(s.stats.syzygies,1);
  const fx = s.fx.find(f=>f.kind==='syzygy'); assert.deepEqual(fx.orbits,[0,2]); assert.equal(fx.strikes[0].dealt,22);
  s.jam = 1; assert.ok(C.turnDial(s,3)); assert.equal(s.jam,0); assert.equal(s.energy,0);
  assert.equal(C.turnDial(s,1),false); assert.deepEqual(s.rings.map(r=>r[0].slot),[0,5,0]);
  C.rotateRings(s,6); assert.equal(s.stats.syzygies,1);
  s.phase = 'map'; s.energy = 3; assert.equal(C.turnDial(s,0),false);
});

test('reward etch respects displayed UID, fallback and stale selection atomically', () => {
  for (const fallback of [false,true]) {
    const s = checkpoint('draft',20261212);
    if (fallback) for (const c of s.deck) if (c.id === 'strike') c.plus = true;
    const pick = C.rewardTarget(s), before = structuredClone(s);
    assert.equal(pick.id,fallback ? 'solar-flare' : 'strike');
    assert.equal(C.buyUpgrade(s,'star-etch',9999999),false); assert.deepEqual(s,before);
    assert.ok(C.buyUpgrade(s,'star-etch',pick.uid));
    assert.deepEqual(s.deck.filter((c,i)=>c.plus!==before.deck[i].plus).map(c=>c.uid),[pick.uid]);
    assert.equal(s.gold,before.gold-35); assert.equal(C.buyUpgrade(s,'star-etch'),false);
  }
});

test('road ahead is read-only during combat and follows seeded edges all the way to the crown', () => {
  const s = checkpoint('combat',20261212);
  for (const act of s.map) for (const row of act) for (const n of row) {
    Object.assign(s,{act:n.act,floor:n.floor,lane:n.lane});
    assert.deepEqual(routes(s).map(v=>v.id).sort(),[...n.next].sort());
    assert.deepEqual(nextRooms(s),[]); assert.equal(C.enterRoom(s,n.next[0]),false);
  }
  s.roomType = 'elite'; s.floor = 10; C.startCombat(s); assert.equal(s.enemies.length,3);
});
