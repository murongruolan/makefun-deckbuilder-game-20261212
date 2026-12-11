import { cardPool, cardOf } from './cards.js';
import { createRun, playCard, endTurn, startCombat, enterRoom, takeReward, takeRelic, buyUpgrade, buyItem, chooseEvent, leaveRoom, gainRelic, addCard, slotToken, rotateRings, finishRun, saveRun, loadRun, notice } from './combat.js';
import { enemyPool, bossPool } from './enemies.js';
import { buildMap, nextRooms } from './map.js';
import { RELICS, FORGE, EVENTS } from './relics.js';
import { makeTable } from './world.js';
import { playSfx, toggleAudio } from './audio.js';
import { renderUi, bindUi, showEffect, toggleMap, closeOverlay, showCodex, isOverlay } from './ui.js';

export function bootGame() {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || 20261212;
  const shot = params.get('shot');
  let s = shot ? checkpoint(shot, seed) : createRun(seed);
  const previous = loadRun();
  s.canResume = !!previous && previous.phase !== 'intro';
  const world = makeTable(document.getElementById('table'));
  let lastFx = s.revision;
  let frames = 0;
  let previousTime = performance.now();
  let audioReady = false;
  const frozen = !!shot;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit() {
    const scale = Math.min(innerWidth / 1280, innerHeight / 800);
    document.documentElement.style.setProperty('--scale', scale);
    world.resize();
  }
  function redraw() {
    renderUi(s);
    const combo = [...s.fx].reverse().find(f => f.kind === 'syzygy');
    if (frozen && combo) showEffect(combo, true);
  }
  function dispatch(action, value) {
    if (action !== 'redraw') audioReady = true;
    let changed = false;
    if (action === 'start' && s.phase === 'intro') { s.phase = 'map'; changed = enterRoom(s, nextRooms(s)[0].id); }
    else if (action === 'resume' && previous) { s = structuredClone(previous); changed = true; }
    else if (action === 'restart') { closeOverlay(); s = createRun(seed + 1); s.phase = 'map'; changed = enterRoom(s, nextRooms(s)[0].id); }
    else if (action === 'play') changed = playCard(s, Number(value));
    else if (action === 'end') changed = endTurn(s);
    else if (action === 'target' && s.phase === 'combat' && s.enemies[Number(value)]?.hp > 0) { s.target = Number(value); changed = true; }
    else if (action === 'bearing' && s.phase === 'combat') { s.bearing = Number(value); changed = true; }
    else if (action === 'room') changed = enterRoom(s, value);
    else if (action === 'draft') changed = takeReward(s, Number(value));
    else if (action === 'relic') changed = takeRelic(s);
    else if (action === 'upgrade') changed = buyUpgrade(s, value, Number(document.getElementById('forge-card')?.value));
    else if (action.startsWith('buy-')) changed = buyItem(s, action.slice(4), Number(value) || 0);
    else if (action === 'event') changed = chooseEvent(s, Number(value));
    else if (action === 'leave') changed = leaveRoom(s);
    else if (action === 'sound') toggleAudio();
    else if (action === 'map-peek') toggleMap();
    else if (action === 'codex') showCodex();
    else if (action === 'escape') closeOverlay();
    if (changed && !shot) saveRun(s);
    redraw();
    const fresh = s.fx.filter(f => f.id > lastFx);
    if (fresh.length) {
      const best = fresh.find(f => f.kind === 'syzygy') || fresh.at(-1);
      showEffect(best);
      world.burst(best.kind);
      if (audioReady) playSfx(best.kind);
      document.getElementById('announce').textContent = best.text;
    }
    lastFx = s.revision;
    return changed;
  }
  bindUi(dispatch);
  document.addEventListener('keydown', e => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.code === 'Escape') { dispatch('escape'); return; }
    if (e.key === '?') { dispatch('codex'); return; }
    if (e.code === 'KeyM' && s.phase === 'combat') { dispatch('map-peek'); return; }
    if (isOverlay()) return;
    if (e.repeat) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (s.phase === 'intro') dispatch('start');
      else if (['won', 'lost'].includes(s.phase)) dispatch('restart');
    }
    if (e.code === 'KeyE' && s.phase === 'combat') { e.preventDefault(); dispatch('end'); }
    if (/^[1-9]$/.test(e.key) && s.phase === 'combat') dispatch('play', Number(e.key) - 1);
    if (e.code === 'Enter' && e.target.matches('[role="button"][data-action]')) e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  window.addEventListener('resize', fit);
  window.addEventListener('pagehide', () => { if (!shot) saveRun(s); });
  window.astrolabe = { get state() { return s; }, dispatch, counts: { cards: cardPool().length, enemies: enemyPool().length, bosses: bossPool().length, relics: RELICS.length, upgrades: FORGE.length, events: EVENTS.length }, snapshot: () => structuredClone(s) };
  fit(); redraw();
  function frame(now) {
    const dt = Math.min(.04, (now - previousTime) / 1000); previousTime = now;
    world.update(s, frozen || reducedMotion ? 2.4 : now / 1000, dt);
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
  s.act = 1; s.floor = 7; s.lane = 0; s.gold = 185; s.hp = 64;
  s.visited = Array.from({ length: 7 }, (_, i) => `1-${i + 1}-0`);
  ['sun-heart', 'moon-thread', 'tidal-pearl', 'ember-quill'].forEach(id => gainRelic(s, id));
  for (const id of ['sunlance', 'tidal-aegis', 'orbit-shift', 'solar-flare', 'guard', 'eclipse-prism', 'heliostat', 'black-glass', 'axial-ward', 'star-index']) addCard(s, id);
  startCombat(s, ['gear-corsair', 'dial-sentinel', 'copper-moth']);
  s.enemies[0].strength = 4; s.enemies[2].strength = 3;
  s.enemies[2].hp = s.enemies[2].maxHp = 46;
  s.relics = ['brass-sextant', 'gilded-purse', 'living-brass', 'ember-quill', 'ward-keel'];
  for (let r = 0; r < 3; r++) slotToken(s, r, ['solar-flare', 'eclipse-prism', 'tidal-aegis'][r]);
  rotateRings(s);
  const used = new Set();
  s.hand = ['solar-flare', 'tidal-aegis', 'orbit-shift', 'eclipse-prism', 'sunlance'].map(id => { const c = s.deck.find(c => c.id === id && !used.has(c.uid)); used.add(c.uid); return { ...c }; });
  const rest = s.deck.filter(c => !used.has(c.uid)).map(c => ({ ...c }));
  s.discard = rest.slice(0, 6); s.draw = rest.slice(6); s.exhaust = []; s.energy = 3; s.block = 14;
  if (name === 'map') { s.phase = 'map'; s.floor = 6; s.visited.pop(); }
  if (name === 'draft') {
    s.phase = 'reward'; s.draft = [{ id: 'solar-flare', plus: true }, { id: 'eclipse-prism' }, { id: 'tidal-aegis', plus: true }];
    s.rewardRelic = 'brass-sextant'; s.relics = s.relics.filter(id => id !== 'brass-sextant');
  }
  if (name === 'forge') { s.phase = 'forge'; s.gold = 500; }
  if (name === 'shop') { s.phase = 'merchant'; s.gold = 300; }
  if (name === 'summary') {
    s.act = 3; s.floor = 15; s.visited = buildMap(seed).flatMap(act => act.map(row => row[0].id));
    s.deck = s.deck.slice(0, 24); s.deck.slice(0, 6).forEach(c => { c.plus = true; });
    s.relics = RELICS.slice(0, 8).map(r => r.id); s.stats = { syzygies: 11, forged: 6, cardsPlayed: 147, kills: 54, bosses: 3, damageTaken: 192 };
    finishRun(s, true);
  }
  return s;
}

if (typeof document !== 'undefined') bootGame();
