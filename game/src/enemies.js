import { slug } from './cards.js';

export function foeIntents(s){
  for (const e of s.enemies) {
    if (e.hp <= 0) continue;
    loseHp(e, e.burn || 0);
    if (!e.hp && e.phase === 2) break;
    e.burn = Math.max(0, (e.burn || 0) - 1);
    if (e.hp <= 0) continue;
    if (e.phase === 1 && e.hp <= e.maxHp / 2) continue;
    e.block = 0;
    const p = intentOf(e);
    if (p.kind === 'attack' || p.kind === 'multi') {
      for (let i = 0; i < (p.hits || 1); i++) {
        let amount = p.value + e.strength;
        if (s.frail > 0) amount = Math.ceil(amount * 1.25);
        const blocked = Math.min(s.block, amount);
        s.block -= blocked;
        const warded = Math.min(s.ward, amount - blocked);
        s.ward -= warded;
        s.hp = Math.max(0, s.hp - amount + blocked + warded);
      }
    } else if (p.kind === 'block') {
      e.block += p.value;
      e.strength += 2;
    } else if (p.kind === 'hex') {
      s.frail += 2;
      s.burn += p.value;
    } else if (p.kind === 'jam') {
      s.jam = Math.min(3, s.jam + 1);
      s.block = Math.max(0, s.block - p.value);
    }
    e.step++;
  }
}

export { foeIntents as enemyTurn };
const A = value => ({ kind: 'attack', value });
const M = (value, hits) => ({ kind: 'multi', value, hits });
const B = value => ({ kind: 'block', value });
const H = value => ({ kind: 'hex', value });
const J = value => ({ kind: 'jam', value });
const FOES = [
  ['Brass Jackal',38,'jackal',[A(10),M(5,2),B(8)]],
  ['Glass Urchin',34,'orb',[A(9),B(10),M(4,3)]],
  ['Sunken Scribe',42,'seraph',[H(3),A(12),J(5)]],
  ['Flint Wisp',29,'moth',[A(8),H(2),M(5,2)]],
  ['Spindle Cub',32,'jackal',[M(3,3),A(9),J(3)]],
  ['Brass Novice',40,'sentinel',[B(7),A(11),M(4,2)]],
  ['Ivory Halo',36,'orb',[J(4),M(4,2),A(12)]],
  ['Gear Corsair',46,'jackal',[A(14),J(6),M(7,2)],true],
  ['Dial Sentinel',48,'sentinel',[B(12),A(18),A(10)],true],
  ['Copper Moth',30,'moth',[M(4,2),H(2),A(12)],true],
  ['Amber Widow',54,'moth',[H(4),M(6,3),B(12)]],
  ['Void Nautilus',58,'orb',[M(7,2),H(3),A(20)]],
  ['Cobalt Herald',60,'seraph',[J(8),A(18),H(4)]],
  ['Lunar Lynx',55,'jackal',[A(15),M(6,2),H(3)]],
  ['Ink Diver',50,'seraph',[H(3),A(17),B(9)]],
  ['Rift Guard',63,'sentinel',[B(13),A(20),J(6)]],
  ['Gale Scarab',53,'moth',[M(5,3),J(7),H(3)]],
  ['Moon Anvil',72,'sentinel',[B(18),A(22),J(8)],true],
  ['Pendulum Monk',64,'seraph',[B(14),M(6,3),A(19)],true],
  ['Equinox Hound',66,'jackal',[M(8,2),A(24),B(14)],true],
  ['Nova Scarab',78,'moth',[B(16),H(5),M(9,2)]],
  ['Aurora Eel',80,'orb',[M(7,3),H(5),A(25)]],
  ['Prism Exarch',88,'seraph',[H(6),B(18),M(8,3)]],
  ['Umbral Drake',82,'jackal',[A(22),J(8),M(8,3)]],
  ['Star Templar',90,'sentinel',[J(9),B(18),A(27)]],
  ['Dusk Choir',76,'seraph',[H(4),M(6,4),J(10)]],
  ['Furnace Eye',84,'orb',[B(15),M(10,2),A(24)]],
  ['Starless Warden',94,'sentinel',[J(10),A(26),B(20)],true],
  ['Astral Bailiff',96,'jackal',[A(28),J(12),B(22)],true],
  ['Last Horologist',110,'sentinel',[J(14),M(10,3),H(6)],true]
].map(([name,hp,shape,pattern,elite=false],i) => ({id:slug(name),name,hp,shape,pattern,elite,act:1+Math.floor(i/10)}));

const BOSSES = [
  ['Chrono Seraph',160,'seraph',[A(18),B(18),M(8,3),J(12)],'Hourglass Ascendant'],
  ['Eclipse Leviathan',280,'orb',[M(9,3),H(5),B(24),A(34)],'Umbral Torrent'],
  ['Zenith Archon',340,'seraph',[A(32),J(16),M(12,3),B(28),H(6)],'Solar Corona'],
  ['Gilt Regent',168,'sentinel',[B(12),M(6,3),H(3),A(19)],'Daybreak Court'],
  ['Nadir Weaver',264,'moth',[H(4),A(28),J(11),M(7,4)],'Violet Loom'],
  ['Astral Viceroy',352,'sentinel',[M(9,3),B(20),A(35),J(12)],'Crown of Ash']
].map(([name,hp,shape,pattern,crest],i) => ({id:slug(name),name,hp,shape,pattern,crest,boss:true,act:i%3+1}));

export function enemyPool() { return FOES.slice(); }
export function bossPool() { return BOSSES.slice(); }

// The map owns the roll; previews, fights and trophies read the same route.
export function actBoss(s,act) {
  const id = s.map[act-1][14][0].boss;
  return BOSSES.find(b => b.id === id) || BOSSES[act-1];
}

// Hold at the phase gate through multi-hits, Burn and chained shifts.
export function loseHp(e, amount) {
  e.hp = Math.max(e.phase === 1 ? e.maxHp / 2 : 0, e.hp - amount);
}

export function awaken(b, act) {
  b.phase = 2;
  b.corona = b.crest || BOSSES[act-1].crest;
  b.block += [10, 22, 56][act - 1];
  b.strength += 2;
  b.step = 0;
  b.pattern = [M(4 + act * 2, act === 3 ? 3 : 2), J(4), A(12 + act * 4), H(3)];
  if (b.id !== BOSSES[act-1].id) b.pattern = [A(9+act*6),H(act+1),M(4+act,3),B(act*6)];
  const hp = [16, 30, 96][act - 1];
  const pillar = () => ({ ...makeEnemy('glass-urchin'), id:'pylon', name:'Corona Pylon', shape:'pylon',
    hp, maxHp:hp, pattern:[A(2 + act), B(6), M(2, 2)] });
  return [pillar(), b, pillar()];
}

export function makeEnemy(id, act = 1, elite = false) {
  const spec = [...enemyPool(), ...bossPool()].find(e => e.id === id);
  if (!spec) throw new Error(`Unknown construct: ${id}`);
  const hp = Math.round(spec.hp * (elite && !spec.boss ? 1.3 : 1));
  return { ...spec, hp, maxHp: hp, block: 0, burn: 0, frail: 0, strength: Math.max(0, act - 1), step: 0 };
}

export function intentOf(e) {
  const p = e.pattern[e.step % e.pattern.length];
  const n = p.value + (['attack', 'multi'].includes(p.kind) ? e.strength : 0);
  return { ...p, label: { attack: `ATK ${n}`, multi: `ATK ${n} × ${p.hits}`, block: `SHIELD ${n} + BUFF`, hex: `HEX ${n} + FRAIL`, jam: `RING JAM ${n}` }[p.kind] };
}
