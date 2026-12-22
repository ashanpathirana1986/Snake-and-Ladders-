// All sound is made on the spot: a light marimba tune plus short effects. Starts only after a tap.
export function makeSound() {
  let a, out, on = true, beat = 0, next = 0; const f = n => 261.63 * 2 ** (n / 12);
  function tone(hz, at, len, vol, type = 'sine', to) { const o = a.createOscillator(), g = a.createGain(), t = Math.max(a.currentTime, at); o.type = type; o.frequency.setValueAtTime(hz, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); }
  const tune = [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5], bass = [-12, -5, -10, -5], dark = [0, 3, 7, 8, 12, 8, 7, 3, 1, 5, 8, 12, 13, 12, 8, 5];
  const FX = { eat: k => [0, 4, 7].forEach((n, i) => tone(f({ carb: 7, fat: 5, protein: 12, shield: 14, water: 9 }[k] + n), a.currentTime + i * .05, .22, .16, 'triangle')), jump: () => tone(300, 0, .22, .14, 'sine', 720), hurt: () => { tone(200, 0, .3, .3, 'triangle', 70); }, low: () => { tone(f(3), 0, .16, .13, 'square'); tone(f(-2), a.currentTime + .15, .24, .13, 'square'); }, fizz: () => { tone(500, 0, .4, .1, 'sawtooth', 1500); tone(900, a.currentTime + .5, .7, .1, 'sawtooth', 180); }, attack: () => { tone(110, 0, .5, .22, 'sawtooth', 70); }, beam: () => [0, 4, 7, 12, 16].forEach((n, i) => tone(f(n + 5), a.currentTime + i * .06, .5, .16, 'triangle')), heart: () => [0, 7].forEach((n, i) => tone(f(n + 12), a.currentTime + i * .1, .35, .15)), won: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(f(n), a.currentTime + i * .13, .7, .2, 'triangle')) };
  // Sage Fiber's voice: files are fetched ahead, decoded, and played through the same volume as everything else.
  const clips = {}, raw = {}; let voice = null, ear = null; const buf = new Uint8Array(128);
  const get = id => raw[id] ||= fetch(`audio/en/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete raw[id]; return null; });
  async function clip(id) { if (clips[id] || !a) return clips[id]; const b = await get(id); return b && a ? (clips[id] = await a.decodeAudioData(b.slice(0)).catch(() => null)) : null; }
  return {
    prepare: async ids => { for (const id of ids) await get(id); }, clip, ready: id => !!clips[id],
    say(id) { this.hush(); if (!a || !clips[id]) return; if (!ear) { ear = a.createAnalyser(); ear.fftSize = 256; ear.connect(out); } voice = a.createBufferSource(); voice.buffer = clips[id]; const g = a.createGain(); g.gain.value = 1.25; voice.connect(g).connect(ear); voice.start(); voice.onended = () => { voice = null; }; },
    hush() { try { voice?.stop(); } catch {} voice = null; }, talk() { if (!voice || !ear) return 0; ear.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 55); },
    sleep(v) { if (a) (v ? a.suspend() : a.resume()).catch(() => {}); },
    start() { try { if (!a) { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createGain(); out.gain.value = on ? .8 : 0; out.connect(a.destination); } a.resume().catch(() => {}); next = 0; } catch { a = null; } },
    mute(v) { on = !v; if (a) out.gain.value = on ? .8 : 0; }, play(n, x) { if (a && FX[n]) FX[n](x); },
    music(playing, boss) { if (!a || !playing || a.state !== 'running') { next = 0; return; } const st = boss ? .155 : .19; if (!next) next = a.currentTime + .05; while (next < a.currentTime + .18) { const n = (boss ? dark : tune)[beat % 16]; if (beat % 8 !== 7) tone(f(n), next, .28, .055, 'triangle'); if (beat % 4 === 0) tone(f(bass[(beat >> 2) % 4]), next, .4, .1, 'sine'); beat++; next += st; } }
  };
}
