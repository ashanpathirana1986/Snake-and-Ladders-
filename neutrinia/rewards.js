// Little wins: what earns each piece of armour. Pure logic; the names are in text.js and the shapes in hero.js. Armour is only for looks: food is what gives power.
import { BARS, FOODS } from './rules.js';
export const LAND_GIFT = ['boots', 'gauntlets', 'belt', 'plate'];                                       // given by each guardian at the end of their land
export const GEAR = [...LAND_GIFT, 'crown', 'cape', 'wings', 'pads', 'goggles', 'flask', 'trail', 'band', 'medal'];
export const NEED = { rivers: 10, tricks: 15, fogs: 6, streak: 35, foods: Object.values(FOODS).flat().length };
// foods and tally carry over from run to run; the rest starts fresh each time.
export const newLog = (foods = [], tally = {}) => ({ kinds: new Set(), foods: new Set(foods), tally: { rivers: 0, tricks: 0, fogs: 0, ...tally }, lastTrick: -1, streak: 0, dry: false, fell: -1 });
// Returns the ids won by this event (whether or not the player already has them).
export function hear(log, e, r) {
  const won = [];
  if (e.type === 'eat') { log.kinds.add(e.kind); log.foods.add(e.food); if (log.kinds.size === BARS.length) won.push('cape'); if (log.foods.size === NEED.foods) won.push('medal'); }
  if (e.type === 'past' && e.what === 'river' && ++log.tally.rivers >= NEED.rivers) won.push('wings');
  if (e.type === 'past' && e.what === 'fog' && e.clean && ++log.tally.fogs >= NEED.fogs) won.push('goggles');
  if (e.type === 'past' && e.what === 'fizz') { if (Math.abs(e.s - log.lastTrick) > 1) log.tally.tricks++; log.lastTrick = e.s; if (log.tally.tricks >= NEED.tricks) won.push('pads'); }
  if (e.type === 'low' && e.bar === 'water') log.dry = true;
  if (e.type === 'down') log.fell = r.land;
  if (e.type === 'land' && e.land > 0) { won.push(LAND_GIFT[e.land - 1]); if (e.land === 3 && !log.dry) won.push('flask'); if (log.fell === e.land - 1) won.push('band'); log.dry = false; }
  if (e.type === 'won') { won.push('crown'); if (log.fell === 4) won.push('band'); }
  return won;
}
export function tick(log, allGreen, dt) { log.streak = allGreen ? log.streak + dt : 0; return log.streak >= NEED.streak ? ['trail'] : []; }

// ---- the saved hero
export const CHOICES = {
  skin: ['#f3cda6', '#dba877', '#c08552', '#a86a43', '#7e4a2c', '#573220'], hair: ['spiky', 'short', 'curly', 'tail', 'bob', 'buns', 'wavy'], hairC: ['#231815', '#4a2c1c', '#8a5128', '#d99a3a', '#c2452d', '#3b6fd8', '#d1479b'],
  top: ['#ffc21f', '#7b4fd0', '#e63950', '#1fa2ee', '#39b54a', '#ff7d3b', '#fff7e8', '#2a2f4a'], leg: ['#2f78c9', '#ff7d3b', '#2a2f4a', '#39b54a', '#e63950', '#7b4fd0', '#b98a55'], shoe: ['#e63950', '#ffffff', '#1fa2ee', '#39b54a', '#2a2f4a', '#ffc21f'], pack: ['#1fa2ee', '#e63950', '#39b54a', '#ffc21f', '#7b4fd0', '#2a2f4a']
};
export const PRESET = { alex: { skin: '#a86a43', hair: 'spiky', hairC: '#231815', top: '#ffc21f', leg: '#2f78c9', shoe: '#e63950', pack: '#1fa2ee' }, luna: { skin: '#a86a43', hair: 'tail', hairC: '#231815', top: '#7b4fd0', leg: '#ff7d3b', shoe: '#e63950', pack: '#1fa2ee' } };
export const mixed = (rand = Math.random) => Object.fromEntries(Object.entries(CHOICES).map(([k, a]) => [k, a[Math.floor(rand() * a.length)]]));
// Whatever was saved, by any version: keep what still makes sense and fill in the rest.
export function clean(x) { x = x && typeof x === 'object' ? x : {}; const only = a => Array.isArray(a) ? a.filter(g => GEAR.includes(g)) : []; return { made: !!x.made, look: Object.fromEntries(Object.entries(CHOICES).map(([k, a]) => [k, a.includes(x.look?.[k]) ? x.look[k] : PRESET.alex[k]])), got: only(x.got), off: only(x.off), tally: Object.fromEntries(['rivers', 'tricks', 'fogs'].map(k => [k, Math.max(0, Math.floor(+x.tally?.[k]) || 0)])), foods: Array.isArray(x.foods) ? x.foods.filter(f => Object.values(FOODS).flat().includes(f)) : [] }; }
// How far along a locked piece is, as [done, needed], for those that build up
export const progress = (h, id) => ({ wings: [h.tally.rivers, NEED.rivers], pads: [h.tally.tricks, NEED.tricks], goggles: [h.tally.fogs, NEED.fogs], medal: [h.foods.length, NEED.foods] })[id];
export const worn = h => h.got.filter(g => !h.off.includes(g));
