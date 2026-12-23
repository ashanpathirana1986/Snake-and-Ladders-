// How Neutrinia works. Pure logic: no drawing, sound or words, so it can be tested on its own (test.mjs).
export const BARS = ['carb', 'fat', 'protein', 'shield', 'water'];
export const FOODS = { carb: ['rice', 'potato', 'chickpeas'], fat: ['avocado', 'cashew'], protein: ['egg', 'fish', 'dhal'], shield: ['mango', 'gotukola', 'carrot', 'milk'], water: ['glass', 'thambili'] };
export const LANE = 2.4, BOSS = 4;
// Running speed for each age group: 5 to 7, 8 to 10, 11 to 15, above 15. Hunger, thirst, jumps and Malnuto all keep time with the runner,
// so a slower run gives more time to think without making food any scarcer.
export const PACES = [.62, .8, 1, 1.2];
export const TUNE = {
  speed: 13, start: { carb: 60, fat: 42, protein: 45, shield: 40, water: 75 }, gain: { carb: 20, fat: 20, protein: 21, shield: 20, water: 26 },
  low: 30, high: { carb: 90, fat: 90, protein: 101, shield: 101, water: 101 },   // the green zone: only fuel can be "too much"
  burn: 3.6, dry: 2.1, jumpCost: 12, germs: 15, jumpV: 9.6, gravity: 26, hearts: 3, pieces: 5, charge: 2.6
};
// What each land asks of the player. food: how often each kind appears. hazard: what is in the way.
export const LANDS = [
  { from: 0, food: { carb: 5, water: 2, protein: 1, fat: 1 }, hazard: { rock: 4, fizz: 2 } },
  { from: 330, food: { protein: 5, carb: 3, water: 2, shield: 1 }, hazard: { log: 4, river: 3, rock: 2 } },
  { from: 700, food: { fat: 4, water: 5, protein: 2, carb: .4, shield: 1 }, hazard: { rock: 3, log: 2, fizz: 2, river: 1 }, dry: 2 },
  { from: 1070, food: { shield: 6, protein: 2, carb: 2, water: 2, fat: 1 }, hazard: { fog: 5, log: 2, rock: 2 } },
  { from: 1440, food: { carb: 2, fat: 2, protein: 2, shield: 2, water: 2 }, hazard: {} }
];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function rand(r) { r.seed = r.seed + 0x6D2B79F5 | 0; let t = Math.imul(r.seed ^ r.seed >>> 15, 1 | r.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function pick(r, w) { let n = rand(r) * Object.values(w).reduce((a, b) => a + b, 0); for (const k in w) if ((n -= w[k]) <= 0) return k; return Object.keys(w)[0]; }

export function newRun(seed = 5, pace = 1) {
  return { seed, pace, state: 'ready', s: 0, lane: 0, x: 0, y: 0, vy: 0, v: 0, time: 0, land: -1, g: { ...TUNE.start }, hearts: TUNE.hearts, safe: 0, rush: 0, slump: 0, tired: 0, parched: 0, heat: 0, told: {},
    things: [], next: 30, flip: 0, id: 0, events: [], boss: null, green: 0, used: { carb: 0, fat: 0, protein: 0, shield: 0, water: 0 }, falls: 0 };
}
export const inGreen = (r, k) => r.g[k] >= TUNE.low && r.g[k] <= TUNE.high[k];
export const heavy = r => r.g.carb > TUNE.high.carb || r.g.fat > TUNE.high.fat;
const say = (r, type, more) => r.events.push({ type, ...more });
const add = (r, type, s, lane, more) => r.things.push({ id: ++r.id, type, s, lane, ...more });

function foodRow(r, s, count) {
  const land = LANDS[r.land < 0 ? 0 : r.land], w = {};
  for (const k in land.food) w[k] = land.food[k] * (r.g[k] < 30 ? 2.6 : r.g[k] > 80 ? .6 : 1);   // the world leans toward what you lack
  const lanes = [-1, 0, 1].sort(() => rand(r) - .5);
  for (let i = 0; i < count; i++) { const kind = pick(r, w); w[kind] = 0; add(r, 'food', s, lanes[i], { kind, food: FOODS[kind][Math.floor(rand(r) * FOODS[kind].length)] }); if (!Object.values(w).some(Boolean)) break; }
}
function hazard(r, s, type) {
  if (type === 'rock' || type === 'fizz') { const free = Math.floor(rand(r) * 3) - 1, two = rand(r) < .55; for (const l of [-1, 0, 1]) if (l !== free && (two || l === (free === 1 ? 0 : free + 1))) add(r, type, s, l); }
  if (type === 'log') add(r, 'log', s, null);
  if (type === 'river') add(r, 'river', s, null, { len: 4.4 });
  if (type === 'fog') add(r, 'fog', s, null, { len: 15 });
}
function spawn(r) {
  while (r.next < r.s + 85) {
    const s = r.next, L = LANDS.findIndex((l, i) => s >= l.from && (!LANDS[i + 1] || s < LANDS[i + 1].from)), land = LANDS[L], into = s - land.from;
    if (L !== r.land && r.land >= 0) { r.next = Math.max(s, land.from) + 1; if (r.s < land.from - 40) return; }
    if (L === BOSS) { if (r.flip++ % 2 === 0 || into < 40) foodRow(r, s, 3); r.next += 9; continue; }
    const left = LANDS[L + 1].from - s; let gap = 9;
    if (left < 14) { r.next = LANDS[L + 1].from + 14; continue; }                 // a clear stretch at each gate
    if (into < 45 || r.flip++ % 2 === 0) foodRow(r, s, into < 45 ? 2 : rand(r) < .4 ? 3 : 2);
    else { const h = pick(r, land.hazard); hazard(r, s, h); if (h === 'fog') { gap = 24; } if (h === 'river') gap = 13; }
    r.next += gap;
  }
}

function hurt(r, why) {
  if (r.safe > 0) return; r.hearts--; r.safe = 1.8; r.falls++;
  if (r.hearts <= 0) { r.state = 'down'; r.why = why; say(r, 'down', { why }); } else say(r, 'hurt', { why });
}
export function retry(r) {                                      // back to the start of this land, fed and rested
  const L = Math.max(0, r.land), keep = r.boss ? Math.max(0, r.boss.pieces - 1) : 0;
  Object.assign(r, { s: LANDS[L].from + 1, next: LANDS[L].from + 26, things: [], hearts: TUNE.hearts, state: 'run', safe: 2.5, lane: 0, x: 0, y: 0, vy: 0, rush: 0, slump: 0, tired: 0, parched: 0, heat: 0, flip: 0 });
  for (const k of BARS) r.g[k] = Math.max(TUNE.low + 18, Math.min(r.g[k], 75)); if (r.boss) r.boss = newBoss(keep);
}
// After a lesson: a clear path, with the food that fixes the problem straight ahead.
export function help(r, kind) {
  r.things = r.things.filter(t => t.s + (t.len || 0) < r.s - 3 || t.s > r.s + 27); r.safe = Math.max(r.safe, 1); if (r.boss) r.boss.wait = Math.max(r.boss.wait, 2.5);
  if (kind) for (const [i, at] of [13, 21].entries()) add(r, 'food', r.s + at, r.lane, { kind, food: FOODS[kind][i % FOODS[kind].length] });
}
// Stop and think: what is in each lane next, what it would do to its bar, and anything to jump first. It states facts and never says which to pick.
export const THINK = 5;                                         // metres: closer than this is too late to choose
export function ahead(r) {
  const next = r.things.filter(t => !t.done && t.lane !== null && t.s > r.s + THINK).sort((a, b) => a.s - b.s), s = next[0]?.s ?? null, row = next.filter(t => t.s < s + 1);
  const wide = s === null ? null : r.things.find(t => !t.done && t.lane === null && t.s + (t.len || 0) > r.s && t.s < s);
  return { s, first: wide?.type || null, lanes: [-1, 0, 1].map(l => { const t = row.find(x => x.lane === l); if (!t) return { type: 'clear' }; if (t.type !== 'food') return { type: t.type }; const now = r.g[t.kind];
    return { type: 'food', food: t.food, kind: t.kind, now, then: Math.min(100, now + TUNE.gain[t.kind]), state: now < TUNE.low ? 'low' : now + TUNE.gain[t.kind] > TUNE.high[t.kind] && TUNE.high[t.kind] < 100 || now > 90 ? 'full' : 'good' }; }) };
}
export function choose(r, lane) { if (lane !== undefined) r.lane = clamp(lane, -1, 1); r.safe = Math.max(r.safe, .5); }   // a moment's grace to get moving again
const newBoss = pieces => ({ pieces, charge: 0, wait: 6, turn: 0, hurt: 0 });

export function act(r, move) {
  if (r.state !== 'run') return;
  if (move === 'left' || move === 'right') r.lane = clamp(r.lane + (move === 'left' ? -1 : 1), -1, 1);
  if (move === 'jump' && r.y <= .02) {
    if (r.g.protein < TUNE.jumpCost) return say(r, 'low', { bar: 'protein' });
    r.g.protein -= TUNE.jumpCost; r.vy = TUNE.jumpV; r.y = .03; r.used.protein++; say(r, 'jump');
  }
}

export function step(r, dt) {
  if (r.state !== 'run') return; const g = r.g, U = TUNE, real = dt, quick = Math.max(.85, r.pace); r.time += real; dt *= r.pace; r.safe = Math.max(0, r.safe - dt);
  // ---- which land
  const L = LANDS.reduce((a, l, i) => r.s >= l.from ? i : a, 0);
  if (L !== r.land) { const first = r.land < 0; r.land = L; if (!first && r.hearts < U.hearts) { r.hearts++; say(r, 'heart'); } say(r, 'land', { land: L }); if (L === BOSS) r.boss = newBoss(0); }
  const land = LANDS[L];
  // ---- the body
  const thirst = g.water <= 0 ? 1.6 : 1; let burn = U.burn * thirst * (r.rush > 0 ? 1.8 : 1) * dt; const dist = r.v * real;
  if (g.carb > 0) { r.used.carb += dist; g.carb = Math.max(0, g.carb - burn); if (g.carb === 0) say(r, 'low', { bar: g.fat > 0 ? 'carb' : 'tired' }); }
  else if (g.fat > 0) { r.used.fat += dist; g.fat = Math.max(0, g.fat - burn); if (g.fat === 0) say(r, 'low', { bar: 'tired' }); }
  if (g.carb > 0 && g.fat > U.high.fat) g.fat = Math.max(U.high.fat, g.fat - burn * .5);   // an overfull reserve is used up too, or it could never come back to green
  const wasWet = g.water > 0; g.water = Math.max(0, g.water - U.dry * (land.dry || 1) * (r.heat > 0 ? 4 : 1) * dt); if (wasWet && g.water === 0) say(r, 'low', { bar: 'water' });
  r.heat = Math.max(0, r.heat - dt); if (r.rush > 0 && (r.rush = Math.max(0, r.rush - dt)) === 0) say(r, 'slump'); if (r.rush === 0) r.slump = Math.max(0, r.slump - dt);
  const empty = g.carb <= 0 && g.fat <= 0;
  if ((r.tired = empty ? r.tired + dt : 0) > 5) { r.tired = 0; hurt(r, 'tired'); } if ((r.parched = g.water <= 0 ? r.parched + dt : 0) > 6) { r.parched = 0; hurt(r, 'water'); }
  const h = heavy(r); if (h && !r.wasHeavy) say(r, 'heavy'); r.wasHeavy = h;
  // ---- moving
  const want = U.speed * r.pace * (empty ? .6 : 1) * (g.water <= 0 ? .75 : 1) * (h ? .8 : 1) * (r.rush > 0 ? 1.4 : r.slump > 0 ? .65 : 1) * (r.safe > 1.2 ? .7 : 1);
  r.v += clamp(want - r.v, -20 * dt, 12 * dt); const s0 = r.s; r.s += r.v * real;
  r.x += clamp(r.lane * LANE - r.x, -(h ? 8 : 13) * quick * real, (h ? 8 : 13) * quick * real);
  if (r.y > 0 || r.vy > 0) { r.vy -= U.gravity * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; say(r, 'land_feet'); } }
  // ---- what we run into
  for (const t of r.things) {
    if (t.done) continue; if (r.s > t.s + (t.len || 0) + 1 && t.type !== 'food' && !t.past) { t.past = true; say(r, 'past', { what: t.type, s: t.s, clean: !t.hurt }); } const near = t.lane === null || Math.abs(t.lane * LANE - r.x) < 1.15, cross = t.s > s0 - .5 && t.s <= r.s + .5;
    if (t.type === 'food' && near && cross && r.y < 2.4) { t.done = true; g[t.kind] = Math.min(100, g[t.kind] + U.gain[t.kind]); if (t.kind === 'water') r.used.water++; say(r, 'eat', { food: t.food, kind: t.kind, first: !r.told[t.food], lane: t.lane }); r.told[t.food] = 1; }
    else if (t.type === 'rock' && near && cross && r.y < .9) { t.done = true; hurt(r, 'hit'); }
    else if (t.type === 'log' && cross && r.y < .55) { t.done = true; hurt(r, 'hit'); }
    else if (t.type === 'fizz' && near && cross && r.y < 1.1 && r.safe <= 0) { t.done = true; r.rush = 1.3; r.slump = 2.4; g.water = Math.max(5, g.water - 14); say(r, 'fizz'); }
    else if (t.type === 'river' && r.s > t.s && r.s < t.s + t.len && r.y <= .02) { t.done = true; hurt(r, 'fell'); }
    else if (t.type === 'fog' && r.s > t.s && r.s < t.s + t.len) { if (g.shield > 0) { g.shield = Math.max(0, g.shield - U.germs * dt); r.used.shield += dt; } else { if (!t.warned) say(r, 'low', { bar: 'shield' }); t.warned = t.hurt = 1; hurt(r, 'germs'); } }
  }
  r.things = r.things.filter(t => t.s + (t.len || 0) > r.s - 12);
  const all = BARS.every(k => inGreen(r, k)); if (all) r.green += dt;
  if (r.state !== 'run') return;
  // ---- Malnuto: each attack tests one thing; only balance hurts him
  if (r.boss) {
    const b = r.boss; b.hurt = Math.max(0, b.hurt - dt); b.charge = clamp(b.charge + (r.s < land.from + 60 ? 0 : all ? dt / U.charge : -dt * .12), 0, 1);
    if (b.charge >= 1) { b.charge = 0; b.pieces++; b.hurt = 1.4; for (const k of BARS) g[k] = Math.max(8, g[k] - 16); say(r, 'beam', { pieces: b.pieces }); if (b.pieces >= U.pieces) { r.state = 'won'; say(r, 'won'); return; } }
    if ((b.wait -= dt) <= 0) {
      const kind = ['wave', 'germs', 'heat', 'fizz'][b.turn++ % 4], at = r.s + 34; b.wait = 5.4 - b.pieces * .3; say(r, 'attack', { kind });
      if (kind === 'heat') r.heat = 2.4; else { const slot = r.things.filter(t => t.type === 'food' && Math.abs(t.s - at) < 4); for (const t of slot) t.done = true; hazard(r, at, kind === 'wave' ? 'log' : kind === 'germs' ? 'fog' : 'fizz'); }
    }
  }
  spawn(r);
}

// A sensible runner: plays behind the title and in the tests.
export function bot(r, skill = 1) {
  const near = r.things.filter(t => !t.done && t.s > r.s + (t.type === 'food' ? .5 : -.6) && t.s < r.s + 15), out = [];
  const jumpAt = near.find(t => (t.type === 'log' || t.type === 'river') && t.s - r.s < (t.type === 'river' ? 2.6 : 4.2)); if (jumpAt && r.y <= .02) out.push('jump');
  const first = near.filter(t => t.lane !== null).sort((a, b) => a.s - b.s)[0]; if (!first || skill < .5) return out;
  const row = near.filter(t => t.lane !== null && Math.abs(t.s - first.s) < 1); let best = -1e9, go = r.lane;
  for (const l of [-1, 0, 1]) { const t = row.find(t => t.lane === l); let v = -Math.abs(l - r.lane) * 2;
    if (t) v += t.type === 'food' ? (r.g[t.kind] + TUNE.gain[t.kind] > TUNE.high[t.kind] && TUNE.high[t.kind] < 100 ? -30 : 75 - r.g[t.kind]) : -200; if (v > best) { best = v; go = l; } }
  if (go !== r.lane) out.push(go < r.lane ? 'left' : 'right'); return out;
}
