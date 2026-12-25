// Geometry: pizzas cut into real wedges, ingredients, and the pizza box.
import * as THREE from 'three';
import { LETTERS, PIE, SLICE } from '../lib/logo.js';

const TAU = Math.PI * 2;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const lift = (r) => .04 + .085 * Math.exp(-(((r - .87) / .07) ** 2)) - (r > .92 ? ((r - .92) / .08) ** 2 * .085 : 0);
const wob = (r, a) => r > .4 ? 1 + .2 * Math.sin(a * 5 + 1) * Math.sin(a * 3) : 1;

// One wedge. apex/rim are in unit-circle space (y up). uv = photo centre and radius.
function wedge(apex, a0, a1, uv) {
  const U = 22, V = Math.max(4, Math.ceil((a1 - a0) / .07)), pos = [], tex = [], idx = [], side = [], sIdx = [];
  const pt = (u, v) => { const a = a0 + (a1 - a0) * v, x = apex[0] + (Math.cos(a) - apex[0]) * u, y = apex[1] + (Math.sin(a) - apex[1]) * u, r = Math.min(1, Math.hypot(x, y)); return [x, y, Math.max(0, lift(r) * wob(r, a))]; };
  for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) { const p = pt(i / U, j / V); pos.push(...p); tex.push(uv[0] + p[0] * uv[2], uv[1] + p[1] * uv[2]); }
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) { const a = i * (V + 1) + j, b = a + V + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const quad = (a, b, c, d) => { const n = side.length / 3; side.push(...a, ...b, ...c, ...d); sIdx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const D = -.045, low = (p) => [p[0], p[1], D];
  if (a1 - a0 < 6) [0, 1].forEach((v) => { for (let i = 0; i < U; i++) quad(pt(i / U, v), pt((i + 1) / U, v), low(pt((i + 1) / U, v)), low(pt(i / U, v))); });
  for (let j = 0; j < V; j++) { const p = pt(1, j / V), q = pt(1, (j + 1) / V); quad(p, q, low(q), low(p)); const n = side.length / 3; side.push(apex[0], apex[1], D, ...low(q), ...low(p)); sIdx.push(n, n + 1, n + 2); }
  const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); top.setIndex(idx); top.computeVertexNormals();
  const rest = new THREE.BufferGeometry(); rest.setAttribute('position', new THREE.Float32BufferAttribute(side, 3)); rest.setAttribute('uv', new THREE.Float32BufferAttribute(side.flatMap((v, i) => i % 3 === 2 ? [] : [v * .5 + .5]), 2)); rest.setIndex(sIdx); rest.computeVertexNormals();
  return [top, rest];
}
// stone-baked underside: flour, char and leopard spots
const under = () => {
  const c = canvas(512, 512), x = c.getContext('2d'); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const g = x.createRadialGradient(256, 256, 40, 256, 256, 256); g.addColorStop(0, '#dcae72'); g.addColorStop(.75, '#c98d4c'); g.addColorStop(1, '#a8642b'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 620; i++) {
    const r = 2 + rnd() ** 3 * 21, px = rnd() * 512, py = rnd() * 512, q = x.createRadialGradient(px, py, 0, px, py, r), dark = rnd() > .32;
    q.addColorStop(0, dark ? `rgba(58,26,8,${.35 + rnd() * .5})` : 'rgba(255,238,205,.5)'); q.addColorStop(.6, dark ? 'rgba(88,42,14,.3)' : 'rgba(255,238,205,.22)'); q.addColorStop(1, 'rgba(90,40,10,0)');
    x.fillStyle = q; x.beginPath(); x.ellipse(px, py, r, r * (.6 + rnd() * .4), 0, 0, TAU); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const dough = new THREE.MeshStandardMaterial({ map: under(), roughness: .9, side: THREE.DoubleSide });
export function pizza(map, uv, cuts) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 2.4, roughness: .58 }); g.userData.parts = [];
  const c = cuts || { apex: [0, 0], a: [0] };
  c.a.forEach((a0, i) => {
    const a1 = i + 1 < c.a.length ? c.a[i + 1] : c.a[0] + TAU, s = new THREE.Group(), [top, rest] = wedge(c.apex, a0, a1, uv); s.add(new THREE.Mesh(top, mat), new THREE.Mesh(rest, dough)); s.userData.mid = (a0 + a1) / 2; g.add(s); g.userData.parts.push(s);
  });
  g.userData.mat = mat; return g;
}
// the twelve real cuts in the pepperoni photo, measured in its 1024 px crop
export const pepperoniCuts = (() => {
  const cx = 512, cy = 502, R = 463, a = [[498, 0], [716, 50], [917, 207], [1020, 458], [965, 728], [797, 935], [530, 1003], [293, 972], [103, 805], [0, 522], [78, 262], [250, 72]].map(([x, y]) => Math.atan2(cy - y, x - cx)).map((v) => v < 0 ? v + TAU : v).sort((p, q) => p - q);
  return { apex: [(510 - cx) / R, (cy - 482) / R], a };
})();

// bent leaf, domed fruit or flat coin, all wearing a photo cut-out
export function bit(kind, map) {
  const w = map.image.width, h = map.image.height, m = Math.max(w, h), g = new THREE.PlaneGeometry(w / m, h / m, 18, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / m) * 2, y = p.getY(i) / (h / m) * 2, r = Math.hypot(x, y);
    p.setZ(i, kind === 'leaf' ? .17 * x * x - .13 * y * y + .05 * Math.sin(y * 4) : kind === 'dome' ? .36 * Math.sqrt(Math.max(0, 1 - r * r * .96)) : .05 * r * r);
  }
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: .03, side: THREE.DoubleSide, roughness: kind === 'leaf' ? .5 : .32 }), o = new THREE.Group(); o.add(new THREE.Mesh(g, mat));
  if (kind === 'coin') for (let i = 1; i < 6; i++) { const k = new THREE.Mesh(g, mat); k.position.z = -i * .011; o.add(k); }
  return o;
}
export function box(font) {
  const g = new THREE.Group(), S = 2.34, H = .34, red = new THREE.MeshStandardMaterial({ color: 0xd5321e, roughness: .75 }), kraft = new THREE.MeshStandardMaterial({ color: 0xc89a62, roughness: .95 });
  const tex = (draw) => { const c = canvas(1024, 1024), x = c.getContext('2d'); draw(x); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, color: 0xb4b4b4, roughness: .9 }); };
  const slab = (w, h, d, mats) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  const floor = slab(S, S, .03, kraft); floor.position.z = -.02; g.add(floor);
  [[0, -S / 2, S, .03], [0, S / 2, S, .03], [-S / 2, 0, .03, S], [S / 2, 0, .03, S]].forEach(([x, y, w, h]) => { const out = x ? (x > 0 ? 0 : 1) : (y > 0 ? 2 : 3), m = Array(6).fill(kraft); m[out] = red; const q = slab(w, h, H, m); q.position.set(x, y, H / 2 - .03); g.add(q); });
  const lid = new THREE.Group(); lid.position.set(0, S / 2 + .015, H - .02); g.add(lid);
  const outside = tex((x) => {
    x.fillStyle = '#D5321E'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#FFF1D6'; x.beginPath(); x.arc(512, 512, 430, 0, TAU); x.fill();
    x.fillStyle = '#D5321E'; x.textAlign = 'center'; x.save(); x.translate(172, 560); x.scale(.1435, .1435); [...LETTERS, PIE, SLICE].forEach((d) => x.fill(new Path2D(d), d === PIE || d === SLICE ? 'evenodd' : 'nonzero')); x.restore(); x.font = '600 44px "Instrument Sans"'; x.fillText('Slow dough. Hot stone.', 512, 640);
    x.strokeStyle = '#D5321E'; x.lineWidth = 8; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; x.beginPath(); x.moveTo(512 + Math.cos(a) * 372, 512 + Math.sin(a) * 372); x.lineTo(512 + Math.cos(a) * 400, 512 + Math.sin(a) * 400); x.stroke(); }
  });
  const inside = tex((x) => { x.fillStyle = '#c89a62'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#8a2114'; x.textAlign = 'center'; x.font = `128px ${font}`; x.fillText('Eat it while', 512, 480); x.fillText("it's hot.", 512, 616); }); inside.color.set(0xffffff); inside.emissive.set(0xffffff); inside.emissiveMap = inside.map; inside.emissiveIntensity = .42;
  const top = slab(S + .05, S + .05, .03, red); top.position.y = -S / 2; const a = new THREE.Mesh(new THREE.PlaneGeometry(S + .04, S + .04), outside), b = new THREE.Mesh(new THREE.PlaneGeometry(S + .04, S + .04), inside);
  a.position.set(0, -S / 2, .0165); b.position.set(0, -S / 2, -.0165); b.rotation.x = Math.PI; lid.add(top, a, b);
  const flap = slab(S + .05, .03, H * .8, red); flap.position.set(0, -S - .02, -H * .4); lid.add(flap);
  g.userData.lid = lid; return g;
}
export function studio(renderer) {
  const s = new THREE.Scene(), p = new THREE.PMREMGenerator(renderer), b = (x, y, z, w, h, d, c, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(0, 0, 0, 20, 20, 20, '#c9b9a6', .75); b(-2, 8, 4, 7, .2, 4, '#fff', 7); b(-8, 2, 3, .2, 6, 3, '#fff', 3); b(8, -1, 0, .2, 5, 3, '#ffd9a8', 2); const t = p.fromScene(s, .03).texture; p.dispose(); return t;
}
export function fire() {
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { t: { value: 0 }, a: { value: 1.6 }, k: { value: 0 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float t,a,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float b(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(p);p=p*2.03+7.;w*=.5;}return s;}
void main(){vec2 p=vec2(v.x*a*3.2,v.y*2.4);float w=b(p*1.3+vec2(0.,-t*.9));float f=b(p*vec2(1.6,.9)+vec2(w*1.5,-t*1.7));float e=abs(v.x-.5)*2.;float H=mix(.16,.5,k)*(.6+.8*e*e);float d=smoothstep(H+.32*f,-.12,v.y-.28*f*k)*smoothstep(.22,.78,f+.28*(1.-v.y));vec3 c=mix(vec3(.8,.05,.01),vec3(1.,.27,.02),smoothstep(.12,.6,d));c=mix(c,vec3(1.,.56,.12),smoothstep(.66,1.05,d));c*=d*(.45+.5*k)*smoothstep(-.16,.34,v.y)*(.72+.5*f);gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}` }));
}
export function embers() {
  const n = 420, a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, o: { value: 0 }, px: { value: 1 }, y: { value: 0 } },
    vertexShader: 'uniform float t,px,y;varying float a;void main(){vec3 q=position;float f=fract(q.y+t*(.06+q.z*.13));vec3 p=vec3((q.x-.5)*10.+sin(t*(.6+q.z)+q.x*40.)*.35,-2.9+f*6.2+y,q.z*4.-1.5);a=smoothstep(0.,.1,f)*(1.-smoothstep(.45,1.,f))*(.5+.5*sin(t*7.+q.x*90.));vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(22.+q.z*50.)/-m.z;}',
    fragmentShader: 'uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.3,.03),vec3(1.,.85,.5),smoothstep(.35,.0,d)),smoothstep(.5,.0,d)*a*o);}' })); p.frustumCulled = false; return p;
}
