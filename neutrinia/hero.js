// The player's hero: body, clothes and armour. Every armour piece hangs on a body part, so it moves with it.
import * as THREE from './three.module.min.js';
import { glass } from './paint.js'; import { COLOR, PAINT, ball, box, cone, flat, merge, piece, put, ring, tube } from './models.js';
const GOLD = '#ffd34d', gem = (c, x, y, z, s, sy = s * 1.3) => piece(new THREE.OctahedronGeometry(1), c, put(x, y, z, s, sy, s * .7)), star = (x, y, z, s, c = GOLD, ry = 0) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? .45 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return piece(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }).translate(0, 0, -.15), c, put(x, y, z, s, s, s, 0, ry, 0)); };
// on: which part it hangs on. make(s): its shapes; s is -1 or 1 for the left or right side.
export const starShape = (x, y, z, s, c) => star(x, y, z, s, c);
export const PIECES = {
  boots: { on: 'leg', make: s => [ball(GOLD, 0, -.55, -.05, .155, .125, .235), tube(COLOR.carb, 0, -.4, 0, .14, .16, .2), ring('#fff7e6', 0, -.3, 0, .155, .03, 6.2832, 1.57), ball('#fff7e6', s * .17, -.4, .08, .04, .13, .1, -.6), ball('#fff7e6', s * .18, -.46, .13, .035, .1, .08, -.9)] },
  gauntlets: { on: 'arm', make: s => [tube(COLOR.protein, 0, -.3, 0, .12, .1, .24), ball(COLOR.protein, 0, -.45, 0, .13), ring(GOLD, 0, -.19, 0, .115, .03, 6.2832, 1.57), gem(GOLD, s * .12, -.31, 0, .06)] },
  belt: { on: 'body', make: () => [ring(COLOR.fat, 0, -.2, 0, .275, .065, 6.2832, 1.57), ball(GOLD, 0, -.2, -.27, .1, .1, .05), gem(COLOR.fat, 0, -.2, -.32, .055), ...[-1, 1].map(s => box('#c95a1f', s * .29, -.24, .02, .1, .16, .14))] },
  plate: { on: 'body', make: () => [ball(COLOR.shield, 0, .06, -.045, .325, .3, .235), ball('#8ddb5a', 0, .08, -.15, .2, .2, .15), gem('#b9ecf4', 0, .08, -.31, .085), ring(GOLD, 0, .29, 0, .17, .04, 6.2832, 1.57), ...[-1, 1].flatMap(s => [ball(COLOR.shield, s * .36, .24, 0, .17, .13, .18), gem('#b9ecf4', s * .4, .38, 0, .06, .11)])] },
  crown: { on: 'head', spin: true, make: () => [...Object.values(COLOR).flatMap((c, i) => { const a = i * 1.2566; return [piece(new THREE.TorusGeometry(.42, .055, 8, 10, 1.05), c, put(0, .62, 0, 1, 1, 1, Math.PI / 2, 0, a)), cone(c, Math.cos(a + .52) * .42, .74, Math.sin(a + .52) * .42, .07, .24), ball('#fff7e6', Math.cos(a + .52) * .42, .88, Math.sin(a + .52) * .42, .04)]; })] },
  cape: { on: 'body', cape: true, make: () => ['#e63950', '#ff7d3b', '#ffc21f', '#39b54a', '#1fa2ee'].map((c, i) => box(c, (i - 2) * .125, -.42, 0, .126, 1.0 - Math.abs(i - 2) * .05, .03)) },
  wings: { on: 'body', flap: true, make: s => [0, 1, 2].map(i => ball(i % 2 ? '#dff3ff' : '#ffffff', s * (.3 + i * .15), .22 + i * .13, .36, .27 - i * .03, .08, .035, 0, 0, s * (.35 + i * .3))) },
  pads: { on: 'body', make: () => [-1, 1].flatMap(s => [ball(GOLD, s * .37, .22, 0, .14, .1, .15), star(s * .42, .36, 0, .15, '#fff3a0', s * .3), star(s * .42, .36, .02, .1, '#ff7d3b', s * .3)]) },
  goggles: { on: 'head', make: () => [ring('#2a5f33', 0, .14, 0, .405, .045, 6.2832, 1.57), ...[-1, 1].flatMap(s => [tube('#2a5f33', s * .15, .2, -.36, .125, .125, .1, 1.3), tube('#a4f07d', s * .15, .205, -.4, .1, .1, .07, 1.3)])] },
  flask: { on: 'body', make: () => [tube(COLOR.water, .27, .02, .29, .085, .085, .3), tube('#e9f8ff', .27, .2, .29, .05, .05, .08), ring('#fff', .27, .02, .29, .088, .018, 6.2832, 1.57)] },
  trail: { on: 'none', make: () => [star(0, .18, 0, .42), star(-.45, -.28, 0, .26, '#ff7d3b'), star(.42, -.32, 0, .2, '#1fa2ee')] },
  band: { on: 'head', make: () => [ring('#e63950', 0, .08, .02, .412, .05, 6.2832, 1.57), ...[-1, 1].map(s => box('#e63950', .1 * s, -.06, .46, .09, .3, .03, .5, 0, s * .4)), star(0, .1, -.44, .075)] },
  medal: { on: 'body', make: () => [...[-1, 1].map(s => box('#1fa2ee', s * .08, .16, -.27, .05, .26, .03, -.2, 0, s * .45)), tube(GOLD, 0, -.02, -.325, .1, .1, .04, 1.57), star(0, -.02, -.355, .06, '#ff7d3b')] }
};
const HAIR = {
  spiky: c => [ball(c, 0, .09, .07, .43, .39, .39), ...[-.25, -.05, .16, .3].map(x => cone(c, x, .47 - Math.abs(x) * .3, -.02, .13, .28, -.3, 0, -x * 1.6))],
  short: c => [ball(c, 0, .1, .06, .425, .37, .39), ball(c, -.12, .3, -.2, .24, .12, .16, 0, 0, .2)],
  curly: c => [ball(c, 0, .1, .07, .42, .38, .38), ...[...Array(16)].map((_, i) => { const a = i * 2.4, y = .1 + (i % 5) * .09, q = Math.sqrt(Math.max(.05, .2 - (y - .08) ** 2)); return ball(c, Math.cos(a) * q, y, Math.max(-.22, Math.sin(a) * q) + .06, .145); })],
  tail: c => [ball(c, 0, .09, .07, .43, .39, .39), ball(c, 0, .22, .42, .16), ball(c, 0, -.05, .52, .17, .3, .15), ring('#ff7d3b', 0, .16, .43, .17, .05)],
  bob: c => [ball(c, 0, .09, .07, .44, .4, .4), ball(c, 0, -.12, .13, .43, .3, .32), ...[-1, 1].map(s => ball(c, s * .36, -.12, -.05, .12, .27, .2)), ball(c, 0, .28, -.24, .32, .1, .13)],
  buns: c => [ball(c, 0, .09, .07, .43, .39, .39), ...[-1, 1].flatMap(s => [ball(c, s * .32, .4, .08, .19), ring('#ff7d3b', s * .26, .32, .08, .12, .035, 6.2832, 1.2, 0, 0)])],
  wavy: c => [ball(c, 0, .09, .07, .44, .4, .4), ...[...Array(5)].map((_, i) => ball(c, (i - 2) * .15, -.3 - (i % 2) * .06, .26, .12, .4, .12)), ...[-1, 1].map(s => ball(c, s * .38, -.16, .02, .1, .3, .16))]
};
export function hero(look, gear = []) {
  const { skin, hair, hairC, top, leg, shoe, pack } = look, g = new THREE.Group(), has = n => gear.includes(n), mk = (l, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(merge(l), PAINT); o.castShadow = true; o.position.set(x, y, z); return o; };
  const rosy = new THREE.Color(skin).lerp(new THREE.Color('#ff5a4f'), .22), brow = new THREE.Color(hairC).lerp(new THREE.Color('#1b1210'), .4);
  const body = mk([ball(top, 0, 0, 0, .3, .38, .23), ball(leg, 0, -.3, 0, .28, .17, .22), box(pack, 0, .06, .24, .34, .42, .17), box('#fff', 0, .02, .335, .2, .13, .02), ...[-1, 1].map(s => box(pack, s * .15, .1, -.2, .07, .4, .04))], 0, 1.02);
  const head = mk([ball(skin, 0, 0, 0, .4, .4, .37), ...HAIR[hair](hairC), ...[-1, 1].flatMap(s => [ball(skin, s * .4, -.05, 0, .1, .12, .07), ball(rosy, s * .24, -.15, -.265, .085, .06, .05), box(brow, s * .165, .165, -.335, .14, .036, .04, .2, s * .4, -s * .05)]), ball(skin, 0, -.09, -.37, .055, .045, .05), piece(new THREE.SphereGeometry(1, 14, 8, 0, 6.2832, 1.5708, 1.5708), '#6e1f24', put(0, -.165, -.322, .115, .095, .05, .25)), box('#fff', 0, -.178, -.366, .13, .028, .02, .25)], 0, 1.68);
  // eyes on their own, so they can blink
  const look2 = mk([-1, 1].flatMap(s => [ball('#fff', s * .155, 0, -.312, .1, .125, .06, 0, s * .3), ball('#4a2a16', s * .145, -.008, -.357, .066, .088, .03), ball('#120a08', s * .143, -.008, -.375, .042, .06, .024), ball('#fff', s * .143 - .025, .034, -.396, .02, .024, .012), ball('#fff', s * .143 + .022, -.034, -.394, .011, .013, .01)])); look2.position.y = -.01; look2.castShadow = false; head.add(look2);
  const limb = (x, y, l) => { const o = new THREE.Group(); o.position.set(x, y, 0); o.add(mk(l)); g.add(o); return o; };
  const A = [-1, 1].map(s => limb(s * .33, 1.22, [tube(top, 0, -.09, 0, .085, .1, .22), tube(skin, 0, -.28, 0, .06, .07, .24), ball(skin, 0, -.43, 0, .085)])), Lg = [-1, 1].map(s => limb(s * .15, .7, [tube(leg, 0, -.13, 0, .11, .13, .3), tube(skin, 0, -.36, 0, .075, .085, .24), tube('#fff', 0, -.47, 0, .088, .09, .07), ball(shoe, 0, -.57, -.05, .13, .1, .2), ball('#fff', 0, -.625, -.05, .135, .045, .205), box('#fff', 0, -.5, -.12, .11, .03, .1, .5)])); g.add(body, head);
  let spin = null, cape = null; const flap = [];
  for (const n of gear) { const p = PIECES[n]; if (!p || p.on === 'none') continue; if (p.on === 'leg' || p.on === 'arm') (p.on === 'leg' ? Lg : A).forEach((o, i) => o.add(mk(p.make(i ? 1 : -1)))); else if (p.flap) for (const s of [-1, 1]) { const w = mk(p.make(s)); body.add(w); flap.push([w, s]); } else { const m = mk(p.make(1)); if (p.cape) { m.position.set(0, .28, .37); cape = m; } if (p.spin) { spin = m; m.position.y = { spiky: -.02, buns: .02, curly: -.05 }[hair] ?? -.16; } (p.on === 'head' ? head : body).add(m); } }
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1.2, 28, 20), glass('#7df58f', 0)); bub.scale.set(.86, 1.02, .86); bub.position.y = 1.12; bub.renderOrder = 4; g.add(bub); let squash = 0, was = 0;
  g.trail = has('trail');
  g.pose = (r, t, cheer) => { const air = r.y > .05 || cheer, w = r.state === 'ready' ? 0 : r.v / 13, a = Math.sin(t * 13 * Math.max(.6, w)) * (w ? 1 : 0); Lg[0].rotation.x = air ? .5 : a; Lg[1].rotation.x = air ? (cheer ? -.4 : -1) : -a; A[0].rotation.x = air ? -2.4 : -a * .9; A[1].rotation.x = air ? -2.4 : a * .9; A[0].rotation.z = cheer ? -.6 : -.2; A[1].rotation.z = cheer ? .6 : .2;
    body.position.y = 1.02 + Math.abs(a) * .06; head.position.y = 1.68 + Math.abs(a) * .07; g.rotation.z = (r.x - r.lane * 2.4) * .12; const tired = !cheer && (r.g.water <= 0 || (r.g.carb <= 0 && r.g.fat <= 0) || r.slump > 0); head.rotation.x = body.rotation.x = tired ? -.35 : -.08; g.visible = !(r.safe > 0 && r.falls && Math.sin(t * 30) > .3);
    if (spin) spin.rotation.y = t * 1.1; if (cape) cape.rotation.x = w ? -.45 - Math.sin(t * 9) * .1 : -.12 - Math.sin(t * 2) * .03; for (const [o, s] of flap) o.rotation.z = s * Math.sin(t * (r.y > .05 ? 26 : 7)) * (r.y > .05 ? .3 : .1);
    const s = r.state === 'ready' ? 0 : r.g.shield / 100; bub.visible = s > .02 && !cheer; bub.material.uniforms.amt.value = .18 + s * .55;
    look2.scale.y = tired ? .55 : (t * .29 + .3) % 1 > .965 ? .12 : cheer ? 1.08 : 1; if (was > .05 && r.y <= .05) squash = 1; was = r.y; squash *= .8; const k = squash * .16 - (r.y > .05 ? .05 : 0); g.scale.set(1 + k * .6, 1 - k, 1 + k * .6); };
  g.free = () => g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); return g;
}
// One piece on its own, sized to fill a small picture
export function pieceAlone(n) { const p = PIECES[n], m = new THREE.Mesh(merge(p.on === 'leg' || p.on === 'arm' || p.flap ? [-1, 1].flatMap(s => p.make(s).map(q => q.applyMatrix4(put(p.flap ? 0 : s * .24, 0, 0)))) : p.make(1)), PAINT), b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); m.geometry.translate(-c.x, -c.y, -c.z); m.scale.setScalar(1.45 / Math.max(z.x, z.y, z.z)); return m; }
