import { cardPool, cardOf, cardText, RINGS } from './cards.js';
import { intentOf, bossPool } from './enemies.js';
import { nextRooms, ROOM_NAMES, ACT_NAMES } from './map.js';
import { RELICS, FORGE, EVENTS, forgeMenu, shopStock } from './relics.js';
import { cardCost } from './combat.js';

export function renderUi(s) {
  const focused = document.activeElement?.dataset?.focus;
  const phase = s.phase;
  root.innerHTML = `${header(s)}${phase === 'intro' ? intro(s) : phase === 'combat' ? combat(s) : phase === 'map' ? mapView(s) : ['won', 'lost'].includes(phase) ? ledger(s) : roomModal(s)}${overlay ? collection(s) : ''}<div class="toast-stack" aria-live="polite"></div>`;
  if (overlay) {
    for (const child of root.children) if (!child.classList.contains('collection-backdrop')) child.inert = true;
    root.querySelector('.collection-backdrop button')?.focus({ preventScroll: true });
  }
  if (focused) root.querySelector(`[data-focus="${focused}"]`)?.focus({ preventScroll: true });
}

let root;
let dispatch;
let overlay = '';
let shownAct = 0;
let muted = false;

export function bindUi(handler) {
  root = document.getElementById('app'); dispatch = handler;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    const { action, value } = b.dataset;
    if (action === 'collection') { overlay = value; dispatch('redraw'); }
    else if (action === 'close') { overlay = ''; dispatch('redraw'); }
    else if (action === 'map-act') { shownAct = Number(value); dispatch('redraw'); }
    else if (action === 'sound') { muted = !muted; dispatch('sound'); }
    else dispatch(action, value);
  });
}

function button(action, label, value = '', cls = '', disabled = false) {
  return `<button class="${cls}" data-action="${action}" data-value="${value}" data-focus="${action}-${value}" ${disabled ? 'disabled' : ''}>${label}</button>`;
}

function sigil(type = 0, cls = '') {
  const shapes = [
    '<circle cx="50" cy="50" r="16"/><path d="M50 8v17m0 50v17M8 50h17m50 0h17M20 20l12 12m36 36 12 12M20 80l12-12m36-36 12-12"/>',
    '<circle cx="43" cy="50" r="27"/><circle cx="60" cy="50" r="27"/><path d="M50 10v13m0 54v13"/>',
    '<path d="M14 40q18-25 36 0t36 0M14 57q18-25 36 0t36 0M14 74q18-25 36 0t36 0"/><circle cx="50" cy="19" r="5"/>',
    '<ellipse cx="50" cy="50" rx="39" ry="15" transform="rotate(-35 50 50)"/><ellipse cx="50" cy="50" rx="39" ry="15" transform="rotate(35 50 50)"/><circle cx="50" cy="50" r="8"/><path d="M50 9v10m0 62v10"/>'
  ];
  return `<svg class="sigil ${cls}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">${shapes[type]}</svg>`;
}

function header(s) {
  const roman = ['I', 'II', 'III'][s.act - 1];
  return `<header class="topbar"><div class="brand">${sigil(3)}<div>ASTROLABE <b>GAMBIT</b><small>THE CELESTIAL DECKBUILDER</small></div></div>
    <div class="run-stat"><small>ACT ${roman}</small><strong>FLOOR ${s.floor || 1}<span>/15</span></strong></div>
    <div class="run-stat hp-stat"><small>VITALITY</small><strong>HP ${s.hp}<span>/${s.maxHp}</span></strong><i style="--fill:${s.hp / s.maxHp * 100}%"></i></div>
    <div class="run-stat gold-stat"><small>TREASURY</small><strong>${s.gold} <span>GOLD</span></strong></div>
    ${button('collection', `<strong>${s.relics.length}</strong> RELICS`, 'relics', 'relic-button')}
    ${button('collection', 'DECK', 'deck', 'small-button')}${button('sound', muted ? 'SOUND OFF' : 'SOUND ON', '', 'small-button')}
    </header><div class="breadth"><span>72 CARDS</span><b>·</b><span>3 ORBIT RINGS</span><b>·</b><span>28 RELICS</span><b>·</b><span>18 ENEMIES</span><b>·</b><span>16 UPGRADES</span><em>OFFLINE · SEED ${s.seed}</em></div>`;
}

function intro(s) {
  return `<section class="intro-panel parchment"><div class="eyebrow">AN EXPEDITION BETWEEN THE STARS</div><div class="intro-seal">${sigil(3)}</div>
    <h1>ASTROLABE<br><span>GAMBIT</span></h1><p class="intro-hook">Build your deck. Turn the heavens.</p>
    <div class="intro-rings">${RINGS.map((r, i) => `<div style="--ring:${r.color}">${sigil(i)}<b>${r.name}</b><span>${r.rule}</span></div>`).join('')}</div>
    <p class="intro-rule">Cards leave tokens on brass orbits. Rotate them onto the golden meridian.<br><strong>Align 2 or 3 rings. Unleash a planetary Syzygy.</strong></p>
    <div class="intro-actions">${button('start', 'EMBARK <kbd>SPACE</kbd>', '', 'primary')}${s.canResume ? button('resume', 'RESUME EXPEDITION', '', 'secondary') : ''}</div>
    <div class="intro-footer">3 ACTS / 45 ROOMS / ONE LAST MERIDIAN</div></section>
    <div class="intro-side"><b>THE GOLDEN RULE</b><span>ZENITH strikes twice as hard.<br>ECLIPSE reaches every foe.<br>TIDE protects and replenishes.</span><i>Every orbit is a decision.</i></div>`;
}

function combat(s) {
  return `<section class="combat-scene" aria-label="Combat"><div class="battle-caption"><div class="eyebrow">${s.roomType === 'boss' ? 'ACT BOSS / ' : 'ENCOUNTER / '}${ACT_NAMES[s.act - 1].toUpperCase()}</div><h2>The Golden<br><span>Meridian</span></h2><p>TURN ${s.turn} <span>·</span> YOUR MOVE</p></div>
    <div class="enemy-strip">${s.enemies.map((e, i) => enemyBadge(e, i, s)).join('')}</div>
    <aside class="ring-legend">${RINGS.map((r, i) => `<div class="ring-key" style="--ring:${r.color}"><span class="ring-number">0${i + 1}</span><div><b>${r.name}</b><small>${r.rule}</small></div><span class="token-count">${s.rings[i].filter(t => !t.spent).length}</span></div>`).join('')}</aside>
    <aside class="meridian-guide"><div class="eyebrow">PLANETARY SYZYGY</div><b>ALIGN 2 OR 3<br>ORBIT TOKENS</b><p>Chain damage. Solar Ward.<br>Bonus draw. One golden line.</p><div class="bearing"><small>INSERTION BEARING</small><div>${Array.from({ length: 6 }, (_, i) => button('bearing', String(i + 1), i, s.bearing === i ? 'active' : '')).join('')}</div><span>Socket ${s.bearing + 1} · ${s.bearing === 5 ? '1 tick to meridian' : (6 - s.bearing) % 6 + ' ticks to meridian'}</span></div></aside>
    <div class="meridian-label">GOLDEN SYZYGY MERIDIAN</div><div class="ring-labels"><span>ZENITH 2x</span><span>ECLIPSE CHAIN</span><span>TIDE +SHIELD</span></div>
    <div class="combat-message" id="combat-message"></div>
    <div class="player-status"><b>${s.block} BLOCK</b><span>${s.ward} WARD</span>${s.focus ? `<span>FOCUS ${s.focus}</span>` : ''}${s.flux ? `<span>FLUX ${s.flux}</span>` : ''}${s.frail ? `<em>FRAIL ${s.frail}</em>` : ''}${s.burn ? `<em>BURN ${s.burn}</em>` : ''}${s.jam ? `<em>JAM ${s.jam}</em>` : ''}</div>
    <div class="hand-zone"><div class="energy-column"><div class="energy-orb"><strong>${s.energy}<span>/${s.maxEnergy}</span></strong><small>ENERGY</small></div>${button('collection', `<b>${s.draw.length}</b> DRAW PILE`, 'draw', 'pile-button')}<small class="key-hint">CLICK A FOE TO AIM</small></div>
    <div class="hand" style="--count:${Math.max(5, s.hand.length)}">${s.hand.map((c, i) => cardFace(c, i, s)).join('')}${s.hand.length === 0 ? '<div class="empty-hand">The sky is quiet.<br>End your turn to draw.</div>' : ''}</div>
    <div class="turn-column">${button('end', 'END TURN <kbd>E</kbd>', '', 'primary end-turn')}${button('collection', `<b>${s.discard.length}</b> DISCARD`, 'discard', 'pile-button')}<span class="key-hint">ROTATE → RESOLVE → DRAW</span>${button('map-peek', 'VIEW STAR CHART', '', 'text-button')}</div></div>
    <div class="bottom-help">1–9 PLAY CARD <span>·</span> CLICK ENEMY TO TARGET <span>·</span> E END TURN <span>·</span> M STAR CHART <span>·</span> ? CODEX</div></section>`;
}

function enemyBadge(e, i, s) {
  const p = intentOf(e);
  return `<button class="enemy-badge ${s.target === i ? 'targeted' : ''} ${e.hp <= 0 ? 'defeated' : ''}" data-action="target" data-value="${i}" aria-label="Target ${e.name}, ${e.hp} health, intent ${p.label}"><span class="intent ${p.kind}">${e.hp <= 0 ? 'DEFEATED' : p.label}</span><b class="enemy-name">${e.name}</b><div class="enemy-health"><i style="width:${e.hp / e.maxHp * 100}%"></i><strong>${e.hp} / ${e.maxHp} HP${e.block ? ' · ' + e.block + ' BLK' : ''}</strong></div>${e.burn || e.frail ? `<span class="enemy-status">${e.burn ? 'BURN ' + e.burn : ''} ${e.frail ? 'FRAIL ' + e.frail : ''}</span>` : ''}</button>`;
}

function cardFace(ref, index, s, draft = false) {
  const c = cardOf(ref);
  const r = RINGS[c.ring];
  const text = cardText(c);
  const action = draft ? 'draft' : 'play';
  if (draft && c.id === 'eclipse-prism') { text[0] = 'CHAIN ALL'; text[1] = `${c.damage} DMG to every enemy`; }
  const disabled = !draft ? cardCost(s, c) > s.energy : s.phase === 'reward' && s.rewardTaken;
  return `<button class="game-card ${c.plus ? 'forged' : ''} ${draft ? 'draft-card' : ''}" style="--ring:${r.color};--tilt:${draft ? 0 : (index - (s.hand.length - 1) / 2) * 1.5}deg" data-action="${s.phase === 'merchant' ? 'buy-card' : action}" data-value="${index}" data-focus="${action}-${index}" ${disabled ? 'disabled' : ''} aria-label="${c.name}, cost ${c.cost}, ${r.name}, ${text.join(', ')}"><span class="cost-gem">${draft ? c.cost : cardCost(s, c)}</span><span class="card-name">${c.name}</span><span class="card-art">${sigil(c.type)}<i class="art-orbit"></i></span><strong class="card-readout">${text[0] || 'ALIGN'}</strong><span class="card-detail">${text.slice(1, 3).join(' · ') || (c.ring === 1 ? 'Chain to ALL enemies' : c.ring === 0 ? 'Zenith doubles base damage' : '+2 Shield · first Tide draws')}</span><span class="card-ring">${r.name}<small>${c.type === 3 ? 'SHIFT' : c.tag.toUpperCase()}</small></span>${!draft ? `<kbd class="card-key">${index + 1}</kbd>` : `<span class="pick-label">${s.phase === 'merchant' ? 'BUY CARD' : s.rewardTaken ? 'CARD CLAIMED' : 'CHOOSE CARD'}</span>`}${c.exhaust ? '<span class="exhaust-mark">EXHAUST</span>' : ''}</button>`;
}

function mapView(s, preview = false) {
  const act = shownAct || s.act;
  const boss = bossPool()[act - 1];
  const choices = nextRooms(s).map(n => n.id);
  const rows = s.map[act - 1];
  const nodePos = n => ({ x: 70 + (n.floor - 1) * 59, y: 105 + n.lane * 105 + Math.sin(n.floor * 1.7) * 16 });
  let paths = '';
  for (const row of rows) for (const n of row) for (const id of n.next) {
    const end = rows.flat().find(v => v.id === id);
    const a = nodePos(n), b = nodePos(end);
    paths += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" class="${s.visited.includes(n.id) && (s.visited.includes(end.id) || choices.includes(end.id)) ? 'lit-path' : ''}"/>`;
  }
  const nodes = rows.flat().map(n => {
    const p = nodePos(n), visited = s.visited.includes(n.id), current = s.act === act && n.floor === s.floor && n.lane === s.lane;
    const active = choices.includes(n.id) && act === s.act && !preview;
    const icons = { combat: 'X', elite: '!', forge: '+', merchant: '$', event: '?', boss: 'III' };
    return `<g class="map-node ${visited ? 'visited' : ''} ${active ? 'available' : ''} ${current ? 'current' : ''} ${n.type}" transform="translate(${p.x},${p.y})" ${active ? `data-action="room" data-value="${n.id}" role="button" tabindex="0" aria-label="Enter floor ${n.floor} ${ROOM_NAMES[n.type]}"` : ''}><circle r="19"/><circle class="node-inner" r="13"/><text y="6">${icons[n.type]}</text>${current ? '<circle class="pin" r="27"/>' : ''}<text class="node-label" y="36">${n.type === 'boss' ? 'ACT BOSS' : n.floor === 1 || active || n.type !== 'combat' ? ROOM_NAMES[n.type].replace('ASTRAL ', '') : ''}</text></g>`;
  }).join('');
  return `<section class="star-chart parchment"><div class="chart-top"><div><div class="eyebrow">THREE ACTS. FORTY-FIVE ROOMS. YOUR ROUTE.</div><h1>BRANCHING STAR CHART</h1></div><div class="act-tabs">${[1, 2, 3].map(a => button('map-act', `ACT ${['I', 'II', 'III'][a - 1]}`, a, act === a ? 'active' : '')).join('')}</div></div>
    <div class="chart-subtitle"><b>${ACT_NAMES[act - 1]}</b><span>${act === s.act ? 'SELECT A GLOWING ROUTE' : 'FUTURE CONSTELLATION'}</span><span class="current-pin">● CURRENT ROOM</span></div>
    <svg class="map-svg" viewBox="0 0 980 400" aria-label="Branching routes, 15 floors per act"><g class="map-paths">${paths}</g>${nodes}<g class="floor-numbers">${rows.map((_, i) => `<text x="${70 + i * 59}" y="390">${i + 1}</text>`).join('')}</g></svg>
    <div class="chart-bottom"><div class="map-legend">${Object.entries(ROOM_NAMES).map(([k, v]) => `<span class="${k}"><i></i>${v}</span>`).join('')}</div><div class="boss-preview"><small>ACT ${['I', 'II', 'III'][act - 1]} BOSS</small><strong>${boss.name.toUpperCase()}</strong><b>${boss.hp} HP</b></div></div>
    ${preview ? button('map-peek', 'RETURN TO COMBAT <kbd>M</kbd>', '', 'primary chart-return') : `<div class="next-routes">${nextRooms(s).map(n => button('room', `F${n.floor} · ${ROOM_NAMES[n.type]}`, n.id, 'primary')).join('')}</div>`}</section>`;
}

function roomModal(s) {
  const phase = s.phase;
  if (phase === 'reward') return reward(s);
  if (phase === 'forge') return forge(s);
  if (phase === 'merchant') return merchant(s);
  const event = EVENTS[s.eventIndex];
  return `<section class="event-panel parchment"><div class="eyebrow">ASTRAL EVENT / ${s.eventIndex + 1} OF 12</div>${sigil(3)}<h1>${event.name}</h1><p>${event.story}</p><div class="event-choices">${event.choices.map((c, i) => button('event', c.label, i, 'secondary', s.gold + (c.gold || 0) < 0)).join('')}</div></section>`;
}

function reward(s) {
  const r = RELICS.find(r => r.id === s.rewardRelic);
  const strike = s.deck.find(c => c.id === 'strike' && !c.plus) || s.deck.find(c => !c.plus);
  return `<section class="reward-panel parchment"><div class="eyebrow">${s.roomType === 'boss' ? 'ACT BOSS DEFEATED' : 'ENCOUNTER WON'} / CHOOSE YOUR NEXT ADVANTAGE</div><h1>VICTORY REWARD &amp; STAR FORGE</h1><p class="reward-sub">One card. One relic. A brighter constellation.</p><div class="draft-grid">${s.draft.map((c, i) => cardFace(c, i, s, true)).join('')}</div>
    <div class="reward-extras"><div class="relic-reward"><span class="relic-medallion">${sigil(3)}</span><div><small>RELIC PICK</small><h3>${r?.name.toUpperCase() || 'RELIC COLLECTION COMPLETE'}</h3><p>${r?.text || 'All 28 instruments recovered.'}</p></div>${button('relic', s.relicTaken ? 'CLAIMED' : 'CLAIM RELIC', '', 'secondary', s.relicTaken || !r)}</div><div class="forge-reward"><small>STAR-FORGE UPGRADE</small><h3>${strike ? `${cardOf(strike).name.toUpperCase()} → ${cardOf({ ...strike, plus: true }).name.toUpperCase()}` : 'ALL CARDS FORGED'}</h3><b>${strike ? cardText(cardOf({ ...strike, plus: true }))[0] : 'CONSTELLATION COMPLETE'}</b>${button('upgrade', 'FORGE · 35 GOLD', 'star-etch', 'secondary', !strike || s.gold < 35 || s.upgrades.includes('star-etch'))}</div></div>
    <footer class="modal-footer"><span>${s.rewardTaken ? 'CARD ADDED TO DECK' : 'SELECT ONE OF THREE CARDS, OR SKIP'}</span>${button('leave', s.roomType === 'boss' && s.act === 3 ? 'COMPLETE EXPEDITION' : 'CHART NEXT ROOM →', '', 'primary')}</footer></section>`;
}

function forge(s) {
  return `<section class="forge-panel parchment"><div class="eyebrow">THE CELESTIAL SMITHY</div><h1>STAR FORGE</h1><p class="reward-sub">Sixteen instruments of permanent change. Upgrades last this expedition.</p><div class="forge-target"><label for="forge-card">CARD TO FORGE</label><select id="forge-card">${s.deck.filter(c => !c.plus).map(c => `<option value="${c.uid}">${cardOf(c).name} → ${cardText(cardOf({ ...c, plus: true })).join(' / ')}</option>`).join('')}</select></div><div class="upgrade-grid">${forgeMenu(s).map(u => `<article><div class="upgrade-icon">${sigil(u.key === 'card' ? 0 : 3)}</div><h3>${u.name}</h3><p>${u.text}</p>${button('upgrade', u.owned ? 'INSTALLED' : `${u.cost} GOLD`, u.id, 'secondary', u.owned || !u.affordable)}</article>`).join('')}</div><footer class="modal-footer"><b>${s.gold} GOLD AVAILABLE</b>${button('leave', 'RETURN TO STAR CHART →', '', 'primary')}</footer></section>`;
}

function merchant(s) {
  const shop = shopStock(s);
  return `<section class="merchant-panel parchment"><div class="eyebrow">THE OBSERVATORY EXCHANGE</div><h1>OBSERVATORY MERCHANT</h1><p class="reward-sub">A little gold. An entirely different future.</p><div class="shop-cards">${shop.cards.map((ref, i) => `<div>${cardFace(ref, i, s, true)}${button('buy-card', s.bought.includes('card-' + i) ? 'SOLD' : `BUY · ${ref.price} GOLD`, i, 'primary', s.bought.includes('card-' + i) || s.gold < ref.price)}</div>`).join('')}</div><div class="shop-extras"><article><small>RARE INSTRUMENT</small><h3>${shop.relic?.name || 'Collection complete'}</h3><p>${shop.relic?.text || 'All instruments recovered.'}</p>${button('buy-relic', '80 GOLD', '', 'secondary', !shop.relic || s.bought.includes('relic-0') || s.gold < 80)}</article><article><small>RESTORATIVE TONIC</small><h3>Recover 24 HP</h3><p>Current vitality: ${s.hp}/${s.maxHp}</p>${button('buy-heal', '25 GOLD', '', 'secondary', s.bought.includes('heal-0') || s.gold < 25 || s.hp === s.maxHp)}</article><article><small>REFINE YOUR DECK</small><h3>Remove ${cardOf(s.deck[0]).name}</h3><p>Remove your oldest card permanently.</p>${button('buy-remove', '40 GOLD', '', 'secondary', s.bought.includes('remove-0') || s.gold < 40 || s.deck.length <= 5)}</article></div><footer class="modal-footer"><b>${s.gold} GOLD AVAILABLE</b>${button('leave', 'RETURN TO STAR CHART →', '', 'primary')}</footer></section>`;
}

function ledger(s) {
  const won = s.phase === 'won';
  return `<section class="ledger-panel parchment"><div class="eyebrow">${won ? 'RUN COMPLETE · ACT III BOSS DEFEATED' : 'EXPEDITION ENDED · THE CHART REMEMBERS'}</div><div class="ledger-seal">${sigil(3)}</div><h1>GRADE ${s.ledger.grade}</h1><h2>${won ? 'MASTER ASTRONOMER' : 'ANOTHER DAWN AWAITS'}</h2><div class="ledger-stats"><div><small>EXPEDITION SCORE</small><b>${s.ledger.score.toLocaleString('en-US')}</b></div><div><small>FLOORS CHARTED</small><b>${s.ledger.floors}<span>/45</span></b></div></div><div class="ledger-breakdown"><span><b>${s.deck.length}</b> CARDS</span><span><b>${s.stats.syzygies}</b> SYZYGY CHAINS</span><span><b>${s.relics.length}</b> RELICS</span><span><b>${s.stats.forged}</b> FORGED+</span></div><div class="act-progress">${ACT_NAMES.map((name, i) => `<div style="--act:${RINGS[i].color}"><b>ACT ${['I', 'II', 'III'][i]}</b><span>${bossPool()[i].name}</span><i><em style="width:${Math.min(100, Math.max(0, (s.visited.length - i * 15) / 15 * 100))}%"></em></i><strong>${s.stats.bosses > i ? 'DEFEATED' : 'UNCHARTED'}</strong></div>`).join('')}</div><footer class="modal-footer"><span>SEED ${s.seed} · ${s.stats.cardsPlayed} CARDS PLAYED</span>${button('restart', 'NEW EXPEDITION <kbd>SPACE</kbd>', '', 'primary')}</footer></section>`;
}

function collection(s) {
  if (overlay === 'map') return `<div class="collection-backdrop" role="dialog" aria-modal="true" aria-label="Star chart preview">${mapView(s, true)}</div>`;
  const list = overlay === 'codex' ? cardPool() : overlay === 'deck' ? s.deck : overlay === 'relics' ? [] : s[overlay] || [];
  return `<div class="collection-backdrop"><section class="collection-panel parchment" role="dialog" aria-modal="true" aria-label="${overlay}"><header><h1>${overlay === 'codex' ? '72-CARD CELESTIAL CODEX' : overlay.toUpperCase()} <span>${list.length || (overlay === 'relics' ? s.relics.length : '')}</span></h1>${button('close', 'CLOSE [ESC]', '', 'secondary')}</header>${overlay === 'relics' ? `<div class="relic-grid">${RELICS.map(r => `<article class="${s.relics.includes(r.id) ? 'owned' : ''}">${sigil(3)}<h3>${r.name}</h3><p>${r.text}</p><small>${s.relics.includes(r.id) ? 'ACQUIRED' : 'UNDISCOVERED'}</small></article>`).join('')}</div>` : `<div class="collection-cards">${list.map((ref, i) => `<article style="--ring:${RINGS[cardOf(ref).ring].color}"><b>${i + 1}. ${cardOf(ref).name}</b><span>${cardText(cardOf(ref)).join(' / ')}</span><small>${RINGS[cardOf(ref).ring].name} · COST ${cardOf(ref).cost}</small></article>`).join('')}${!list.length ? '<p>This pile is empty.</p>' : ''}</div>`}<p class="collection-rule">Burn ticks before intent. Ward persists; block clears next turn. Frail increases damage 25%. Focus raises card damage. Flux fuels the next Syzygy.</p></section></div>`;
}

export function toggleMap() {
  overlay = overlay === 'map' ? '' : 'map';
}

export function closeOverlay() {
  overlay = '';
}

export function showCodex() {
  overlay = overlay === 'codex' ? '' : 'codex';
}

export function isOverlay() {
  return !!overlay;
}

export function showEffect(fx, frozen = false) {
  const slot = document.getElementById('combat-message');
  if (!slot || !fx) return;
  slot.className = `combat-message ${fx.kind} ${frozen ? 'frozen' : 'animate'}`;
  slot.innerHTML = `<b>${fx.text}</b>${fx.kind === 'syzygy' ? `<span>+${fx.ward} SOLAR WARD <i>·</i> +${fx.draw} DRAW</span>` : ''}`;
}
