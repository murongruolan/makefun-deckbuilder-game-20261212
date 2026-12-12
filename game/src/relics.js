import { cardPool } from './cards.js';

export function starForge(s) {
  return FORGE.map(u => ({ ...u, owned: s.upgrades.includes(u.id), affordable: s.gold >= u.cost }));
}

export const RELICS = [
  { id: 'brass-sextant', name: 'Brass Sextant', text: 'Syzygy deals +6 damage.', key: 'combo', value: 6 },
  { id: 'sun-heart', name: 'Sun Heart', text: 'Solar hits deal +2 damage.', key: 'solar', value: 2 },
  { id: 'moon-thread', name: 'Moon Thread', text: 'Chain hits deal +2 damage.', key: 'chain', value: 2 },
  { id: 'tidal-pearl', name: 'Tidal Pearl', text: 'Tide cards grant +3 block.', key: 'tide', value: 3 },
  { id: 'copper-lung', name: 'Copper Lung', text: '+1 opening energy.', key: 'openingEnergy', value: 1 },
  { id: 'ivory-lens', name: 'Ivory Lens', text: '+1 opening draw.', key: 'openingDraw', value: 1 },
  { id: 'ember-quill', name: 'Ember Quill', text: 'Applied Burn +1.', key: 'burn', value: 1 },
  { id: 'ward-keel', name: 'Ward Keel', text: 'Start combat with 8 Ward.', key: 'startWard', value: 8 },
  { id: 'golden-shell', name: 'Golden Shell', text: 'Start combat with 10 block.', key: 'startBlock', value: 10 },
  { id: 'pocket-star', name: 'Pocket Star', text: '+1 Focus at combat start.', key: 'startFocus', value: 1 },
  { id: 'flux-coil', name: 'Flux Coil', text: '+2 Flux at combat start.', key: 'startFlux', value: 2 },
  { id: 'gilded-purse', name: 'Gilded Purse', text: 'Win rewards +12 gold.', key: 'rewardGold', value: 12 },
  { id: 'living-brass', name: 'Living Brass', text: 'Recover 4 HP after combat.', key: 'healWin', value: 4 },
  { id: 'anchor-rune', name: 'Anchor Rune', text: 'Gain 3 block every turn.', key: 'turnBlock', value: 3 },
  { id: 'glass-ephemeris', name: 'Glass Ephemeris', text: 'Draw 1 more card each turn.', key: 'turnDraw', value: 1 },
  { id: 'solar-crown', name: 'Solar Crown', text: 'Syzygy gains +6 Ward.', key: 'comboWard', value: 6 },
  { id: 'eclipse-crown', name: 'Eclipse Crown', text: 'Syzygy draws +1 card.', key: 'comboDraw', value: 1 },
  { id: 'ferryman-token', name: 'Ferryman Token', text: 'Raise max HP by 8.', key: 'maxHp', value: 8 },
  { id: 'hollow-sun', name: 'Hollow Sun', text: '+3 damage, -1 opening block.', key: 'damage', value: 3 },
  { id: 'sea-clock', name: 'Sea Clock', text: '+2 block from all cards.', key: 'block', value: 2 },
  { id: 'prism-feather', name: 'Prism Feather', text: 'First card each turn costs 1 less.', key: 'discount', value: 1 },
  { id: 'amber-hour', name: 'Amber Hour', text: '+1 energy each turn.', key: 'energy', value: 1 },
  { id: 'silver-nadir', name: 'Silver Nadir', text: '+2 Focus on each Syzygy.', key: 'comboFocus', value: 2 },
  { id: 'clockwork-root', name: 'Clockwork Root', text: 'Recover 2 HP each turn.', key: 'turnHeal', value: 2 },
  { id: 'thorn-of-light', name: 'Thorn of Light', text: 'Frail applied lasts +1 turn.', key: 'frail', value: 1 },
  { id: 'aurora-vial', name: 'Aurora Vial', text: 'Gain 4 Ward each turn.', key: 'turnWard', value: 4 },
  { id: 'brass-mnemonic', name: 'Brass Mnemonic', text: '+2 hand limit. Copy 5 opening cards into discard as temporary echoes.', key: 'handLimit', value: 2 },
  { id: 'world-axis', name: 'World Axis', text: 'Syzygy +10 damage and +1 draw.', key: 'combo', value: 10, extra: ['comboDraw', 1] }
];

export const FORGE = [
  { id: 'star-etch', name: 'Star Etch', text: 'Forge a card into its + version.', cost: 35, key: 'card', value: 1 },
  { id: 'twin-etch', name: 'Twin Etch', text: 'Forge two unupgraded cards.', cost: 65, key: 'card', value: 2 },
  { id: 'solar-temper', name: 'Solar Temper', text: 'Solar damage +2 for this run.', cost: 55, key: 'solar', value: 2 },
  { id: 'chain-cut', name: 'Chain Cut', text: 'Eclipse damage +2.', cost: 55, key: 'chain', value: 2 },
  { id: 'tide-laminate', name: 'Tide Laminate', text: 'Tide block +3.', cost: 45, key: 'tide', value: 3 },
  { id: 'meridian-tune', name: 'Meridian Tune', text: 'Syzygy damage +8.', cost: 70, key: 'combo', value: 8 },
  { id: 'ward-plating', name: 'Ward Plating', text: 'Start with 10 Ward.', cost: 50, key: 'startWard', value: 10 },
  { id: 'focus-lens', name: 'Focus Lens', text: 'Start with 2 Focus.', cost: 65, key: 'startFocus', value: 2 },
  { id: 'flux-bearing', name: 'Flux Bearing', text: 'Start with 3 Flux.', cost: 40, key: 'startFlux', value: 3 },
  { id: 'deep-reserve', name: 'Deep Reserve', text: 'Max HP +12. Recover 12 HP.', cost: 60, key: 'maxHp', value: 12 },
  { id: 'wound-seal', name: 'Wound Seal', text: 'Recover 24 HP.', cost: 30, key: 'heal', value: 24 },
  { id: 'opening-spring', name: 'Opening Spring', text: 'Opening energy +1.', cost: 60, key: 'openingEnergy', value: 1 },
  { id: 'extra-leaf', name: 'Extra Leaf', text: 'Draw +1 each turn.', cost: 85, key: 'turnDraw', value: 1 },
  { id: 'solar-fuel', name: 'Solar Fuel', text: 'Applied Burn +2.', cost: 50, key: 'burn', value: 2 },
  { id: 'conjunction-seal', name: 'Conjunction Seal', text: 'Syzygy Ward +8.', cost: 50, key: 'comboWard', value: 8 },
  { id: 'enduring-keel', name: 'Enduring Keel', text: 'Gain 4 block each turn.', cost: 60, key: 'turnBlock', value: 4 }
];

export const EVENTS = [
  { name: 'The Brass Orchard', story: 'A mechanical tree bears a single luminous fruit.', choices: [{ label: 'Harvest: +8 max HP', hp: 8 }, { label: 'Sell the fruit: +35 gold', gold: 35 }] },
  { name: 'Letters from Tomorrow', story: 'Your own handwriting marks a chart you have not drawn.', choices: [{ label: 'Study it: forge a card', forge: 1 }, { label: 'Burn it: heal 16 HP', heal: 16 }] },
  { name: 'The Tidal Archive', story: 'A drowned observatory remembers every star.', choices: [{ label: 'Retrieve Tidal Aegis', card: 'tidal-aegis' }, { label: 'Recover the purse: +40 gold', gold: 40 }] },
  { name: 'The Unwound Bell', story: 'Its last note waits inside a copper spring.', choices: [{ label: 'Rewind: heal 20 HP', heal: 20 }, { label: 'Keep its heart: relic, lose 8 HP', relic: true, hurt: 8 }] },
  { name: 'A Second Shadow', story: 'Your shadow offers a bargain written in moonlight.', choices: [{ label: 'Accept Eclipse Prism', card: 'eclipse-prism' }, { label: 'Trade Brass Sextant for +4 max HP', offer:'brass-sextant', hp:4 }] },
  { name: 'The Ivory Cartographer', story: 'A stranger charts the spaces between your choices.', choices: [{ label: 'Study: 20 gold, forge 2', gold: -20, forge: 2 }, { label: 'Share supper: heal 12 HP', heal: 12 }] },
  { name: 'The Sleeping Furnace', story: 'A sun no larger than a coin glows in its mouth.', choices: [{ label: 'Temper a card', forge: 1 }, { label: 'Take Solar Flare', card: 'solar-flare' }] },
  { name: 'The Lost Meridian', story: 'The road bends toward a star that should not exist.', choices: [{ label: 'Follow: relic, lose 12 HP', relic: true, hurt: 12 }, { label: 'Stay the course: +25 gold', gold: 25 }] },
  { name: 'Constellation Well', story: 'Your reflection wears a crown of brass.', choices: [{ label: 'Drink: +6 max HP', hp: 6 }, { label: 'Make a wish: heal 18 HP', heal: 18 }] },
  { name: 'The Gearwright', story: 'An old automaton holds out two open hands.', choices: [{ label: 'Left: Orbit Shift+', card: 'orbit-shift+' }, { label: 'Right: forge a card', forge: 1 }] },
  { name: 'Moon Market Afterglow', story: 'One last stall remains beneath the closing dome.', choices: [{ label: 'Spend 30 gold: random relic', gold: -30, relic: true }, { label: 'Find loose change: +20 gold', gold: 20 }] },
  { name: 'The Quiet Syzygy', story: 'Three wandering lights pause in perfect alignment.', choices: [{ label: 'Remember: Three Body', card: 'three-body' }, { label: 'Rest: heal 22 HP', heal: 22 }] }
];

export function modifiers(s) {
  const result = {};
  for (const r of RELICS.filter(r => s.relics.includes(r.id))) {
    result[r.key] = (result[r.key] || 0) + r.value;
    if (r.extra) result[r.extra[0]] = (result[r.extra[0]] || 0) + r.extra[1];
  }
  for (const u of FORGE.filter(u => s.upgrades.includes(u.id))) {
    if (!['card', 'heal', 'maxHp'].includes(u.key)) result[u.key] = (result[u.key] || 0) + u.value;
  }
  return result;
}

export function draftCards(s) {
  const pool = cardPool();
  const start = (s.seed + s.act * 19 + s.floor * 7) % pool.length;
  return [0, 23, 46].map((n, i) => ({ id: pool[(start + n) % pool.length].id, plus: s.roomType === 'elite' && i === 0 }));
}

export function shopStock(s) {
  return { cards: draftCards(s).map((c, i) => ({ ...c, price: [35, 45, 50][i] })),
    relic: RELICS.find(r => !s.relics.includes(r.id)), relicPrice: 80, healPrice: 25, removePrice: 40 };
}
