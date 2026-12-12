import { cardPool, cardOf, cardText, RINGS, fusionOf, FUSE_PRICE } from './cards.js';
import { intentOf, bossPool } from './enemies.js';
import { routes, ROOM_NAMES, ACT_NAMES } from './map.js';
import { RELICS, EVENTS, starForge as forgeMenu, shopStock } from './relics.js';
import { cardCost, cardPower, forecast, rewardTarget, aimPreview } from './combat.js';

export function syzygyHUD(s) {
  if (live !== s || !['reward','forge'].includes(s.phase)) materials = [];
  live = s;
  const focused = document.activeElement?.dataset?.focus;
  if (overlay && !root.querySelector('.collection-backdrop')) returnFocus = focused;
  const phase = s.phase;
  if (phase !== 'map' && overlay !== 'map') shownAct = 0;
  if (phase !== 'reward') previewPlus = true;
  root.innerHTML = `${header(s)}${phase === 'intro' ? intro(s) : phase === 'combat' ? combat(s) : phase === 'map' ? mapView(s) : ['won', 'lost'].includes(phase) ? ledger(s) : roomModal(s)}${overlay ? collection(s) : ''}`;
  if (overlay) {
    for (const child of root.children) if (!child.classList.contains('collection-backdrop')) child.inert = true;
    root.querySelector('.collection-backdrop button')?.focus({ preventScroll: true });
  } else {
    const key = returnFocus || focused;
    if (key) root.querySelector(`[data-focus="${key}"]`)?.focus({ preventScroll: true });
    returnFocus = null;
  }
}

let root;
let live;
let dispatch;
let overlay = '';
let returnFocus;
let shownAct = 0;
let muted = false;
let previewPlus = true;
let materials = [];

export function bindUi(handler) {
  root = document.getElementById('app'); dispatch = handler;
  for (const event of ['pointerover','focusin']) root.addEventListener(event, e => {
    const card = e.target.closest('.hand .game-card');
    if (!card?.classList.contains('aimed')) aimCard(card ? Number(card.dataset.value) : -1);
  });
  root.addEventListener('pointerleave', () => aimCard(-1));
  root.addEventListener('change', e => {
    if (!e.target.matches('[data-material]')) return;
    materials[Number(e.target.dataset.material)] = Number(e.target.value);
    const panel = e.target.closest('.fusion');
    const slot = e.target.dataset.material;
    panel.outerHTML = fusionPanel(live);
    root.querySelector(`[data-material="${slot}"]`)?.focus({ preventScroll:true });
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    const { action, value } = b.dataset;
    if (action === 'collection') { overlay = value; dispatch('redraw'); }
    else if (action === 'preview') { previewPlus = !previewPlus; dispatch('redraw'); }
    else if (action === 'close') { overlay = ''; dispatch('redraw'); }
    else if (action === 'map-act') { shownAct = Number(value); dispatch('redraw'); }
    else if (action === 'sound') { muted = !muted; dispatch('sound'); }
    else if (action === 'fuse') {
      if (dispatch('fuse',value)) root.querySelector('[data-material="0"]')?.focus({ preventScroll:true });
    }
    else dispatch(action, value);
  });
}

export function aimCard(i) {
  root.querySelector('.aimed')?.classList.remove('aimed');
  root.querySelector('.aim-layer')?.remove();
  if (i < 0 || overlay || live.phase !== 'combat') return;
  const card = root.querySelector(`.hand [data-value="${i}"]:enabled`);
  if (!card) return;
  card.classList.add('aimed');
  const p = aimPreview(live,i);
  if (!p) return;
  const foe = root.querySelectorAll('.enemy-badge')[p.index];
  const center = node => {
    const box = node.getBoundingClientRect(), board = root.getBoundingClientRect();
    return Math.round((box.left + box.width/2 - board.left)*1280/board.width);
  };
  const x = center(foe), start = center(card), dir = start < x ? -1 : 1;
  const tip = x+dir*59, bend = Math.max(266,Math.min(1000,x+dir*156));
  const lift = Math.max(353,Math.min(938,start));
  const curve = `M${start} 554 C${lift} 431 ${bend} 326 ${tip} 263`;
  const badge = Math.max(463,Math.min(837,x-dir*46));
  const effect = p.lethal ? 'LETHAL!' : p.burn ? '+'+p.burn+' BURN' : p.frail ? '+'+p.frail+' FRAIL' : p.blocked ? p.blocked+' BLK' : 'ON HIT';
  const label = `⚔ ${p.damage} DMG · ${effect}`;
  root.querySelector('.combat-scene').insertAdjacentHTML('beforeend',`
    <div class="aim-layer" style="--target:${x}px">
      <svg viewBox="0 0 1280 570" aria-hidden="true">
        <path d="${curve}" stroke="#291500" stroke-width="8" opacity=".75"/>
        <path d="${curve}" stroke="#fff199" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
        <path d="M${tip} 263l${dir*22} 4 ${-dir*8} 6 0 10Z" fill="#ffe16b"/>
      </svg>
      <div class="reticle"><span>TARGET</span></div><strong class="hit-preview" style="left:${badge}px" role="status">${label}</strong>
    </div>`);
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
    ${button('collection', `DECK ${s.deck.length} [D]`, 'deck', 'small-button')}${button('sound', muted ? 'SOUND OFF' : 'SOUND ON', '', 'small-button')}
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
  const { loss, combo } = s.enemies.some(e => e.hp > 0) ? forecast(s) : { loss: 0 };
  const flags = ['focus','flux','frail','burn','jam'].filter(k => s[k]).map(k => `${k.toUpperCase()} ${s[k]}`);
  const lit = s.rings.map(r => r.some(t => !t.slot));
  const sockets = s.rings.map(r => r.filter(t => !t.spent).length);
  const rule = ['×2 DMG', 'ALL +2', '+4 BLK'];
  const ready = combo ? `SYZYGY ×${combo.multiplier} READY · ${combo.damage} ALL` : s.jam ? 'JAM · NEXT TICK LOST' : 'ALIGN 2+ FOR SYZYGY';
  const pile = (key, count) => button('collection', `<i></i>${key.toUpperCase()} <b>${count}</b>`, key, 'pile-button');
  return `<section class="combat-scene" aria-label="Combat"><div class="battle-caption">TURN ${s.turn} <span> / </span> ${s.roomType === 'boss' ? 'ACT BOSS' : 'YOUR MOVE'}</div>
    <div class="enemy-strip">${s.enemies.map((e, i) => enemyBadge(e, i, s)).join('')}</div>
    <div class="combat-message" id="combat-message"><b>Align the rings</b><span>Two or more tokens on gold</span></div>
    <div class="player-status"><b>HP ${s.hp}/${s.maxHp}</b><strong>${s.block} BLK</strong><strong>${s.ward} WARD</strong>${flags.length ? `<small>${flags.join(' · ')}</small>` : ''}</div>
    ${button('map-peek', `<span>ROAD AHEAD <kbd>M</kbd></span>${miniChart(s)}`, '', 'road')}
    <aside class="dial"><b>ROTATE <span>1 ENERGY</span></b><div class="turn-keys">${['Zenith','Eclipse','Tide','All rings'].map((name,i) => button('rotate', `<kbd>${'QWAS'[i]}</kbd>${name}`,i,'',!s.energy)).join('')}</div>
      <div class="bearing"><b>SOCKET <span>${(6-s.bearing)%6} TO GOLD</span></b><div>${Array.from({length:6},(_,i) => button('bearing', i+1, i, s.bearing === i ? 'active' : '')).join('')}</div></div></aside>
    <div class="syzygy-rail"><b>MERIDIAN</b>${RINGS.map((r,i) => `<i>${i ? '+' : '›'}</i><span class="${lit[i] ? 'lit' : ''}" title="${sockets[i]} charged tokens · ${r.rule}">${r.name} ${rule[i]}</span>`).join('')}<i>→</i><strong id="formula">${ready}</strong></div>
    <div class="hand-zone"><div class="energy-column"><div class="energy-orb"><strong>${s.energy}<span>/${s.maxEnergy}</span></strong><small>ENERGY</small></div>${pile('draw',s.draw.length)}</div>
    <div class="hand" style="--count:${Math.max(5, s.hand.length)}">${s.hand.map((c, i) => cardFace(c, i, s)).join('')}${s.hand.length === 0 ? '<div class="empty-hand">The sky is quiet.<br>End your turn to draw.</div>' : ''}</div>
    <div class="turn-column"><div class="forecast ${loss ? 'danger' : ''}">TAKE ${loss} DMG<small>${s.block} BLK + ${s.ward} WARD</small></div>${button('end', 'END TURN <kbd>E</kbd>', '', 'primary end-turn')}${pile('discard',s.discard.length)}</div></div>
    <div class="bottom-help">1–9 PLAY CARD　 /　 CLICK FOE TO AIM　 /　 M STAR CHART　 /　 D DECK　 /　 ? CODEX　 /　 ESC CLOSE</div></section>`;
}

function enemyBadge(e, i, s) {
  const p = intentOf(e);
  const status = [e.burn && `BURN ${e.burn}`,e.frail && `FRAIL ${e.frail}`].filter(Boolean).join('<br>');
  return `<button class="enemy-badge ${s.target === i ? 'targeted' : ''}" data-action="target" data-value="${i}" aria-pressed="${s.target === i}" ${!e.hp ? 'disabled' : ''}><span class="intent ${p.kind}">${!e.hp ? 'DEFEATED' : p.label}</span><b class="enemy-name">${e.name}${status ? `<em>${status}</em>` : ''}</b><span class="enemy-health"><i style="width:${e.hp/e.maxHp*100}%"></i><strong>${e.hp}/${e.maxHp} HP${e.block ? ' · '+e.block+' BLK' : ''}</strong></span><span class="impact"></span></button>`;
}

function engraving(c) {
  const [sky, light, dark] = [['#c55322','#ffdc70','#681e19'],['#532a80','#e8baff','#1b153e'],['#167e99','#9bfff3','#083452'],['#224985','#ffe19b','#101e45']][c.type];
  const rays = Array.from({length:32},(_,i) => `<path d="M100 12V${i%2 ? -4 : -64}" transform="rotate(${i*11.25} 100 43)"/>`).join('');
  const mark = [
    `<path d="M100 5L106 34 132 43 106 50 100 80 94 50 68 43 94 34Z" fill="${dark}"/><circle cx="100" cy="43" r="7" fill="#fff8ca"/>`,
    `<circle cx="107" cy="36" r="22" fill="${dark}"/><path d="M115 12l3 10 9 3-9 3-3 10-3-10-10-3 10-3z" fill="white"/>`,
    `<path fill="${sky}" d="M15 81Q51 78 77 41T135 39Q105 32 115 55T200 61V90H0Z"/><path fill="none" stroke="white" stroke-width="3" d="M21 76Q53 74 78 39T135 39Q105 32 115 55T200 61"/>`,
    `<circle cx="100" cy="43" r="20" fill="${sky}"/><g stroke="${light}" stroke-width="3" fill="none"><ellipse cx="100" cy="43" rx="43" ry="12" transform="rotate(-33 100 43)"/><ellipse cx="100" cy="43" rx="43" ry="12" transform="rotate(33 100 43)"/></g>`
  ][c.type];
  return `<svg viewBox="0 0 200 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="200" height="90" fill="${sky}"/><g stroke="${light}" opacity=".42">${rays}<circle cx="100" cy="43" r="36" fill="none"/></g><circle cx="100" cy="43" r="26" fill="${light}" stroke="ivory" stroke-width="2"/>${mark}<g fill="${dark}"><path d="M0 39L30 58 42 52 74 79 105 88 135 71 149 74 178 51 200 38V90H0Z"/><path d="M0 27L19 52 10 49 25 76H0ZM179 69L193 43 187 45 200 28V80Z"/></g><path d="M0 57L36 73 52 72 82 89M134 89L170 67 180 68 200 53" fill="none" stroke="${light}" stroke-width="2"/><path d="M41 12l3 9 8 3-8 2-3 9-3-9-8-2 8-3zm116 12l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="ivory"/></svg>`;
}

function forgeDelta(ref, unchanged) {
  const a = cardOf(ref.id), b = cardOf(ref.id+'+');
  const labels = {damage:'DMG',block:'BLK',ward:'WARD',draw:'DRAW',burn:'BURN',focus:'FOCUS',flux:'FLUX',rotate:'TURN',energy:'ENERGY',heal:'HP',gold:'GOLD',frail:'FRAIL',cost:'COST'};
  return Object.keys(labels).filter(k => a[k] !== b[k]).map(k => {
    if (unchanged) delete unchanged[k];
    const x = k === 'damage' && !a.ring ? 2 : 1;
    return `${a[k]*x} → ${b[k]*x} ${labels[k]}${k === 'damage' && a.hits ? ' ×'+a.hits : ''}`;
  });
}

function cardFace(ref, index, s, draft = false) {
  const c = cardOf(ref);
  const r = RINGS[c.ring];
  const power = !draft && cardPower(s,c);
  const text = draft ? cardText(c) : cardText({ ...c, ring:1, damage:power.hit, block:power.block, burn:power.burn, draw:power.draw });
  const preview = s.phase === 'reward' && previewPlus;
  const action = s.phase === 'merchant' ? 'buy-card' : draft ? 'draft' : 'play';
  const cost = draft ? c.cost : cardCost(s,c);
  const disabled = !draft ? cost > s.energy : s.phase === 'reward' ? s.rewardTaken : s.bought.includes('card-'+index) || ref.price > s.gold;
  const unchanged = { ...c };
  const delta = preview ? forgeDelta(ref, unchanged) : [];
  const main = delta[0] || text[0];
  const detail = delta.length ? [...delta.slice(1), ...cardText(unchanged)] : text.slice(1);
  if (!c.fused && ((c.ring === 1 && (c.damage || c.burn || c.frail)) || c.all)) detail.push('Chain ALL');
  if (c.exhaust) detail.push('Exhaust');
  const bonus = !c.damage && c.ring !== 2 ? c.tag.toUpperCase() : ['×2 DMG','+2 DMG','+4 BLK'][c.ring];
  const tag = c.type === 3 ? 'SYZYGY' : r.name;
  const trait = c.tag === 'chain' ? 'SYZYGY' : c.tag.toUpperCase();
  const perk = c.fused ? 'SYZYGY' : c.rotate ? 'ROTATE' : !power.lit ? '' :
    c.ring === 2 ? 'TIDE +4' : c.ring === 0 ? c.damage ? 'ZENITH ×2' : 'SOLAR BURN' :
    c.damage || c.frail || c.burn ? 'ECLIPSE ALL' : '';
  return `<button class="game-card ${draft ? 'draft-card' : ''} ${power.lit ? 'charged' : ''}" style="--ring:${r.color};--len:${main.length}" data-action="${action}" data-value="${index}" data-focus="${action}-${index}" ${disabled ? 'disabled' : ''} title="${c.name} · ${r.rule} · ${text.join(' / ')}${c.exhaust ? ' / Exhaust' : ''}">
    ${!draft && perk ? `<span class="perk" style="--tone:${c.rotate ? '#a7d5ff' : r.color}">${perk}</span>` : ''}
    <span class="cost-gem">${cost}</span><span class="card-name" style="--word:${Math.max(...c.name.split(' ').map(w=>w.length))}">${c.name}</span><span class="card-art">${engraving(c)}</span>
    <strong class="card-readout">${main}</strong><span class="card-detail">${detail.join(' · ') || (draft ? r.rule : c.tag.toUpperCase())}</span>
    <span class="card-ring">${draft ? `${tag} · ${trait === tag ? r.name : trait}` : `${r.name} ${power.lit ? '✦' : '◇'} ${bonus}`}</span>${!draft && index<9 ? `<kbd class="card-key">${index+1}</kbd>` : ''}</button>`;
}

const roman = ['I','II','III'];
const rooms = {
  combat:['⚔','#ff976e','RISK II','Gold + draft'], elite:['★','#ff6374','RISK III','Rare draft'],
  merchant:['$','#ffda74','SAFE','Trade + heal'], forge:['⚒','#7af1d3','SAFE','Upgrade'],
  event:['✦','#d2a6ff','UNKNOWN','Choice'], boss:['♛','#ffd354','RISK IV','Act crown']
};

function constellation(s, layers, small, interactive) {
  const now = `${s.act}-${s.floor}-${s.lane}`;
  const options = routes(s).map(n => n.id);
  const points = new Map();
  layers.forEach((row,i) => row.forEach((n,j) => {
    const x = small ? 26 + i*58 : 32 + i*55;
    const y = small ? 68+(j-(row.length-1)/2)*45 : 165+(n.type === 'boss' ? 0 : (n.lane-1)*102+Math.sin(n.floor*1.75)*13);
    points.set(n.id,{n,x,y});
  }));
  let stars = '', lines = '';
  for (const [id,{n,x,y}] of points) {
    const lit = options.includes(id), here = id === now, seen = s.visited.includes(id);
    for (const to of n.next) {
      const b = points.get(to);
      if (!b) continue;
      const line = here && options.includes(to) ? 'next' : seen && s.visited.includes(to) ? 'past' : '';
      lines += `<path class="${line}" d="M${x} ${y}L${b.x} ${b.y}"/>`;
    }
    const [icon,color] = rooms[n.type];
    const r = small ? here ? 20 : 16 : n.type === 'boss' ? 28 : lit || here ? 24 : 19;
    stars += `<g class="map-node ${lit ? 'available' : here ? 'current' : seen ? 'visited' : ''}" transform="translate(${x},${y})" style="color:${color}" ${interactive && lit ? `data-action="room" data-value="${id}" role="button" tabindex="0" aria-label="Enter floor ${n.floor} ${ROOM_NAMES[n.type]}"` : ''}>
      <title>${n.floor} · ${ROOM_NAMES[n.type]}</title><circle r="${r}"/><text y="1">${icon}</text>${here ? `<text class="pin" y="${small ? -33 : -39}">YOU</text>` : ''}</g>`;
  }
  return `<svg class="map-svg" viewBox="${small ? '0 0 224 136' : '0 0 840 344'}" aria-label="Star chart"><g class="paths">${lines}</g>${stars}${small ? '' : layers.map(([n],i) => `<text x="${32+i*55}" y="330">${n.floor}</text>`).join('')}</svg>`;
}

function miniChart(s) {
  const rows = s.map[s.act-1];
  const current = rows[s.floor-1]?.[s.lane];
  if (!current) return constellation(s,rows.slice(0,3),true,false);
  const layers = [[current]];
  for (const row of rows.slice(s.floor,s.floor+3)) layers.push(row.filter(n => layers.at(-1).some(p => p.next.includes(n.id))));
  return constellation(s,layers,true,false);
}

function relicIcons(s) {
  return `<div class="medals">${s.relics.map(id => {
    const i = RELICS.findIndex(r => r.id === id), relic = RELICS[i];
    return `<span title="${relic.name}: ${relic.text}" aria-label="${relic.name}" style="--ring:${RINGS[i%3].color}">${sigil((i+3)%4)}</span>`;
  }).join('')}</div>`;
}

function mapView(s, preview = false) {
  const act = shownAct || s.act, boss = bossPool()[act-1];
  const options = routes(s), rows = s.map[act-1];
  const counts = RINGS.map((r,i) => s.deck.filter(c => cardOf(c).ring === i).length);
  const chart = constellation(s,rows,false,!preview);
  return `<section class="star-chart"><div class="sky"><div class="chart-top"><h1>STAR CHART</h1><div class="act-tabs">${roman.map((v,i) => button('map-act','ACT '+v,i+1,act === i+1 ? 'active' : '')).join('')}</div></div>
    <div class="chart-subtitle">${ACT_NAMES[act-1]} <span>${act === s.act ? 'GOLD · YOUR PATH　 CYAN · NEXT' : 'ACT PREVIEW'}</span></div>${chart}
    <div class="map-legend">${Object.entries(rooms).map(([k,[icon,color]]) => `<span><i style="color:${color}">${icon}</i>${ROOM_NAMES[k].replace('ASTRAL ','')}</span>`).join('')}</div>
    <div class="boss-preview"><i>♛</i><div><small>ACT ${roman[act-1]} BOSS</small><strong>${boss.name.toUpperCase()}</strong></div><b>${boss.hp} HP</b></div></div>
    <aside class="run-ledger parchment"><h2>Celestial Run Ledger</h2><div class="vitals"><b>${s.hp}/${s.maxHp} HP</b><b>${s.gold} GOLD</b></div><h3>${s.relics.length} RELICS</h3>${relicIcons(s)}
    <h3>${s.deck.length} CARDS</h3><div class="deck-mix">${RINGS.map((r,i) => `<span style="--ring:${r.color}">${sigil(i)}${counts[i]}<small>${r.name}</small></span>`).join('')}</div>
    <h3>NEXT ROOM <small>ACT ${roman[s.act-1]}</small></h3><div class="next-routes">${options.map(n => {
      const [icon,color,risk,loot] = rooms[n.type];
      return button('room',`<i style="color:${color}">${icon}</i><b>${ROOM_NAMES[n.type]}</b><small>${risk} · ✦ ${loot}</small>`,n.id,'route',preview);
    }).join('') || '<b>Defeat the act boss to advance.</b>'}</div>${preview ? button('map-peek','RETURN TO COMBAT [M]','','primary chart-return') : ''}</aside></section>`;
}

function roomModal(s) {
  const phase = s.phase;
  if (phase === 'reward') return reward(s);
  if (phase === 'forge') return forge(s);
  if (phase === 'merchant') return merchant(s);
  const event = EVENTS[s.eventIndex];
  return `<section class="event-panel parchment"><div class="eyebrow">ASTRAL EVENT / ${s.eventIndex + 1} OF 12</div>${sigil(3)}<h1>${event.name}</h1><p>${event.story}</p><div class="event-choices">${event.choices.map((c, i) => button('event', c.label, i, 'secondary', s.gold + (c.gold || 0) < 0)).join('')}</div></section>`;
}

function fusionPanel(s) {
  const pool = s.deck.filter(c => !cardOf(c).fused);
  const a = pool.find(c => c.uid === materials[0]) || pool[0];
  const partners = pool.filter(c => fusionOf(a,c));
  const b = partners.find(c => c.uid === materials[1]) || partners[0];
  const product = fusionOf(a,b);
  const title = '<h3>2 → 1<br>CONSTELLATION FUSION</h3>';
  if (!product || s.deck.length <= 5) return `<section class="fusion">${title}<b>Needs two unfused cards of different rings and at least six cards.</b></section>`;
  materials = [a.uid,b.uid];
  const select = (i,list) => `<select aria-label="Fusion card ${i+1}" data-material="${i}" style="--ring:${RINGS[cardOf(i ? b : a).ring].color}">${list.map(ref => {
    const c = cardOf(ref);
    return `<option value="${ref.uid}" class="${c.name.length > 13 ? 'long' : ''}" ${ref.uid === materials[i] ? 'selected' : ''} title="${RINGS[c.ring].name} · Deck #${s.deck.indexOf(ref)+1}">${c.name}</option>`;
  }).join('')}</select>`;
  const effects = cardText(product).join(' · ').replace('DMG ALL','ALL');
  return `<section class="fusion">${title}<div class="ingredients">${select(0,pool)}<b>+</b>${select(1,partners)}<b>→</b></div>
    <div class="result" aria-live="polite"><strong>${product.name}</strong><small>${product.cost} ⚡ · ${effects}</small></div>
    ${button('fuse',`FUSE · ${FUSE_PRICE} G`,materials.join(':'),'primary',s.gold < FUSE_PRICE)}</section>`;
}

function profile(s) {
  const deck = s.deck.map(cardOf);
  const counts = RINGS.map((r,i) => deck.filter(c => c.ring === i).length);
  return `<div class="profile"><b>DECK SYNERGY PROFILE</b><div>${RINGS.map((r,i) => `<span style="--ring:${r.color};flex:${counts[i]}">${r.name} ×${counts[i]}</span>`).join('')}</div>
    <b>${deck.filter(c => c.plus && !c.fused).length} FORGED+</b><b>${deck.filter(c => c.fused).length} FUSED</b></div>`;
}

function forgeFeedback(s, fallback) {
  const receipt = s.fx.at(-1);
  return receipt?.fusion ? `${cardOf(receipt.fusion).name.toUpperCase()} FUSED · VIEW DECK [D]` : fallback;
}

function reward(s) {
  const r = RELICS.find(r => r.id === s.rewardRelic);
  const strike = rewardTarget(s);
  const used = s.upgrades.includes('star-etch');
  return `<section class="reward-panel parchment"><div class="reward-title"><h1>VICTORY REWARD &amp; STAR FORGE</h1><button data-action="preview" aria-pressed="${previewPlus}">+FORGE PREVIEW ${previewPlus ? 'ON' : 'OFF'}</button></div>
    <div class="draft-grid">${s.draft.map((c, i) => cardFace(c, i, s, true)).join('')}</div>
    <div class="reward-extras"><div class="relic-reward">${sigil(3)}<div><small>RELIC PICK</small><h3>${r?.name || 'Complete'}</h3><p>${r?.text || 'All 28 recovered.'}</p></div>${button('relic',s.relicTaken ? 'CLAIMED' : 'CLAIM','','primary',s.relicTaken || !r)}</div>
    <div class="forge-reward"><div><small>STAR FORGE</small><h3>${used ? 'Etch installed' : strike ? `${cardOf(strike).name} → ${cardOf(strike).name}+` : 'All forged'}</h3><p>${!used && strike ? forgeDelta(strike).join(' · ') : 'Upgrade complete'}</p></div>
    <input type="hidden" id="forge-card" value="${strike?.uid || ''}">${button('upgrade',used ? 'FORGED' : 'FORGE · 35 G','star-etch','primary',!strike || s.gold < 35 || used)}</div></div>
    ${fusionPanel(s)}${profile(s)}
    <footer class="modal-footer"><span>${forgeFeedback(s,s.rewardTaken ? 'CARD ADDED TO DECK' : 'SELECT ONE OF THREE CARDS, OR SKIP')}</span>${button('leave', s.roomType === 'boss' && s.act === 3 ? 'COMPLETE EXPEDITION' : 'CHART NEXT ROOM →', '', 'primary')}</footer></section>`;
}

function forge(s) {
  const targets = s.deck.filter(c => !c.plus);
  const options = targets.map(c => `<option value="${c.uid}">${cardOf(c).name} → ${cardText(cardOf({ ...c, plus: true })).join(' / ')}</option>`);
  const upgrades = forgeMenu(s).map(u => `<article><div class="upgrade-icon">${sigil(u.key === 'card' ? 0 : 3)}</div><h3>${u.name}</h3><p>${u.text}</p>${button('upgrade', u.owned ? 'INSTALLED' : `${u.cost} GOLD`, u.id, 'secondary', u.owned || !u.affordable || (u.key === 'card' && targets.length < u.value))}</article>`);
  return `<section class="forge-panel parchment"><div class="eyebrow">THE CELESTIAL SMITHY</div><h1>STAR FORGE</h1>
    <div class="forge-target"><label for="forge-card">CARD TO FORGE</label><select id="forge-card">${options.join('')}</select></div>
    ${fusionPanel(s)}<div class="upgrade-grid">${upgrades.join('')}</div>
    <footer class="modal-footer"><b>${forgeFeedback(s,s.gold+' GOLD AVAILABLE')}</b>${button('leave', 'RETURN TO STAR CHART →', '', 'primary')}</footer></section>`;
}

function merchant(s) {
  const shop = shopStock(s);
  return `<section class="merchant-panel parchment"><div class="eyebrow">THE OBSERVATORY EXCHANGE</div><h1>OBSERVATORY MERCHANT</h1><p class="reward-sub">A little gold. An entirely different future.</p><div class="shop-cards">${shop.cards.map((ref, i) => `<div>${cardFace(ref, i, s, true)}${button('buy-card', s.bought.includes('card-' + i) ? 'SOLD' : `BUY · ${ref.price} GOLD`, i, 'primary', s.bought.includes('card-' + i) || s.gold < ref.price)}</div>`).join('')}</div><div class="shop-extras"><article><small>RARE INSTRUMENT</small><h3>${shop.relic?.name || 'Collection complete'}</h3><p>${shop.relic?.text || 'All instruments recovered.'}</p>${button('buy-relic', '80 GOLD', '', 'secondary', !shop.relic || s.bought.includes('relic-0') || s.gold < 80)}</article><article><small>RESTORATIVE TONIC</small><h3>Recover 24 HP</h3><p>Current vitality: ${s.hp}/${s.maxHp}</p>${button('buy-heal', '25 GOLD', '', 'secondary', s.bought.includes('heal-0') || s.gold < 25 || s.hp === s.maxHp)}</article><article><small>REFINE YOUR DECK</small><h3>Remove ${cardOf(s.deck[0]).name}</h3><p>Remove your oldest card permanently.</p>${button('buy-remove', '40 GOLD', '', 'secondary', s.bought.includes('remove-0') || s.gold < 40 || s.deck.length <= 5)}</article></div><footer class="modal-footer"><b>${s.gold} GOLD AVAILABLE</b>${button('leave', 'RETURN TO STAR CHART →', '', 'primary')}</footer></section>`;
}

function ledger(s) {
  const won = s.phase === 'won';
  const { mvp, peak, bestBoss } = s.stats;
  const deck = s.deck.map(cardOf).sort((a,b) => a.type-b.type);
  const chips = deck.map(c => `<span title="${c.name}" aria-label="${c.name}" style="--ring:${RINGS[c.ring].color}">${sigil(c.type)}${c.plus ? '<b>+</b>' : ''}</span>`).join('');
  return `<section class="ledger-panel parchment"><header><div><small>${won ? 'RUN COMPLETE · ACT III BOSS DEFEATED' : 'EXPEDITION ENDED'}</small><h1>GRADE ${s.ledger.grade}</h1><h2>${won ? 'MASTER ASTRONOMER' : 'ANOTHER DAWN AWAITS'}</h2></div>
    <div class="ledger-stats"><div><b>${s.ledger.score.toLocaleString('en-US')}</b>SCORE</div><div><b>${s.ledger.floors}/45</b>FLOORS</div><div><b>${s.stats.syzygies}</b>SYZYGY CHAINS</div></div></header>
    <div class="trophies">${bossPool().map((boss,i) => `<div class="${s.stats.bosses > i ? 'won' : ''}" style="--ring:${RINGS[i].color}"><i>♛</i><div><small>ACT ${roman[i]} · ${s.stats.bosses > i ? 'DEFEATED' : 'UNBEATEN'}</small><b>${boss.name}</b></div></div>`).join('')}</div>
    <div class="build"><div><h3>FINAL DECK · ${deck.length} <small>${s.stats.forged} FORGED+</small></h3><div class="chips">${chips}</div></div><div><h3>${s.relics.length} RELICS</h3>${relicIcons(s)}</div></div>
    <div class="highlights">
      <div><b>★ MVP CARD</b><strong>${mvp ? `${mvp.name} · ${mvp.damage} DMG` : 'No direct hits'}</strong></div>
      <div><b>PEAK SYZYGY</b><strong>${peak ? `×${peak.multiplier} · ${peak.damage} DMG ALL` : 'No chains'}</strong></div>
      <div><b>${bestBoss ? 'BEST PLAY' : 'FOES DEFEATED'}</b><strong>${bestBoss ? `${bestBoss.loss} DMG TAKEN · ACT ${roman[bestBoss.act-1]} BOSS` : s.stats.kills}</strong></div>
    </div>
    <footer class="modal-footer"><span>SEED ${s.seed} · ${s.stats.cardsPlayed} CARDS PLAYED</span>${button('restart','NEW EXPEDITION <kbd>SPACE</kbd>','','primary')}</footer></section>`;
}

function collection(s) {
  if (overlay === 'map') return `<div class="collection-backdrop" role="dialog" aria-modal="true" aria-label="Star chart preview">${mapView(s, true)}</div>`;
  const list = overlay === 'codex' ? cardPool() : overlay === 'deck' ? s.deck : overlay === 'relics' ? [] : s[overlay] || [];
  return `<div class="collection-backdrop"><section class="collection-panel parchment" role="dialog" aria-modal="true" aria-label="${overlay}"><header><h1>${overlay === 'codex' ? '72-CARD CELESTIAL CODEX' : overlay.toUpperCase()} <span>${list.length || (overlay === 'relics' ? s.relics.length : '')}</span></h1>${button('close', 'CLOSE [ESC]', '', 'secondary')}</header>${overlay === 'relics' ? `<div class="relic-grid">${RELICS.map(r => `<article class="${s.relics.includes(r.id) ? 'owned' : ''}">${sigil(3)}<h3>${r.name}</h3><p>${r.text}</p><small>${s.relics.includes(r.id) ? 'ACQUIRED' : 'UNDISCOVERED'}</small></article>`).join('')}</div>` : `<div class="collection-cards">${list.map((ref, i) => `<article style="--ring:${RINGS[cardOf(ref).ring].color}"><b>${i + 1}. ${cardOf(ref).name}</b><span>${cardText(cardOf(ref)).join(' / ')}</span><small>${RINGS[cardOf(ref).ring].name} · COST ${cardOf(ref).cost}</small></article>`).join('')}${!list.length ? '<p>This pile is empty.</p>' : ''}</div>`}<p class="collection-rule">Burn ticks before intent. Ward persists; block clears next turn. Frail increases damage 25%. Focus raises card damage. Flux fuels the next Syzygy.</p></section></div>`;
}

export function toggleMap() {
  shownAct = 0;
  overlay = overlay === 'map' ? '' : 'map';
}

export function toggleDeck() {
  overlay = overlay === 'deck' ? '' : 'deck';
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
  if (fx.kind === 'syzygy') {
    slot.innerHTML = `<b>SYZYGY ×${fx.multiplier}!</b><span>+${fx.ward} WARD · +${fx.draw} DRAW</span>`;
    const rail = document.getElementById('formula');
    if (!rail.textContent.includes('READY')) {
      const next = rail.textContent;
      rail.textContent = `SYZYGY ×${fx.multiplier} · ${fx.damage} ALL!`;
      if (!frozen) setTimeout(() => { rail.textContent = next; }, 1650);
    }
  } else slot.textContent = fx.text;
  for (const hit of fx.strikes || []) {
    const point = root.querySelectorAll('.impact')[hit.index];
    if (!point) continue;
    point.innerHTML = `${hit.dealt ? `−${hit.dealt}!` : ''}${hit.burn ? `<small>BURN +${hit.burn}</small>` : ''}`;
    if (!frozen) point.classList.add('animate');
  }
}
