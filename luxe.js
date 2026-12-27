/* Vintage letter, calendar and grand finale | @anshumanbuilds */
(() => {
/* burgundy calendar wishes */
const box = $('#cinema');
$$('#months button').forEach(b => b.addEventListener('click', () => box.classList.add('cal')));
box.addEventListener('click', e => { if (e.target.matches('.btn')) box.classList.remove('cal'); });

/* vintage letter with feather */
const letter = $('#final');
letter.textContent += '\n\nFrom Anshuman';
const wrap = document.createElement('div'); wrap.id = 'letter'; letter.before(wrap); wrap.append(letter);
const barbs = Array.from({ length: 15 }, (_, i) => { const y = 40 + i * 10, x = 53 - i * .6; return `M${x} ${y + 12}L${x - 24 + Math.abs(i - 6)} ${y - 6}M${x} ${y + 12}L${x + 26 - Math.abs(i - 6)} ${y - 8}`; }).join('');
wrap.insertAdjacentHTML('beforeend', `<svg id="feather" viewBox="0 0 100 260" aria-hidden="true"><defs><linearGradient id="fg" x2="0" y2="1"><stop stop-color="#f6d77a"/><stop offset=".35" stop-color="#2747a8"/><stop offset="1" stop-color="#0b1a48"/></linearGradient></defs><path fill="url(#fg)" d="M56 6C92 48 88 130 52 205C16 158 18 62 56 6Z"/><path d="${barbs}" stroke="#f6d77a" stroke-width=".8" opacity=".65"/><path d="M56 8Q50 130 40 256" stroke="#d9ab3f" stroke-width="2.5" fill="none"/></svg>`);
const go6 = document.createElement('button'); go6.className = 'btn'; go6.id = 'boomBtn'; go6.textContent = '💥 Light up the whole sky'; wrap.after(go6);

/* sounds */
function burstSound(delay = 0, vol = .9, freq = 500, len = 1.3) {
  if (!ac || muted) return;
  const t = ac.currentTime + delay, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = buf; f.type = freq > 2000 ? 'highpass' : 'lowpass'; f.frequency.value = freq; a.gain.value = vol;
  s.connect(f).connect(a).connect(master); s.start(t);
}
function whistle() {
  if (!ac || muted) return;
  const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
  o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1800, t + .5);
  a.gain.setValueAtTime(.05, t); a.gain.exponentialRampToValueAtTime(.001, t + .5);
  o.connect(a).connect(master); o.start(t); o.stop(t + .5);
}
function bang(x = rand(W * .08, W * .92), y = rand(H * .08, H * .6)) {
  explode(x, y); burstSound(0, .9, rand(300, 800)); burstSound(.25, .25, 3500, .7);
}

/* grand finale */
let live = null;
function end() {
  if (!live) return;
  clearInterval(live.timer); cancelAnimationFrame(live.raf); live.el.remove(); live = null; document.body.classList.remove('finale');
}
function finale() {
  if (live) return;
  const el = document.createElement('div'); el.id = 'finale';
  el.innerHTML = '<canvas></canvas><p>From Anshuman</p><small>Shake your phone for more crackers<br>@anshumanbuilds</small><button class="ghost">Back to the letter</button>';
  document.body.append(el); document.body.classList.add('finale');
  el.querySelector('button').onclick = end;
  const cv = el.querySelector('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = H;
  /* turn the words into points of light */
  const size = Math.min(W / 5, 110);
  c.font = `900 ${size}px Georgia,serif`; c.textAlign = 'center'; c.fillStyle = '#fff';
  ['HAPPY', 'NEW YEAR', '2027'].forEach((w, i) => c.fillText(w, W / 2, H * .2 + i * size * 1.15, W * .94));
  const data = c.getImageData(0, 0, W, H).data, dots = [];
  for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) if (data[(y * W + x) * 4 + 3] > 128)
    dots.push({ tx: x, ty: y, x: calm ? x : W / 2 + rand(-W, W), y: calm ? y : H + rand(0, H * .5), c: Math.random() < .2 ? '#fff' : '#ffcd57', p: rand(0, 6) });
  const t0 = performance.now();
  live = { el, timer: 0, raf: 0 };
  (function paint(t) {
    live.raf = requestAnimationFrame(paint);
    c.clearRect(0, 0, W, H);
    if (t - t0 < 2200) return;
    for (const d of dots) {
      d.x += (d.tx - d.x) * .045; d.y += (d.ty - d.y) * .045;
      c.globalAlpha = .7 + .3 * Math.sin(t / 180 + d.p); c.fillStyle = d.c; c.fillRect(d.x, d.y, 3, 3);
    }
  })(t0);
  for (let i = 0; i < 8; i++) setTimeout(() => live && bang(), i * 110);
  confetti();
  let n = 0;
  live.timer = setInterval(() => {
    whistle(); launch(); bang();
    if (++n % 8 === 0) { bang(); bang(); confetti(); }
    if (n > 34) clearInterval(live.timer);
  }, 420);
}
go6.onclick = finale;
let shaken = 0;
addEventListener('devicemotion', e => {
  const a = e.accelerationIncludingGravity;
  if (live && a && Math.hypot(a.x, a.y, a.z) > 22 && Date.now() - shaken > 400) { shaken = Date.now(); bang(); bang(); }
});
let was = 0, wait;
setInterval(() => {
  if (now === was) return;
  was = now; clearTimeout(wait); end();
  if (now === 5) wait = setTimeout(finale, 8000);
}, 300);
})();
