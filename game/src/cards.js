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

// The optional final field preserves save IDs for renamed cards.
const SOLAR = [
  ['Strike',1,'keystone',{damage:4}],
  ['Solar Flare',1,'burn',{damage:7,burn:2}],
  ['Sunlance',2,'pierce',{damage:12}],
  ['Cinder Script',0,'burn',{damage:2,burn:3,exhaust:true}],
  ['Dawn Hammer',2,'frail',{damage:9,frail:2}],
  ['Heliostat',1,'focus',{damage:5,focus:1}],
  ['Saffron Comet',1,'draw',{damage:6,draw:1}],
  ['Sunspot',0,'burn',{burn:4}],
  ['Crown of Noon',2,'ward',{damage:8,ward:7}],
  ['Ember Orbit',1,'shift',{damage:4,rotate:1}],
  ['Golden Ratio',1,'energy',{damage:3,energy:1,exhaust:true}],
  ['Phoenix Dial',2,'heal',{damage:8,heal:4,exhaust:true}],
  ['Coronal Arc',2,'chain',{damage:7,all:true,burn:1}],
  ['Ignition',1,'burn',{damage:2,burn:6}],
  ['Redshift',1,'flux',{damage:5,flux:2}],
  ['Zenith Oath',2,'focus',{damage:10,focus:2,exhaust:true}],
  ['Daybreak',0,'ward',{damage:3,block:3}],
  ['Supernova Seal',3,'burn',{damage:16,burn:4,exhaust:true}],
  ['Twin Soles',1,'multi',{damage:3,hits:2}],
  ['Heliofoil',1,'ward',{damage:4,ward:5}],
  ['Sunwind',2,'shift',{damage:8,rotate:2}],
  ['Gilt Pendulum',1,'shift',{damage:5,rotate:-1}],
  ['Torch Finch',0,'draw',{damage:1,draw:1,exhaust:true}],
  ['Radiant Toll',1,'gold',{damage:4,gold:8,exhaust:true}],
  ['Daystar Mill',2,'multi',{damage:3,hits:3}],
  ['Zenith Pike',2,'flux',{damage:9,flux:3}],
  ['Cinder Halo',2,'chain',{burn:6,all:true}],
  ['Starbrand',1,'frail',{damage:4,frail:2}],
  ['Noon Mantle',2,'ward',{damage:9,block:10}],
  ['Kiln Spark',0,'flux',{burn:2,flux:1}],
  ['Ray Compass',2,'syzygy',{damage:7,align:true,exhaust:true}],
  ['Crownfire',3,'chain',{damage:10,all:true}],
  ['Amber Lens',1,'focus',{focus:2,burn:3}],
  ['Firewheel',2,'multi',{damage:4,hits:2,burn:2}],
  ['Lumen Thread',1,'draw',{burn:3,draw:2}],
  ['Furnace Veil',1,'ward',{block:7,burn:4}],
  ['Sun Chalice',1,'heal',{heal:5,burn:2,exhaust:true}],
  ['Gnomon Edge',3,'pierce',{damage:19}],
  ['Gold Zenith',3,'draw',{damage:13,draw:2}],
  ['Torch Singer',2,'burn',{damage:6,burn:8}]
];
const ECLIPSE = [
  ['Eclipse Prism',1,'chain',{damage:6}],
  ['Umbra Fork',1,'frail',{damage:4,frail:1}],
  ['Binary Star',2,'multi',{damage:5,hits:2}],
  ['Black Glass',1,'ward',{damage:3,block:6}],
  ['Shadow Tithe',0,'gold',{damage:2,gold:4,exhaust:true}],
  ['Night Bloom',1,'burn',{burn:4,draw:1}],
  ['Parallax',1,'shift',{damage:4,rotate:1}],
  ['Moonfracture',2,'frail',{damage:10,frail:2}],
  ['Velvet Void',2,'ward',{damage:8,ward:6}],
  ['Penumbra',0,'chain',{damage:3,exhaust:true}],
  ['Silhouette',1,'focus',{damage:2,focus:2}],
  ['Mirror Moon',2,'draw',{damage:6,draw:2}],
  ['Gravity Knot',1,'flux',{damage:5,flux:1}],
  ['Dark Matter',3,'chain',{damage:15,exhaust:true}],
  ['Umbra Choir',2,'multi',{damage:3,hits:3}],
  ['Event Horizon',2,'burn',{damage:7,burn:3}],
  ['Midnight Link',1,'energy',{damage:3,energy:1,exhaust:true}],
  ['Occultation',1,'frail',{frail:3,block:8}],
  ['Veil Chime',0,'frail',{frail:1,exhaust:true}],
  ['Twin Moons',2,'shift',{damage:8,rotate:-1}],
  ['Violet Zenith',3,'multi',{damage:4,hits:4}],
  ['Duskwell',1,'ward',{burn:3,ward:5}]
];
const TIDAL = [
  ['Guard',1,'ward',{block:6}],
  ['Tidal Aegis',1,'draw',{block:12,draw:1}],
  ['Chrono Aegis',2,'ward',{block:18},'pearl-bastion'],
  ['Neap Tide',0,'ward',{block:3}],
  ['Undertow',1,'chain',{block:5,damage:6}],
  ['Salt Compass',1,'shift',{block:4,rotate:1}],
  ['Lunar Harbor',2,'ward',{block:10,ward:8}],
  ['Foam Script',0,'draw',{draw:2,exhaust:true}],
  ['Blue Hour',1,'focus',{block:5,focus:1}],
  ['Nova Tide',2,'draw',{block:12,draw:2},'spring-tide'],
  ['Coral Lock',1,'frail',{block:9,frail:1}],
  ['Ocean Memory',1,'recover',{block:4,recover:1,exhaust:true}],
  ['Seabed Vault',2,'gold',{block:14,gold:8,exhaust:true}],
  ['Rain on Brass',1,'burn',{block:7,burn:2}],
  ['Tideglass',1,'flux',{block:8,flux:2}],
  ['Stillwater',0,'ward',{ward:5,exhaust:true}],
  ['Abyssal Veil',3,'ward',{block:28,ward:4}],
  ['Returning Wave',2,'heal',{block:10,heal:5,exhaust:true}],
  ['Pearl Wake',1,'ward',{ward:8}],
  ['Keel Clock',2,'shift',{block:13,rotate:2}],
  ['Boreal Mist',0,'flux',{ward:2,flux:1}],
  ['Riptide Fang',1,'multi',{damage:4,hits:2}],
  ['Foam Needle',0,'pierce',{damage:4}],
  ['Tidal Choir',2,'chain',{damage:8,all:true,block:8}],
  ['Mirror Pool',1,'shift',{block:7,rotate:-1}],
  ['Deep Horizon',3,'focus',{block:20,focus:3}],
  ['Mist Anchor',2,'frail',{damage:11,frail:2}],
  ['Dew Chalice',1,'heal',{ward:6,heal:3,exhaust:true}],
  ['Star Diver',2,'draw',{damage:10,draw:2}],
  ['Cobalt Wake',1,'draw',{ward:4,draw:1}],
  ['Sea Furnace',2,'burn',{block:13,burn:5}],
  ['Floodgate',3,'ward',{block:14,ward:18}],
  ['Glass Current',1,'flux',{damage:7,flux:2}],
  ['Shell Cache',0,'gold',{block:2,gold:5,exhaust:true}],
  ['Slipstream',1,'energy',{block:6,energy:1,exhaust:true}],
  ['Astral Shoal',2,'syzygy',{ward:8,align:true,exhaust:true}],
  ['Trench Bell',2,'recover',{block:11,recover:2,exhaust:true}],
  ['Moon Basin',1,'focus',{ward:3,focus:2}],
  ['Tide Lance',2,'pierce',{damage:14,block:7}],
  ['Silver Surge',3,'chain',{damage:12,all:true,ward:9}]
];
const ASTROLABE = [
  ['Orbit Shift',1,'shift',{rotate:1,draw:1}],
  ['Brass Pivot',0,'shift',{rotate:1,exhaust:true}],
  ['Retrograde',1,'shift',{rotate:-1,block:5}],
  ['Grand Conjunction',2,'shift',{rotate:2,focus:1}],
  ['Meridian Key',1,'syzygy',{align:true,exhaust:true}],
  ['Star Index',0,'draw',{draw:2,exhaust:true}],
  ['Copper Spring',0,'energy',{energy:1,exhaust:true}],
  ['Orrery Heart',2,'focus',{focus:3,block:5}],
  ['Flux Capstan',1,'flux',{flux:3,draw:1}],
  ['Chart the Deep',1,'draw',{draw:3}],
  ['Gear Echo',1,'recover',{recover:2,exhaust:true}],
  ['Brass Repair',1,'heal',{heal:6,exhaust:true}],
  ['Celestial Tax',1,'gold',{gold:12,block:4,exhaust:true}],
  ['Sidereal Step',1,'shift',{rotate:1,damage:5}],
  ['Axial Ward',1,'ward',{ward:10}],
  ['Three Body',2,'syzygy',{seed:true,exhaust:true}],
  ['Clockmaker',2,'shift',{rotate:3,energy:1,exhaust:true}],
  ['Astral Surge',3,'syzygy',{damage:24,all:true,rotate:1,exhaust:true},'astral-reckoning']
];
const CARDS = [SOLAR,ECLIPSE,TIDAL,ASTROLABE].flatMap((list,type) =>
  list.map(([name,cost,tag,effect,id=slug(name)]) => ({id,name,cost,ring:type===3?1:type,type,tag,...effect}))
);

export function slug(name) {
  return name.toLowerCase().replaceAll(' ','-');
}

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
