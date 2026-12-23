// The look of Neutrinia: materials, painted textures and air. Nothing here knows about the game.
import * as THREE from './three.module.min.js';
export const BEND = { value: new THREE.Vector2(0, .0011) }, TIME = { value: 0 }, RIM = { value: new THREE.Color('#fff3c0') }, AIR = { value: new THREE.Color('#fff') };
const BENDER = 'float bz=mvPosition.z*mvPosition.z;mvPosition.y-=bz*bend.y;mvPosition.x+=bz*bend.x;\n';
export const shown = c => new THREE.Color(c).convertLinearToSRGB();            // for shaders that write straight to the screen
// Every material curves the world away from the camera, so the road dips and winds. Lit ones also get a soft rim of light and a shine.
export function curved(m, { gloss = .2, rim = .5, sway = 0 } = {}) {
  const u = { gloss: { value: gloss }, rimAmt: { value: rim }, sway: { value: sway } }; if (sway) m.defines = { ...m.defines, SWAY: 1 };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, { bend: BEND, now: TIME, rimCol: RIM });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 bend;uniform float now,sway;').replace('#include <project_vertex>', THREE.ShaderChunk.project_vertex.replace('gl_Position', BENDER + 'gl_Position'))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#if defined(SWAY) && defined(USE_INSTANCING)\nfloat sw=instanceMatrix[3].x*.7+instanceMatrix[3].z*.35;float sh=max(0.,position.y);transformed.x+=sin(now*1.7+sw)*sway*sh;transformed.z+=cos(now*1.3+sw*1.3)*sway*.6*sh;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gloss,rimAmt;uniform vec3 rimCol;')
      .replace('#include <opaque_fragment>', `#if defined(LAMBERT) && NUM_DIR_LIGHTS > 0
        vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),3.);vec3 hv=normalize(directionalLights[0].direction+vd);
        outgoingLight+=rimCol*fr*rimAmt*(.16+.84*diffuseColor.rgb);outgoingLight+=vec3(1.,.97,.9)*pow(clamp(dot(normal,hv),0.,1.),mix(14.,70.,gloss))*gloss*.55;
      #endif
      #include <opaque_fragment>`); };
  return m;
}
export const lam = (o, look) => curved(new THREE.MeshLambertMaterial(o), look), flat = o => curved(new THREE.MeshBasicMaterial(o));
export const PAINT = lam({ vertexColors: true }), SHINY = lam({ vertexColors: true }, { gloss: .85, rim: .55 }), LEAFY = lam({ vertexColors: true }, { gloss: .08, rim: .42, sway: .03 });
// A shader of our own, curved like the rest
export function own(frag, uniforms = {}, opt = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { bend: BEND, now: TIME, air: AIR, ...uniforms }, ...opt,
    vertexShader: `uniform vec2 bend;uniform float now;varying vec3 vN,vE,vP;varying vec2 vU;varying float vD;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mvPosition=viewMatrix*w;vE=-mvPosition.xyz;vD=length(vE);vN=normalMatrix*normal;${BENDER}gl_Position=projectionMatrix*mvPosition;}`,
    fragmentShader: `uniform float now;uniform vec3 air;varying vec3 vN,vE,vP;varying vec2 vU;varying float vD;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n${frag}` });
}
// A soap bubble in one colour: clear in the middle, bright at the edge, with a window of light on it
export const glass = (color, strong = 1) => own(`uniform vec3 col;uniform float amt;void main(){vec3 N=normalize(vN),E=normalize(vE);float f=1.-abs(dot(N,E));float e=pow(f,2.4);
  float w=smoothstep(.945,.985,dot(N,normalize(vec3(-.5,.62,.6))))+.6*smoothstep(.975,.99,dot(N,normalize(vec3(.5,-.45,.7))));float s=.5+.5*sin(vP.y*5.+now*2.+f*6.);
  vec3 c=mix(col,vec3(1.),w*.9+e*.18*s);float a=(.05+e*.95+w*.75)*amt*(1.-smoothstep(75.,135.,vD));gl_FragColor=vec4(c,clamp(a,0.,1.));}`, { col: { value: shown(color) }, amt: { value: strong } });
export const glow = (color, strong = .6) => own(`uniform vec3 col;uniform float amt;void main(){float d=length(vU-.5)*2.;float a=pow(max(0.,1.-d),1.6)*amt*(1.-smoothstep(75.,135.,vD))*smoothstep(2.5,8.,vD);gl_FragColor=vec4(col,a);}`, { col: { value: shown(color) }, amt: { value: strong } });
export const water = () => own(`void main(){vec2 p=vP.xz;float y=abs(vU.y-.5)*2.;float a=n(p*vec2(.7,1.6)+vec2(now*1.3,now*.3)),b=n(p*vec2(1.3,2.4)-vec2(now*.9,-now*.2));vec3 c=mix(vec3(.04,.50,.86),vec3(.24,.80,.96),a);
  c=mix(c,vec3(.75,.97,1.),smoothstep(.035,.0,abs(a-b))*.8);float f=smoothstep(.72,.95,y+.22*n(p*3.+now));c=mix(c,vec3(1.),f*.92);c+=pow(b,8.)*.6;gl_FragColor=vec4(mix(c,air,smoothstep(60.,175.,vD)),1.);}`, {}, { transparent: false, depthWrite: true });

// ---- painted textures, all seamless
function seeded(q) { return () => (q = q * 16807 % 2147483647) / 2147483647; }
function paper(n, draw, seed = 9) { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), R = seeded(seed), wrap = (X, Y, r, f) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (X + a > -r && X + a < n + r && Y + b > -r && Y + b < n + r) { x.save(); x.translate(X + a, Y + b); f(x); x.restore(); } }; draw(x, n, R, wrap); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 6; t.colorSpace = THREE.SRGBColorSpace; return t; }
const tint = (c, l, s = 0, h = 0) => '#' + new THREE.Color(c).offsetHSL(h, s, l).getHexString();
function slab(x, w, h, r, c, R) {                                             // one stone: shadow below, colour, light on its upper edge
  const p = (a, b, W, H) => { x.beginPath(); const k = Math.min(r, W / 2, H / 2); x.moveTo(a + k, b); x.arcTo(a + W, b, a + W, b + H, k); x.arcTo(a + W, b + H, a, b + H, k); x.arcTo(a, b + H, a, b, k); x.arcTo(a, b, a + W, b, k); x.closePath(); };
  p(-w / 2, -h / 2 + 5, w, h); x.fillStyle = tint(c, -.2); x.fill(); const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, tint(c, .06)); g.addColorStop(1, tint(c, -.04)); p(-w / 2, -h / 2, w, h); x.fillStyle = g; x.fill();
  x.save(); x.clip(); x.globalAlpha = .5; for (let i = 0; i < 9; i++) { x.fillStyle = tint(c, R() < .5 ? .07 : -.07); x.beginPath(); x.ellipse((R() - .5) * w, (R() - .5) * h, 3 + R() * 9, 2 + R() * 5, R() * 3, 0, 7); x.fill(); } x.restore(); p(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); x.strokeStyle = tint(c, .13); x.lineWidth = 2.5; x.globalAlpha = .55; x.stroke(); x.globalAlpha = 1;
}
const PATH = {
  cobble: c => (x, n, R, wrap) => { x.fillStyle = tint(c, -.2); x.fillRect(0, 0, n, n); for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { const w = n / 7; wrap((i + (j % 2) * .5 + .5) * w, (j + .5) * n / 8, w, k => { k.rotate((R() - .5) * .12); slab(k, w * (.84 + R() * .08), n / 8 * .84, 22, tint(c, (R() - .5) * .1, .02, (R() - .5) * .03), R); }); } },
  brick: c => (x, n, R, wrap) => { x.fillStyle = tint(c, -.18); x.fillRect(0, 0, n, n); for (let j = 0; j < 10; j++) for (let i = 0; i < 4; i++) { const w = n / 4; wrap((i + (j % 2) * .5 + .5) * w, (j + .5) * n / 10, w, k => slab(k, w * .93, n / 10 * .8, 9, tint(c, (R() - .5) * .11, .03, (R() - .5) * .025), R)); } },
  plank: c => (x, n, R, wrap) => { x.fillStyle = tint(c, -.26); x.fillRect(0, 0, n, n); for (let j = 0; j < 8; j++) { const q = tint(c, (R() - .5) * .1, 0, (R() - .5) * .02), y = (j + .5) * n / 8, h = n / 8 * .9; x.save(); x.translate(n / 2, y); slab(x, n + 40, h, 6, q, R); x.strokeStyle = tint(q, -.09); x.lineWidth = 2; for (let k = 0; k < 4; k++) { const Y = (R() - .5) * h * .7; x.beginPath(); x.moveTo(-n / 2, Y); for (let a = -n / 2; a <= n / 2; a += 32) x.lineTo(a, Y + Math.sin(a / n * 6.283 * 2 + k) * 3); x.stroke(); } x.restore(); } },
  moss: c => (x, n, R, wrap) => { x.fillStyle = '#5b8f55'; x.fillRect(0, 0, n, n); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const w = n / 5; wrap((i + (j % 2) * .5 + .5) * w, (j + .5) * n / 6, w, k => { k.rotate((R() - .5) * .3); slab(k, w * (.72 + R() * .14), n / 6 * (.72 + R() * .12), 30, tint(c, (R() - .5) * .1), R); }); } for (let i = 0; i < 70; i++) wrap(R() * n, R() * n, 20, k => { k.fillStyle = R() < .5 ? '#6faa55' : '#86c063'; k.globalAlpha = .75; k.beginPath(); k.ellipse(0, 0, 4 + R() * 10, 3 + R() * 6, R() * 3, 0, 7); k.fill(); }); },
  crack: c => (x, n, R, wrap) => { x.fillStyle = '#e052c4'; x.fillRect(0, 0, n, n); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const w = n / 5; wrap((i + (j % 2) * .5 + .5) * w, (j + .5) * n / 6, w, k => { k.rotate((R() - .5) * .1); slab(k, w * .95, n / 6 * .93, 12, tint(c, (R() - .5) * .09), R); }); } }
};
export const pathTex = (kind, color) => paper(512, PATH[kind](color), 17);
// Soft strokes over a base colour: grass, sand or gloom. Nearly white, so the ground's own colours show through.
export const groundTex = kind => paper(512, (x, n, R, wrap) => { x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, n, n); for (let i = 0; i < 60; i++) wrap(R() * n, R() * n, 90, k => { const r = 30 + R() * 55, g = k.createRadialGradient(0, 0, 0, 0, 0, r), d = R() < .5; g.addColorStop(0, d ? 'rgba(170,175,170,.5)' : 'rgba(255,255,245,.6)'); g.addColorStop(1, 'rgba(230,230,230,0)'); k.fillStyle = g; k.fillRect(-r, -r, 2 * r, 2 * r); });
  if (kind === 'sand') for (let i = 0; i < 26; i++) { const y = (i + .5) * n / 26; x.strokeStyle = i % 2 ? 'rgba(190,175,160,.55)' : 'rgba(255,252,240,.7)'; x.lineWidth = 5; x.beginPath(); for (let a = 0; a <= n; a += 16) x[a ? 'lineTo' : 'moveTo'](a, y + Math.sin(a / n * 6.283 * 2 + Math.sin(i / 26 * 6.283) * 2) * 9); x.stroke(); }
  else for (let i = 0; i < 1500; i++) wrap(R() * n, R() * n, 16, k => { k.strokeStyle = R() < .5 ? 'rgba(150,160,150,.55)' : 'rgba(255,255,235,.75)'; k.lineWidth = 2 + R() * 2; k.lineCap = 'round'; k.beginPath(); k.moveTo(0, 6); k.quadraticCurveTo((R() - .5) * 6, 0, (R() - .5) * 12, -7 - R() * 6); k.stroke(); }); }, 5);
