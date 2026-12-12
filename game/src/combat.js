import { cardOf, fusionOf, FUSE_PRICE } from './cards.js';
import { enemyPool, actBoss, makeEnemy, enemyTurn, loseHp, awaken } from './enemies.js';
import { buildMap, nextRooms } from './map.js';
import { RELICS, FORGE, EVENTS, modifiers, draftCards, shopStock, relicOffer } from './relics.js';

export function playCard(s,i){
  if (s.phase !== 'combat' || !Number.isInteger(i) || !s.hand[i]) return false;
  const ref = s.hand[i];
  const c = cardOf(ref);
  const m = modifiers(s);
  const power = cardPower(s, c);
  const cost = cardCost(s, c);
  if (s.energy < cost) { notice(s, 'Not enough energy', 'deny'); return false; }
  const target = s.enemies[s.target]?.hp > 0 ? s.enemies[s.target] : s.enemies.find(e => e.hp > 0);
  if (!target) return false;
  s.energy -= cost;
  s.hand.splice(i, 1);
  (c.exhaust ? s.exhaust : s.discard).push(ref);
  s.cardsPlayed++;
  s.stats.cardsPlayed++;
  // A fusion brings both of its orbits straight to gold. A third fresh gem can join.
  const origin = slotToken(s, c.ring, c.id, c.fused);
  if (c.fused) slotToken(s, c.orbits.find(r => r !== c.ring), c.id, true);
  const victims = c.ring === 1 || c.all ? s.enemies.filter(e => e.hp > 0) : [target];
  const strikes = [];
  for (const e of victims) {
    let dealt = 0;
    for (let hit = 0; hit < (c.hits || 1); hit++) {
      if (c.damage) dealt += damageEnemy(e, power.damage);
    }
    if (dealt || power.burn || c.frail) strikes.push({ index: s.enemies.indexOf(e), dealt, burn: power.burn, ring: c.ring, slot: origin.slot });
    e.burn += power.burn;
    if (c.frail) e.frail += c.frail + (m.frail || 0);
  }
  const direct = strikes.reduce((total, hit) => total + hit.dealt, 0);
  if (direct > (s.stats.mvp?.damage || 0)) s.stats.mvp = { name:c.name, damage:direct };
  const block = power.block;
  s.block += block;
  s.ward += c.ward || 0;
  s.focus += c.focus || 0;
  s.flux += c.flux || 0;
  s.energy += c.energy || 0;
  s.gold += c.gold || 0;
  s.hp = Math.min(s.maxHp, s.hp + (c.heal || 0));
  if (c.recover) {
    const count = Math.min(c.recover, 10 + (m.handLimit || 0) - s.hand.length, s.discard.length);
    s.hand.push(...s.discard.splice(s.discard.length - count, count));
  }
  drawCards(s, power.draw);
  if (c.ring === 2) s.tideDraw = true;
  if (c.seed) for (let ring = 0; ring < 3; ring++) slotToken(s, ring, c.id);
  if (c.align) {
    for (const ring of s.rings) {
      const token = ring.find(t => !t.spent);
      if (!token) continue;
      const occupied = ring.find(t => t.slot === 0 && t !== token);
      if (occupied) occupied.slot = token.slot;
      token.slot = 0;
    }
  }
  notice(s, block ? `+${block} BLOCK` : c.name.toUpperCase(), block ? 'shield' : 'card', { strikes });
  resolveSyzygy(s);
  if (c.rotate) rotateRings(s, c.rotate);
  checkOutcome(s);
  return true;
}

// A discharged gem still powers its orbit here, but cannot fire a second chain.
export function cardPower(s, c) {
  const m = modifiers(s);
  const lit = s.rings[c.ring].some(t => t.slot === 0);
  const solar = c.ring === 0, lunar = c.ring === 1, tidal = c.ring === 2;
  const bonus = solar ? m.solar || 0 : lunar ? (m.chain || 0) + (lit ? 2 : 0) : 0;
  const damage = c.damage ? (c.damage + s.focus + (m.damage || 0) + bonus) * (solar ? lit ? 4 : 2 : 1) : 0;
  const block = (c.block || 0) + (tidal ? (lit ? 6 : 2) + (m.tide || 0) : 0) + (c.block ? m.block || 0 : 0);
  const burn = c.burn || solar ? (c.burn || 0) + Number(solar) + (m.burn || 0) : 0;
  const draw = (c.draw || 0) + Number(tidal && !s.tideDraw);
  const target = s.enemies[s.target]?.hp > 0 ? s.enemies[s.target] : s.enemies.find(e => e.hp > 0);
  return { lit, damage, block, burn, draw, hit: hitPower(target, damage) };
}

function hitPower(e, damage) {
  return Math.round(damage * (e?.frail > 0 ? 1.25 : 1));
}

// Resolve exactly one play, including triggered shifts, without advancing the live RNG.
export function aimPreview(s, i) {
  const index = s.enemies[s.target]?.hp ? s.target : s.enemies.findIndex(e => e.hp > 0);
  const before = s.enemies[index];
  if (!before) return null;
  const next = structuredClone(s);
  if (!playCard(next, i)) return null;
  const after = before.boss ? next.enemies.find(e => e.boss) : next.enemies[index];
  const hits = next.fx.filter(f => f.id > s.revision).flatMap(f => f.strikes || []).filter(h => h.index === index);
  if (!hits.length) return null;
  const total = hits.reduce((sum,h) => sum + h.dealt,0);
  const blocked = Math.min(before.block, total);
  const damage = before.phase === 1 ? before.hp - after.hp : total - blocked;
  return { index, damage, blocked, lethal:after.hp === 0, burn:after.burn-before.burn, frail:after.frail-before.frail };
}

export function forecast(s) {
  const next = structuredClone(s);
  endTurn(next);
  return { loss: next.stats.damageTaken - s.stats.damageTaken,
    combo: next.fx.find(f => f.id > s.revision && f.kind === 'syzygy') };
}

export const STARGAZERS = [
  ['aurelia','Solar Chronomancer',72,'sun-heart','solar-flare eclipse-prism tidal-aegis orbit-shift strike strike strike strike guard guard guard guard eclipse-prism sunspot cinder-script'],
  ['cassian','Umbral Astrolaber',66,'moon-thread','moonfracture eclipse-prism penumbra orbit-shift black-glass eclipse-prism shadow-tithe gravity-knot strike strike solar-flare guard guard tidal-aegis undertow'],
  ['nerissa','Tidal Navigator',78,'tidal-pearl','tidal-aegis riptide-fang guard guard undertow foam-needle blue-hour glass-current strike strike solar-flare sunspot eclipse-prism eclipse-prism orbit-shift']
].map(([id,role,hp,relic,list]) => ({id,role,hp,relic,deck:list.split(' ')}));

export function createRun(seed = 20261212, stargazer = 'aurelia') {
  const { hp, relic, deck } = STARGAZERS.find(g => g.id === stargazer);
  const s = { schema: 1, seed: (Number(seed) >>> 0) || 1, rng: (Number(seed) >>> 0) || 1, phase: 'intro', act: 1, floor: 0, lane: 0,
    stargazer, hp, maxHp: hp, block: 0, ward: 0, gold: 80, energy: 3, maxEnergy: 3, focus: 0, flux: 0, burn: 0, frail: 0, jam: 0,
    deck: [], draw: [], hand: [], discard: [], exhaust: [], rings: [[], [], []], angles: [0, 0, 0], bearing: 5,
    turn: 1, cardsPlayed: 0, tideDraw: false, enemies: [], target: 0, relics: [relic], upgrades: [],
    map: buildMap(seed), visited: [], roomType: 'combat', draft: [], rewardTaken: false, relicTaken: false, rewardRelic: null,
    eventIndex: 0, bought: [], fx: [], revision: 0, uid: 0, stats: { syzygies: 0, cardsPlayed: 0, kills: 0, damageTaken: 0, bosses: 0, forged: 0 }, ledger: null };
  for (const id of deck) addCard(s, id);
  return s;
}

export function random(s) {
  s.rng ^= s.rng << 13; s.rng ^= s.rng >>> 17; s.rng ^= s.rng << 5;
  s.rng >>>= 0;
  return s.rng / 4294967296;
}

export function shuffle(s, list) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random(s) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

export function addCard(s, id) {
  const c = cardOf(id);
  const ref = { id: c.id, plus: c.plus, uid: ++s.uid };
  s.deck.push(ref);
  return ref;
}

export function cardCost(s, c) {
  return Math.max(0, c.cost - (s.cardsPlayed === 0 ? modifiers(s).discount || 0 : 0));
}

export function drawCards(s, n) {
  for (let i = 0; i < n && s.hand.length < 10 + (modifiers(s).handLimit || 0); i++) {
    if (s.draw.length === 0 && s.discard.length) s.draw = shuffle(s, s.discard.splice(0));
    if (s.draw.length === 0) break;
    s.hand.push(s.draw.pop());
  }
}

export function startCombat(s, ids) {
  const m = modifiers(s);
  const pool = enemyPool().filter(e => e.act === s.act && e.elite === (s.roomType === 'elite'));
  const index = Math.floor(random(s) * pool.length);
  const choices = ids || (s.roomType === 'boss' ? [actBoss(s,s.act).id] : [pool[index].id, ...(s.floor > 3 ? [pool[(index + 2) % pool.length].id] : [])]);
  if (!ids && s.roomType === 'elite' && s.floor >= 5) choices.push(pool[(index + 4) % pool.length].id);
  s.enemies = choices.map(id => makeEnemy(id, s.act, s.roomType === 'elite'));
  if (s.roomType === 'boss') s.enemies[0].phase = 1;
  s.phase = 'combat'; s.target = 0; s.turn = 1; s.cardsPlayed = 0; s.tideDraw = false;
  s.damageAtEntry = s.stats.damageTaken;
  s.block = Math.max(0, (m.startBlock || 0) - (s.relics.includes('hollow-sun') ? 1 : 0));
  s.ward = m.startWard || 0; s.focus = m.startFocus || 0; s.flux = m.startFlux || 0;
  s.burn = 0; s.frail = 0; s.jam = 0; s.maxEnergy = 3 + (m.energy || 0); s.energy = s.maxEnergy + (m.openingEnergy || 0);
  s.rings = [[], [], []]; s.angles = [0, 0, 0]; s.hand = []; s.discard = []; s.exhaust = [];
  s.draw = shuffle(s, s.deck.map(c => ({ ...c })));
  drawCards(s, 5 + (m.openingDraw || 0));
  if (s.relics.includes('brass-mnemonic')) s.discard = s.hand.slice(0,5).map(c => ({ ...c, uid:++s.uid, echo:true }));
  notice(s, s.roomType === 'boss' ? 'ACT BOSS AWAKENS' : 'YOUR TURN - CHART YOUR ORBIT', 'start');
}

export function slotToken(s, ring, id, onGold = false) {
  const tokens = s.rings[ring];
  let slot = onGold ? 0 : s.bearing;
  for (let n = 0; n < 6 && tokens.some(t => t.slot === slot); n++) slot = (slot + 1) % 6;
  if (tokens.length >= 6) tokens.splice(tokens.findIndex(t => t.slot === slot), 1);
  if (onGold && slot !== 0) {
    tokens.find(t => t.slot === 0).slot = slot;
    slot = 0;
  }
  tokens.push({ id, slot, uid: ++s.uid, spent: false });
  return tokens.at(-1);
}

export function turnDial(s, ring) {
  if (s.phase !== 'combat' || ![0, 1, 2, 3].includes(ring) || s.energy < 1) return false;
  s.energy--;
  rotateRings(s, 1, ring);
  checkOutcome(s);
  return true;
}

export function rotateRings(s, steps = 1, ring = 3) {
  if (s.jam > 0) { s.jam--; notice(s, 'RING JAM ABSORBED THE SHIFT', 'gear'); return false; }
  for (let n = 0; n < Math.abs(steps); n++) {
    const dir = Math.sign(steps);
    for (let r = 0; r < 3; r++) {
      if (ring !== 3 && r !== ring) continue;
      s.angles[r] += dir * Math.PI / 3;
      for (const t of s.rings[r]) t.slot = (t.slot + dir + 6) % 6;
    }
    resolveSyzygy(s);
  }
  notice(s, `ORBIT SHIFT ${steps > 0 ? '+' : ''}${steps}`, 'gear');
  return true;
}

export function resolveSyzygy(s) {
  const aligned = s.rings.flatMap((ring, r) => ring.filter(t => t.slot === 0 && !t.spent).map(token => ({ token, r })));
  if (aligned.length < 2) return false;
  const m = modifiers(s);
  const triple = aligned.length === 3;
  const multiplier = triple ? 2.5 : 1.5;
  const links = aligned.length * (aligned.length - 1) / 2;
  const damage = 10 * multiplier + links + (m.combo || 0) + s.flux * 2;
  const ward = (triple ? 18 : 8) + (m.comboWard || 0);
  const draw = (triple ? 2 : 1) + (m.comboDraw || 0);
  const strikes = s.enemies.flatMap((e, index) => e.hp > 0 ? [{ index, dealt: damageEnemy(e, damage), ring: aligned[index % aligned.length].r, slot: 0 }] : []);
  aligned.forEach(({ token }) => { token.spent = true; });
  s.ward += ward; s.focus += m.comboFocus || 0; s.flux = 0;
  drawCards(s, draw);
  s.stats.syzygies++;
  const burst = strikes.reduce((total, hit) => total + hit.dealt, 0);
  if (burst > (s.stats.peak?.damage || 0)) s.stats.peak = { multiplier, damage:burst };
  notice(s, `SYZYGY CHAIN -${damage} ALL!`, 'syzygy', { ward, draw, triple, multiplier, damage, strikes, orbits: aligned.map(a => a.r) });
  return true;
}

function damageEnemy(e, amount) {
  if (e.hp <= 0) return 0;
  const total = hitPower(e, amount);
  const blocked = Math.min(e.block, total);
  e.block -= blocked;
  loseHp(e, total - blocked);
  return total;
}

export function endTurn(s) {
  if (s.phase !== 'combat') return false;
  s.discard.push(...s.hand.splice(0));
  const wave = s.enemies;
  rotateRings(s);
  if (checkOutcome(s)) return true;
  const hp = s.hp;
  s.hp = Math.max(0, s.hp - s.burn);
  s.burn = Math.max(0, s.burn - 1);
  // Newly summoned pylons must telegraph before their first attack.
  if (wave === s.enemies) enemyTurn(s);
  s.stats.damageTaken += hp - s.hp;
  if (checkOutcome(s)) return true;
  const m = modifiers(s);
  s.frail = Math.max(0, s.frail - 1);
  for (const e of s.enemies) e.frail = Math.max(0, e.frail - 1);
  s.turn++; s.cardsPlayed = 0; s.tideDraw = false;
  s.energy = s.maxEnergy; s.block = m.turnBlock || 0;
  s.ward += m.turnWard || 0; s.hp = Math.min(s.maxHp, s.hp + (m.turnHeal || 0));
  drawCards(s, 5 + (m.turnDraw || 0));
  notice(s, `TURN ${s.turn} - ENEMY INTENTS ADVANCED`, 'hit');
  return true;
}

export function checkOutcome(s) {
  if (s.phase !== 'combat') return false;
  if (s.hp <= 0) { finishRun(s, false); return true; }
  const boss = s.enemies.find(e => e.boss);
  if (boss?.phase === 1 && boss.hp <= boss.maxHp / 2) {
    s.enemies = awaken(boss, s.act);
    s.target = 1;
    s.stats.awakened = (s.stats.awakened || 0) + 1;
    notice(s, 'PHASE II - ' + boss.corona.toUpperCase(), 'gear');
    return false;
  }
  if (boss?.phase === 2 && !boss.hp) s.enemies.forEach(e => { e.hp = 0; });
  if (s.enemies.some(e => e.hp > 0)) {
    if (!s.enemies[s.target]?.hp) s.target = s.enemies.findIndex(e => e.hp > 0);
    return false;
  }
  const m = modifiers(s);
  s.stats.kills += s.enemies.length;
  if (s.roomType === 'boss') {
    s.stats.bosses++;
    const loss = s.stats.damageTaken - s.damageAtEntry;
    if (loss <= (s.stats.bestBoss?.loss ?? Infinity)) s.stats.bestBoss = { act:s.act, loss };
  }
  s.gold += (s.roomType === 'boss' ? 65 : s.roomType === 'elite' ? 45 : 25) + (m.rewardGold || 0);
  s.hp = Math.min(s.maxHp, s.hp + 3 + (m.healWin || 0));
  s.phase = 'reward'; s.draft = draftCards(s); s.rewardTaken = false; s.relicTaken = false;
  s.rewardRelic = relicOffer(s)?.id || null;
  notice(s, s.roomType === 'boss' ? 'ACT BOSS DEFEATED' : 'VICTORY - THE STARS ARE YOURS', 'victory');
  return true;
}

export function enterRoom(s, id) {
  const node = nextRooms(s).find(n => n.id === id);
  if (!node) return false;
  s.act = node.act; s.floor = node.floor; s.lane = node.lane; s.roomType = node.type;
  s.visited.push(node.id); s.bought = [];
  if (['combat', 'elite', 'boss'].includes(node.type)) startCombat(s);
  else { s.phase = node.type; s.eventIndex = Math.floor(random(s) * EVENTS.length); notice(s, node.type.toUpperCase(), 'start'); }
  return true;
}

export function takeReward(s, index) {
  if (s.phase !== 'reward' || s.rewardTaken || !s.draft[index]) return false;
  const c = s.draft[index];
  addCard(s, c.id + (c.plus ? '+' : ''));
  s.rewardTaken = true; notice(s, `${cardOf(c).name.toUpperCase()} JOINED YOUR DECK`, 'card');
  return true;
}

export function gainRelic(s, id) {
  const r = RELICS.find(r => r.id === id);
  if (!r || s.relics.includes(id)) return false;
  s.relics.push(id);
  if (r.key === 'maxHp') { s.maxHp += r.value; s.hp += r.value; }
  notice(s, `${r.name.toUpperCase()} ACQUIRED`, 'relic');
  return true;
}

export function takeRelic(s) {
  if (s.phase !== 'reward' || s.relicTaken || !s.rewardRelic) return false;
  gainRelic(s, s.rewardRelic); s.relicTaken = true;
  return true;
}

export function forgeCard(s, uid) {
  const c = s.deck.find(c => c.uid === uid && !c.plus);
  if (!c) return false;
  c.plus = true; s.stats.forged++;
  notice(s, `${cardOf(c).name.toUpperCase()} - STAR FORGED`, 'forge');
  return true;
}

export function rewardTarget(s) {
  return s.deck.find(c => c.id === 'strike' && !c.plus) || s.deck.find(c => !c.plus);
}

export function fuseCards(s, a, b) {
  if (!['reward','forge'].includes(s.phase) || s.gold < FUSE_PRICE || s.deck.length <= 5) return false;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a === b) return false;
  const result = fusionOf(s.deck.find(c => c.uid === a), s.deck.find(c => c.uid === b));
  if (!result) return false;
  s.deck = s.deck.filter(c => c.uid !== a && c.uid !== b);
  s.gold -= FUSE_PRICE;
  addCard(s, result.id);
  notice(s, `${result.name.toUpperCase()} FUSED`, 'forge', { fusion:result.id });
  return true;
}

export function buyUpgrade(s, id, uid) {
  if (!['forge', 'reward'].includes(s.phase)) return false;
  const u = FORGE.find(u => u.id === id);
  if (!u || s.upgrades.includes(id) || s.gold < u.cost) return false;
  if (u.key === 'card') {
    if (uid === undefined && s.phase === 'reward') uid = rewardTarget(s)?.uid;
    if (uid !== undefined && !s.deck.some(c => c.uid === uid && !c.plus)) return false;
    const candidates = s.deck.filter(c => !c.plus).sort((a, b) => (b.uid === uid) - (a.uid === uid));
    if (candidates.length < u.value) return false;
    candidates.slice(0, u.value).forEach(c => forgeCard(s, c.uid));
    if (id === 'star-etch') s.etched = candidates[0].uid;
  }
  s.gold -= u.cost; s.upgrades.push(id);
  if (u.key === 'maxHp') { s.maxHp += u.value; s.hp += u.value; }
  if (u.key === 'heal') s.hp = Math.min(s.maxHp, s.hp + u.value);
  notice(s, `${u.name.toUpperCase()} INSTALLED`, 'forge');
  return true;
}

export function buyItem(s, kind, index = 0) {
  if (s.phase !== 'merchant') return false;
  const stock = shopStock(s);
  const key = `${kind}-${index}`;
  if (s.bought.includes(key)) return false;
  const price = kind === 'card' ? stock.cards[index]?.price : stock[`${kind}Price`];
  if (!Number.isFinite(price) || s.gold < price) return false;
  if (kind === 'card') { const c = stock.cards[index]; addCard(s, c.id + (c.plus ? '+' : '')); }
  else if (kind === 'relic') { if (!stock.relic || !gainRelic(s, stock.relic.id)) return false; }
  else if (kind === 'heal') s.hp = Math.min(s.maxHp, s.hp + 24);
  else if (kind === 'remove') { if (s.deck.length <= 5) return false; s.deck.splice(index, 1); }
  else return false;
  s.gold -= price; s.bought.push(key); notice(s, 'MERCHANT TRADE COMPLETE', 'relic');
  return true;
}

export function chooseEvent(s, index) {
  if (s.phase !== 'event') return false;
  const c = EVENTS[s.eventIndex]?.choices[index];
  if (!c || s.gold + (c.gold || 0) < 0) return false;
  if (c.offer) {
    if (!s.relics.includes(c.offer)) return false;
    s.relics.splice(s.relics.indexOf(c.offer),1);
  }
  s.gold += c.gold || 0; s.maxHp += c.hp || 0;
  s.hp = Math.min(s.maxHp, s.hp + (c.hp || 0) + (c.heal || 0)) - (c.hurt || 0);
  if (c.card) addCard(s, c.card);
  if (c.relic) { const pool = RELICS.filter(r => !s.relics.includes(r.id)); if (pool.length) gainRelic(s, pool[Math.floor(random(s) * pool.length)].id); }
  if (c.forge) s.deck.filter(c => !c.plus).slice(0, c.forge).forEach(c => forgeCard(s, c.uid));
  if (s.hp <= 0) { s.hp = 0; finishRun(s, false); } else leaveRoom(s);
  return true;
}

export function leaveRoom(s) {
  if (!['reward', 'forge', 'merchant', 'event'].includes(s.phase)) return false;
  if (s.floor === 15) {
    if (s.act === 3) { finishRun(s, true); return true; }
    s.act++; s.floor = 0; s.lane = 0; s.hp = Math.min(s.maxHp, s.hp + 24);
  }
  s.phase = 'map'; notice(s, 'CHOOSE YOUR NEXT CONSTELLATION', 'start');
  return true;
}

export function finishRun(s, won) {
  s.phase = won ? 'won' : 'lost';
  const score = s.visited.length * 40 + s.stats.bosses * 180 + s.stats.syzygies * 20 + s.stats.forged * 20 + s.relics.length * 20;
  s.ledger = { score, grade: won && score >= 2400 ? 'S' : won ? 'A' : s.visited.length > 20 ? 'B' : 'C', floors: s.visited.length, won };
  notice(s, won ? 'THE LAST MERIDIAN IS RESTORED' : 'EXPEDITION ENDED - A NEW CHART AWAITS', won ? 'victory' : 'hit');
}

export function notice(s, text, kind = 'card', extra = {}) {
  s.revision++;
  s.fx.push({ id: s.revision, text, kind, ...extra });
  if (s.fx.length > 24) s.fx.shift();
}

export function saveRun(s, storage = globalThis.localStorage) {
  try { storage.setItem('astrolabe-gambit-v1', JSON.stringify(s)); return true; } catch { return false; }
}

export function loadRun(storage = globalThis.localStorage) {
  try {
    const s = JSON.parse(storage.getItem('astrolabe-gambit-v1') || 'null');
    if (!s || s.schema !== 1 || !Array.isArray(s.deck) || !Array.isArray(s.map) || s.act < 1 || s.act > 3) return null;
    if (['draw', 'hand', 'discard', 'exhaust', 'rings', 'angles', 'enemies', 'relics', 'upgrades', 'visited', 'fx', 'bought'].some(key => !Array.isArray(s[key]))) return null;
    if (s.rings.length !== 3 || s.rings.some(r => !Array.isArray(r)) || !s.stats || s.map.length !== 3) return null;
    if (['hp', 'maxHp', 'gold', 'energy', 'rng', 'uid', 'revision', 'floor', 'lane'].some(key => !Number.isFinite(s[key]))) return null;
    if (s.hp < 0 || s.hp > s.maxHp || s.floor < 0 || s.floor > 15 || s.lane < 0 || s.lane > 2) return null;
    if (s.enemies.some(e => !Array.isArray(e.pattern) || !e.pattern.length || !Number.isFinite(e.hp))) return null;
    if (!['intro', 'combat', 'map', 'reward', 'forge', 'merchant', 'event', 'won', 'lost'].includes(s.phase)) return null;
    s.stargazer ??= 'aurelia';
    if (!STARGAZERS.some(g => g.id === s.stargazer)) return null;
    s.deck.forEach(cardOf);
    return s;
  } catch { return null; }
}
