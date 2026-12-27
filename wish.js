/* Sunflowers, lotuses and cinematic wishes | @anshumanbuilds */
(() => {
const box = document.createElement('div'); box.id = 'cinema'; box.hidden = true;
const petals = (n, c) => Array.from({ length: n }, (_, i) => `<i class="${c}" style="--a:${i * 360 / n}deg;--d:${i * 40}ms"></i>`).join('');
document.body.append(box);
function cinema(title, text) {
  box.innerHTML = `<div class="rays"></div><div class="bloom">${petals(18, 'sun')}${petals(12, 'lot')}<b>${title[0] === 'W' ? '🪷' : '🌻'}</b></div><h2>${title}</h2><p>${text.split(' ').map((w, i) => `<span style="--d:${900 + i * 130}ms">${w}</span>`).join(' ')}</p><div><button class="ghost">Copy</button> <button class="btn">Close</button></div><small>@anshumanbuilds</small>`;
  box.querySelector('.ghost').onclick = () => copy(`🌻 ${text} 🪷`);
  box.querySelector('.btn').onclick = () => box.hidden = true;
  box.hidden = false; confetti(); window.village?.lantern();
}
$$('#cards .card').forEach(c => { const t = c.childNodes[1].textContent, w = c.querySelector('em').firstChild.textContent; c.onclick = () => cinema(t, w); });
$$('#months button').forEach(b => b.addEventListener('click', () => cinema(`Wish for ${b.textContent}`, $('#wish').textContent.split(': ')[1])));
const magic = ['Your wish is rising with the lanterns. May it find its way to you.', 'May 2027 surprise you in the sweetest way.', 'Something beautiful is on its way to you.'];
let n = 0;
const wb = $('#wishbtn'); if (wb) wb.onclick = () => cinema('Wish upon a lantern', magic[n++ % 3]);

const V = window.village; if (!V) return;
const { T, S, R } = V, rnd = (a, b) => a + Math.random() * (b - a);
function petal(len, wid, bend, c1, c2) {
  const g = new T.PlaneGeometry(1, 1, 4, 6), p = g.attributes.position, col = [], a = new T.Color(c1), b = new T.Color(c2), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + .5, u = p.getX(i), w = Math.pow(Math.sin(Math.PI * (t * .94 + .03)), .8) * wid;
    p.setXYZ(i, u * w, t * len, bend * t * t + u * u * w); c.copy(a).lerp(b, t); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g.toNonIndexed();
}
function merge(list) {
  const out = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) { const a = []; list.forEach(g => a.push(...g.attributes[k].array)); out.setAttribute(k, new T.Float32BufferAttribute(a, 3)); }
  return out;
}
const mat = e => new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .55, emissive: e });
const plain = c => new T.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true });
const yp = petal(.62, .22, .16, 0xe07b00, 0xffe14d), pp = petal(.75, .42, -.22, 0xfff0f5, 0xe8548f), gold = mat(0x3a2200), pink = mat(0x3d1025);
const head = merge(Array.from({ length: 36 }, (_, i) => yp.clone().translate(0, .28, i % 2 * -.06).rotateZ(i / 36 * 6.283)));
const bloom = merge([[10, 1.3, 1], [9, .85, .85], [7, .4, .7]].flatMap(([k, tilt, s]) => Array.from({ length: k }, (_, i) => pp.clone().scale(s, s, s).rotateX(tilt).translate(0, 0, .08).rotateY(i / k * 6.283 + tilt))));
const core = new T.IcosahedronGeometry(.36, 2), brown = plain(0x5b3310), leafG = plain(0x3f7d3a), stem = new T.CylinderGeometry(.04, .06, 1.6, 6), leaf = new T.SphereGeometry(.3, 8, 6).scale(1, .2, .5);
const mesh = (g, m, x, y, z, to) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
const sway = [];
[[-1.7, 6], [1.9, 6.5], [-2.8, 4], [3.3, 4.5], [-1.2, 3], [-3.6, 7], [4, 1.5], [-2, 1], [-5.5, 3], [5.6, 6], [-6, 8], [3, -1], [-7, 0], [7, -2]].forEach(([x, z]) => {
  const g = new T.Group(); mesh(stem, leafG, 0, .8, 0, g); mesh(leaf, leafG, .28, .7, 0, g).rotation.z = .5; mesh(leaf, leafG, -.28, 1, 0, g).rotation.z = -.5;
  const h = new T.Group(); mesh(head, gold, 0, 0, 0, h); mesh(core, brown, 0, 0, .02, h).scale.z = .45; h.position.y = 1.65; h.rotation.x = -.2; g.add(h);
  g.position.set(x, 0, z); g.scale.setScalar(rnd(.75, 1.15)); S.add(g); sway.push(g);
});
const floats = [[1.2, .1, 3.6, .7], [2.6, .1, 2.4, .6], [-.4, .1, 6, .8], [-4, 6, -3, .9], [4.5, 8, -5, 1], [-2.5, 10, -8, 1.1]].map(([x, y, z, s]) => { const o = mesh(bloom, pink, x, y, z, S); o.scale.setScalar(s); return o; });
const fall = Array.from({ length: 46 }, (_, i) => { const o = mesh(i % 2 ? yp : pp, i % 2 ? gold : pink, rnd(-8, 8), rnd(0, 12), rnd(-6, 9), S); o.scale.setScalar(.35); return o; });
R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const sun = S.children.find(o => o.isDirectionalLight);
sun.castShadow = true; sun.intensity = .85; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 });
S.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.castShadow = o.receiveShadow = true; o.material.needsUpdate = true; } });
(function move(t) {
  requestAnimationFrame(move);
  sway.forEach((g, i) => g.rotation.z = Math.sin(t / 1100 + i) * .05);
  floats.forEach((f, i) => { f.rotation.y += .003; if (i > 2) f.position.y += Math.sin(t / 900 + i) * .004; });
  fall.forEach((f, i) => { f.position.y -= .018; f.position.x += Math.sin(t / 800 + i) * .008; f.rotation.x += .02; f.rotation.z += .013; if (f.position.y < 0) f.position.y = 12; });
})(0);
})();
