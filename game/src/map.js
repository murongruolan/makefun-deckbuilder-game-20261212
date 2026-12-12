import { bossPool } from './enemies.js';

export function starMap(sd) {
  let seed = (Number(sd) >>> 0) || 1;
  const mask = seed ^ (seed >>> 3);
  const bosses = bossPool();
  const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  return Array.from({ length: 3 }, (_, a) => Array.from({ length: 15 }, (_, f) => {
    return Array.from({ length: f === 14 ? 1 : 3 }, (_, lane) => {
      const roll = rand();
      let type = f === 14 ? 'boss' : f === 0 ? 'combat' : roll < .38 ? 'combat' : roll < .53 ? 'event' : roll < .69 ? 'forge' : roll < .84 ? 'merchant' : 'elite';
      if (f === 2 && lane === 0) type = 'forge';
      if (f === 4 && lane === 2) type = 'merchant';
      if (a === 0 && f === 4 && lane === 1) type = 'elite';
      if (a === 1 && f === 8 && lane) type = lane === 1 ? 'forge' : 'elite';
      return { id: `${a + 1}-${f + 1}-${lane}`, act: a + 1, floor: f + 1, lane, type,
        ...(f === 14 ? {boss:bosses[a + (mask & (1<<a) ? 0 : 3)].id} : {}),
        next: f === 14 ? [] : f === 13 ? [`${a + 1}-15-0`] : [lane, (lane + 1) % 3].map(l => `${a + 1}-${f + 2}-${l}`) };
    });
  }));
}

export { starMap as buildMap };

export function nextRooms(s) {
  if (s.phase !== 'map' || s.floor >= 15) return [];
  return routes(s);
}

export function routes(s) {
  if (s.floor >= 15) return [];
  const row = s.map[s.act - 1][s.floor];
  if (s.floor === 0) return row;
  const current = s.map[s.act - 1][s.floor - 1].find(n => n.lane === s.lane);
  return row.filter(n => current?.next.includes(n.id));
}

export const ROOM_NAMES = { combat: 'COMBAT', elite: 'ELITE', forge: 'STAR FORGE', merchant: 'MERCHANT', event: 'ASTRAL EVENT', boss: 'ACT BOSS' };
export const ACT_NAMES = ['The Gilded Dawn', 'The Umbral Meridian', 'The Last Meridian'];
