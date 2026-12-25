import * as THREE from 'three';
import * as B from './build.js';

const FILES = ['pz-a.jpg', 'pz-b.jpg', 'pz-c.jpg', 'basil1.webp', 'basil3.webp', 'basil4.webp', 'spinach1.webp', 'spinach2.webp', 'spinach4.webp', 'tomato1.webp', 'tomato2.webp', 'slice.webp', 'olive1.webp', 'olive2.webp', 'pep1.webp', 'pep2.webp', 'pep3.webp'];
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), seg = (t, a, b) => ease(clamp((t - a) / (b - a)));
const pop = (k) => { const c = 1.4; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const at = (tr, t) => { if (t <= tr[0][0]) return tr[0][1]; for (let i = 1; i < tr.length; i++) if (t < tr[i][0]) return mix(tr[i - 1][1], tr[i][1], ease((t - tr[i - 1][0]) / (tr[i][0] - tr[i - 1][0]))); return tr[tr.length - 1][1]; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;

const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '/scene/' + src; });

/**
 * Runs the 3D scene inside `host`. The page writes to `state` ({ kind, size, close, hop }) and the scene follows it.
 * Returns a function that stops everything. The page still reads and works without 3D.
 */
export function mount(host, state) {
const stop = new AbortController(), on = (n, f, o) => addEventListener(n, f, { ...o, signal: stop.signal });
const ids = ['hero', 'oven', 'garden', 'slices', 'order'], el = Object.fromEntries(ids.map((i) => [i, $('#' + i)])), T = {}, len = {}, deg = $('#deg');
const riders = $$('.front > div').map((w) => ({ id: w.dataset.for, w }));
let vh = 1, vw = 1, wide = true, raf = 0, scene3d = null, t = 0, prev = performance.now(), time = 0, auto = false, manual = false;
const slide = (id, s) => s < T[id] ? s - T[id] : Math.max(0, s - (T[id] + len[id] - 1)); // 0 = on screen, negative = still below
function layout() {
  vh = innerHeight; vw = document.documentElement.clientWidth; wide = vw / vh > 1;
  ids.forEach((i) => { T[i] = el[i].offsetTop / vh; len[i] = el[i].offsetHeight / vh; }); scene3d?.resize();
}
// words and buttons ride in front of the 3D; big headlines stay behind it
function ride(raw) {
  riders.forEach((r) => { const y = slide(r.id, raw); r.w.style.transform = `translateY(${-y * 100}vh)`; r.w.style.visibility = Math.abs(y) < 1 ? 'visible' : 'hidden'; });
  deg.textContent = Math.round(mix(70, 900, seg(raw, T.oven - .05, T.oven + len.oven - 1.35)));
}
riders.forEach((r) => r.w.addEventListener('focusin', () => { if (Math.abs(slide(r.id, scrollY / vh)) > .3) el[r.id].scrollIntoView(); }, { signal: stop.signal }));
on('resize', layout); layout(); t = scrollY / vh;
on('keydown', (e) => { if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey && !$('dialog[open]')) { auto = !auto; document.documentElement.style.scrollBehavior = auto ? 'auto' : ''; } });
['wheel', 'touchstart'].forEach((n) => on(n, () => { auto = false; document.documentElement.style.scrollBehavior = ''; }, { passive: true }));
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now; time += dt;
  if (auto) { scrollTo(0, scrollY + dt * vh * .62); if (scrollY + vh >= document.documentElement.scrollHeight - 2) auto = false; }
  const raw = scrollY / vh; t = calm ? raw : mix(t, raw, 1 - Math.exp(-dt * 9)); if (!manual) { ride(raw); scene3d?.draw(t, raw, dt); } raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);

const canvas = document.createElement('canvas'); host.append(canvas);
let renderer = null; try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { /* no 3D here */ }
if (renderer) Promise.all([Promise.all(FILES.map(img)), document.fonts.load('40px "Shrikhand"'), document.fonts.load('600 40px "Instrument Sans"')]).then(([i]) => { if (!stop.signal.aborted) start(i); }).catch((e) => console.error('3D scene did not load', e));

function start(images) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const tex = images.map((i) => { const t = new THREE.Texture(i); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t; });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.z = 9; scene.environment = B.studio(renderer);
  const sun = new THREE.DirectionalLight(0xfff3e0, 2.3); sun.position.set(-3, 5, 5); scene.add(sun);
  const glow = new THREE.PointLight(0xff6a1a, 0, 12, 1.4); glow.position.set(0, -2.3, 1.4); scene.add(glow);

  const pies = [B.pizza(tex[0], [.49, .505, .472]), B.pizza(tex[1], [.5, .515, .45]), B.pizza(tex[2], [.5, .5098, .452], B.pepperoniCuts)];
  const tilt = new THREE.Group(), turn = new THREE.Group(), spin = new THREE.Group(); scene.add(tilt); tilt.add(turn); turn.add(spin); pies.forEach((p) => spin.add(p));
  const c = B.canvas(256, 256), x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 20, 128, 128, 128); [[0, .62], [.55, .42], [.8, .14], [1, 0]].forEach(([p, a]) => gr.addColorStop(p, `rgba(40,8,2,${a})`)); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); shade.renderOrder = -1; scene.add(shade);
  const flames = B.fire(); flames.position.z = -1.5; flames.renderOrder = -3; scene.add(flames); const sparks = B.embers(); scene.add(sparks);
  const box = B.box('"Shrikhand"'); scene.add(box);

  // floating ingredients: [scene, kind, texture, x, y, z, size]
  const bits = [
    ['hero', 'leaf', 3, -2.35, 1.35, 1.4, .8], ['hero', 'leaf', 4, 2.3, 1.45, .4, .75], ['hero', 'leaf', 5, 1.95, -1.5, 1.8, .85], ['hero', 'leaf', 3, -1.75, -1.35, .6, .6], ['hero', 'leaf', 5, -3.5, 1.0, -.6, .55], ['hero', 'leaf', 4, 3.1, -1.0, .9, .5], ['hero', 'dome', 9, -.95, 1.95, -.9, .6], ['hero', 'dome', 10, 3.1, 1.95, -1.4, .55],
    ['garden', 'dome', 9, -2.45, 1.4, .8, .95], ['garden', 'coin', 11, 2.3, 1.35, .9, .85], ['garden', 'leaf', 7, 2.2, -1.4, 1.3, .9], ['garden', 'leaf', 8, -2.05, -1.35, 1.5, .8], ['garden', 'dome', 12, -1.35, 1.9, .3, .3], ['garden', 'dome', 13, 1.35, -1.85, .9, .3], ['garden', 'coin', 11, -3.5, -1.15, -.8, .6], ['garden', 'dome', 10, 3.5, -1.0, -.5, .6], ['garden', 'leaf', 6, .8, 2.0, -.6, .7], ['garden', 'dome', 12, 2.95, .75, 1.6, .26],
    ['slices', 'coin', 14, -2.0, 1.4, 1.1, .5], ['slices', 'coin', 15, 2.75, 1.5, .6, .46], ['slices', 'coin', 16, 2.45, -1.55, 1.7, .54], ['slices', 'coin', 14, -2.4, -1.6, .8, .44], ['slices', 'coin', 15, -3.6, -1.05, -.6, .42], ['slices', 'coin', 16, 3.3, -.95, .2, .4], ['slices', 'leaf', 3, .5, 2.1, .4, .5], ['slices', 'leaf', 5, -.7, -2.1, .9, .5],
  ].map(([s, kind, ti, px, py, pz, size], i) => { const o = B.bit(kind, tex[ti]); o.scale.setScalar(size); scene.add(o); return { s, kind, o, p: [px, py, pz], size, r: i * 1.7 }; });

  let k = 1; const VH = 4.82, fx = { close: 0 };
  function resize() {
    k = clamp(vw / vh / 1.6, wide ? .66 : .4, 1.05); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix();
    const fh = VH * 10.5 / 9; flames.scale.set(fh * cam.aspect, fh, 1); flames.material.uniforms.a.value = cam.aspect; sparks.material.uniforms.px.value = renderer.getPixelRatio() * vh / 900;
  }
  const m = { x: 0, y: 0, sx: 0, sy: 0 }; on('pointermove', (e) => { m.x = e.clientX / innerWidth - .5; m.y = e.clientY / innerHeight - .5; });

  let shown = 2, swap = 0, hidden = false;
  function draw(t, raw, dt) {
    const gone = Math.max(0, slide('order', raw)); if (gone > 1.15) { if (!hidden) { hidden = true; canvas.style.visibility = 'hidden'; } return; } if (hidden) { hidden = false; canvas.style.visibility = ''; }
    m.sx = mix(m.sx, m.x, .07); m.sy = mix(m.sy, m.y, .07); const O = T.oven, G = T.garden, S = T.slices, E = T.order, X = wide ? 1 : 0;
    const flip = seg(t, G - .82, G - .12) + seg(t, S - .82, S - .12);                       // two somersaults, pizza swaps at the back
    let show = flip < .5 ? 0 : flip < 1.5 ? 1 : 2; const landed = seg(t, E - .75, E - .02);
    // choosing another pizza in the order panel
    if (landed > .5) { if (shown !== state.kind) { swap += dt * 2.1; if (swap >= .5 && show !== state.kind) shown = state.kind; } else if (swap > 0) { swap += dt * 2.1; if (swap >= 1) swap = 0; } show = shown; } else { shown = 2; swap = 0; }
    const sw = ease(clamp(swap)), BY = wide ? -.82 : .5;
    pies.forEach((p, i) => { p.visible = i === show; });

    const lean = at([[0, -.42], [O - .3, -.42], [O + .1, -.95], [O + len.oven - 1.3, -.95], [G, -.4], [S - .3, -.4], [S + .2, -.62], [E - .8, -.62], [E, -.8]], t);
    const size = k * at([[0, 1.3], [O - .4, 1.3], [O + .1, 1.24], [G - 1, 1.24], [G, 1.3], [S, 1.3], [S + .3, 1.12], [E - .7, 1.12], [E, 1.03]], t) * mix(wide ? 1 : 1.5, [.78, .89, 1][state.size] * (wide ? .8 : 1.2), landed);
    const ox = mix(0, wide ? -1.62 * k : 0, landed), oy = mix(wide ? 0 : -.1, BY, landed), arc = Math.sin(flip % 1 * PI) * .45 + Math.sin(landed * PI) * .55 + Math.sin(sw * PI) * 1.25;
    const bob = calm ? 0 : Math.sin(time * 1.3) * .045 * (1 - landed);
    fx.close = mix(fx.close, state.close, 1 - Math.exp(-dt * 7)); state.hop = Math.max(0, state.hop - dt * 1.4); const hop = Math.sin(clamp((1 - state.hop) * 1.6 - .5) * PI) * (state.hop > 0 ? .22 : 0);
    const boxK = k * (wide ? .8 : 1.2), enter = Math.min(0, slide('order', t)) * VH;
    const z = mix(0, .1, landed);
    tilt.position.set(ox, oy + bob + arc + hop + gone * VH, .3 + arc * .4); tilt.rotation.set(lean + (calm ? 0 : m.sy * .14), calm ? 0 : m.sx * .22 * (1 - landed), 0); tilt.scale.setScalar(size);
    turn.position.z = z; turn.rotation.x = -(flip + sw) * PI * 2; turn.rotation.y = 0;
    spin.rotation.z = at([[0, .3], [O, 1.6], [G - 1, 6.2], [G, 7.2], [S, 8.6], [S + .2, 8.8], [E - .7, 9.5], [E, 9.42]], t) + (calm ? 0 : time * .06 * (1 - landed));

    // slices pull apart, one after another, then snap back for the box
    const ex = seg(t, S - .1, S + .75) * (1 - seg(t, E - 1.0, E - .5));
    pies[2].userData.parts.forEach((s, i) => { const w = clamp(ex * 1.7 - (i % 12) * .058), e = ex > 0 && w > 0 ? pop(w) : 0, a = s.userData.mid; s.position.set(Math.cos(a) * .44 * e, Math.sin(a) * .44 * e, (i % 2 ? .3 : .05) * e + (calm ? 0 : Math.sin(time * 1.4 + i) * .035 * e)); s.rotation.set(Math.sin(a) * .16 * e, -Math.cos(a) * .16 * e, 0); });

    // shadow on the coloured wall behind
    shade.position.set(ox + .16, oy - .42 * size - .1, -.7); shade.scale.set(size * mix(1.12, 1.3, ex), size * mix(1.12, 1.3, ex) * mix(1, .8, clamp(-lean)), 1); shade.material.opacity = (1 - landed) * (1 - Math.abs(Math.sin((flip % 1) * PI)) * .6) * (1 - seg(t, O - .6, O) * (1 - seg(t, G - .6, G))) * .85;

    // oven
    const hs = slide('oven', raw), heat = seg(t, O - .1, O + len.oven - 1.35), inOven = seg(t, O - .55, O + .1) * (1 - seg(t, G - .75, G - .25)); flames.visible = sparks.visible = Math.abs(hs) < 1;
    flames.position.y = hs * VH * 10.5 / 9; const fu = flames.material.uniforms; fu.t.value = time; fu.k.value = heat; const su = sparks.material.uniforms; su.t.value = time * (1 + heat); su.o.value = inOven * (.35 + heat); su.y.value = hs * VH;
    glow.intensity = inOven * (12 + heat * 58) * (calm ? 1 : .88 + .12 * Math.sin(time * 13) * Math.sin(time * 7.3)); sun.intensity = mix(2.3, .7, inOven); scene.environmentIntensity = mix(1, .34, inOven);

    // ingredients burst out of the pizza, drift, then leave upwards with their section
    bits.forEach((b) => {
      const a = T[b.s], out = Math.max(0, raw - (a + len[b.s] - 1)), k1 = b.s === 'hero' ? 1 : pop(clamp((t - a + .42) / .62)); b.o.visible = (b.s === 'hero' || t > a - .42) && out < 1.1; if (!wide && b.p[1] > .7) b.o.visible = false; if (!b.o.visible) return;
      const [px, py, pz] = b.p, sx = wide ? k : .47, par = (t - a) * (.3 + pz * .16), d = calm ? 0 : time;
      b.o.position.set(px * sx * k1, (py * (wide ? 1 : .82) * k1) + par + out * VH * (1 + pz * .12) + Math.sin(d * .9 + b.r) * .06, pz * k1); b.o.scale.setScalar(b.size * Math.max(.001, k1) * (wide ? 1 : .68));
      const q = b.kind === 'leaf' ? 1 : b.kind === 'coin' ? .75 : .22; b.o.rotation.set((Math.sin(d * .5 + b.r) * .55 + (t - a) * .9) * q, (Math.cos(d * .42 + b.r) * .6 + (t - a) * .7) * q, b.r + d * .12 + (t - a) * .5);
    });

    // box
    box.visible = t > E - 1; const bk = boxK * 1.03; box.position.set(ox, oy + (wide ? 0 : 0) + enter * (1 - landed * .0) + hop, .3 - .02); if (!wide) box.position.x = 0; box.position.x = wide ? -1.62 * k : 0; box.position.y = BY + enter + hop + gone * VH; box.rotation.set(-.8 + (calm ? 0 : m.sy * .14), 0, 0); box.scale.setScalar(bk);
    box.userData.lid.rotation.x = mix(-1.72, 0, Math.max(fx.close, seg(t, E + .5, E + 1.15))); // the lid also shuts as you scroll on

    renderer.render(scene, cam);
  }
  pies.forEach((p) => { p.visible = true; }); renderer.compile(scene, cam); tex.forEach((x) => renderer.initTexture(x));
  scene3d = { resize, draw }; resize(); document.documentElement.dataset.ready = '1';
  // frame-exact rendering, used to film the site
  window.__film = (pos, clock, dt = 1 / 30) => { manual = true; time = clock; document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, pos * vh); t = pos; ride(scrollY / vh); draw(pos, scrollY / vh, dt); };
}

return () => {
  stop.abort(); cancelAnimationFrame(raf); scene3d = null; delete window.__film; delete document.documentElement.dataset.ready; document.documentElement.style.scrollBehavior = '';
  renderer?.dispose(); renderer?.forceContextLoss(); canvas.remove();
};
}
