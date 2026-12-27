/* 3D winter village | @anshumanbuilds */
(() => {
if (!window.THREE) return;
const T = THREE, cvs = document.createElement('canvas'); cvs.id = 'scene';
document.getElementById('bg').after(cvs);
let R; try { R = new T.WebGLRenderer({ canvas: cvs, alpha: true, antialias: true }); } catch { cvs.remove(); return; }
R.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const S = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 200), rnd = (a, b) => a + Math.random() * (b - a);
S.fog = new T.Fog(0x1a2c55, 24, 60);
S.add(new T.HemisphereLight(0xaac4ff, 0x223055, .8));
const sun = new T.DirectionalLight(0xcfdcff, .5); sun.position.set(6, 10, 4); S.add(sun);
const M = (color, o) => new T.MeshStandardMaterial({ color, flatShading: true, roughness: .9, ...o });
const B = color => new T.MeshBasicMaterial({ color, fog: false });
const add = (geo, mat, x, y, z, to = S) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); to.add(m); return m; };
const gc = document.createElement('canvas'); gc.width = gc.height = 64;
const x = gc.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
gr.addColorStop(0, '#fff'); gr.addColorStop(.25, '#fff7'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
const tex = new T.CanvasTexture(gc);
const glow = (color, size, px, py, pz, to = S) => {
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.set(size, size, 1); s.position.set(px, py, pz); to.add(s); return s;
};
/* snow ground */
const gg = new T.PlaneGeometry(100, 80, 50, 40), p = gg.attributes.position;
for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getY(i)) > 9) p.setZ(i, Math.sin(p.getX(i) * .4) * Math.cos(p.getY(i) * .3) * .9 + .4);
gg.computeVertexNormals(); add(gg, M(0xcfdcf5), 0, 0, 0).rotation.x = -Math.PI / 2;
/* pines */
const cone = new T.ConeGeometry(1, 1.4, 9), green = M(0x1f4d45), white = M(0xf4f8ff), wood = M(0x5a3b2e), trunk = new T.CylinderGeometry(.15, .2, .6, 6);
function pine(px, pz, s) {
  const g = new T.Group(); add(trunk, wood, 0, .3, 0, g);
  [[1.2, 1.1], [.95, 1.9], [.7, 2.6]].forEach(([w, y]) => { add(cone, green, 0, y, 0, g).scale.set(w, 1, w); add(cone, white, 0, y + .42, 0, g).scale.set(w * .45, .42, w * .45); });
  g.position.set(px, 0, pz); g.scale.setScalar(s); S.add(g); return g;
}
for (let i = 0; i < 44; i++) pine((i % 2 ? 1 : -1) * rnd(5.5, 20), rnd(-22, 3), rnd(.7, 1.5));
/* festive tree with lights */
const tree = pine(.3, -4, 1.5);
for (let i = 0; i < 34; i++) { const h = .7 + i * .072, r = (3.5 - h) * .46, a = i * 1.9; glow([0xffd36b, 0xff7fae, 0x7fd0ff, 0xff9a4a][i % 4], .34, Math.cos(a) * r, h, Math.sin(a) * r, tree); }
glow(0xffe08a, 1.5, 0, 3.4, 0, tree);
/* cottages */
function house(px, pz, ry) {
  const g = new T.Group(); add(new T.BoxGeometry(2.6, 1.7, 2), M(0x7a4a3a), 0, .85, 0, g);
  add(new T.ConeGeometry(2.1, 1.5, 4).rotateY(Math.PI / 4), white, 0, 2.45, 0, g).scale.z = .82;
  add(new T.BoxGeometry(.35, .9, .35), wood, .7, 2.6, 0, g);
  [-.75, .75].forEach(w => { add(new T.PlaneGeometry(.5, .55), B(0xffcf73), w, .95, 1.01, g); glow(0xff9a30, 1.5, w, .95, 1.1, g); });
  add(new T.PlaneGeometry(.5, 1), B(0x3a1f18), 0, .5, 1.01, g);
  g.position.set(px, 0, pz); g.rotation.y = ry; S.add(g);
  const l = new T.PointLight(0xffa040, .9, 9); l.position.set(px, 1.2, pz + 2.2); S.add(l);
}
house(-4, -1, .5); house(4.3, -3, -.5); house(-1.8, -11, .1);
/* lotus on a frozen pond */
add(new T.CircleGeometry(1.8, 28), M(0x6fa8dc, { roughness: .2, metalness: .4 }), 1.8, .03, 3).rotation.x = -Math.PI / 2;
const lotus = new T.Group(), petal = new T.SphereGeometry(.5, 8, 6), pink = M(0xf2a7c3, { emissive: 0x5a2440 });
for (let i = 0; i < 14; i++) { const o = new T.Group(), out = i < 8; o.rotation.y = i / (out ? 8 : 6) * 6.283; const q = add(petal, pink, 0, out ? .2 : .35, out ? .45 : .22, o); q.scale.set(.4, .16, .95); q.rotation.x = out ? -.4 : -1; lotus.add(o); }
glow(0xffd36b, .9, 0, .45, 0, lotus); lotus.position.set(1.8, .05, 3); S.add(lotus);
/* moon and stars */
add(new T.SphereGeometry(1.3, 24, 24), B(0xfff3d6), 5, 14, -24); glow(0x9fb6ff, 9, 5, 14, -23);
const sp = []; for (let i = 0; i < 350; i++) sp.push(rnd(-45, 45), rnd(6, 40), rnd(-45, -25));
const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
S.add(new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: .18, fog: false })));
/* wish lanterns */
const lanterns = [], lg = new T.CylinderGeometry(.32, .22, .6, 10, 1, true), lm = new T.MeshBasicMaterial({ color: 0xffb04a, side: T.DoubleSide });
function lantern(y = .5) {
  if (lanterns.length >= 24) S.remove(lanterns.shift());
  const g = new T.Group(); add(lg, lm, 0, 0, 0, g); glow(0xff8a2a, 1.7, 0, 0, 0, g);
  g.position.set(rnd(-5, 5), y, rnd(-4, 4)); S.add(g); lanterns.push(g);
}
for (let i = 0; i < 6; i++) lantern(4 + i * 1.4);
const btn = document.createElement('button'); btn.id = 'wishbtn'; btn.textContent = '🏮 Make a wish';
btn.onclick = () => { lantern(); toast('Your wish is flying ✨'); }; document.body.append(btn);
window.village = { T, S, R, lantern };
/* camera: one view per chapter, plus drag and phone tilt */
const views = [[0, 5, 15, 4.5], [-7, 5, 12, 3], [6, 3.5, 11, 3], [0, 10, 16, 3], [0, 3, 15, 8], [1.5, 3, 10, 3]];
let yaw = 0, lookY = 4.5;
const drag = cx => yaw = (cx / innerWidth - .5) * 6;
addEventListener('pointermove', e => drag(e.clientX));
addEventListener('touchmove', e => drag(e.touches[0].clientX), { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma != null) yaw = Math.max(-3, Math.min(3, e.gamma / 8)); });
function size() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();
cam.position.set(0, 9, 24);
const goal = new T.Vector3();
(function loop(t) {
  requestAnimationFrame(loop);
  const [vx, vy, vz, ly] = views[now];
  cam.position.lerp(goal.set(vx + yaw, vy, vz), calm ? 1 : .025); lookY += (ly - lookY) * .03; cam.lookAt(0, lookY, 0);
  lanterns.forEach((l, i) => { l.position.y += .012; l.position.x += Math.sin(t / 900 + i) * .004; if (l.position.y > 18) l.position.y = 2; });
  R.render(S, cam);
})(0);
})();
