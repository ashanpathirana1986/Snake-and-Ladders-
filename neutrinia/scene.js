// Draws a run. Reads the rules' state, never changes it.
import * as THREE from 'three';
import { LANDS, LANE } from './rules.js';
import { BEND, COLOR, DECOR, curved, flat, lam, food, FOOD, guardian, hero, malnuto, merge, sage, thing } from './models.js';
// sky top, sky low, ground, ground patches, road, haze density
const LOOK = [['#2f9df0', '#c9efff', '#a9cf4a', '#e6c944', '#dfb978'], ['#3b8fe6', '#ffe1cf', '#8ec25a', '#d5895a', '#dba57f'], ['#36a3e8', '#ffeab8', '#f0c878', '#e0a55a', '#d99a5c'], ['#2b8d9e', '#c8f0d2', '#58b07c', '#3a8f7a', '#b9b083'], ['#2c1259', '#f07ab8', '#5b3a86', '#7a4aa6', '#a987c4']].map(a => a.map(c => new THREE.Color(c)));
const END = LANDS.map((l, i) => LANDS[i + 1]?.from ?? 3400);

export function makeScene(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 900); scene.fog = new THREE.Fog('#c9efff', 60, 175);
  scene.add(new THREE.HemisphereLight('#ffffff', '#c9a878', 1.75)); const sun = new THREE.DirectionalLight('#fff1d0', 2.0); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 30, bottom: -16, near: 1, far: 90 }); scene.add(sun, sun.target);
  const skyU = { a: { value: LOOK[0][0].clone() }, b: { value: LOOK[0][1].clone() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      float puff(vec2 p){vec2 c=floor(p);float m=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 q=c+vec2(i,j);if(h(q)>.5){vec2 o=q+.5+(vec2(h(q+3.),h(q+7.))-.5)*.5;for(int k=0;k<3;k++){vec2 w=p-o-vec2(float(k)*.24-.24,(k==1)?.07:0.);w.y*=1.7;m=max(m,1.-smoothstep(.13+.07*h(q+float(k)),.2+.07*h(q+float(k)),length(w)));}}}return m;}
      void main(){vec3 v=normalize(d);vec3 c=mix(b,a,smoothstep(-.05,.55,v.y));if(v.y>.02){vec2 p=vec2(atan(v.x,-v.z)*3.2,v.y*7.);c=mix(c,mix(vec3(1.),b,.25),puff(p)*.85*smoothstep(.02,.12,v.y));}gl_FragColor=linearToOutputTexel(vec4(c,1.));}`.replace('linearToOutputTexel', '') })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  // sky colours are given as they should look on screen
  const shown = c => c.clone().convertLinearToSRGB();

  // ---- the ground, the road and what grows beside it, one land after another
  const near = []; let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  LANDS.forEach((l, i) => { const from = l.from - (i ? 0 : 60), to = END[i], [, , g1, g2, rd] = LOOK[i];
    for (let s = from; s < to; s += 60) { const e = Math.min(60, to - s), P = (w, col, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, e, w > 20 ? 24 : 2, 20).rotateX(-Math.PI / 2), lam({ color: col })); m.position.set(0, y, -(s + e / 2)); m.receiveShadow = true; scene.add(m); near.push({ m, a: s, b: s + e }); }; P(260, g1, -.06); P(8.4, rd, 0); }
    const D = DECOR[i].map(f => merge(f())), lists = [[], [], []], patch = []; for (let s = from + 4; s < to; s += 3.1) for (const sd of [-1, 1]) { const k = i === 0 ? (R() < .72 ? 0 : R() < .3 ? 1 : 2) : R() * 3 | 0; lists[k].push([sd * (5.6 + (k ? 1.4 : 0) + R() * (R() < .5 ? 4 : 26)), s + R() * 3, .8 + R() * .6, R() * 6]); if (R() < .5) patch.push([sd * (9 + R() * 40), s, 2 + R() * 5, 0]); }
    const M = new THREE.Matrix4(), inst = (geo, mat, L, y, flatY, sh) => { for (let s = from; s < to; s += 60) { const a = L.filter(p => p[1] >= s && p[1] < s + 60); if (!a.length) continue; const m = new THREE.InstancedMesh(geo, mat, a.length); a.forEach((p, n) => m.setMatrixAt(n, M.compose(new THREE.Vector3(p[0], y, -p[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, p[3], 0)), new THREE.Vector3(p[2], flatY || p[2], p[2])))); m.castShadow = sh; m.frustumCulled = false; scene.add(m); near.push({ m, a: s, b: s + 60 }); } };
    lists.forEach((L, k) => inst(D[k], lam({ vertexColors: true }), L, -.05, 0, true)); inst(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), lam({ color: g2 }), patch, -.03, 1, false);
    const edge = [], stones = []; for (let s = from; s < to; s += 2.2) for (const sd of [-1, 1]) stones.push([sd * 4.25, s, .8 + R() * .4, R() * 6]); const st = new THREE.SphereGeometry(.3, 8, 5); st.scale(1, .6, 1); inst(st, lam({ color: '#fff7e6' }), stones, 0, 0, false);
    const dots = []; for (let s = from; s < to; s += 4) for (const x of [-1.2, 1.2]) dots.push([x, s, 1, 0]); inst(new THREE.PlaneGeometry(.12, 1.5).rotateX(-Math.PI / 2), flat({ color: rd.clone().lerp(new THREE.Color('#fff'), .6), polygonOffset: true, polygonOffsetFactor: -2 }), dots, .012, 1, false);
  });
  // rolling hills on the horizon
  const hills = new THREE.Group(), hm = [new THREE.MeshBasicMaterial({ fog: false }), new THREE.MeshBasicMaterial({ fog: false })]; for (let i = 0; i < 18; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), hm[i % 2]); h.position.set((i - 8.5) * 46, -46 - i % 2 * 6, -(i % 2 ? 330 : 390)); h.scale.set(52, 38 + i * 7 % 24, 20); h.renderOrder = i % 2 - 8; h.material.depthWrite = false; hills.add(h); } scene.add(hills);
  // guardians wait at the gates of their lands
  const guards = [0, 1, 2, 3].map(i => { const g = guardian(i); g.position.set(i % 2 ? 6.6 : -6.6, 0, -(LANDS[i].from + 24)); g.rotation.y = i % 2 ? -.35 : .35; g.scale.setScalar(1.15); scene.add(g); return g; });
  const gates = LANDS.slice(1).map((l, i) => { const g = new THREE.Group(), c = i === 3 ? '#4a1c78' : ['', COLOR.protein, COLOR.fat, COLOR.shield][i + 1], arch = new THREE.Mesh(new THREE.TorusGeometry(4.9, .38, 12, 36, Math.PI), lam({ color: c })), in2 = new THREE.Mesh(new THREE.TorusGeometry(4.35, .16, 8, 36, Math.PI), lam({ color: '#fff7e6' })); arch.castShadow = true; g.add(arch, in2); g.scale.set(1.35, 2.1, 1); g.position.z = -l.from; scene.add(g); return g; });
  const bad = malnuto(); scene.add(bad); bad.visible = false; let kid = null, kidName = '';
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5, .9, 1, 14, 1, true), flat({ color: '#fffbe0', transparent: true, opacity: .85, side: THREE.DoubleSide })); scene.add(beam);

  const wise = sage(); wise.visible = false; scene.add(wise); let near01 = 0, side = 1;
  const live = new Map(), spare = {}; function show(t) { const key = t.food || t.type, o = (spare[key] ||= []).pop() || (t.food ? food(t.food, t.kind) : thing(t.type, t.len)); o.key = key; o.position.set(t.lane === null ? 0 : t.lane * LANE, 0, -(t.s + (t.len || 0) / 2)); o.scale.setScalar(1); scene.add(o); live.set(t.id, o); return o; }
  const BITS = 60, bits = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 6, 5), flat({}), BITS), B = [...Array(BITS)].map(() => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })), M = new THREE.Matrix4(); for (let i = 0; i < BITS; i++) bits.setColorAt(i, new THREE.Color('#fff')); bits.frustumCulled = false; scene.add(bits); let bn = 0, shake = 0, blend = 0, beamT = 0, portrait = true, cx = 0;
  const top = new THREE.Color(), lowC = new THREE.Color();
  return {
    size(w, h, d) { gl.setPixelRatio(d); gl.setSize(w, h, false); cam.aspect = w / h; portrait = h > w; },
    who(n) { if (n === kidName) return; if (kid) scene.remove(kid); kid = hero(n); kidName = n; scene.add(kid); },
    reset() { for (const o of live.values()) scene.remove(o); live.clear(); },
    burst(r, color, n = 12) { for (let i = 0; i < n; i++) { const b = B[bn++ % BITS]; b.life = .6; b.p.set(r.x, r.y + 1.2, -r.s - 1); b.v.set((Math.random() - .5) * 8, Math.random() * 6 + 1, -r.v + (Math.random() - .5) * 6); bits.setColorAt((bn - 1) % BITS, new THREE.Color(color)); } bits.instanceColor.needsUpdate = true; },
    shake(v) { shake = v; }, beam() { beamT = .7; },
    // Small pictures of every food, for the lesson drawings
    icons() { const g2 = new THREE.WebGLRenderer({ antialias: true, alpha: true }), s2 = new THREE.Scene(), c2 = new THREE.PerspectiveCamera(30, 1, .1, 20), out = {}; g2.setSize(144, 144, false); c2.position.set(0, .5, 3.6); c2.lookAt(0, .02, 0); const l = new THREE.DirectionalLight('#fff', 2.4); l.position.set(-2, 4, 4); s2.add(l, new THREE.HemisphereLight('#fff', '#d8c8b0', 2.2)); const keep = BEND.value.clone(); BEND.value.set(0, 0);
      for (const n in FOOD) { const f = food(n, 'carb').it; f.position.y = 0; f.scale.setScalar(1.05); f.rotation.y = .25; s2.add(f); g2.render(s2, c2); s2.remove(f); const c = document.createElement('canvas'); c.width = c.height = 144; c.getContext('2d').drawImage(g2.domElement, 0, 0); out[n] = c; } g2.dispose(); g2.forceContextLoss(); BEND.value.copy(keep); return out; },
    draw(r, dt, time, { menu, calm, lesson, talk = 0 }) {
      const z = -r.s, L = Math.max(0, r.land); BEND.value.x = calm ? 0 : Math.sin(r.s / 95) * .0011;
      kid.position.set(r.x, r.y, z); kid.pose(r, time); if (lesson && near01 === 0) side = r.lane > 0 ? -1 : 1; near01 = Math.max(0, Math.min(1, near01 + (lesson ? 1.7 : -2.6) * dt)); const le = near01 * near01 * (3 - 2 * near01);
      kid.rotation.y = -side * 2.5 * le; wise.visible = near01 > 0; if (lesson) kid.visible = true; if (wise.visible) { const pop = Math.min(1, near01 * 1.25); wise.position.set(r.x + side * 2.1, Math.sin(pop * Math.PI) * 1.3, z - .7); wise.scale.setScalar(.05 + 1.02 * pop); wise.rotation.y = (1 - pop) * 7 - side * .25; wise.pose(time, talk); }
      const seen = new Set(); for (const t of r.things) { if (t.done && t.type === 'food') continue; if (t.s > r.s + 120) continue; seen.add(t.id); const o = live.get(t.id) || show(t); o.visible = near01 < .05 || t.s > r.s + 13;
        if (t.food) { o.it.rotation.y = Math.sin(time * 1.8 + t.id) * .55; o.it.position.y = 1.15 + Math.sin(time * 3 + t.id) * .08; } if (t.type === 'fizz') { o.it.position.y = Math.abs(Math.sin(time * 5 + t.id)) * .35; o.it.rotation.z = Math.sin(time * 5 + t.id) * .12; } if (o.germs) for (const [i, g] of o.germs.entries()) { g.position.y = g.home.y + Math.sin(time * 2.4 + i) * .35; g.position.x = g.home.x + Math.sin(time * 1.3 + i * 2) * .5; g.rotation.y = Math.sin(time + i) * .5; } }
      for (const [id, o] of live) if (!seen.has(id)) { scene.remove(o); live.delete(id); spare[o.key].push(o); }
      for (const n of near) n.m.visible = n.b > r.s - 16 && n.a < r.s + 175;
      guards.forEach((g, i) => { g.visible = Math.abs(LANDS[i].from + 24 - r.s) < 150; g.it.position.y = Math.abs(Math.sin(time * 2.6 + i)) * .3; g.it.rotation.z = Math.sin(time * 2.6 + i) * .05; }); gates.forEach((g, i) => { g.visible = Math.abs(LANDS[i + 1].from - r.s) < 160; });
      const b = r.boss; bad.visible = !!b && r.state !== 'won' || beamT > 0; if (bad.visible && b) { const far = 19 + Math.max(0, 1 - (r.s - LANDS[4].from) / 40) * 40; bad.position.set(Math.sin(time * .9) * 2.2, 4 + Math.sin(time * 2) * .45, z - far); bad.rotation.z = Math.sin(time * 1.4) * .08; const hit = b.hurt > 0; bad.scale.setScalar(1.25 + (hit ? Math.sin(time * 40) * .08 : 0)); bad.it.material.emissive.set(hit ? '#ff9fe0' : '#000'); bad.core.forEach((c, i) => { c.visible = i >= b.pieces; }); }
      beamT -= dt; beam.visible = beamT > 0; if (beam.visible) { const a = new THREE.Vector3(r.x, r.y + 1.5, z), d = bad.position.clone().sub(a); beam.position.copy(a).addScaledVector(d, .5); beam.scale.set(beamT * 1.3, d.length(), beamT * 1.3); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
      B.forEach((p, i) => { if (p.life > 0) { p.life -= dt; p.v.y -= 14 * dt; p.p.addScaledVector(p.v, dt); } bits.setMatrixAt(i, M.makeScale(...Array(3).fill(Math.max(0, p.life) * 1.8)).setPosition(p.p)); }); bits.instanceMatrix.needsUpdate = true;
      // light and air of each land melt into the next
      blend += (L - blend) * Math.min(1, dt * 1.2); if (menu && Math.abs(blend - L) > 1) blend = L; const i = Math.min(3, Math.floor(blend)), f = blend - i; top.copy(LOOK[i][0]).lerp(LOOK[i + 1][0], f); lowC.copy(LOOK[i][1]).lerp(LOOK[i + 1][1], f); skyU.a.value.copy(shown(top)); skyU.b.value.copy(shown(lowC)); scene.fog.color.copy(lowC); hm[0].color.copy(LOOK[i][2]).lerp(LOOK[i + 1][2], f).lerp(lowC, .72); hm[1].color.copy(LOOK[i][2]).lerp(LOOK[i + 1][2], f).lerp(lowC, .5);
      cx += (r.x * .62 - cx) * Math.min(1, dt * 7); shake = Math.max(0, shake - dt * 2.2);
      if (menu) { cam.fov = portrait ? 50 : 42; cam.position.set(r.x + 1.7, 1.9, z - 6.6); cam.lookAt(r.x + (portrait ? 0 : 1.6), portrait ? .25 : 1.1, z); }
      else { cam.fov = (portrait ? 64 : 52) + (r.rush > 0 && !calm ? 8 : 0); cam.position.set(cx, (portrait ? 5 : 4.3) + r.y * .25, z + (portrait ? 7.6 : 6.6)); cam.lookAt(cx * .9, portrait ? 1.5 : 1.7, z - 9); if (shake && !calm) { cam.position.x += Math.sin(time * 70) * shake * .25; cam.position.y += Math.cos(time * 61) * shake * .2; } }
      if (le > 0 && !menu) { const a = cam.position.clone(), q = cam.quaternion.clone(), f0 = cam.fov, mid = r.x + side * 1.05; if (portrait) { cam.position.set(mid, 3, z + 11.4); cam.lookAt(mid, -.95, z - 1); } else { cam.position.set(mid + 3.3, 2.5, z + 7.4); cam.lookAt(mid + 3.3, 1.1, z - 1); } cam.fov = 50; cam.position.lerpVectors(a, cam.position, le); cam.quaternion.copy(q.slerp(cam.quaternion, le)); cam.fov = f0 + (50 - f0) * le; }
      cam.updateProjectionMatrix(); sky.position.copy(cam.position); hills.position.set(cam.position.x * .8, 0, cam.position.z); hills.visible = !menu; const sz = Math.round((z - 8) / 2) * 2; sun.target.position.set(0, 0, sz); sun.position.set(-14, 26, sz + 14);
      if (!window.skipDraw) gl.render(scene, cam);
    }
  };
}
