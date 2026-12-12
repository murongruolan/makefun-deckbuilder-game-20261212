import { cardPool, cardOf, cardText, RINGS, fusionOf, FUSE_PRICE } from './cards.js';
import { intentOf, actBoss, enemyPool, bossPool } from './enemies.js';
import { routes, ROOM_NAMES, ACT_NAMES } from './map.js';
import { RELICS, EVENTS, starForge as forgeMenu, shopStock } from './relics.js';
import { STARGAZERS, cardCost, cardPower, forecast, rewardTarget, aimPreview } from './combat.js';

export function syzygyHUD(s) {
  if (live !== s || !['reward','forge'].includes(s.phase)) materials = [];
  live = s;
  const focused = document.activeElement?.dataset?.focus;
  if (overlay && !root.querySelector('.collection-backdrop')) returnFocus = focused;
  const phase = s.phase;
  if (phase !== 'map' && overlay !== 'map') shownAct = 0;
  if (phase !== 'reward') previewPlus = true;
  root.innerHTML = (phase === 'intro' ? intro(s) : header(s) + (phase === 'combat' ? combat(s) : phase === 'map' ? mapView(s) : ['won', 'lost'].includes(phase) ? ledger(s) : roomModal(s))) + (overlay ? collection(s) : '');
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
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b || b.disabled) return;
    const { action, value } = b.dataset;
    if (action === 'collection') { overlay = value; dispatch('redraw'); }
    else if (action === 'preview') { previewPlus = !previewPlus; dispatch('redraw'); }
    else if (action === 'close') { overlay = ''; dispatch('redraw'); }
    else if (action === 'map-act') { shownAct = Number(value); dispatch('redraw'); }
    else if (action === 'sound') { muted = !muted; dispatch('sound'); }
    else if (action === 'cycle') {
      materials = socketIds(live, materials, Number(value));
      dispatch('redraw');
    }
    else if (action === 'fuse') {
      if (dispatch('fuse',value)) root.querySelector('.fusion .socket')?.focus({ preventScroll:true });
    }
    else dispatch(action, value);
  });
}

function aimCard(i) {
  root.querySelector('.aimed')?.classList.remove('aimed');
  const hint = root.querySelector('.bottom-help');
  if (hint) hint.textContent = controls;
  if (i < 0 || overlay || live.phase !== 'combat') return;
  const card = root.querySelector(`.hand [data-value="${i}"]:enabled`);
  if (!card) return;
  card.classList.add('aimed');
  const p = aimPreview(live,i);
  if (!p) return;
  hint.textContent = `${live.enemies[p.index].name.toUpperCase()}  /  ${p.damage} DMG${p.lethal ? '  /  LETHAL' : p.burn ? '  /  +' + p.burn + ' BURN' : ''}  ·  CLICK FOE TO AIM`;
}

const controls = '1–9 PLAY CARD　 /　 CLICK FOE TO AIM　 /　 M STAR CHART　 /　 D DECK　 /　 ? CODEX　 /　 ESC CLOSE';

function button(action, label, value = '', cls = '', disabled = false) {
  return `<button class="${cls}" data-action="${action}" data-value="${value}" data-focus="${action}-${value}" ${disabled ? 'disabled' : ''}>${label}</button>`;
}

function sigil(type = 0, cls = '') {
  const shapes = [
    '<circle cx="50" cy="50" r="16"/><path d="M50 8v17m0 50v17M8 50h17m50 0h17M20 20l12 12m36 36 12 12M20 80l12-12m36-36 12-12"/>',
    '<circle cx="43" cy="50" r="27"/><circle cx="60" cy="50" r="27"/><path d="M50 10v13m0 54v13"/>',
    '<path d="M14 40q18-25 36 0t36 0M14 57q18-25 36 0t36 0M14 74q18-25 36 0t36 0"/><circle cx="50" cy="19" r="5"/>',
    '<ellipse cx="50" cy="50" rx="39" ry="15" transform="rotate(-35 50 50)"/><ellipse cx="50" cy="50" rx="39" ry="15" transform="rotate(35 50 50)"/><circle cx="50" cy="50" r="8"/><path d="M50 9v10m0 62v10"/>',
    '<path d="M50 6L86 44 50 94 14 44Z M14 44H86M50 6L36 44 50 94 64 44Z"/>',
    '<path d="M14 12H86M14 88H86M24 12C24 50 76 50 76 88H24C24 50 76 50 76 12Z"/>',
    '<path d="M13 79Q24 25 85 14Q83 72 26 69L12 88M26 69L67 32M38 56L65 55"/>',
    '<path d="M50 6L60 40 94 50 60 60 50 94 40 60 6 50 40 40Z"/><circle cx="50" cy="50" r="29"/>'
  ];
  return `<svg class="sigil ${cls}" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">${shapes[type]}</svg>`;
}

function header(s) {
  const roman = ['I', 'II', 'III'][s.act - 1];
  return `<header class="topbar"><div class="brand">${sigil(3)}<div>ASTROLABE <b>GAMBIT</b><small>THE CELESTIAL DECKBUILDER</small></div></div>
    <div class="run-stat"><small>ACT ${roman}</small><strong>FLOOR ${s.floor || 1}<span>/15</span></strong></div>
    <div class="run-stat hp-stat"><small>VITALITY</small><strong>HP ${s.hp}<span>/${s.maxHp}</span></strong><i style="--fill:${s.hp / s.maxHp * 100}%"></i></div>
    <div class="run-stat gold-stat"><small>TREASURY</small><strong>${s.gold} <span>GOLD</span></strong></div>
    ${button('collection', `${relicIcons(s,8)}<b><strong>${s.relics.length}</strong> RELICS</b>`, 'relics', 'relic-button')}
    ${button('collection', `DECK ${s.deck.length} [D]`, 'deck', 'small-button')}${button('sound', muted ? 'SOUND OFF' : 'SOUND ON', '', 'small-button')}
    </header>`;
}

function portrait(i) {
  const crest = [
    'M-48 39L-22 62 0 7 22 62 48 39 29 81H-29Z',
    'M-62 22Q0 121 62 22Q55 106 0 85Q-55 106-62 22',
    'M0 23L12 65 62 33 47 62 69 53 41 94 0 84-41 94-69 53-47 62-62 33-12 65Z'
  ][i];
  const ink = ['#912e0e','#482182','#006379'][i];
  const rays = Array.from({length:36},(_,j)=>`<path transform="rotate(${j*10})" d="M0 83V${j%3?91:107}"/>`).join('');
  return `<svg viewBox="-185 0 370 223" aria-hidden="true">
    <defs><linearGradient id="robe${i}" x2="25%" y2="95%"><stop stop-color="currentColor"/><stop offset=".42" stop-color="${ink}"/><stop offset="1" stop-color="#090f29"/></linearGradient></defs>
    <g stroke="currentColor" fill="none" transform="translate(0 112)"><circle r="96"/><circle r="82" stroke-width="3"/>${rays}
    <ellipse rx="173" ry="38" transform="rotate(-17)"/><ellipse rx="173" ry="38" transform="rotate(17)"/></g>
    <g stroke="#ffe49c" stroke-width="2" fill="url(#robe${i})">
    <path d="M-133 224L-104 165-48 143Q-70 68 0 38Q70 68 48 143L104 165 133 224"/>
    <path d="${crest}"/><path d="M-40 109L0 68 40 109 29 143 0 163-29 143Z" fill="#080d22"/>
    <path d="${[
      'M-68 224L-89 120 0 169 89 120 68 224M-115 221L-126 156 0 203 126 156 115 221',
      'M-73 223Q-60 158-105 96Q0 232 105 96Q60 158 73 223M-125 210Q-90 126 0 188Q90 126 125 210',
      'M-75 224Q-132 181-105 113Q-99 181 0 160Q99 181 105 113Q132 181 75 224M-87 219Q-140 196-141 155Q-116 205 0 179Q116 205 141 155Q140 196 87 219'
    ][i]}"/>
    <path d="M-42 224L-53 159 0 188 53 159 42 224M0 67L11 85 0 99-11 85Z"/>
    <circle cy="183" r="22" fill="#151936"/>
    <path fill="currentColor" d="M0 155L7 177 20 183 7 189 0 211-7 189-20 183-7 177ZM-26 108L-7 114-11 119-23 116ZM26 108L7 114 11 119 23 116Z"/>
    </g></svg>`;
}

export function scopeLine() {
  const n = cardPool().length;
  return `${STARGAZERS.length} STARGAZERS · ${n} CARDS (+${n} UPGRADES) · ${enemyPool().length} FOES · ${bossPool().length} TWO-PHASE BOSSES · ${RELICS.length} RELICS · ${EVENTS.length} EVENTS`;
}

function intro(s) {
  const choices = STARGAZERS.map(({id,hp,role,deck,relic},i)=>{
    const cards = deck.map(cardOf), r = RELICS.find(r=>r.id===relic);
    const mix = RINGS.map((ring,j)=>`<b style="color:${ring.color}">${ring.name} ${cards.filter(c=>c.ring===j).length}</b>`);
    return `<button class="gazer" data-action="choose" data-value="${i}" data-focus="choose-${i}" aria-pressed="${s.stargazer===id}" style="--hue:${RINGS[i].color}">
      <kbd>${i+1}</kbd>${portrait(i)}<strong>${id.toUpperCase()}</strong>${role}
      <span class="kit"><b>${hp} HP</b> · ${deck.length} CARDS</span>
      <span class="mix">${mix.join('')}</span>${cards[0].name} · ${cards.at(i?1:-1).name}
      <span class="starter">${relicIcons({relics:[relic]})}<span><b>${r.name}</b>${r.text}</span></span></button>`;
  });
  return `<section class="observatory"><div>ASTROLABE GAMBIT　 /　 ${s.map.length} ACTS × ${s.map[0].length} FLOORS　 /　 CONSTELLATION FUSION</div>
    <h1>CHOOSE YOUR STARGAZER</h1>
    <p>${scopeLine()}</p>
    <div class="roster">${choices.join('')}</div>
    ${button('start','EMBARK EXPEDITION <kbd>SPACE</kbd>','','primary')}
    ${s.canResume ? button('resume','RESUME EXPEDITION','','secondary') : ''}</section>`;
}

function combat(s) {
  const i=STARGAZERS.findIndex(g=>g.id===s.stargazer);
  const { loss, combo } = s.enemies.some(e => e.hp > 0) ? forecast(s) : { loss: 0 };
  const flags = ['focus','flux','frail','burn','jam'].filter(k => s[k]).map(k => `${k.toUpperCase()} ${s[k]}`);
  const lit = s.rings.map(r => r.some(t => !t.slot));
  const sockets = s.rings.map(r => r.filter(t => !t.spent).length);
  const rule = ['×2 DMG', 'ALL +2', '+4 BLK'];
  const ready = combo ? `SYZYGY ×${combo.multiplier} READY · ${combo.damage} ALL` : s.jam ? 'JAM · NEXT TICK LOST' : 'ALIGN 2+ FOR SYZYGY';
  const pile = (key, count) => button('collection', `<i></i>${key.toUpperCase()} <b>${count}</b>`, key, 'pile-button');
  const boss = s.enemies.find(e => e.corona);
  return `<section class="combat-scene ${boss ? 'corona' : ''}" aria-label="Combat"><div class="battle-caption">TURN ${s.turn} <span> / </span> ${s.roomType === 'boss' ? 'ACT BOSS' : 'YOUR MOVE'}</div>
    ${boss ? `<h2 class="crest">ACT ${roman[s.act-1]} BOSS · ${boss.name} — PHASE II: ${boss.corona}</h2>` : ''}
    <div class="enemy-strip">${s.enemies.map((e, i) => enemyBadge(e, i, s)).join('')}</div>
    <div class="combat-message" id="combat-message"><b>Align the rings</b><span>Two or more tokens on gold</span></div>
    <div class="player-status"><span style="color:${RINGS[i].color}">${s.stargazer} · ${STARGAZERS[i].role}</span><b>HP ${s.hp}/${s.maxHp}</b><strong>${s.block} BLK</strong><strong>${s.ward} WARD</strong>${flags.length ? `<small>${flags.join(' · ')}</small>` : ''}</div>
    ${button('map-peek', `<span>ROAD AHEAD <kbd>M</kbd></span>${miniChart(s)}`, '', 'road')}
    <aside class="dial"><b>ROTATE <span>1 ENERGY</span></b><div class="turn-keys">${['Zenith','Eclipse','Tide','All rings'].map((name,i) => button('rotate', `<kbd>${'QWAS'[i]}</kbd>${name}`,i,'',!s.energy)).join('')}</div>
      <div class="bearing"><b>SOCKET <span>${(6-s.bearing)%6} TO GOLD</span></b><div>${Array.from({length:6},(_,i) => button('bearing', i+1, i, s.bearing === i ? 'active' : '')).join('')}</div></div></aside>
    <div class="syzygy-rail"><b>MERIDIAN</b>${RINGS.map((r,i) => `<i>${i ? '+' : '›'}</i><span class="${lit[i] ? 'lit' : ''}" title="${sockets[i]} charged tokens · ${r.rule}">${r.name} ${rule[i]}</span>`).join('')}<i>→</i><strong id="formula">${ready}</strong></div>
    <div class="hand-zone"><div class="energy-column"><div class="energy-orb"><strong>${s.energy}<span>/${s.maxEnergy}</span></strong><small>ENERGY</small></div>${pile('draw',s.draw.length)}</div>
    <div class="hand" style="--count:${Math.max(5, s.hand.length)}">${s.hand.map((c, i) => cardFace(c, i, s)).join('')}${s.hand.length === 0 ? '<div class="empty-hand">The sky is quiet.<br>End your turn to draw.</div>' : ''}</div>
    <div class="turn-column"><div class="forecast ${loss ? 'danger' : ''}">TAKE ${loss} DMG<small>${s.block} BLK + ${s.ward} WARD</small></div>${button('end', 'END TURN <kbd>E</kbd>', '', 'primary end-turn')}${pile('discard',s.discard.length)}</div></div>
    <div class="bottom-help">${controls}</div></section>`;
}

function enemyBadge(e, i, s) {
  const p = intentOf(e);
  if (e.phase === 2 && s.act === 3 && p.kind === 'multi') p.label = 'SOLAR JUDGMENT · ' + p.label;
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
  if (ref.echo) detail.push('Echo');
  const bonus = !c.damage && c.ring !== 2 ? c.tag.toUpperCase() : ['×2 DMG','+2 DMG','+4 BLK'][c.ring];
  const tag = c.type === 3 ? 'SYZYGY' : r.name;
  const trait = c.tag === 'chain' ? 'SYZYGY' : c.tag.toUpperCase();
  return `<button class="game-card ${draft ? 'draft-card' : ''} ${power.lit ? 'charged' : ''}" style="--ring:${r.color};--len:${main.length}" data-action="${action}" data-value="${index}" data-focus="${action}-${index}" ${disabled ? 'disabled' : ''} title="${c.name} · ${r.rule} · ${text.join(' / ')}${c.exhaust ? ' / Exhaust' : ''}">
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
  if (s.floor === 15) return `<div class="crown-node">YOU<i>♛</i>ACT ${roman[s.act-1]} BOSS</div>`;
  const rows = s.map[s.act-1];
  const current = rows[s.floor-1]?.[s.lane];
  if (!current) return constellation(s,rows.slice(0,3),true,false);
  const layers = [[current]];
  for (const row of rows.slice(s.floor,s.floor+3)) layers.push(row.filter(n => layers.at(-1).some(p => p.next.includes(n.id))));
  return constellation(s,layers,true,false);
}

function relicIcons(s, limit = 50) {
  return `<span class="medals">${s.relics.slice(0,limit).map(id => {
    const i = RELICS.findIndex(r => r.id === id), relic = RELICS[i];
    const mark = {0:3,1:0,2:1,3:2,6:6,8:4,12:0,13:2,17:7,21:5,26:7}[i] ?? i%8;
    return `<span title="${relic.name}: ${relic.text}" aria-label="${relic.name}" style="--ring:${RINGS[i>0 && i<4 ? mark : i%3].color}">${sigil(mark)}</span>`;
  }).join('')}</span>`;
}

function mapView(s, preview = false) {
  const act = shownAct || s.act, boss = actBoss(s,act);
  const options = routes(s), rows = s.map[act-1];
  const counts = RINGS.map((r,i) => s.deck.filter(c => cardOf(c).ring === i).length);
  const chart = constellation(s,rows,false,!preview);
  return `<section class="star-chart"><div class="sky"><div class="chart-top"><h1>STAR CHART</h1><div class="act-tabs">${roman.map((v,i) => button('map-act','ACT '+v,i+1,act === i+1 ? 'active' : '')).join('')}</div></div>
    <div class="chart-subtitle">${ACT_NAMES[act-1]} <span>${act === s.act ? 'GOLD · YOUR PATH　 CYAN · NEXT' : 'ACT PREVIEW'}</span></div>${chart}
    <div class="map-legend">${Object.entries(rooms).map(([k,[icon,color]]) => `<span><i style="color:${color}">${icon}</i>${ROOM_NAMES[k].replace('ASTRAL ','')}</span>`).join('')}</div>
    <div class="boss-preview"><i>♛</i><div><small>ACT ${roman[act-1]} BOSS</small><strong>${boss.name.toUpperCase()}</strong></div><b>${boss.hp} HP</b></div></div>
    <aside class="run-ledger"><h2>Celestial Run Ledger</h2><div class="vitals"><b>${s.hp}/${s.maxHp} HP</b><b>${s.gold} GOLD</b></div><h3>${s.relics.length} RELICS</h3>${relicIcons(s)}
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
  return `<section class="event-panel parchment"><div class="eyebrow">ASTRAL EVENT / ${s.eventIndex + 1} OF ${EVENTS.length}</div>${sigil(3)}<h1>${event.name}</h1><p>${event.story}</p><div class="event-choices">${event.choices.map((c, i) => button('event', c.label, i, 'secondary', s.gold + (c.gold || 0) < 0 || c.offer && !s.relics.includes(c.offer))).join('')}</div></section>`;
}

// Normalize stale UIDs after a purchase, then rotate only the requested socket.
export function socketIds(s, ids, cycle) {
  function pick(i, list, fallback = list[0]) {
    if (!list.length) return;
    const current = list.find(c => c.uid === ids[i]) || fallback;
    return cycle === i ? list[(list.indexOf(current)+1)%list.length] : current;
  }
  const pool = s.deck.filter(c => !cardOf(c).fused);
  const a = pick(0,pool);
  const b = pick(1,pool.filter(c => fusionOf(a,c)));
  const etch = pick(2,s.deck.filter(c => !c.plus),rewardTarget(s));
  return [a?.uid,b?.uid,etch?.uid];
}

function altars(s) {
  materials = socketIds(s, materials);
  const refs = materials.map(uid => s.deck.find(c => c.uid === uid));
  const product = fusionOf(refs[0],refs[1]);
  function tile(i) {
    const ref = refs[i], c = cardOf(ref);
    const desc = i === 2 ? ` → ${c.name}+<small>${forgeDelta(ref).join(' · ')}</small>` : '';
    return `<button class="socket" data-action="cycle" data-value="${i}" data-focus="cycle-${i}" data-uid="${ref.uid}" style="--ring:${RINGS[c.ring].color}" title="Cycle deck card #${s.deck.indexOf(ref)+1}">${sigil(c.ring)}<span>${c.name}${desc}</span></button>`;
  }
  const used = s.upgrades.includes('star-etch');
  const etched = s.deck.find(c => c.uid === s.etched);
  const chip = used && s.phase === 'reward' ? (etched ? cardOf(etched).name : 'Etch installed') : refs[2] ? tile(2) : 'All forged';
  const smith = `<div class="forge-reward"><h3>STAR FORGE ANVIL</h3>${chip}
    ${s.phase === 'reward' ? button('upgrade',used ? 'FORGED' : 'FORGE · 35 G','star-etch','primary',!refs[2] || s.gold < 35 || used) : ''}</div>`;
  const combination = product && s.deck.length > 5 ? `
    <div class="ingredients">${tile(0)}<b>+</b>${tile(1)}</div>
    <div class="result" aria-live="polite">✦ ${product.name} <small>${cardText(product).slice(0,-1).join(' + ').replace('DMG ALL','ALL')}</small></div>
    ${button('fuse',`FUSE · ${FUSE_PRICE} G`,materials.slice(0,2).join(':'),'primary',s.gold < FUSE_PRICE)}` : 'Requires two different rings and at least six cards.';
  return `${smith}<div class="fusion"><h3>2 → 1 · CONSTELLATION FUSION</h3>${combination}</div>`;
}

function forgeFeedback(s, fallback) {
  const receipt = s.fx.at(-1);
  return receipt?.fusion ? `${cardOf(receipt.fusion).name.toUpperCase()} FUSED · VIEW DECK [D]` : fallback;
}

function reward(s) {
  const r = RELICS.find(r => r.id === s.rewardRelic);
  return `<section class="reward-panel sanctum"><div class="reward-title"><h1>VICTORY REWARD &amp; STAR FORGE</h1><button data-action="preview" aria-pressed="${previewPlus}">+FORGE PREVIEW ${previewPlus ? 'ON' : 'OFF'}</button></div>
    <div class="draft-grid">${s.draft.map((c, i) => cardFace(c, i, s, true)).join('')}</div>
    <div class="altars"><div class="relic-reward"><h3>RELIC ALTAR</h3>
    ${r ? `<div>${relicIcons({relics:[r.id]})}<b>${r.name}</b></div><p>${r.text}</p>` : 'All instruments recovered'}
    ${button('relic',s.relicTaken ? 'CLAIMED' : 'CLAIM','','primary',s.relicTaken || !r)}</div>${altars(s)}</div>
    <footer class="modal-footer"><span>${forgeFeedback(s,s.rewardTaken ? 'CARD ADDED TO DECK' : 'DRAFT ONE OR SKIP · CLICK SOCKETS TO CYCLE')}</span>${button('leave', s.roomType === 'boss' && s.act === 3 ? 'COMPLETE EXPEDITION' : 'CHART NEXT ROOM →', '', 'primary')}</footer></section>`;
}

function forge(s) {
  const n = s.deck.filter(c => !c.plus).length;
  const upgrades = forgeMenu(s).map(u => `<article><div class="upgrade-icon">${sigil(u.key === 'card' ? 0 : 3)}</div><h3>${u.name}</h3><p>${u.text}</p>${button('upgrade', u.owned ? 'INSTALLED' : `${u.cost} GOLD`, u.id, 'secondary', u.owned || !u.affordable || (u.key === 'card' && n < u.value))}</article>`);
  return `<section class="forge-panel sanctum"><div class="altars"><h1>STAR<br>FORGE</h1>${altars(s)}</div><div class="upgrade-grid">${upgrades.join('')}</div>
    <footer class="modal-footer"><b>${forgeFeedback(s,s.gold+' GOLD · CLICK SOCKETS TO CYCLE')}</b>${button('leave', 'RETURN TO STAR CHART →', '', 'primary')}</footer></section>`;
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
    <div class="trophies">${roman.map((act,i) => `<div class="${s.stats.bosses > i ? 'won' : ''}" style="--ring:${RINGS[i].color}"><i>♛</i><div><small>ACT ${act} · ${s.stats.bosses > i ? 'DEFEATED' : 'UNBEATEN'}</small><b>${actBoss(s,i+1).name}</b></div></div>`).join('')}</div>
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
  const relics = overlay === 'relics';
  const title = overlay === 'codex' ? 'CELESTIAL CODEX' : overlay.toUpperCase();
  const tiles = relics ? RELICS.map(r => {
    const owned = s.relics.includes(r.id);
    return `<article class="${owned ? 'owned' : ''}">${sigil(3)}<h3>${r.name}</h3><p>${r.text}</p><small>${owned ? 'ACQUIRED' : 'UNDISCOVERED'}</small></article>`;
  }) : list.map((ref,i) => {
    const c = cardOf(ref);
    return `<article style="--ring:${RINGS[c.ring].color}"><b>${i+1}. ${c.name}</b><span>${cardText(c).join(' / ')}</span>
      <small>${RINGS[c.ring].name} · COST ${c.cost}${ref.echo ? ' · TEMPORARY ECHO' : ''}</small></article>`;
  });
  return `<div class="collection-backdrop"><section class="collection-panel parchment" role="dialog" aria-modal="true" aria-label="${overlay}">
    <header><h1>${title} <span>${relics ? s.relics.length : list.length}</span></h1>${button('close','CLOSE [ESC]','','secondary')}</header>
    <div class="${relics ? 'relic-grid' : 'collection-cards'}">${tiles.join('') || '<p>This pile is empty.</p>'}</div>
    <p class="collection-rule">Burn ticks before intent. Ward persists; block clears next turn. Frail increases damage 25%. Focus raises card damage. Flux fuels the next Syzygy.</p></section></div>`;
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
