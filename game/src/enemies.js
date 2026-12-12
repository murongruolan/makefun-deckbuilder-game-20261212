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
const ENEMIES = [
  ['brass-jackal', 'Brass Jackal', 38, 'jackal', [A(10), M(5, 2), B(8)]],
  ['copper-moth', 'Copper Moth', 30, 'moth', [M(4, 2), H(2), A(12)]],
  ['dial-sentinel', 'Dial Sentinel', 48, 'sentinel', [B(12), A(18), A(10)]],
  ['glass-urchin', 'Glass Urchin', 34, 'orb', [A(9), B(10), M(4, 3)]],
  ['sunken-scribe', 'Sunken Scribe', 42, 'seraph', [H(3), A(12), J(5)]],
  ['gear-corsair', 'Gear Corsair', 46, 'jackal', [A(14), J(6), M(7, 2)]],
  ['amber-widow', 'Amber Widow', 54, 'moth', [H(4), M(6, 3), B(12)]],
  ['moon-anvil', 'Moon Anvil', 72, 'sentinel', [B(18), A(22), J(8)]],
  ['void-nautilus', 'Void Nautilus', 58, 'orb', [M(7, 2), H(3), A(20)]],
  ['pendulum-monk', 'Pendulum Monk', 64, 'seraph', [B(14), M(6, 3), A(19)]],
  ['cobalt-herald', 'Cobalt Herald', 60, 'seraph', [J(8), A(18), H(4)]],
  ['equinox-hound', 'Equinox Hound', 66, 'jackal', [M(8, 2), A(24), B(14)]],
  ['nova-scarab', 'Nova Scarab', 78, 'moth', [B(16), H(5), M(9, 2)]],
  ['starless-warden', 'Starless Warden', 94, 'sentinel', [J(10), A(26), B(20)]],
  ['aurora-eel', 'Aurora Eel', 80, 'orb', [M(7, 3), H(5), A(25)]],
  ['prism-exarch', 'Prism Exarch', 88, 'seraph', [H(6), B(18), M(8, 3)]],
  ['astral-bailiff', 'Astral Bailiff', 96, 'jackal', [A(28), J(12), B(22)]],
  ['last-horologist', 'Last Horologist', 110, 'sentinel', [J(14), M(10, 3), H(6)]]
];
const BOSSES = [
  ['chrono-seraph', 'Chrono Seraph', 160, 'seraph', [A(18), B(18), M(8, 3), J(12)]],
  ['eclipse-leviathan', 'Eclipse Leviathan', 280, 'orb', [M(9, 3), H(5), B(24), A(34)]],
  ['zenith-archon', 'Zenith Archon', 340, 'seraph', [A(32), J(16), M(12, 3), B(28), H(6)]]
];

// Hold at the phase gate through multi-hits, Burn and chained shifts.
export function loseHp(e, amount) {
  e.hp = Math.max(e.phase === 1 ? e.maxHp / 2 : 0, e.hp - amount);
}

export function awaken(b, act) {
  b.phase = 2;
  b.corona = ['Hourglass Ascendant', 'Umbral Torrent', 'Solar Corona'][act - 1];
  b.block += [10, 22, 56][act - 1];
  b.strength += 2;
  b.step = 0;
  b.pattern = [M(4 + act * 2, act === 3 ? 3 : 2), J(4), A(12 + act * 4), H(3)];
  const hp = [16, 30, 96][act - 1];
  const pillar = () => ({ ...makeEnemy('glass-urchin'), id:'pylon', name:'Corona Pylon', shape:'pylon',
    hp, maxHp:hp, pattern:[A(2 + act), B(6), M(2, 2)] });
  return [pillar(), b, pillar()];
}

export function enemyPool() {
  return ENEMIES.map(e => ({ id: e[0], name: e[1], hp: e[2], shape: e[3], pattern: e[4] }));
}

export function bossPool() {
  return BOSSES.map(e => ({ id: e[0], name: e[1], hp: e[2], shape: e[3], pattern: e[4], boss: true }));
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
