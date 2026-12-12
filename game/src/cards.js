export function orbitCards() {
  return CARDS.map(c => ({ ...c }));
}

export { orbitCards as cardPool };

export function fusionOf(a,b){
  if (!a || !b) return null;
  const x = cardOf(a), y = cardOf(b);
  if (x.fused || y.fused || x.ring === y.ring) return null;
  return cardOf(FUSIONS.find(f => f.orbits.includes(x.ring) && f.orbits.includes(y.ring)));
}

// These finished constellations are crafted, never rolled in a draft or shop.
export const FUSIONS = [
  { id:'solar-eclipse', name:'Solar Eclipse+', orbits:[0,1], ring:1, damage:24, burn:3, all:true },
  { id:'dawn-tide', name:'Dawn Tide+', orbits:[0,2], ring:0, damage:10, block:14, draw:1 },
  { id:'lunar-veil', name:'Lunar Veil+', orbits:[1,2], ring:2, damage:14, all:true, block:12 }
].map(c => ({ ...c, cost:2, type:c.ring, tag:'syzygy', fused:true, plus:true }));
export const FUSE_PRICE = 40;

// Authored effect vectors: no runtime content generation or external assets.
const SOLAR = [
  ['strike', 'Strike', 1, { damage: 4 }, 'keystone'],
  ['solar-flare', 'Solar Flare', 1, { damage: 7, burn: 2 }, 'burn'],
  ['sunlance', 'Sunlance', 2, { damage: 12 }, 'pierce'],
  ['cinder-script', 'Cinder Script', 0, { damage: 2, burn: 3, exhaust: true }, 'burn'],
  ['dawn-hammer', 'Dawn Hammer', 2, { damage: 9, frail: 2 }, 'frail'],
  ['heliostat', 'Heliostat', 1, { damage: 5, focus: 1 }, 'focus'],
  ['saffron-comet', 'Saffron Comet', 1, { damage: 6, draw: 1 }, 'draw'],
  ['sunspot', 'Sunspot', 0, { burn: 4 }, 'burn'],
  ['crown-of-noon', 'Crown of Noon', 2, { damage: 8, ward: 7 }, 'ward'],
  ['ember-orbit', 'Ember Orbit', 1, { damage: 4, rotate: 1 }, 'shift'],
  ['golden-ratio', 'Golden Ratio', 1, { damage: 3, energy: 1, exhaust: true }, 'energy'],
  ['phoenix-dial', 'Phoenix Dial', 2, { damage: 8, heal: 4, exhaust: true }, 'heal'],
  ['coronal-arc', 'Coronal Arc', 2, { damage: 7, all: true, burn: 1 }, 'chain'],
  ['ignition', 'Ignition', 1, { damage: 2, burn: 6 }, 'burn'],
  ['redshift', 'Redshift', 1, { damage: 5, flux: 2 }, 'flux'],
  ['zenith-oath', 'Zenith Oath', 2, { damage: 10, focus: 2, exhaust: true }, 'focus'],
  ['daybreak', 'Daybreak', 0, { damage: 3, block: 3 }, 'ward'],
  ['supernova-seal', 'Supernova Seal', 3, { damage: 16, burn: 4, exhaust: true }, 'burn']
];
const ECLIPSE = [
  ['eclipse-prism', 'Eclipse Prism', 1, { damage: 6 }, 'chain'],
  ['umbra-fork', 'Umbra Fork', 1, { damage: 4, frail: 1 }, 'frail'],
  ['binary-star', 'Binary Star', 2, { damage: 5, hits: 2 }, 'multi'],
  ['black-glass', 'Black Glass', 1, { damage: 3, block: 6 }, 'ward'],
  ['shadow-tithe', 'Shadow Tithe', 0, { damage: 2, gold: 4, exhaust: true }, 'gold'],
  ['night-bloom', 'Night Bloom', 1, { burn: 4, draw: 1 }, 'burn'],
  ['parallax', 'Parallax', 1, { damage: 4, rotate: 1 }, 'shift'],
  ['moonfracture', 'Moonfracture', 2, { damage: 10, frail: 2 }, 'frail'],
  ['velvet-void', 'Velvet Void', 2, { damage: 8, ward: 6 }, 'ward'],
  ['penumbra', 'Penumbra', 0, { damage: 3, exhaust: true }, 'chain'],
  ['silhouette', 'Silhouette', 1, { damage: 2, focus: 2 }, 'focus'],
  ['mirror-moon', 'Mirror Moon', 2, { damage: 6, draw: 2 }, 'draw'],
  ['gravity-knot', 'Gravity Knot', 1, { damage: 5, flux: 1 }, 'flux'],
  ['dark-matter', 'Dark Matter', 3, { damage: 15, exhaust: true }, 'chain'],
  ['umbra-choir', 'Umbra Choir', 2, { damage: 3, hits: 3 }, 'multi'],
  ['event-horizon', 'Event Horizon', 2, { damage: 7, burn: 3 }, 'burn'],
  ['midnight-link', 'Midnight Link', 1, { damage: 3, energy: 1, exhaust: true }, 'energy'],
  ['occultation', 'Occultation', 1, { frail: 3, block: 8 }, 'frail']
];
const TIDAL = [
  ['guard', 'Guard', 1, { block: 6 }, 'ward'],
  ['tidal-aegis', 'Tidal Aegis', 1, { block: 12, draw: 1 }, 'draw'],
  ['pearl-bastion', 'Chrono Aegis', 2, { block: 18 }, 'ward'],
  ['neap-tide', 'Neap Tide', 0, { block: 3 }, 'ward'],
  ['undertow', 'Undertow', 1, { block: 5, damage: 6 }, 'chain'],
  ['salt-compass', 'Salt Compass', 1, { block: 4, rotate: 1 }, 'shift'],
  ['lunar-harbor', 'Lunar Harbor', 2, { block: 10, ward: 8 }, 'ward'],
  ['foam-script', 'Foam Script', 0, { draw: 2, exhaust: true }, 'draw'],
  ['blue-hour', 'Blue Hour', 1, { block: 5, focus: 1 }, 'focus'],
  ['spring-tide', 'Nova Tide', 2, { block: 12, draw: 2 }, 'draw'],
  ['coral-lock', 'Coral Lock', 1, { block: 9, frail: 1 }, 'frail'],
  ['ocean-memory', 'Ocean Memory', 1, { block: 4, recover: 1, exhaust: true }, 'recover'],
  ['seabed-vault', 'Seabed Vault', 2, { block: 14, gold: 8, exhaust: true }, 'gold'],
  ['rain-on-brass', 'Rain on Brass', 1, { block: 7, burn: 2 }, 'burn'],
  ['tideglass', 'Tideglass', 1, { block: 8, flux: 2 }, 'flux'],
  ['stillwater', 'Stillwater', 0, { ward: 5, exhaust: true }, 'ward'],
  ['abyssal-veil', 'Abyssal Veil', 3, { block: 28, ward: 4 }, 'ward'],
  ['returning-wave', 'Returning Wave', 2, { block: 10, heal: 5, exhaust: true }, 'heal']
];
const ASTROLABE = [
  ['orbit-shift', 'Orbit Shift', 1, { rotate: 1, draw: 1 }, 'shift'],
  ['brass-pivot', 'Brass Pivot', 0, { rotate: 1, exhaust: true }, 'shift'],
  ['retrograde', 'Retrograde', 1, { rotate: -1, block: 5 }, 'shift'],
  ['grand-conjunction', 'Grand Conjunction', 2, { rotate: 2, focus: 1 }, 'shift'],
  ['meridian-key', 'Meridian Key', 1, { align: true, exhaust: true }, 'syzygy'],
  ['star-index', 'Star Index', 0, { draw: 2, exhaust: true }, 'draw'],
  ['copper-spring', 'Copper Spring', 0, { energy: 1, exhaust: true }, 'energy'],
  ['orrery-heart', 'Orrery Heart', 2, { focus: 3, block: 5 }, 'focus'],
  ['flux-capstan', 'Flux Capstan', 1, { flux: 3, draw: 1 }, 'flux'],
  ['chart-the-deep', 'Chart the Deep', 1, { draw: 3 }, 'draw'],
  ['gear-echo', 'Gear Echo', 1, { recover: 2, exhaust: true }, 'recover'],
  ['brass-repair', 'Brass Repair', 1, { heal: 6, exhaust: true }, 'heal'],
  ['celestial-tax', 'Celestial Tax', 1, { gold: 12, block: 4, exhaust: true }, 'gold'],
  ['sidereal-step', 'Sidereal Step', 1, { rotate: 1, damage: 5 }, 'shift'],
  ['axial-ward', 'Axial Ward', 1, { ward: 10 }, 'ward'],
  ['three-body', 'Three Body', 2, { seed: true, exhaust: true }, 'syzygy'],
  ['clockmaker', 'Clockmaker', 2, { rotate: 3, energy: 1, exhaust: true }, 'shift'],
  ['astral-reckoning', 'Astral Surge', 3, { damage: 24, all: true, rotate: 1, exhaust: true }, 'syzygy']
];
const CARDS = [SOLAR, ECLIPSE, TIDAL, ASTROLABE].flatMap((list, type) =>
  list.map(([id, name, cost, effect, tag]) => ({ id, name, cost, ring: [0, 1, 2, 1][type], type, tag, ...effect }))
);

export function cardOf(ref) {
  const id = typeof ref === 'string' ? ref.replace(/\+$/, '') : ref.id;
  const fused = FUSIONS.find(c => c.id === id);
  if (fused) return { ...fused, orbits:[...fused.orbits] };
  const base = CARDS.find(c => c.id === id);
  if (!base) throw new Error(`Unknown card: ${id}`);
  const plus = typeof ref === 'string' ? ref.endsWith('+') : !!ref.plus;
  const c = { ...base, plus, name: base.name + (plus ? '+' : '') };
  if (plus) {
    for (const key of ['damage', 'block', 'ward']) if (c[key]) c[key] += key === 'damage' ? (id === 'strike' ? 2 : 4) : 4;
    for (const key of ['burn', 'frail', 'focus', 'flux', 'heal', 'gold']) if (c[key]) c[key] += 1;
    if (c.draw) c.draw += 1;
    if (id === 'copper-spring') c.energy += 1;
    if (id === 'brass-pivot') c.rotate += 1;
    if (!c.damage && !c.block && !c.ward && !c.draw && c.cost) c.cost -= 1;
  }
  return c;
}

export function cardText(c) {
  return [c.damage && `${c.damage * (c.ring === 0 ? 2 : 1)} DMG${c.hits ? ' x' + c.hits : ''}${c.fused && c.all ? ' ALL' : ''}`,
    c.block && `${c.block} BLK`, c.rotate && `ROTATE ${c.rotate > 0 ? '+' : ''}${c.rotate}`,
    c.burn && `${c.burn} Burn`, c.ward && `${c.ward} Ward`, c.draw && `Draw ${c.draw}`,
    c.focus && `Focus +${c.focus}`, c.flux && `Flux +${c.flux}`, c.frail && `${c.frail} Frail`,
    c.energy && `Energy +${c.energy}`, c.heal && `Heal ${c.heal}`, c.gold && `${c.gold} gold`,
    c.align && 'Align meridian', c.seed && 'Seed all 3 rings', c.recover && `Recover ${c.recover}`,
    c.fused && 'Syzygy'].filter(Boolean);
}

export const RINGS = [
  { name: 'ZENITH', rule: '2x DAMAGE + BURN', color: '#efb44d', word: 'Solar' },
  { name: 'ECLIPSE', rule: 'CHAIN TO ALL', color: '#bd9de8', word: 'Eclipse' },
  { name: 'TIDE', rule: '+SHIELD + DRAW', color: '#70d2cf', word: 'Tidal' }
];
