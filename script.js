/* A Little New Year Magic | @anshumanbuilds */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const chapters = $$('.ch'), rand = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Photos: your file in assets/ first, then the online photo, then the CSS sky */
const PHOTOS = {
  cottage: ['assets/cottage.jpg', 'https://cdn.pixabay.com/photo/2017/01/09/00/49/snow-1964361_1280.jpg'],
  forest: ['assets/forest.jpg', 'https://images.pexels.com/photos/12193426/pexels-photo-12193426.jpeg?auto=compress&cs=tinysrgb&w=1080'],
  fireworks: ['assets/fireworks.jpg', 'https://images.pexels.com/photos/2893330/pexels-photo-2893330.jpeg?auto=compress&cs=tinysrgb&w=1080']
};
const loaded = {};
function load(el, [url, ...rest]) {
  if (!url) return;
  const img = new Image();
  img.onload = () => { el.style.backgroundImage = `url("${url}")`; };
  img.onerror = () => load(el, rest);
  img.src = url;
}
function photo(name) {
  $$('[data-bg]').forEach(el => el.classList.toggle('on', el.dataset.bg === name));
  if (!loaded[name]) { loaded[name] = 1; load($(`[data-bg="${name}"]`), PHOTOS[name]); }
}

/* Chapters */
let now = 0;
function go(i) {
  now = i;
  chapters.forEach((c, n) => c.classList.toggle('on', n === i));
  $$('#dots button').forEach((d, n) => d.classList.toggle('on', n === i));
  photo(chapters[i].dataset.photo);
  scrollTo(0, 0);
  if (i === 4) { launch(); confetti(); }
  if (i === 5) confetti();
}
chapters.forEach((_, i) => {
  const d = document.createElement('button');
  d.textContent = '●'; d.ariaLabel = `Chapter ${i + 1}`; d.onclick = () => go(i);
  $('#dots').append(d);
});
$$('.next').forEach(b => b.onclick = () => go(now + 1));
$('#enter').onclick = () => { $('#dots').hidden = $('#music').hidden = false; startMusic(); confetti(); go(1); };
$('#replay').onclick = () => go(0);

/* Countdown */
const target = new Date(2027, 0, 1).getTime();
let previewEnd = 0, celebrated = false;
function tick() {
  const end = previewEnd || target, left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const parts = [left / 86400, left % 86400 / 3600, left % 3600 / 60, left % 60].map(Math.floor);
  $('#clock').innerHTML = ['days', 'hours', 'mins', 'secs'].map((l, i) => `<div><b>${parts[i]}</b>${l}</div>`).join('');
  $('#cdTitle').textContent = left ? 'Until midnight' : 'Happy New Year 2027! 🎉';
  if (!left && !celebrated && now === 1) { celebrated = true; confetti(); for (let i = 0; i < 5; i++) setTimeout(launch, i * 350); }
}
$('#preview').onclick = () => { previewEnd = Date.now() + 10000; celebrated = false; tick(); };
setInterval(tick, 250); tick();

/* Copy and share */
let toastTimer;
function toast(t) { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2200); }
const MARK = '@anshumanbuilds';
async function copy(text) {
  text += `\n${MARK}`;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove();
    if (!ok) return toast('Could not copy. Press and hold the text.');
  }
  toast('Copied ✨');
}
const link = () => location.href.split('#')[0];
$('#copy').onclick = () => copy(`${$('#final').textContent}\n${link()}`);
$('#share').onclick = async () => {
  if (!navigator.share) return copy(`${$('#final').textContent}\n${link()}`);
  try { await navigator.share({ title: document.title, text: `${$('#final').textContent}\n${MARK}`, url: link() }); } catch {}
};

/* Six greetings */
[['🌻', 'Sunshine', 'May 2027 turn its face to the light, and may you find yours every single morning.'],
 ['🏡', 'Home', 'May your home be warm, your table full and your favourite people close.'],
 ['🤝', 'Friendship', 'Here’s to long talks, silly jokes and friends who always show up.'],
 ['🪷', 'Peace', 'May you stay calm in busy days and gentle with yourself on hard ones.'],
 ['🚀', 'Dreams', 'May the thing you keep imagining take its first real step this year.'],
 ['💛', 'Kindness', 'May the good you give find its way back to you, six times over.']
].forEach(([icon, title, text]) => {
  const c = document.createElement('button');
  c.className = 'card';
  c.innerHTML = `<span>${icon}</span>${title}<em>${text}<br><small>Copy this greeting</small></em>`;
  c.onclick = e => e.target.tagName === 'SMALL' ? copy(`${icon} ${text}`) : c.classList.toggle('open');
  $('#cards').append(c);
});

/* Twelve wishes */
['A fresh start that feels light.', 'Warmth in small moments.', 'New colour and new courage.', 'Room to grow at your own pace.', 'Energy for the things you love.', 'Six quiet minutes of joy, every day.', 'An adventure worth retelling.', 'Freedom to rest without guilt.', 'Progress you can be proud of.', 'Cosy evenings and bright ideas.', 'Grateful hearts all around you.', 'A happy look back at how far you came.']
.forEach((w, i) => {
  const b = document.createElement('button'), m = new Date(2027, i).toLocaleString('en', { month: 'short' });
  b.textContent = m;
  b.onclick = () => { $$('#months button').forEach(x => x.classList.toggle('on', x === b)); $('#wish').textContent = `${m}: ${w}`; };
  $('#months').append(b);
});

/* Canvas: snow, fireworks, confetti, gold dust */
const cv = $('#fx'), g = cv.getContext('2d'), colors = ['#ffc96b', '#f2a7c3', '#9fd8ff', '#c7ffb0', '#fff'];
let W, H, parts = [], rockets = [];
function size() {
  const r = Math.min(devicePixelRatio, 1.5); W = innerWidth; H = innerHeight;
  cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
}
addEventListener('resize', size); size();
const snow = Array.from({ length: calm ? 20 : 70 }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(1, 3), v: rand(.3, 1.1) }));
function launch(x = rand(W * .15, W * .85), y = rand(H * .12, H * .45)) { if (rockets.length < 8) rockets.push({ x, y: H, to: y }); }
function add(p) { if (parts.length < 1500) parts.push(p); }
function explode(x, y) {
  const c = colors[Math.random() * colors.length | 0];
  for (let i = 0; i < 70; i++) { const a = rand(0, 6.283), s = rand(1, 5); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(45, 80), c, g: .04, drag: .97 }); }
}
function confetti() {
  for (let i = 0; i < (calm ? 25 : 110); i++) add({ x: rand(0, W), y: rand(-H * .4, 0), vx: rand(-1, 1), vy: rand(2, 4), life: 220, c: colors[i % 5], g: .01, drag: .995, paper: 1 });
}
$('#confetti').onclick = confetti;
$('#show').onclick = e => { if (!e.target.closest('button')) launch(e.clientX, e.clientY); };
let frame = 0;
function draw() {
  requestAnimationFrame(draw); frame++;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#fffc';
  for (const s of snow) {
    s.y += s.v; s.x += Math.sin((frame + s.r * 90) / 70) * .4;
    if (s.y > H) { s.y = -4; s.x = rand(0, W); }
    g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
  }
  if (frame % 9 === 0) add({ x: rand(0, W), y: rand(H * .3, H), vx: 0, vy: -.4, life: 90, c: '#ffc96b', g: 0, drag: 1 });
  if (now === 4 && !calm && frame % 55 === 0) launch();
  rockets = rockets.filter(r => {
    r.y -= 9; g.fillStyle = '#ffe0a3'; g.fillRect(r.x - 1.5, r.y, 3, 12);
    if (r.y > r.to) return true;
    explode(r.x, r.y); return false;
  });
  parts = parts.filter(p => {
    p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy;
    g.globalAlpha = Math.min(1, p.life / 40); g.fillStyle = p.c;
    if (p.paper) g.fillRect(p.x, p.y, 6, 3 + 4 * Math.abs(Math.sin((frame + p.x) / 9)));
    else g.fillRect(p.x, p.y, 2.5, 2.5);
    return --p.life > 0 && p.y < H + 20;
  });
  g.globalAlpha = 1;
}
photo('cottage'); draw();

/* Original ambience: soft piano, bells and a warm pad (Web Audio) */
let ac, master, step = 0, next = 0, muted = false;
function note(freq, t, len, vol, type = 'sine') {
  const o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.value = freq;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + (len > 3 ? 1 : .02));
  a.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(a).connect(master); o.start(t); o.stop(t + len);
}
const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
function schedule() {
  while (next < ac.currentTime + .5) {
    const c = chords[(step / 8 | 0) % 4], i = step % 8;
    if (!i) c.forEach(f => note(f / 2, next, 4, .08));
    note(c[[0, 1, 2, 1, 0, 2, 1, 2][i]] * 2, next, 1.6, .16, 'triangle');
    if (i === 0 || i === 5) { note(c[2] * 4, next, 2.4, .05); note(c[2] * 11, next, .7, .012); }
    next += .45; step++;
  }
}
function startMusic() {
  if (ac) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return toast('Music is not supported in this browser.');
  ac = new AC(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
  next = ac.currentTime + .1; setInterval(schedule, 150); ac.resume();
}
$('#music').onclick = () => { muted = !muted; muted ? ac?.suspend() : ac?.resume(); $('#music').textContent = muted ? '🔇' : '🔊'; };
document.addEventListener('visibilitychange', () => { if (ac && !muted) document.hidden ? ac.suspend() : ac.resume(); });
