import { cardPool } from './cards.js';
import { STARGAZERS, createRun, playCard, endTurn, startCombat, enterRoom, takeReward, takeRelic, gainRelic, buyUpgrade, buyItem, chooseEvent, leaveRoom, turnDial, addCard, slotToken, rotateRings, fuseCards, saveRun, loadRun, checkOutcome } from './combat.js';
import { enemyPool, bossPool } from './enemies.js';
import { nextRooms } from './map.js';
import { RELICS, FORGE, EVENTS } from './relics.js';
import { orrery3D } from './world.js';
import { ringChime, toggleAudio } from './audio.js';
import { syzygyHUD, bindUi, showEffect, toggleMap, toggleDeck, closeOverlay, showCodex, isOverlay } from './ui.js';

export function bootSyzygy() {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || 20261212;
  const shot = params.get('shot');
  const previous = !shot && loadRun();
  let s = shot ? checkpoint(shot, seed) : createRun(seed, previous?.stargazer);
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
    const wave = s.enemies;
    let changed = false;
    if (action === 'choose' && s.phase === 'intro' && STARGAZERS[value]) {
      s = {...createRun(s.seed,STARGAZERS[value].id),canResume:s.canResume};
      changed = true;
    }
    else if (action === 'start' && s.phase === 'intro') { s.phase = 'map'; changed = enterRoom(s, nextRooms(s)[0].id); }
    else if (action === 'resume' && previous) { s = structuredClone(previous); changed = true; }
    else if (action === 'restart') { closeOverlay(); s = restartRun(s); changed = true; }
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
      const uid = document.querySelector('[data-value="2"][data-action="cycle"]')?.dataset.uid;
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
    if (changed && !shot && s.phase !== 'intro') saveRun(s);
    if (action === 'restart' || action === 'resume') lastFx = s.revision;
    const fresh = s.fx.filter(f => f.id > lastFx);
    let best = fresh.find(f => f.kind === 'syzygy') || fresh.find(f => f.strikes?.length) || fresh.at(-1);
    // The reward is already saved; let the decisive strike land before covering the board.
    if (s.phase === 'reward' && best?.strikes?.length && !reducedMotion) {
      finishing = { ...s, phase: 'combat' };
      rewardTimer = setTimeout(() => { finishing = null; redraw(); }, 650);
    }
    redraw();
    if (best) {
      if (wave !== s.enemies && s.enemies[1]?.phase === 2) {
        world.update(s, performance.now()/1000, 0);
        best = { ...best, strikes:best.strikes?.map(h => ({ ...h, index:1 })) };
      }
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
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { dispatch('escape'); return; }
    if (e.key === '?') { dispatch('codex'); return; }
    if (e.code === 'KeyM' && s.phase === 'combat') { dispatch('map-peek'); return; }
    if (e.code === 'KeyD') { dispatch('deck'); return; }
    if (isOverlay()) return;
    if (s.phase === 'intro' && /^[123]$/.test(e.key)) dispatch('choose',Number(e.key)-1);
    const ring = ['KeyQ', 'KeyW', 'KeyA', 'KeyS'].indexOf(e.code);
    if (ring >= 0 && s.phase === 'combat') dispatch('rotate', ring);
    if (e.code === 'Space') {
      if (e.target.matches('button:not([data-action=choose])')) return;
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
  window.astrolabe = { get state() { return s; }, dispatch, counts: { stargazers: STARGAZERS.length, cards: cardPool().length, enemies: enemyPool().length, elites: enemyPool().filter(e=>e.elite).length, bosses: bossPool().length, relics: RELICS.length, upgrades: FORGE.length, events: EVENTS.length }, snapshot: () => structuredClone(s) };
  fit(); redraw();
  if (frozen && s.phase === 'combat') {
    const strike = s.fx.findLast(f => f.kind === 'syzygy');
    world.update(s, 2.4, 0, true);
    if (strike) { showEffect(strike, true); world.burst(strike, .26); }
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

export function restartRun(s) {
  return createRun(s.seed + 1,s.stargazer);
}

// Reproducible, playable archive checkpoints; these use the ordinary engine and UI.
// They never save over a player's expedition, and no screenshot-only HTML exists.
export function checkpoint(name, seed) {
  const finale = name === 'finale';
  const s = createRun(seed,finale ? 'nerissa' : 'aurelia');
  if (name === 'select') return s;
  const final = ['finale','summary'].includes(name);
  const early = name === 'combat';
  const chart = name === 'map';
  s.act = final || chart ? 3 : early ? 1 : 2;
  s.floor = final ? 15 : early ? 5 : 9;
  s.lane = final ? 0 : early || chart ? 1 : 2;
  if (!finale) s.maxHp = chart ? 84 : early ? 72 : 76;
  s.hp = early ? 68 : chart ? 76 : 62;
  s.gold = final ? 320 : early ? 115 : chart ? 210 : 175;
  for (let a = 1; a <= s.act; a++) {
    for (const row of s.map[a-1].slice(0, a === s.act ? s.floor : 15)) {
      const lane = a !== s.act || final ? 0 : Math.min(s.lane, row[0].floor >= 9 ? 2 : row[0].floor >= 4 ? 1 : 0);
      s.visited.push(row[lane].id);
    }
  }
  s.roomType = s.map[s.act-1][s.floor-1][s.lane].type;
  s.stats.bosses = s.stats.awakened = s.act - 1;
  s.relics = ['brass-mnemonic','ember-quill','brass-sextant'];
  addCard(s, 'sunlance');
  if (!early) {
    s.relics.push('living-brass','golden-shell');
    if (!final) s.relics[2] = 'moon-thread';
    for (const id of ['star-index','black-glass','axial-ward','flux-capstan']) addCard(s,id);
  }
  if (chart) {
    s.relics.push('sun-heart','brass-sextant','amber-hour','tidal-pearl','flux-coil','anchor-rune','glass-ephemeris');
    for (const id of ['twin-soles','sunwind','twin-moons','moonfracture','mist-anchor','glass-current','gold-zenith','blue-hour']) addCard(s,id);
    s.phase = 'map'; return s;
  }
  if (name === 'forge' || name === 'shop') {
    s.phase = name === 'forge' ? 'forge' : 'merchant'; s.gold = 500; return s;
  }
  if (name === 'draft') {
    s.phase = 'reward'; s.draft = s.deck.slice(0,3).map(({ id }) => ({ id }));
    s.rewardRelic = 'brass-sextant';
    return s;
  }
  let hand = ['solar-flare','tidal-aegis','orbit-shift','eclipse-prism','sunlance'];
  if (final) {
    s.relics.push('amber-hour','anchor-rune');
    gainRelic(s,'ferryman-token');
    s.hp=54;
    hand = ['solar-eclipse','sunlance','pearl-bastion','spring-tide','astral-reckoning'];
    for (const id of hand) if (id !== 'sunlance') addCard(s,id);
    for (const c of s.deck) c.plus = hand.includes(c.id) || c.uid <= 2;
    Object.assign(s.stats,{ syzygies:10, forged:6, cardsPlayed:145, kills:52, damageTaken:192 });
    startCombat(s);
    s.enemies[0].hp = 170; checkOutcome(s);
    s.flux = 22;
  } else {
    startCombat(s, ['gear-corsair','dial-sentinel','copper-moth']);
    s.enemies[0].burn = 3; s.enemies[1].block = 42; s.enemies[2].strength = 4;
  }
  for (let r = 0; r < 3; r++) slotToken(s,r,['solar-flare','eclipse-prism','tidal-aegis'][r]);
  rotateRings(s);
  s.turn = final ? 5 : 2;
  s.block = 14;
  s.hand = hand.map(id => ({ ...s.deck.find(c => c.id === id) }));
  s.draw = s.deck.filter(c => !s.hand.some(h => h.uid === c.uid)).map(c => ({ ...c }));
  if (name === 'summary') {
    s.enemies[1].hp = 96; s.focus = 8;
    playCard(s,1); leaveRoom(s);
  }
  return s;
}

if (typeof document !== 'undefined') bootSyzygy();
