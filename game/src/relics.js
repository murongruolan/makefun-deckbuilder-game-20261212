import { cardPool, slug } from './cards.js';

export function starForge(s) {
  return FORGE.map(u => ({ ...u, owned: s.upgrades.includes(u.id), affordable: s.gold >= u.cost }));
}

export const RELICS = [
  ['Brass Sextant','combo',6,'Syzygy deals +6 damage.'],
  ['Sun Heart','solar',2,'+2 Solar damage'],
  ['Moon Thread','chain',2,'+2 Eclipse damage'],
  ['Tidal Pearl','tide',3,'+3 Tide block'],
  ['Copper Lung','openingEnergy',1,'+1 opening energy'],
  ['Ivory Lens','openingDraw',1,'+1 opening draw'],
  ['Ember Quill','burn',1,'Applied Burn +1'],
  ['Ward Keel','startWard',8,'Start with 8 Ward'],
  ['Golden Shell','startBlock',10,'Start with 10 block'],
  ['Pocket Star','startFocus',1,'Start with 1 Focus'],
  ['Flux Coil','startFlux',2,'Start with 2 Flux'],
  ['Gilded Purse','rewardGold',12,'+12 gold per win'],
  ['Living Brass','healWin',4,'Heal 4 HP per win'],
  ['Anchor Rune','turnBlock',3,'3 block per turn'],
  ['Glass Ephemeris','turnDraw',1,'Draw +1 per turn'],
  ['Solar Crown','comboWard',6,'Syzygy grants +6 Ward'],
  ['Eclipse Crown','comboDraw',1,'Syzygy draws +1'],
  ['Ferryman Token','maxHp',8,'+8 max HP'],
  ['Hollow Sun','damage',3,'+3 damage, -1 opening block'],
  ['Sea Clock','block',2,'+2 on block cards'],
  ['Prism Feather','discount',1,'First card costs 1 less each turn'],
  ['Amber Hour','energy',1,'+1 energy each turn'],
  ['Silver Nadir','comboFocus',2,'Syzygy grants +2 Focus'],
  ['Clockwork Root','turnHeal',2,'Heal 2 HP per turn'],
  ['Thorn of Light','frail',1,'Applied Frail +1'],
  ['Aurora Vial','turnWard',4,'4 Ward per turn'],
  ['Brass Mnemonic','handLimit',2,'+2 hand limit. Five opening echoes in discard.'],
  ['World Axis','combo',10,'Syzygy: +10 damage, +1 draw',['comboDraw',1]],
  ['Garnet Dial','solar',1,'+1 Solar damage and Burn',['burn',1]],
  ['Dusk Loom','chain',1,'+1 Eclipse damage and Frail',['frail',1]],
  ['Opal Float','tide',2,'+2 Tide block, start with 4 Ward',['startWard',4]],
  ['Iron Quasar','combo',4,'Syzygy: +4 damage and Ward',['comboWard',4]],
  ['Copper Husk','startBlock',6,'Start with 6 block and 6 Ward',['startWard',6]],
  ['Spirit Oar','healWin',2,'Win: heal 2 HP, gain 9 gold',['rewardGold',9]],
  ['Blue Almanac','openingDraw',2,'Draw 2 more at the start'],
  ['Tuning Pearl','startFlux',4,'Start with 4 Flux'],
  ['Starlit Nail','damage',1,'+1 damage and block',['block',1]],
  ['Ebb Chalice','turnHeal',1,'Each turn: heal 1, +2 Ward',['turnWard',2]],
  ['Moon Scar','chain',3,'+3 Eclipse damage'],
  ['Noon Ash','burn',2,'Applied Burn +2'],
  ['Velvet Key','openingEnergy',1,'Start with +1 energy and draw',['openingDraw',1]],
  ['Sky Scaffold','comboWard',10,'Syzygy grants +10 Ward'],
  ['Keystone Bell','turnBlock',5,'5 block per turn'],
  ['Opal Twig','maxHp',6,'+6 max HP'],
  ['Twin Fires','solar',3,'+3 Solar damage'],
  ['Salt Atlas','tide',4,'+4 Tide block'],
  ['Void Candle','startFocus',2,'Start with 2 Focus'],
  ['Quartz Seed','startWard',14,'Start with 14 Ward'],
  ['Sunken Mint','rewardGold',18,'+18 gold per win'],
  ['Arc Compass','comboFocus',1,'Syzygy: +1 Focus, +5 damage',['combo',5]]
].map(([name,key,value,text,extra]) => ({id:slug(name),name,key,value,text,extra}));

export const FORGE = [
  ['Star Etch',35,'card',1,'Forge one card.'],
  ['Twin Etch',65,'card',2,'Forge two cards.'],
  ['Solar Temper',55,'solar',2,'Solar damage +2.'],
  ['Chain Cut',55,'chain',2,'Eclipse damage +2.'],
  ['Tide Laminate',45,'tide',3,'Tide block +3.'],
  ['Meridian Tune',70,'combo',8,'Syzygy damage +8.'],
  ['Ward Plating',50,'startWard',10,'Start with 10 Ward.'],
  ['Focus Lens',65,'startFocus',2,'Start with 2 Focus.'],
  ['Flux Bearing',40,'startFlux',3,'Start with 3 Flux.'],
  ['Deep Reserve',60,'maxHp',12,'Max HP +12. Heal 12.'],
  ['Wound Seal',30,'heal',24,'Recover 24 HP.'],
  ['Opening Spring',60,'openingEnergy',1,'Opening energy +1.'],
  ['Extra Leaf',85,'turnDraw',1,'Draw +1 each turn.'],
  ['Solar Fuel',50,'burn',2,'Applied Burn +2.'],
  ['Conjunction Seal',50,'comboWard',8,'Syzygy Ward +8.'],
  ['Enduring Keel',60,'turnBlock',4,'4 block each turn.']
].map(([name,cost,key,value,text]) => ({id:slug(name),name,cost,key,value,text}));

export const EVENTS = [
  ['The Brass Orchard','A mechanical tree bears one luminous fruit.','Harvest: +8 max HP',{hp:8},'Sell: +35 gold',{gold:35}],
  ['Letters from Tomorrow','Your handwriting marks an uncharted road.','Study: forge a card',{forge:1},'Burn: heal 16',{heal:16}],
  ['The Tidal Archive','A drowned dome remembers every star.','Retrieve Tidal Aegis',{card:'tidal-aegis'},'Recover 40 gold',{gold:40}],
  ['The Unwound Bell','Its last note waits inside a spring.','Rewind: heal 20',{heal:20},'Relic, lose 8 HP',{relic:true,hurt:8}],
  ['A Second Shadow','Your shadow offers a bargain.','Accept Eclipse Prism',{card:'eclipse-prism'},'Trade Brass Sextant for +4 max HP',{offer:'brass-sextant',hp:4}],
  ['Ivory Cartographer','A stranger maps your choices.','Pay 20 gold: forge 2',{gold:-20,forge:2},'Supper: heal 12',{heal:12}],
  ['Sleeping Furnace','A coin-sized sun glows in its mouth.','Temper: forge one',{forge:1},'Take Solar Flare',{card:'solar-flare'}],
  ['Lost Meridian','The road bends toward a missing star.','Relic, lose 12 HP',{relic:true,hurt:12},'Stay: +25 gold',{gold:25}],
  ['Constellation Well','Your reflection wears a crown of brass.','Drink: +6 max HP',{hp:6},'Wish: heal 18',{heal:18}],
  ['The Gearwright','A smith holds out two open hands.','Left: Orbit Shift+',{card:'orbit-shift+'},'Right: forge one',{forge:1}],
  ['Moon Market','One stall remains under the dome.','Pay 30 gold: relic',{gold:-30,relic:true},'Find 20 gold',{gold:20}],
  ['The Quiet Syzygy','Three lights pause in perfect alignment.','Take Three Body',{card:'three-body'},'Rest: heal 22',{heal:22}],
  ['Sunken Choir','A hymn stirs the black water.','Take Tidal Choir',{card:'tidal-choir'},'Salvage: +28 gold',{gold:28}],
  ['Daystar Foundry','A mill strikes stars into coins.','Forge 2, lose 6 HP',{forge:2,hurt:6},'Take Daystar Mill',{card:'daystar-mill'}],
  ['The Hollow Mast','An abandoned skiff drifts past.','Heal 10 and gain 15 gold',{heal:10,gold:15},'Take Keel Clock+',{card:'keel-clock+'}],
  ['Lunar Twins','Two moons claim the same sky.','Take Twin Moons',{card:'twin-moons'},'Pay 32 gold: +8 max HP',{gold:-32,hp:8}],
  ['The Hour Thief','A magpie steals the minute hand.','Chase: lose 5 HP, +55 gold',{hurt:5,gold:55},'Wait: heal 14',{heal:14}],
  ['Crystal Nest','A phoenix guards an empty shell.','Take Torch Finch+',{card:'torch-finch+'},'Trade 45 gold: relic',{relic:true,gold:-45}],
  ['Violet Rain','Comets pour through a cracked lens.','Take Veil Chime+',{card:'veil-chime+'},'Mend: heal 8, forge 1',{heal:8,forge:1}],
  ['Pole Star','One fixed point in a sea of motion.','Take Ray Compass',{card:'ray-compass'},'Rest: +4 max HP, heal 8',{hp:4,heal:8}]
].map(([name,story,left,a,right,b]) => ({name,story,choices:[{label:left,...a},{label:right,...b}]}));

export function relicOffer(s) {
  const pool = RELICS.filter(r => !s.relics.includes(r.id));
  if (pool[0]?.id === 'brass-sextant') return pool[0];
  return pool[(s.seed + s.act*19 + s.floor*7) % pool.length];
}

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
    relic: relicOffer(s), relicPrice: 80, healPrice: 25, removePrice: 40 };
}
