import test from 'node:test';
import assert from 'node:assert/strict';
import { cardPool, cardOf } from '../game/src/cards.js';
import { enemyPool, bossPool, makeEnemy, intentOf, enemyTurn } from '../game/src/enemies.js';
import { buildMap, nextRooms, routes } from '../game/src/map.js';
import { RELICS, FORGE, EVENTS, modifiers } from '../game/src/relics.js';
import * as C from '../game/src/combat.js';
import { checkpoint } from '../game/src/main.js';

function arena(seed = 73) {
  const s = C.createRun(seed);
  s.floor = 1; s.visited = ['1-1-0'];
  C.startCombat(s, ['chrono-seraph']);
  s.enemies[0].hp = s.enemies[0].maxHp = 10000;
  return s;
}

function conserved(s) {
  const all = [...s.draw, ...s.hand, ...s.discard, ...s.exhaust];
  assert.equal(all.length, s.deck.length, 'combat cards must be conserved');
  assert.equal(new Set(all.map(c => c.uid)).size, all.length, 'a card cannot occur in two piles');
  assert.ok(s.energy >= 0 && s.hp >= 0 && s.hp <= s.maxHp);
  for (const r of s.rings) { assert.ok(r.length <= 6); assert.equal(new Set(r.map(t => t.slot)).size, r.length); }
}

test('content census: 72 unique cards, four 18-card archetypes, 144 variants', () => {
  const cards = cardPool();
  assert.equal(cards.length, 72); assert.equal(new Set(cards.map(c => c.id)).size, 72);
  for (let type = 0; type < 4; type++) assert.equal(cards.filter(c => c.type === type).length, 18);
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

test('all 18 constructs and 3 bosses have deterministic complete intent cycles', () => {
  assert.equal(enemyPool().length, 18); assert.equal(bossPool().length, 3);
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

test('all 28 relics and all 16 forge transactions are functional and atomic', () => {
  assert.equal(RELICS.length, 28); assert.equal(FORGE.length, 16);
  for (const r of RELICS) {
    const s = C.createRun(); s.relics = [];
    assert.equal(C.gainRelic(s, r.id), true); assert.equal(C.gainRelic(s, r.id), false);
    assert.equal(modifiers(s)[r.key], r.value);
  }
  for (const u of FORGE) {
    const s = C.createRun(); s.phase = 'forge'; s.gold = 1000; s.hp = 20;
    assert.equal(C.buyUpgrade(s, u.id, s.deck[0].uid), true);
    assert.equal(s.gold, 1000 - u.cost); assert.ok(s.upgrades.includes(u.id));
    assert.equal(C.buyUpgrade(s, u.id), false);
    if (u.key === 'card') assert.equal(s.stats.forged, u.value);
  }
});

test('three-card draft, relic claim, merchant stock and 12 two-choice events', () => {
  const s = arena(); s.enemies.forEach(e => { e.hp = 0; }); C.checkOutcome(s);
  assert.equal(s.draft.length, 3); assert.equal(new Set(s.draft.map(c => c.id)).size, 3);
  const n = s.deck.length; assert.ok(C.takeReward(s, 1)); assert.equal(s.deck.length, n + 1); assert.equal(C.takeReward(s, 0), false);
  assert.ok(C.takeRelic(s)); assert.equal(C.takeRelic(s), false);
  s.phase = 'merchant'; s.gold = 1000;
  for (const kind of ['card', 'relic', 'heal', 'remove']) { assert.ok(C.buyItem(s, kind)); assert.equal(C.buyItem(s, kind), false); }
  assert.equal(EVENTS.length, 12);
  for (let index = 0; index < 12; index++) for (let choice = 0; choice < 2; choice++) {
    const e = C.createRun(); e.phase = 'event'; e.eventIndex = index; e.gold = 100;
    assert.ok(C.chooseEvent(e, choice)); assert.equal(e.phase, 'map');
  }
});

test('seeded 3-act map: every branch reaches its boss; all six room types', () => {
  const map = buildMap(83); assert.deepEqual(map, buildMap(83)); assert.notDeepEqual(map, buildMap(84));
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

test('archive checkpoints are deterministic, playable and accurately scored', () => {
  for (const name of ['combat', 'map', 'draft', 'forge', 'shop', 'summary']) assert.deepEqual(checkpoint(name, 20261212), checkpoint(name, 20261212));
  conserved(checkpoint('combat', 20261212));
  const s = checkpoint('summary', 20261212);
  assert.equal(s.ledger.score, 2840); assert.equal(s.ledger.grade, 'S');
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
