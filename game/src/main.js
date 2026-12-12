import { cardPool } from './cards.js';
import { createRun, playCard, endTurn, startCombat, enterRoom, takeReward, takeRelic, buyUpgrade, buyItem, chooseEvent, leaveRoom, turnDial, addCard, slotToken, rotateRings, fuseCards, saveRun, loadRun } from './combat.js';
import { enemyPool, bossPool } from './enemies.js';
import { buildMap, nextRooms } from './map.js';
import { RELICS, FORGE, EVENTS } from './relics.js';
import { orrery3D } from './world.js';
import { ringChime, toggleAudio } from './audio.js';
import { syzygyHUD, bindUi, showEffect, aimCard, toggleMap, toggleDeck, closeOverlay, showCodex, isOverlay } from './ui.js';

export function bootSyzygy() {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || 20261212;
  const shot = params.get('shot');
  let s = shot ? checkpoint(shot, seed) : createRun(seed);
  const previous = loadRun();
  s.canResume = !!previous && previous.phase !== 'intro';
  const world = orrery3D(document.getElementById('table'));
  let lastFx = s.revision;
  let frames = 0;
  let previousTime = performance.now();
  let audioReady = false;
  let frozen = !!shot;
  let finishing, rewardTimer;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit() {
    const scale = Math.min(innerWidth / 1280, innerHeight / 800);
    document.documentElement.style.setProperty('--scale', scale);
    world.resize();
    if (frozen) frames = 0;
  }
  function redraw() {
    syzygyHUD(finishing || s);
    document.getElementById('app').inert = !!finishing;
  }
  function dispatch(action, value) {
    if (finishing) { clearTimeout(rewardTimer); finishing = null; }
    if (action !== 'redraw') audioReady = true;
    frozen = false;
    let changed = false;
    if (action === 'start' && s.phase === 'intro') { s.phase = 'map'; changed = enterRoom(s, nextRooms(s)[0].id); }
    else if (action === 'resume' && previous) { s = structuredClone(previous); changed = true; }
    else if (action === 'restart') { closeOverlay(); s = createRun(seed + 1); s.phase = 'map'; changed = enterRoom(s, nextRooms(s)[0].id); }
    else if (action === 'play') changed = playCard(s, Number(value));
    else if (action === 'end') changed = endTurn(s);
    else if (action === 'rotate') changed = turnDial(s, Number(value));
    else if (action === 'target' && s.phase === 'combat' && s.enemies[Number(value)]?.hp > 0) { s.target = Number(value); changed = true; }
    else if (action === 'bearing' && s.phase === 'combat') { s.bearing = Number(value); changed = true; }
    else if (action === 'room') changed = enterRoom(s, value);
    else if (action === 'draft') changed = takeReward(s, Number(value));
    else if (action === 'fuse' && typeof value === 'string') {
      const [a,b] = value.split(':').map(Number);
      changed = fuseCards(s, a, b);
    }
    else if (action === 'relic') changed = takeRelic(s);
    else if (action === 'upgrade') {
      const uid = document.getElementById('forge-card')?.value;
      changed = buyUpgrade(s, value, uid ? Number(uid) : undefined);
    }
    else if (action.startsWith('buy-')) changed = buyItem(s, action.slice(4), Number(value) || 0);
    else if (action === 'event') changed = chooseEvent(s, Number(value));
    else if (action === 'leave') changed = leaveRoom(s);
    else if (action === 'sound') toggleAudio();
    else if (action === 'map-peek') toggleMap();
    else if (action === 'deck') toggleDeck();
    else if (action === 'codex') showCodex();
    else if (action === 'escape') closeOverlay();
    if (changed && !shot) saveRun(s);
    if (action === 'restart' || action === 'resume') lastFx = s.revision;
    const fresh = s.fx.filter(f => f.id > lastFx);
    const best = fresh.find(f => f.kind === 'syzygy') || fresh.find(f => f.strikes?.length) || fresh.at(-1);
    // The reward is already saved; let the decisive strike land before covering the board.
    if (s.phase === 'reward' && best?.strikes?.length && !reducedMotion) {
      finishing = { ...s, phase: 'combat' };
      rewardTimer = setTimeout(() => { finishing = null; redraw(); }, 650);
    }
    redraw();
    if (best) {
      showEffect(best);
      if (!reducedMotion && (finishing || s.phase === 'combat')) world.burst(best);
      if (audioReady) ringChime(fresh.at(-1).kind === 'victory' ? 'victory' : best.kind);
      document.getElementById('announce').textContent = best.text;
    }
    lastFx = s.revision;
    return changed;
  }
  bindUi(dispatch);
  document.addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.code === 'Escape') { dispatch('escape'); return; }
    if (e.key === '?') { dispatch('codex'); return; }
    if (e.code === 'KeyM' && s.phase === 'combat') { dispatch('map-peek'); return; }
    if (e.code === 'KeyD') { dispatch('deck'); return; }
    if (isOverlay()) return;
    const ring = ['KeyQ', 'KeyW', 'KeyA', 'KeyS'].indexOf(e.code);
    if (ring >= 0 && s.phase === 'combat') dispatch('rotate', ring);
    if (e.code === 'Space') {
      if (e.target.matches('button')) return;
      e.preventDefault();
      if (s.phase === 'intro') dispatch('start');
      else if (['won', 'lost'].includes(s.phase)) dispatch('restart');
    }
    if (e.code === 'KeyE' && s.phase === 'combat') { e.preventDefault(); dispatch('end'); }
    if (/^[1-9]$/.test(e.key) && s.phase === 'combat') dispatch('play', Number(e.key) - 1);
    if (e.code === 'Enter' && e.target.matches('[role="button"][data-action]')) e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  window.addEventListener('resize', fit);
  window.addEventListener('pagehide', () => { if (!shot && s.phase !== 'intro') saveRun(s); });
  window.astrolabe = { get state() { return s; }, dispatch, counts: { cards: cardPool().length, enemies: enemyPool().length, bosses: bossPool().length, relics: RELICS.length, upgrades: FORGE.length, events: EVENTS.length }, snapshot: () => structuredClone(s) };
  fit(); redraw();
  if (frozen && s.phase === 'combat') {
    const strike = s.fx.findLast(f => f.kind === 'syzygy');
    world.update(s, 2.4, 0, true);
    if (strike) { showEffect(strike, true); world.burst(strike, .26); }
    aimCard(0);
  }
  function frame(now) {
    const dt = Math.min(.04, (now - previousTime) / 1000); previousTime = now;
    if (!frozen || !frames) world.update(finishing || s, frozen || reducedMotion ? 2.4 : now / 1000, frozen ? 0 : dt, frozen || reducedMotion);
    frames++;
    if (frames === 8) { window.__shotReady = true; window.astrolabe.ready = true; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Reproducible, playable archive checkpoints; these use the ordinary engine and UI.
// They never save over a player's expedition, and no screenshot-only HTML exists.
export function checkpoint(name, seed) {
  const s = createRun(seed);
  s.act = 1; s.floor = 7; s.lane = 2; s.gold = 185; s.hp = 64;
  s.visited = [0, 0, 1, 1, 1, 1, 2].map((lane, i) => `1-${i + 1}-${lane}`);
  s.relics = ['brass-sextant', 'gilded-purse', 'living-brass', 'ember-quill', 'golden-shell'];
  const solar = name === 'draft' ? 'dawn-tide' : 'heliostat';
  for (const id of ['sunlance', 'tidal-aegis', 'orbit-shift', 'solar-flare', 'guard', 'eclipse-prism', solar, 'black-glass', 'axial-ward', 'star-index']) addCard(s, id);
  startCombat(s, ['gear-corsair', 'dial-sentinel', 'copper-moth']);
  s.enemies[0].burn = 3; s.enemies[2].strength = 4;
  s.enemies[1].block = 42;
  s.enemies[2].hp = s.enemies[2].maxHp = 46;
  for (let r = 0; r < 3; r++) slotToken(s, r, ['solar-flare', 'eclipse-prism', 'tidal-aegis'][r]);
  rotateRings(s);
  const used = new Set();
  s.hand = ['sunlance', 'tidal-aegis', 'orbit-shift', 'eclipse-prism', 'solar-flare'].map(id => { const c = s.deck.find(c => c.id === id && !used.has(c.uid)); used.add(c.uid); return { ...c }; });
  const rest = s.deck.filter(c => !used.has(c.uid)).map(c => ({ ...c }));
  s.discard = rest.slice(0, 6); s.draw = rest.slice(6); s.exhaust = []; s.energy = 3; s.block = 14;
  if (name === 'map') { s.phase = 'map'; s.floor = 6; s.lane = 1; s.visited.pop(); }
  if (name === 'draft') {
    s.phase = 'reward'; s.draft = [{ id: 'solar-flare' }, { id: 'eclipse-prism' }, { id: 'tidal-aegis' }];
    s.rewardRelic = 'brass-sextant'; s.relics = s.relics.filter(id => id !== 'brass-sextant');
    s.deck.slice(8,14).forEach(c => { c.plus = true; });
    s.stats.forged = 6;
  }
  if (name === 'forge') { s.phase = 'forge'; s.gold = 500; }
  if (name === 'shop') { s.phase = 'merchant'; s.gold = 300; }
  if (name === 'summary') {
    s.act = 3; s.floor = 15; s.lane = 0; s.visited = buildMap(seed).flatMap(act => act.map(row => row[0].id));
    s.deck = s.deck.slice(0, 24);
    for (const c of s.deck) c.plus = c.uid <= 5 || c.id === 'sunlance';
    s.relics = RELICS.slice(0, 8).map(r => r.id);
    Object.assign(s.stats, { syzygies:11, forged:6, cardsPlayed:146, kills:53, bosses:2, damageTaken:192 });
    // Replay the finishing play so the ledger uses the same damage and boss accounting.
    s.roomType = 'boss';
    startCombat(s);
    s.enemies[0].hp = 96;
    s.focus = 6;
    slotToken(s,0,'strike',true).spent = true;
    s.draw.push(...s.hand);
    s.hand = s.draw.splice(s.draw.findIndex(c => c.id === 'sunlance'),1);
    playCard(s,0);
    leaveRoom(s);
  }
  return s;
}

if (typeof document !== 'undefined') bootSyzygy();
