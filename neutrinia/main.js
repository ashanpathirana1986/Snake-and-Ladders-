// Joins it together: input, clock, and the numbers on screen.
import * as R from './rules.js'; import { T } from './text.js'; import { makeScene } from './scene.js'; import { makeSound } from './sound.js'; import { COLOR } from './models.js'; import * as L from './lessons.js'; import * as board from './board.js'; import { SECONDS } from './voice.js';
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, view = makeScene($('c')), sound = makeSound();
let teacher = L.newTeacher(), now = null, r, mode = 'title', who = 'alex', time = 0, bank = 0, toast = 0, speech = 0, prev = 0, slow = 0, dpr = Math.min(devicePixelRatio || 1, 1.75), muted = false, best = 0; try { best = +localStorage.getItem('neutrinia-best') || 0; } catch {}
const ICON = { carb: '<path d="M12 22V8M12 13c-5 0-6-4-6-6 4 0 6 2 6 6zM12 13c5 0 6-4 6-6-4 0-6 2-6 6zM12 8c-2-2-2-4 0-6 2 2 2 4 0 6z"/>', fat: '<path d="M12 2c5 6 7 9 7 13a7 7 0 0 1-14 0c0-4 2-7 7-13z"/>', protein: '<path d="M5 14l7-8 7 8M5 21l7-8 7 8"/>', shield: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z"/>', water: '<path d="M6 3h12l-2 18H8zM7 10h10"/>' };
$('bars').innerHTML = R.BARS.map(k => `<div class="bar" id="b_${k}" style="--c:${COLOR[k]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><i><u style="left:${R.TUNE.low}%;right:${100 - Math.min(100, R.TUNE.high[k])}%"></u><b></b></i><span>${T.bars[k]}</span></div>`).join('');
for (const [i, v] of Object.entries({ h1: T.title, story: T.story, alex: T.alex, luna: T.luna, mute: T.soundOn, h2p: T.paused, resume: T.resume, restart: T.restart, retry: T.retry, h2d: T.downTitle, h2w: T.won, wsay: T.wonSay, again: T.again, home: T.home, ls: T.sage })) $(i).textContent = v;
$('how').innerHTML = T.how.map(x => `<li class="f">${x}</li>`).join('') + T.howKeys.map(x => `<li class="k">${x}</li>`).join('');
const put = (e, v) => { if (e.textContent !== v) e.textContent = v; };
function setMode(m) { mode = m; document.body.dataset.mode = m; }
function tell(a, b = '', tone = '') { put($('ta'), a); put($('tb'), b); $('toast').className = 'on ' + tone; toast = b ? 2.1 : 1.5; }
function title() { r = R.newRun(5); view.reset(); view.who(who); r.s = 6; setMode('title'); }
function begin(n, again) { who = n; teacher = L.newTeacher(again === true); sound.prepare(['start', 'land0', 'land1', 'jump', 'fizz', 'heavy', 'reserve', 'land2', 'water', 'land3', 'shield', 'tired', 'land4', 'won', ...L.REPEATS.map(k => k + '2')]); view.who(n); r = R.newRun(Date.now() % 1e6 | 0); view.reset(); r.state = 'run'; sound.start(); toast = 0; $('toast').className = ''; setMode('run'); }
function pause(on) { if (on && mode === 'run') setMode('pause'); else if (!on && mode === 'pause') { sound.start(); setMode('run'); } }
// ---- lessons: the world stops, Sage Fiber explains, and nobody can skip him
const bd = $('board'), bx = bd.getContext('2d');
function teach() { if (now || !teacher.queue.length || (r.y > .02 && r.state === 'run')) return; const id = teacher.queue.shift(), [head, text] = T.lessons[id]; now = { id, t: 0, wait: 0, len: SECONDS[id] || text.length / 13, on: false, done: false };
  put($('lt'), head); $('lx').innerHTML = ''; now.words = text.split(' ').map((w, i, a) => { const s = document.createElement('span'); s.textContent = w + ' '; $('lx').append(s); return { s, at: a.slice(0, i).join(' ').length / text.length }; });
  $('lgo').disabled = true; put($('lgob'), T.listen); $('lbar').style.width = '0'; const bar = L.LESSONS[L.base(id)].bar; for (const k of R.BARS) $('b_' + k).classList.toggle('teach', id === 'start' || id === 'land4' || k === bar || (id === 'land2' && k === 'fat')); sound.clip(id); setMode('lesson'); }
function lesson(dt) { if (!now.on) { now.wait += dt; if (now.wait > .75 && (sound.ready(now.id) || now.wait > 3)) { now.on = true; sound.say(now.id); } } else now.t += dt;
  const p = Math.min(1, now.t / now.len), k = Math.min(2, devicePixelRatio || 1), w = bd.clientWidth, h = bd.clientHeight; if (bd.width !== Math.round(w * k)) { bd.width = Math.round(w * k); bd.height = Math.round(h * k); } bx.setTransform(k, 0, 0, k, 0, 0); board.draw(bx, w, h, now.id, p, time);
  for (const x of now.words) x.s.className = now.on && x.at <= p + .01 ? 'said' : ''; $('lbar').style.width = p * 100 + '%';
  if (p >= 1 && !now.done) { now.done = true; if (/2$/.test(now.id) && !L.LESSONS[now.id]) return dismiss(); $('lgo').disabled = false; put($('lgob'), teacher.queue.length ? T.next : now.id === 'won' ? T.finish : T.go); } }
function dismiss() { if (!now?.done) return; sound.hush(); const fix = L.LESSONS[L.base(now.id)].fix, id = now.id; now = null; for (const k of R.BARS) $('b_' + k).classList.remove('teach');
  if (teacher.queue.length) return teach(); if (id === 'won') return won(); if (r.state === 'down') return setMode('down'); if (fix || L.REPEATS.includes(L.base(id))) { R.help(r, fix); view.reset(); } count = 1.5; setMode('ready'); }
$('lgo').onclick = dismiss; let count = 0;
function move(m) { if (mode === 'run') R.act(r, m); }

const ON = {
  eat: e => { sound.play('eat', e.kind); view.burst(r, COLOR[e.kind]); if (e.first) tell(...T.foods[e.food], 'good'); const b = $('b_' + e.kind); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); },
  jump: () => sound.play('jump'), low: e => { sound.play('low'); tell(T.low[e.bar], '', 'bad'); }, heavy: () => { sound.play('low'); tell(T.heavy, '', 'bad'); }, fizz: () => { sound.play('fizz'); tell(...T.fizz, 'bad'); view.burst(r, '#ff5fc4', 18); },
  hurt: e => { sound.play('hurt'); view.shake(1); navigator.vibrate?.(50); tell(e.why === 'fell' ? T.fell : e.why === 'hit' ? T.hit : e.why === 'germs' ? T.low.shield : e.why === 'water' ? T.low.water : T.low.tired, '', 'bad'); }, heart: () => { sound.play('heart'); tell(T.heart, '', 'good'); },
  land: e => { if (e.land === R.BOSS) sound.play('attack'); if (!teacher.knowsLands) return; const l = T.lands[e.land]; put($('sw'), l.name); put($('st'), l.say); $('speech').className = 'on'; $('speech').style.setProperty('--c', [COLOR.carb, COLOR.protein, COLOR.fat, COLOR.shield, '#ff5fc4'][e.land]); speech = 6; },
  attack: e => { sound.play('attack'); tell(T.attack[e.kind], '', 'bad'); }, beam: () => { sound.play('beam'); view.beam(); view.shake(.8); view.burst(r, '#fff3a0', 30); tell(...T.beam, 'good'); },
  down: e => { sound.play('hurt'); put($('dsay'), T.down[e.why]); if (!teacher.queue.length) setMode('down'); }, won: () => { sound.play('won'); }
};
function won() { const pc = Math.round(r.green / r.time * 100); if (pc > best) { best = pc; try { localStorage.setItem('neutrinia-best', best); } catch {} } $('did').innerHTML = R.BARS.map(k => `<li style="--c:${COLOR[k]}"><svg viewBox="0 0 24 24">${ICON[k]}</svg><span><b>${T.did[k][0]}</b> ${T.did[k][1](Math.round(r.used[k]))}</span></li>`).join(''); put($('score'), `${T.balanced(pc)}. ${T.best}: ${best}%`); setMode('won'); }

function hud(dt) {
  for (const k of R.BARS) { const e = $('b_' + k), v = r.g[k]; e.querySelector('b').style.width = v.toFixed(0) + '%'; e.classList.toggle('low', v < R.TUNE.low); e.classList.toggle('over', v > R.TUNE.high[k]); }
  put($('hearts'), '♥'.repeat(r.hearts)); put($('lost'), '♥'.repeat(Math.max(0, R.TUNE.hearts - r.hearts)));
  const b = r.boss; $('boss').hidden = !b; $('way').hidden = !!b; if (b) { $('charge').style.width = b.charge * 100 + '%'; const lack = R.BARS.find(k => r.g[k] < R.TUNE.low), much = R.BARS.find(k => r.g[k] > R.TUNE.high[k]); put($('need'), lack ? T.need + T.bars[lack] : much ? T.over + T.bars[much] : T.charging); $('pieces').querySelectorAll('i').forEach((e, i) => e.classList.toggle('got', i < b.pieces)); } else $('dot').style.left = Math.min(100, r.s / R.LANDS[R.BOSS].from * 100) + '%';
  if (toast > 0 && (toast -= dt) <= 0) $('toast').className = ''; if (speech > 0 && (speech -= dt) <= 0) $('speech').className = ''; $('dryness').style.opacity = r.state === 'run' && r.g.water < 25 ? (25 - r.g.water) / 25 : 0;
}
$('pieces').innerHTML = R.BARS.map(k => `<i style="--c:${COLOR[k]}"></i>`).join('');
export function tick(dt) {
  time += dt; if (mode === 'run') { bank = Math.min(bank + dt, .1); for (; bank >= 1 / 90; bank -= 1 / 90) { if (window.demoRun && Math.random() < .3) R.bot(r).forEach(m => R.act(r, m)); R.step(r, 1 / 90); } for (const e of r.events.splice(0)) { L.hear(teacher, e, r.time, r.g.protein < R.TUNE.jumpCost); ON[e.type]?.(e); } teach(); }
  if (mode === 'lesson') lesson(dt); if (mode === 'ready') { count -= dt; put($('rd'), count > .5 ? T.ready : T.goNow); if (count <= 0) setMode('run'); }
  hud(mode === 'run' ? dt : 0); sound.music(mode === 'run', !!r.boss); view.draw(r, mode === 'pause' ? 0 : dt, time, { menu: mode === 'title', calm, lesson: mode === 'lesson', talk: mode === 'lesson' ? sound.talk() : 0 });
}
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const c = e.code; if (mode === 'run') { const m = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump' }[c]; if (m) { e.preventDefault(); if (!e.repeat) move(m); } if (c === 'KeyP' || c === 'Escape') pause(true); } else if (mode === 'pause' && (c === 'KeyP' || c === 'Escape')) pause(false); });
// One swipe, one move: it fires as soon as the finger has gone far enough.
let t0 = null; $('pad').addEventListener('pointerdown', e => { t0 = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false }; try { $('pad').setPointerCapture(e.pointerId); } catch {} });
$('pad').addEventListener('pointermove', e => { if (!t0 || t0.id !== e.pointerId || t0.used) return; const dx = e.clientX - t0.x, dy = e.clientY - t0.y; if (Math.hypot(dx, dy) < 26) return; t0.used = true; if (Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 'left' : 'right'); else if (dy < 0) move('jump'); });
$('pad').addEventListener('pointerup', e => { if (t0 && t0.id === e.pointerId && !t0.used) move('jump'); t0 = null; }); $('pad').addEventListener('pointercancel', () => { t0 = null; });
for (const n of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(n, e => e.preventDefault()); $('pad').addEventListener('touchmove', e => e.preventDefault(), { passive: false });
$('alex').onclick = () => begin('alex'); $('luna').onclick = () => begin('luna'); $('hold').onclick = () => pause(true); $('resume').onclick = () => pause(false); $('restart').onclick = title; $('again').onclick = () => begin(who, true); $('home').onclick = title; $('retry').onclick = () => { R.retry(r); view.reset(); sound.start(); setMode('run'); };
$('mute').onclick = () => { muted = !muted; sound.mute(muted); $('mute').textContent = muted ? T.soundOff : T.soundOn; };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); if (mode === 'lesson') sound.sleep(document.hidden); }); addEventListener('blur', () => pause(true));
function size() { view.size(innerWidth, innerHeight, dpr); } addEventListener('resize', size); title(); size(); board.setIcons(view.icons()); $('load').remove();
function frame(now) { requestAnimationFrame(frame); const raw = (now - prev) / 1000; prev = now; if (raw <= 0) return; if (raw < .5) { slow = Math.max(-60, slow + (raw > 1 / 42 ? 1 : -1)); if (slow > 45 && dpr > .8) { dpr *= .82; slow = -60; size(); } } tick(Math.min(raw, .1)); }
if (!window.stepOnly) requestAnimationFrame(t => { prev = t; requestAnimationFrame(frame); }); window.neutrinia = { tick, begin, get run() { return r; }, get mode() { return mode; } };
