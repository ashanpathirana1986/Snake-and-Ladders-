// The players saved on this device. Pure logic: main.js does the reading and writing. Nothing here leaves the device by itself.
import { clean } from './rewards.js';
export const KEY = 'neutrinia-players', MAX = 60, RUNS = 40, AGES = [...Array(12)].map((_, i) => String(i + 5)).concat('17+');
// Age groups 0 to 3: 5 to 7, 8 to 10, 11 to 15, above 15. The group sets the running speed.
export const groupOf = age => !age ? null : age === '17+' ? 3 : +age <= 7 ? 0 : +age <= 10 ? 1 : +age <= 15 ? 2 : 3, agesOf = g => AGES.filter(a => groupOf(a) === g);
// The slowest speed a group may pick: children up to 10 can choose any speed, older players only their own or faster.
// Who gets the Think button.
export const thinks = g => g !== null && g <= 1;
export const slowest = g => g >= 2 ? g : 0;
const level = x => [0, 1, 2, 3].includes(x) ? x : null;
export function setGroup(p, g) { p.group = p.pace = g; if (groupOf(p.age) !== g) p.age = ''; }
const id = () => Math.random().toString(36).slice(2, 8), num = (x, hi = 1e6) => Math.min(hi, Math.max(0, Math.round(+x || 0)));
export const tidyName = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const LESSONS = ['fizz', 'heavy', 'jump', 'tired', 'water', 'shield'];
export const newPlayer = (x = {}) => { const age = AGES.includes(x.age) ? x.age : '', group = level(x.group) ?? groupOf(age), pace = group === null ? null : Math.max(slowest(group), level(x.pace) ?? group); return { ...clean(x), group, pace, id: typeof x.id === 'string' && x.id ? x.id : id(), name: tidyName(x.name), age, best: num(x.best, 100), taught: !!x.taught, thought: !!x.thought,
  runs: (Array.isArray(x.runs) ? x.runs : []).filter(r => r && typeof r === 'object').slice(-RUNS).map(r => ({ at: String(r.at || '').slice(0, 16), pace: level(r.pace), land: num(r.land, 5), won: !!r.won, secs: num(r.secs), green: num(r.green, 100), falls: num(r.falls), thinks: num(r.thinks), help: Object.fromEntries(LESSONS.map(k => [k, num(r.help?.[k])])) })) }; };
// saved: what this version wrote. oldHero, oldBest: the single hero that the first version kept.
export function open(saved, oldHero, oldBest) {
  let all = Array.isArray(saved?.all) ? saved.all.slice(0, MAX).map(newPlayer) : []; if (!all.length) all = [newPlayer({ ...(oldHero || {}), best: oldBest, taught: oldBest > 0 })];
  return { v: 1, now: all.some(p => p.id === saved?.now) ? saved.now : all[0].id, all };
}
export const current = s => s.all.find(p => p.id === s.now) || s.all[0];
export function add(s) { const blank = s.all.find(p => !p.made); if (blank) { s.now = blank.id; return blank; } if (s.all.length >= MAX) return null; const p = newPlayer(); s.all.push(p); s.now = p.id; return p; }
export function remove(s, pid) { s.all = s.all.filter(p => p.id !== pid); if (!s.all.length) s.all.push(newPlayer()); if (!s.all.some(p => p.id === s.now)) s.now = s.all[0].id; }
export const label = (s, p, word) => p.name || `${word} ${s.all.indexOf(p) + 1}`;
// One line per run, for a spreadsheet
export function table(s, word, groups, paces) {
  const q = v => { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  return [['nickname', 'age', 'age group', 'speed', 'date', 'run', 'finished', 'lands reached', 'minutes', 'in balance %', 'hearts lost', 'think stops', 'sugar trick', 'too much fuel', 'no protein', 'out of fuel', 'dried out', 'no shield', 'armour won'], ...s.all.flatMap(p => p.runs.map((r, i) => [label(s, p, word), p.age, groups[p.group] ?? '', paces[r.pace] ?? '', r.at, i + 1, r.won ? 'yes' : 'no', r.land, (r.secs / 60).toFixed(1), r.green, r.falls, r.thinks || 0, ...LESSONS.map(k => r.help?.[k] || 0), p.got.length]))].map(l => l.map(q).join(',')).join('\n');
}
