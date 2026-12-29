'use strict';
{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const KEY = 'qaryat-alhayat-v1', cv = $('map'), cx = cv.getContext('2d'), fmt = n => Math.round(n).toLocaleString('en');
let spd = 4, view = null, tab = 'now', follow = 0, q = '', dirty = true, down = false, ready = false, cam = { x: 1010, y: 560, z: 1 }, says = {}, savedAt = 0, dbDoc = null, dbOk = false, busyChat = 0;

/* ---------- تنبيهات ---------- */
let tT; const toast = x => { $('toast').textContent = x.includes(': ') && !x.startsWith('كشف') ? x : Y(x); $('toast').classList.add('s'); clearTimeout(tT); tT = setTimeout(() => $('toast').classList.remove('s'), 3400); };
HOOK.say = (p, x) => { if (ready && spd <= 80) says[p.id] = { x, t: performance.now() + 2600 }; };
HOOK.busy = () => !!game || !!view && (!!view.n || tab === 'talk');
HOOK.gap = () => spd >= 480 ? 13 : spd >= 80 ? 5 : spd >= 20 ? 1.6 : .55;

/* ---------- بطاقات الأحداث ---------- */
let mode = 'all', queue = [], cur = null, cardT = 0; try { mode = localStorage.getItem(KEY + '-mode2') || 'all'; } catch {}
const MODES = [['all', 'هم يقررون ويعلموني'], ['ask', 'أنا أقرر بالأحداث'], ['none', 'بدون بطاقات']];
HOOK.card = c => { if (!ready || mode === 'none') return; c.x = WD(c.x); c.t = WD(c.t); if (c.k === 'eid' && spd >= 80) return; const small = ['birth', 'eng', 'wed', 'move', 'death', 'split', 'biz'].includes(c.k); if (small && (spd >= 80 || (living().length > 90 && chance(.6)))) return; if (queue.length > 2) { const i = queue.findIndex(q => !q.big); queue.splice(i < 0 ? 0 : i, 1); } queue.push(c); };
HOOK.ask = d => { if (ready && mode === 'ask') { cur = null; queue = []; return; } const x = d.x, k = d.k, ids = d.ids.slice(), res = autoPick(); HOOK.card({ k, t: EV[k].t, x, ids, res, lab: S.lastC }); };
function showCard(c, html, dec) {
  cur = c; cur.dec = dec; SND.play(dec ? 'alarm' : ({ wed: 'joy', eng: 'joy', birth: 'joy', eid: 'joy', death: 'sad', split: 'sad', fire: 'alarm', crime: 'alarm', court: 'alarm', flood: 'alarm', mile: 'build' })[c.k] || 'win'); const el = $('card'); el.hidden = true; el.innerHTML = `<canvas></canvas>${dec ? '' : '<button class="z" data-c="x" aria-label="إغلاق">×</button>'}<div class="b"><h2></h2><p></p>${html}</div>`;
  el.querySelector('h2').textContent = c.t; el.querySelector('p').textContent = c.x; el.querySelector('canvas').dataset.b = c.b || ''; if (c.res) { const q = document.createElement('p'); q.innerHTML = '<b></b> '; q.firstChild.textContent = `القرار: ${c.lab}.`; q.append(c.res); el.querySelector('p').after(q); } scene(el.querySelector('canvas'), c.k, c.ids || []); el.hidden = false; $('dim').hidden = !dec; el.scrollTop = 0;
}
function closeCard() { cur = null; $('card').hidden = true; $('dim').hidden = true; }
function lifeCards() {
  if (!ME() || (cur && cur.dec)) return !!(cur && cur.dec);
  if (S.dil) { const d = S.dil, D = DIL[d.k]; showCard({ k: 'dil', t: Y(D.t), x: Y(WD(d.x)), ids: [S.me, d.id].filter(Boolean) }, `<div class="o">${D.c.map((o, i) => `<button data-di="${i}" ${o[1] && money(o[1]) > liq(ME()) ? 'disabled' : ''}><span>${Y(o[0])}</span><small>${o[1] ? fmt(money(o[1])) + ' ريال' : ''}</small></button>`).join('')}</div><p class="nb">معك ${fmt(liq(ME()))} ريال</p>`, true); return true; }
  if (S.qo) {
    const q = S.qo, A = P(q.id); if (!A || A.dead) { S.qo = 0; return false; } let x = A.f ? q.x.replace(/ له/g, ' لها') : q.x; if (isF()) x = x.replace(/^توصل/, 'توصلين').replace(/^تجيب/, 'تجيبين').replace(/^تلقى/, 'تلقين');
    showCard({ k: 'dil', t: `${A.name} ${g(A, 'يطلب', 'تطلب')} منك خدمة`, x: `${g(A, 'يبيك', 'تبيك')} ${x}. معك يومين، ولك ${fmt(q.r)} ريال ومعزّة.`, ids: [S.me, q.id] }, `<div class="o"><button data-qa="1"><span>${A.f ? 'أبشري' : 'أبشر'}</span></button><button data-qa="0"><span>ما أقدر الحين</span></button></div>`, true); return true;
  }
  return false;
}
function cards(now) {
  if (!S.ev && !S.prop && lifeCards()) return;
  if (S.prop && !(cur && cur.dec)) { const p = P(S.prop); if (!p || p.dead || !ME()) S.prop = 0; else return showCard({ k: 'eng', t: `${p.name} ${g(p, 'يطلب', 'تطلب')} الارتباط فيك`, x: `${full(p)}، ${yrs(p)}، ${jobName(p)}. ${moneyOf(p).w}، وطباعه: ${traits(p).join('، ') || 'متوازن'}.`.replace('وطباعه', p.f ? 'وطباعها' : 'وطباعه'), ids: [p.id, S.me] }, '<div class="o"><button data-pr="1"><span>موافق</span></button><button data-pr="0"><span>الله يكتب لك غيري</span></button></div>', true); }
  if (S.ev && !(cur && cur.dec)) {
    const d = S.ev, E = EV[d.k]; showCard({ k: d.k, t: E.t, x: d.x, ids: d.ids }, `<div class="o">${E.c.map((o, i) => `<button data-o="${i}" ${canPick(E.c, i) ? '' : 'disabled'}><span>${o[0]}</span><small>${o[1] ? fmt(costOf(o)) + ' ريال' : 'مجانًا'}</small></button>`).join('')}</div><p class="nb">الوقت واقف لين تقرر. بالخزينة ${fmt(S.tre)} ريال</p>`, true);
  } else if (!cur && queue.length && !HOOK.busy()) { const c = queue.shift(); showCard(c, c.ids && c.ids[0] ? '<p class="lnk">اضغط هنا وشوف حياته</p>' : '', false); if (c.ids && P(c.ids[0])?.f) { const l = $('card').querySelector('.lnk'); if (l) l.textContent = 'اضغط هنا وشوف حياتها'; } cardT = now + (c.res ? 9500 : c.big ? 6500 : spd >= 80 ? 4000 : 7000); }
  else if (cur && !cur.dec && now > cardT) closeCard();
}
$('card').addEventListener('click', e => {
  const b = e.target.closest('button'); if (b && b.dataset.pr) { const p = P(S.prop); S.prop = 0; closeCard(); if (+b.dataset.pr) propose(p, ME(), true); else { p.love = 0; J(p, -12); addRel(p, ME(), -12); toast(`${p.name} ${g(p, 'تفهّم', 'تفهّمت')} الموضوع`); } return; }
  if (b && b.dataset.di) { const c = { k: 'dil', t: 'وش صار بعدها', ids: cur.ids, x: Y(pickDil(+b.dataset.di)) }; showCard(c, '', false); cardT = performance.now() + 8500; return; }
  if (b && b.dataset.qa) { const q = S.qo; S.qo = 0; closeCard(); if (+b.dataset.qa) { S.q = { ...q, d: today() + 2 }; toast('السهم يدلّك على المكان'); } else if (P(q.id)) addRel(P(q.id), ME(), -3); return; }
  if (b && b.dataset.o) { const c = { k: cur.k, t: 'وش صار بعدها', ids: cur.ids }; c.x = choose(+b.dataset.o); showCard(c, '', false); cardT = performance.now() + 8000; ui(); return; }
  if (cur && !cur.dec) { const id = !b && cur.ids && cur.ids[0]; closeCard(); if (id && P(id)) open({ p: id }); }
});
HOOK.built = () => { dirty = true; };

/* ---------- حفظ ---------- */
const pack = () => JSON.stringify({ at: savedAt = Date.now(), S });
const zip = async s => { const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(r); };
const unzip = z => new Response(new Blob([Uint8Array.from(atob(z), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
function save(cloud) { if (!ready) return; const j = pack(); try { localStorage.setItem(KEY, j); } catch {} if (window.NATIVE) NATIVE.save(j, cloud); if (cloud && dbDoc && dbOk) { dbOk = false; zip(j).then(z => dbDoc.set({ at: savedAt, z })).catch(() => {}).finally(() => { dbOk = true; }); } }
function boot(d) {
  let o = null; try { o = d && d.S ? d : JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (o && o.S && o.S.v === 1) { S = o.S; savedAt = o.at || 0; } else newGame();
  upgrade();
  ready = true; dirty = true; if (ME()) cam.z = 1.25; fit(); ui(); setTimeout(born, 350); requestAnimationFrame(frame); cloud();
}
async function cloud() {
  try {
    const u = window.claude?.use; if (!u) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    dbDoc = db.doc(`data/users/${id}/village`); const s = await dbDoc.get(); if (s.metadata?.fromCache && !s.exists) return;
    if (s.exists) { const v = s.data(); if (v.at > savedAt + 5000 || !savedAt) { const o = JSON.parse(v.z ? await unzip(v.z) : v.j); if (o.S?.v === 1) { S = o.S; savedAt = o.at; upgrade(); closeCard(); dirty = true; view = null; $('born').hidden = true; born(); ui(); toast('رجّعنا قريتك من آخر حفظ'); } } }
    dbOk = true;
  } catch {}
}
setInterval(() => save(false), 15000); setInterval(() => save(true), 60000);
addEventListener('pagehide', () => save(true)); document.addEventListener('visibilitychange', () => document.hidden && save(true));

/* ---------- الكاميرا ---------- */
let QL = 0, ft = 0, fn = 0, VW = 0, VH = 0, DPR = 1; const minZ = () => Math.max(VW / W, (VH - 60) / H);
function fit() { DPR = Math.min([2, 1.4, 1][QL], devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR; cam.z = clamp(cam.z, minZ(), 3); }
addEventListener('resize', fit);
const clampCam = () => { const w = VW / 2 / cam.z, h = VH / 2 / cam.z, pad = (view ? VH * .5 : 116) / cam.z; cam.x = W < w * 2 ? W / 2 : clamp(cam.x, w, W - w); cam.y = clamp(cam.y, Math.min(h - 70 / cam.z, H / 2), H - h + (VW < 860 ? pad : 60 / cam.z)); };
const toW = (x, y) => [(x - VW / 2) / cam.z + cam.x, (y - VH / 2) / cam.z + cam.y];
const pt = new Map(); let mv = 0, pd = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) mv = 0; pd = 0; });
cv.addEventListener('pointermove', e => {
  const o = pt.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; mv += Math.abs(dx) + Math.abs(dy); pt.set(e.pointerId, [e.clientX, e.clientY]);
  if (mv > 9) { follow = 0; camMe = false; cam.x -= dx / cam.z / pt.size; cam.y -= dy / cam.z / pt.size; }
  if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) cam.z = clamp(cam.z * d / pd, minZ(), 3); pd = d; }
});
const up = e => { const had = pt.delete(e.pointerId); pd = 0; if (had && e.type === 'pointerup' && mv < 9 && !pt.size) tap(e.clientX, e.clientY); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = toW(e.clientX, e.clientY); cam.z = clamp(cam.z * Math.exp(-e.deltaY * .0014), minZ(), 3); const n = toW(e.clientX, e.clientY); cam.x += x - n[0]; cam.y += y - n[1]; }, { passive: false });
function tap(sx, sy) {
  const [x, y] = toW(sx, sy); let b = null, bd = 30 / Math.min(cam.z, 1.3);
  for (const p of living()) if (!p.hid) { const d = Math.hypot(p.x - x, p.y - 16 - y); if (d < bd) { bd = d; b = p; } }
  if (b) return open({ p: b.id }); const h = HIT.findLast(h => x > h[1] && x < h[1] + h[3] && y > h[2] && y < h[2] + h[4]); if (h && h[0].startsWith('lot') && !view) { const i = +h[0].slice(3), M = ME(), l = SAGA.LOTS[i]; if (M && !S.auto && Math.hypot(M.x - l.x, M.y - ry(l.r, l.x)) > 130) return walkTo(l.x + 60, ry(l.r, l.x) - 14); return SAGA.lotMenu(i); } if (h && !h[0].startsWith('lot') && !['farm', 'palms', 'park', 'souq'].includes(h[0])) return open({ at: h[0] }); if (view) return close(); const M = ME(); if (M && !S.auto) return walkTo(x, y); if (h && !h[0].startsWith('lot')) open({ at: h[0] });
}

/* ---------- الرسم ---------- */
let carsN = [], last = 0, uiT = 0, drawn = -9999; const drops = Array.from({ length: 90 }, (_, i) => [seed(i), seed(i + 200), .6 + seed(i + 300) * .8]);
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last, el = Math.min(.1, raw / 1000 || 0); last = now; if (raw < 400 && !document.hidden) { ft += raw; if (++fn > 90) { const m = ft / fn; ft = fn = 0; if (m > 38 && QL < 2) { QL++; fit(); } } }
  cards(now); if (spd && !document.hidden && !S.ev && !S.prop && !S.dil && !S.qo && $('born').hidden) { const M = ME(); let m = el * (M && !S.auto && S.ff > S.t && M.act && M.act.k !== 'idle' ? Math.max(spd, M.act.k === 'sleep' ? 95 : 70) : spd); while (m > 0 && !S.ev && !S.prop && !S.dil && !S.qo) { const d = Math.min(m, 2); step(d); m -= d; } }
  if (dirty && now - drawn > (spd >= 80 ? 2500 + QL * 1800 : 700)) { dirty = false; drawn = now; drawGround(); poles(ground.getContext('2d')); drawNight(); }
  meFrame(el, now);
  if (!follow && camMe && ME() && !view) { const p = ME(), f = Math.min(1, el * 6); cam.x += (p.x - cam.x) * f; cam.y += (p.y + (VW < 860 ? 70 / cam.z : 20) - cam.y) * f; }
  if (follow) { const p = P(follow); if (!p || p.dead) follow = 0; else { const ty = p.y + (VW < 860 && view ? VH * .27 / cam.z : 0), f = Math.min(1, el * 5); cam.x += (p.x + (VW >= 860 ? -200 / cam.z : 0) - cam.x) * f; cam.y += (ty - cam.y) * f; } }
  clampCam(); const c = cx, z = cam.z, t = now / 1000, dk = dark(hour());
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#a0663b'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(DPR * z, 0, 0, DPR * z, DPR * (VW / 2 - cam.x * z), DPR * (VH / 2 - cam.y * z)); c.drawImage(ground, 0, 0, W, H); const VR = [...toW(-30, -30), ...toW(VW + 30, VH + 50)]; SAGA.under(c, spd ? t : 0, VR, QL, spd);
  const b = PL.barn.a; for (let i = 0; i < 7; i++) sheep(c, b[0] + 20 + i * 26, b[1] + 8 + seed(i) * 52, i, spd ? t : 0);
  const tt = spd && !S.ev ? t : t * .3; // ماء ودخان
  c.strokeStyle = 'rgba(235,255,250,.5)'; c.lineWidth = 1.8; c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = (seed(i) * W + tt * 16) % W, y = 1432 + seed(i + 60) * 60, l = 14 + Math.sin(tt * 2 + i) * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2.5, x + l, y); c.stroke(); }
  if (isOpen('factory') && hour() > 6 && hour() < 17) [34, 52].forEach(d => smoke(c, PL.factory.x + d, baseY(3, PL.factory.x) - 112, t + d, '190,185,180', 7, 1.2));
  if (!S.pl.bakery.sk && hour() > 4 && hour() < 14) smoke(c, SX[3] + 28, baseY(1, SX[3]) - 84, t); if (hour() > 17 && hour() < 22) Object.values(S.houses).forEach(h => { if (h.id % 3 === 0 && !tierOf(h.s)) { const q = HOMES[h.s]; smoke(c, q.x + 20, baseY(q.r, q.x) - 62, t + h.id, '255,248,235', 4, .7); } });
  for (const f of S.fx) { if (f.k === 'flood') { const a = PL.farm.a; c.fillStyle = 'rgba(59,150,170,.55)'; c.beginPath(); c.moveTo(0, 1450); for (let x = 0; x <= W; x += 20) c.lineTo(x, 1296 + Math.sin(x / 90 + t) * 12 + Math.sin(x / 210) * 22); c.lineTo(W, 1450); c.fill(); } else if (f.k === 'camel') [0, 1, 2].forEach(i => camel(c, 1015 + i * 62, 566 + i % 2 * 8, .72, i)); }
  const [x0, y0] = toW(-30, -30), [x1, y1] = toW(VW + 30, VH + 50), sel = view && view.p;
  const out = living().filter(p => !p.hid && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1).sort((m, n) => m.y - n.y);
  carsN = []; if (year() < 2100) strays(c, spd ? t : 0);
  { const M = ME(); if (M && S.gold && Math.hypot(S.gold.x - M.x, S.gold.y - M.y) < 150) { const q = S.gold; c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(q.x, q.y, 14, 5, 0, 0, 7); c.fill(); for (let i = 0; i < 4; i++) { const k = (t * .7 + i / 4) % 1; c.fillStyle = `rgba(255,214,80,${1 - k})`; c.save(); c.translate(q.x + (i - 1.5) * 8, q.y - 4 - k * 26); c.rotate(.785); c.fillRect(-2.5, -2.5, 5, 5); c.restore(); } } if (M && M.pet && !M.jail) { const q = M.pet; if (q.x === undefined || Math.hypot(q.x - M.x, q.y - M.y) > 400) { q.x = M.x + 24; q.y = M.y; } const tx = M.x - (M.dir || 1) * 26, ty = M.y + 3, d = Math.hypot(tx - q.x, ty - q.y), f = d > 9 ? Math.min(1, el * 3.4) : 0; q.x += (tx - q.x) * f; q.y += (ty - q.y) * f; petDraw(c, q.k, q.x, q.y - (q.k === 'bird' ? 58 + Math.sin(t * 2) * 5 : 0), t, tx > q.x + 1 ? 1 : tx < q.x - 1 ? -1 : M.dir || 1, d > 12); } }
  for (const w of S.wip) works(c, w, t);
  for (const f of S.fx) if (f.k === 'veh') { let d = Math.min(f.L, (S.t - f.t0) * 26); for (let i = 1; i < f.pts.length; i++) { const a = f.pts[i - 1], b = f.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === f.pts.length - 1) { const q = l ? Math.min(1, d / l) : 1; if (Math.abs(b[0] - a[0]) > 1) f.d = b[0] > a[0] ? 1 : -1; car(c, a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, f.d || 1, '', f.v, t); break; } d -= l; } }
  for (const p of out) { if (p.id === S.me) { c.fillStyle = 'rgba(69,205,189,.35)'; c.strokeStyle = '#45cdbd'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(p.x, p.y, 16, 7, 0, 0, 7); c.fill(); c.stroke(); const q = p.y - (p.drv || S.drive ? 38 : 50) + Math.sin(t * 4) * 2.5; c.fillStyle = '#45cdbd'; c.beginPath(); c.moveTo(p.x - 7, q - 8); c.lineTo(p.x + 7, q - 8); c.lineTo(p.x, q + 1); c.fill(); }
    if (p.id === sel) { c.strokeStyle = '#ffc648'; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y, 15, 6, 0, 0, 7); c.stroke(); } if ((p.drv && p.path) || (p.id === S.me && S.drive && p.car && !S.auto)) carsN.push(p), car(c, p.x, p.y + 4, p.dir || 1, CARC[p.car % 6]); else man(c, p, p.x, p.y, t, 1, (p.path && spd && HOOK.hold !== p.id) || (p.id === S.me && joyOn)); }
  SAGA.over(c, t, VR, QL);
  for (const f of S.fx) if (f.k === 'fire' && S.houses[f.h]) { const q = HOMES[S.houses[f.h].s], y = baseY(q.r, q.x); smoke(c, q.x, y - 70, t, '45,30,30', 10, 1.7); flames(c, q.x, y - 40, t, 1.05); }
  if (QL < 2 && dk < .6 && S.sky !== 'غبار') { c.globalAlpha = 1 - dk; for (let i = 0; i < 4; i++) c.drawImage(CLOUD, (seed(i + 3) * W + t * 11) % (W + 400) - 400, 120 + i * 330, 520, 230); c.strokeStyle = '#4a2a22'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = (t * 46 + i * 24 + 300) % 2600 - 300, y = 210 + Math.sin(t * .3) * 60 + Math.abs(i - 3) * 13, w = Math.sin(t * 9 + i) * 4; c.beginPath(); c.moveTo(x - 7, y - w); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - w); c.stroke(); } c.globalAlpha = 1; }
  { const h = hour(), s = h > 16 && h < 19.8 ? 1 - Math.abs(h - 18) / 2 : h > 4.8 && h < 7.4 ? 1 - Math.abs(h - 6) / 1.4 : 0; if (s > 0) { c.fillStyle = `rgba(255,112,48,${s * .23})`; c.fillRect(-900, -900, W + 1800, H + 1800); } }
  if (dk > 0) {
    c.fillStyle = `rgba(18,14,58,${dk * .56})`; c.fillRect(-900, -900, W + 1800, H + 1800); c.globalAlpha = dk * (hour() > 23.5 || hour() < 4.6 ? .6 : 1); if (!SAGA.has('dark')) c.drawImage(night, 0, 0, W, H); for (const p of carsN) glow(c, p.x + (p.dir || 1) * 44, p.y - 2, 42, 17); c.globalAlpha = 1;
  }
  SAGA.late(c, t, dk, VR, QL);
  if (eidNight()) fireworks(c, t, 1077, 440);
  guide(c, t);
  const wd = S.wed.some(w => w.d === today()) || S.fest === today();
  if (wd && hour() > 15) { const a = PL.souq.a, cl = ['#ffc648', '#ff6f91', '#45cdbd', '#fff']; for (let r = 0; r < 2; r++) for (let i = 0; i <= 14; i++) { const x = a[0] - 10 + i * (a[2] - a[0] + 20) / 14; c.fillStyle = cl[(i + r + (t * 2 | 0)) % 4]; c.beginPath(); c.arc(x, a[1] - 74 + Math.sin(i / 14 * Math.PI) * 16 + r * 100, 3.6, 0, 7); c.fill(); } }
  for (const f of S.fx) if (f.k === 'fire' && S.houses[f.h]) { const q = HOMES[S.houses[f.h].s]; glow(c, q.x, baseY(q.r, q.x) - 50, 150 + Math.sin(t * 8) * 10); }
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const scr = (x, y) => [(x - cam.x) * z + VW / 2, (y - cam.y) * z + VH / 2];
  if (S.sky === 'مطر') { c.strokeStyle = 'rgba(205,235,255,.5)'; c.lineWidth = 1.3; c.beginPath(); for (const d of drops) { const y = (d[1] + t * d[2]) % 1 * VH, x = (d[0] + t * .05) % 1 * VW; c.moveTo(x, y); c.lineTo(x - 3, y + 15); } c.stroke(); } else if (S.sky === 'غبار') { c.fillStyle = 'rgba(214,150,80,.26)'; c.fillRect(0, 0, VW, VH); }
  SAGA.screen(c, t, VW, VH, dk, QL); SAGA.floats(c, scr);
  const bx = []; for (const p of out) { const s = says[p.id]; if (!s) continue; if (s.t < now) { delete says[p.id]; continue; } if (z < .62 && p.id !== sel) continue; const [x, y] = scr(p.x, p.y - 40); if (p.id !== sel && (bx.length > 5 || bx.some(b => Math.abs(b[0] - x) < 165 && Math.abs(b[1] - y) < 30))) continue; bx.push([x, y]); bubble(c, x, y, s.x, 1); }
  if (sel && P(sel) && !P(sel).dead) { const p = P(sel), [x, y] = scr(p.x, p.y - (p.hid ? 74 : 40)); if (!says[sel] || p.hid) { c.font = '700 14px Tajawal'; const n = p.hid ? p.name + ' داخل' : p.name, w = c.measureText(n).width + 16; c.fillStyle = '#ffc648'; c.beginPath(); c.roundRect(x - w / 2, y - 22, w, 22, 7); c.fill(); c.fillStyle = '#2c1712'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y - 10); } }
  { const M = ME(), n = hour() < 5 || hour() > 19; SND.air(now, { rain: S.sky === 'مطر', night: n, city: clamp((year() - 1972) / 50, 0, 1), fw: eidNight(), stop: !spd }); if (joyOn && !S.drive || (M && M.path && !S.auto && spd)) SND.step(now); }
  if (now - hudT > 240) { hudT = now; hud(); }
  if (now - uiT > 600) { uiT = now; ui(); }
}

/* ---------- اللوحة ---------- */
const tm = t => { const h = Math.floor(t % DAY / 60), m = Math.floor(t % 60); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`; };
const when = t => `${DAYS[Math.floor(t / DAY) % 7]} ${tm(t)}، ${S.y0 + Math.floor(t / DAY / 7)}`;
const bar = (n, v, c = '') => `<div class="m"><span>${n}</span><u><i class="${v < 30 ? 'lo' : c}" style="width:${Math.round(v)}%"></i></u><b>${Math.round(v)}</b></div>`;
const row = (p, sub, em = '') => p ? `<button class="r" data-p="${p.id}"><span>${esc(full(p))}<small>${esc(sub)}</small></span><em>${em}</em></button>` : '';
const relW = v => v > 75 ? 'غالي جدًا' : v > 50 ? 'صديق مقرّب' : v > 25 ? 'صديق' : v > 0 ? 'معرفة' : v > -20 ? 'بينهم برود' : 'زعلانين';
const yrs = p => age(p) < 1 ? 'رضيع' : age(p) + ' سنة';
const memL = a => `<ul class="l">${a.map(m => `<li>${esc(m.x)}<small>${when(m.t)}</small></li>`).join('')}</ul>`;
function personTab(p) { const M = ME(), c = p.dead ? '' : p.id === S.me ? `<div class="g" style="margin-bottom:10px"><button data-auto="1">${S.auto ? 'أتحكم أنا' : 'خلّه يعيش لحاله'.replace('خلّه', p.f ? 'خلّها' : 'خلّه').replace('يعيش لحاله', p.f ? 'تعيش لحالها' : 'يعيش لحاله')}</button><button data-lf="1">مشوار حياتي</button></div>` : tab === 'now' && !p.jail ? `<div class="g" style="margin-bottom:10px">${M && !S.auto ? `<button class="go" data-goto="p${p.id}">${g(p, 'روح له', 'روح لها')}</button>` : ''}${age(p) > 5 ? `<button data-live="${p.id}">${g(p, 'عِش مكانه', 'عِش مكانها')}</button>` : ''}</div>` : ''; return c + (SAGA.bondOf(p) ? `<div class="w" style="margin-bottom:8px"><span style="background:var(--ye);color:#2c1712;font-weight:700">${SAGA.bondOf(p)}</span></div>` : '') + personTab0(p); }
function personTab0(p) {
  if (p.dead) return `<p class="n">الله ${p.f ? 'يرحمها' : 'يرحمه'}. ${p.f ? 'توفّت' : 'توفّى'} ${when(p.dead)}.</p>${famTab(p)}`;
  if (tab === 'now') return `<div class="th">${esc(p.th || '…')}<small>${esc(doing(p))}${p.ai ? ' · تفكير Claude' : ''}</small></div>
    ${p.want ? `<div class="w" style="margin-top:8px"><span>${g(p, 'يطالب', 'تطالب')} البلدية بـ: ${WANT[p.want]}</span></div>` : ''}<h3>${g(p, 'وش كان يوزن براسه؟', 'وش كانت توزن براسها؟')}</h3>${p.opts.map((o, i) => `<div class="m"><span>${LBL[o[0]]}</span><u><i class="${i ? '' : 'y'}" style="width:${clamp(o[1])}%"></i></u><b>${o[1]}</b></div>`).join('') || '<p class="n">ما قرر بعد</p>'}
    ${(() => { const m = moneyOf(p), h = heartOf(p); return `<h3>ظروفه</h3><div class="k"><div>المادية<b>${m.w}</b>${m.why}</div><div>العاطفية<b>${esc(h.w)}</b>${h.md}</div></div>`.replace('ظروفه', g(p, 'ظروفه', 'ظروفها')); })()}<h3>الحال</h3>${bar('المزاج', mood(p), 'y')}${bar('الطاقة', p.en)}${bar('الشبع', p.food)}${bar('الونسة', p.fu)}${bar('الناس', p.so)}${bar('الصحة', p.hp)}
    <h3>الهدف بالحياة</h3><div class="w"><span>${esc(p.goal ? p.goal.x : 'يعيش يومه')}</span></div><h3>الطباع</h3><div class="w">${traits(p).concat('الهواية: ' + p.hob).map(x => `<span>${x}</span>`).join('')}</div>`;
  if (tab === 'fam') return famTab(p);
  if (tab === 'work') { const mv = p.id === S.me, LD = S.ledL || {}, H0 = house(p), own = Object.keys(S.pl).filter(k => S.pl[k].own === p.id); return `<div class="k"><div>الوظيفة<b>${jobName(p)}</b></div><div>الدخل اليومي<b>${fmt(wage(p))} ريال</b></div><div>الكاش<b>${fmt(p.money)} ريال</b></div>${isOpen('bank') && age(p) > 17 ? `<div>حساب البنك<b>${fmt(p.sav || 0)} ريال</b></div><div>قرض عليه<b>${p.loan ? fmt(p.loan) + ' ريال' : 'ما فيه'}</b></div>` : ''}<div>راتب ينزل الجمعة<b>${fmt(p.due)} ريال</b></div><div>الخبرة<b>${Math.round(p.skill)} من 100</b></div><div>التعليم<b>${Math.round(p.edu)} من 100</b></div></div>
    ${p.job && p.job !== 'ruler' ? `<h3>المستوى الوظيفي</h3><div class="w"><span>${RANK[p.lj === p.job ? p.lvl || 0 : 0]}</span>${mv ? `<span>تقييم المدير ${Math.round(S.perf ?? 50)} من 100</span>` : ''}</div>` : ''}${mv && p.stk ? `<h3>الأسهم</h3><div class="w"><span>${fmt(p.stk)} ريال</span></div>` : ''}${mv && Object.keys(LD).length ? `<h3>كشف الأسبوع اللي راح</h3>${Object.entries(LD).map(([k, v]) => `<div class="m" style="grid-template-columns:1fr auto"><span>${k}</span><b style="color:${v < 0 ? 'var(--rd)' : 'var(--tq)'}" dir="ltr">${v > 0 ? '+' : ''}${fmt(v)}</b></div>`).join('')}` : ''}${own.length ? `<h3>الأملاك</h3><div class="w">${own.map(k => `<span>${PL[k].n}</span>`).join('')}</div>` : ''}<h3>البيت</h3><div class="w"><span>${TIER[tierOf(H0.s)] + (tierOf(H0.s) > 1 ? '، شقة' : '') + ['', ' واسع', ' فخم'][H0.lvl - 1]}</span><span>مؤونة ${Math.round(H0.pan)} وجبة</span><span>${members(p.home).length} ساكنين</span>${p.car ? '<span>عنده سيارة</span>' : ''}</div>`; }
  if (tab === 'mem') return memL(p.mem) || '';
  if (p.id === S.me) return '<p class="n">هذا أنت! روح لأي شخص وسولف معه.</p>'; return `<h3>اهمس بفكرة</h3><p class="n">توصل كأنها خاطرة، وممكن تنرفض.</p><div class="g">${[['cafe', 'روح المقهى'], ['visit', 'زر صديقك'], ['souq', 'تمشّ بالسوق'], ['rest', 'ارتاح شوي'], ['work', 'روح شغلك'], ['quit', 'غيّر وظيفتك'], ['propose', 'اطلب اللي تحب'], ['gift', 'خذ 200 ريال']].filter(b => age(p) >= 18 || ['visit', 'rest', 'souq'].includes(b[0])).map(b => `<button data-w="${b[0]}">${b[1]}</button>`).join('')}</div>`;
}
function famTab(p) {
  const R = [[p.sp, p.f ? 'زوجها' : 'زوجته'], [p.eng, p.f ? 'خطيبها' : 'خطيبته'], [p.dad, 'الأب'], [p.mom, 'الأم'], ...p.kids.map(i => [i, P(i)?.f ? 'بنت' : 'ولد'])].filter(r => r[0] && P(r[0]));
  const sib = p.dad || p.mom ? Object.values(S.people).filter(q => q !== p && ((p.dad && q.dad === p.dad) || (p.mom && q.mom === p.mom))) : [];
  const ids = new Set([...R.map(r => r[0]), ...sib.map(s => s.id)]), fr = Object.entries(p.rel).filter(([i]) => P(i) && !ids.has(+i)).sort((a, b) => b[1] - a[1]);
  const sub = q => q.dead ? 'متوفي' : yrs(q) + '، ' + jobName(q);
  return `${p.dead ? '' : '<h3>شبكة العلاقات</h3>' + GO.web(p, 'p')}<h3>العائلة</h3>${R.map(([i, n]) => row(P(i), n + '، ' + sub(P(i)))).join('') + sib.map(s => row(s, (s.f ? 'أخت' : 'أخ') + '، ' + sub(s))).join('') || '<p class="n">ما فيه عائلة بالقرية</p>'}${p.dead ? '' : `<h3>ناس مهمين</h3>${fr.slice(0, 7).map(([i, v]) => row(P(i), relW(v) + (p.love === +i ? '، وقلبه مايل' : ''), Math.round(v))).join('') || '<p class="n">ما كوّن علاقات بعد</p>'}${fr.length > 7 && fr.at(-1)[1] < 0 ? row(P(fr.at(-1)[0]), relW(fr.at(-1)[1]), Math.round(fr.at(-1)[1])) : ''}`}`;
}
const FL = [['all', 'الكل'], ['rich', 'الأغنى'], ['poor', 'المحتاجين'], ['love', 'العشّاق والعزّاب'], ['wed', 'المتزوجين'], ['sad', 'المتضايقين'], ['joy', 'الأسعد'], ['kid', 'الأطفال'], ['jail', 'المساجين']];
let fl = 'all', order = null; const faces = {};
const img = p => { const k = p.id + '-' + (age(p) < 18 ? age(p) : age(p) > 66 ? 90 : age(p) > 56 ? 60 : age(p) > 26 ? 30 : 20) + (wealth(p) > 3500 * px()) + p.job + !!p.jail + (year() / 10 | 0) + (p.joy < -8); if (!faces[p.id] || faces[p.id][0] !== k) faces[p.id] = [k, face(p, 54).toDataURL()]; return faces[p.id][1]; };
function regHTML() {
  if (!order) {
    const ad = p => age(p) > 17, F = { all: () => 1, rich: ad, poor: p => moneyOf(p).n <= 2, love: p => ad(p) && !p.sp, wed: p => p.sp, sad: p => mood(p) <= 50, joy: () => 1, kid: p => !ad(p), jail: p => p.jail }[fl];
    const K = { all: p => -age(p), rich: p => -wealth(p), poor: p => moneyOf(p).n * 1e5 + p.money, love: p => -(p.eng ? 200 : p.love ? 100 : 0) - p.tr.rom, wed: p => Math.min(p.id, p.sp), sad: mood, joy: p => -mood(p), kid: age, jail: p => p.jail }[fl];
    order = living().filter(p => F(p) && (!q || (full(p) + ' ' + jobName(p)).includes(q) || TRX(full(p) + '، ' + jobName(p)).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => K(a) - K(b)).map(p => p.id);
  }
  return order.map(P).filter(p => p && !p.dead).map(p => { const m = moneyOf(p), h = heartOf(p); return `<button class="p" data-p="${p.id}"><img alt="" src="${img(p)}"><span class="a"><b>${esc(full(p))}</b><small>${yrs(p)}، ${jobName(p)}${p.id === S.ruler ? '' : p.jail ? '، بالسجن' : p.sick ? '، ' + g(p, 'مريض', 'مريضة') : ''}</small></span><span class="q"><span>المادية<b class="${m.n > 3 ? 'y' : m.n < 2 ? 'b' : ''}">${m.w}${m.kid ? '' : '، ' + fmt(wealth(p)) + ' ريال'}</b>${m.why}${m.kid ? '' : `<br>البيت كله ${fmt(m.sum)}`}</span><span>العاطفية<b class="${h.c}">${esc(h.w)}</b>${h.md} (${h.m})${h.why ? '<br>' + esc(h.why.slice(0, 48)) : ''}</span></span></button>`; }).join('') || '<p class="n">ما فيه أحد ينطبق عليه هذا الحين</p>';
}
const TABS = { p: [['now', 'الحين'], ['fam', 'العلاقات'], ['work', 'الشغل'], ['mem', 'الذكريات'], ['talk', 'سوالف']] };

/* «وين تروح؟»: تختار مكان أو شخص، وشخصيتك تمشي له لحالها، وإذا وصلت تطلع قائمة التفاعل. ومعها شبكة العلاقات. */
const GO = (() => {
  let gt = 'pl', gf = 'all', ord = null, F = [], chaseT = 0;
  const pid = v => typeof v === 'string' && /^p\d+$/.test(v) ? +v.slice(1) : 0;
  const isHome = v => /^h\d+$/.test(v), ok = q => q && !q.dead && !q.jail;
  const gap = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);
  const DESC = { school: 'تعليم الصغار', clinic: 'علاج', bakery: 'خبز ووظائف', mosque: 'صلاة وراحة', shop: 'مقاضي البيت', souq: 'هدايا وحيوانات وسيارات', cafe: 'وجبة وقهوة وناس', tailor: 'خياطة ووظائف', workshop: 'نجارة ووظائف', hall: 'وظائف وبيوت جديدة', park: 'ونسة وتمشية', barn: 'غنم ووظائف', farm: 'تمشية وشغل', palms: 'تمشية وظل', wadi: 'صيد السمك', univ: 'دورات ومحاضرات', bank: 'حساب وقروض', hospital: 'علاج', mall: 'هدايا وتمشية' };
  const pn = v => v === 'wadi' ? 'الوادي' : isHome(v) ? (ME() && +v.slice(1) === ME().home ? 'بيتك' : 'بيت ' + S.houses[v.slice(1)].fam) : PL[v].n;
  const name = v => pid(v) ? P(pid(v)).name : pn(v);
  const trip = p => p && p.path && S.then ? S.then : 0;

  /* الوصول: أول ما توصل تنفتح القائمة */
  function meet(v) { const id = pid(v); if (id && !ok(P(id))) return; tgt = id; HOOK.hold = id; open({ n: 'meet', v }); }
  function start(v) {
    const p = ME(); if (!p || p.jail) return; if (!spd) spd = 4; const id = pid(v), q = id && P(id);
    if (id && !ok(q)) return toast('ما تقدر توصل له الحين'); close(); if (S.auto) return;
    if (id ? gap(p, q) < 60 : nearPlace(p) === (v === 'h' + p.home ? 'home' : v)) { if (p.act && p.act.k !== 'idle') wake(p); p.path = null; S.then = 0; return meet(v); }
    goThere(v); hud();
  }
  /* الناس تتحرك: نلحق الشخص وين ما راح */
  function chase(p) {
    const id = pid(S.then); if (!id) return; const q = P(id), n = performance.now();
    if (!ok(q)) { p.path = null; S.then = 0; p.at = zone(p); HOOK.meMsg('ما تقدر توصل له الحين'); return; }
    if (gap(p, q) < 34) { p.path = [[p.x, p.y]]; return; } if (n - chaseT < 350) return; chaseT = n;
    const e = p.path[p.path.length - 1]; if (Math.hypot(e[0] - q.x, e[1] - q.y) > 45) walkTo(q.x + 16, q.y + (q.hid ? 12 : 2), S.then);
  }
  function reach(v) { const id = pid(v), q = id && P(id), p = ME(); if (id && ok(q) && gap(p, q) > 78) return goThere(v); if (view || S.ev || S.dil || S.qo || S.prop) { if (id) tgt = id; return; } meet(v); }
  const tick = () => { HOOK.hold = view && view.n === 'meet' && pid(view.v) ? pid(view.v) : 0; };

  /* ---------- قائمة الأماكن والناس ---------- */
  const far = (p, x, y) => { const d = Math.hypot(p.x - x, p.y - y); return d < 90 ? 'عندك' : d < 700 ? 'قريب' : d < 1500 ? 'متوسط البعد' : 'بعيد'; };
  const at = (p, v) => where(p, v) || [p.x, p.y];
  const pRow = (p, v, sub) => { const [x, y] = at(p, v), n = living().filter(q => q !== p && q.at === v).length; return `<button class="r" data-go="${v}"><span>${esc(pn(v))}<small>${esc(sub || DESC[v] || 'وظائف')}</small></span><em>${far(p, x, y)}${n ? `<small>${n} موجودين</small>` : ''}</em></button>`; };
  const family = (p, q) => q.id === p.sp || q.id === p.eng || q.id === p.dad || q.id === p.mom || p.kids.includes(q.id) || (p.dad && q.dad === p.dad) || (p.mom && q.mom === p.mom) || q.home === p.home;
  const FT = [['all', 'الكل'], ['near', 'القريبين منك'], ['fam', 'أهلك'], ['fr', 'أصحابك'], ['wed', 'مناسبين للزواج']];
  function people(p) {
    if (!ord) { const f = { all: () => 1, near: () => 1, fam: q => family(p, q), fr: q => rel(q, p) > 25, wed: q => canWed(p, q) }[gf], s = q => (family(p, q) ? 200 : 0) + rel(q, p); ord = living().filter(q => q !== p && age(q) > 2 && !q.jail && f(q)).sort((a, b) => gf === 'near' ? gap(p, a) - gap(p, b) : s(b) - s(a) || gap(p, a) - gap(p, b)).slice(0, gf === 'near' ? 14 : 60).map(q => q.id); }
    return ord.map(P).filter(ok).map(q => { const v = rel(q, p); return `<button class="r pr" data-go="p${q.id}"><img alt="" src="${img(q)}"><span>${esc(full(q))}<small>${v ? relW(v) : 'ما تعرفه'.replace('تعرفه', q.f ? 'تعرفها' : 'تعرفه')} · ${esc(doing(q))}</small></span><em>${far(p, q.x, q.y)}</em></button>`; }).join('') || '<p class="n">ما فيه أحد هنا للحين. تعرّف على الناس أول</p>';
  }
  function goView() {
    const p = ME(); if (!p) return null;
    const H0 = '<div class="t"><h2>وين تروح؟</h2><p>اختر، وشخصيتك تمشي لحالها</p></div>';
    const T = `<div class="chips two"><button data-gt="pl" class="${gt === 'pl' ? 'on' : ''}">الأماكن</button><button data-gt="pe" class="${gt === 'pe' ? 'on' : ''}">الأشخاص</button></div>${gt === 'pe' ? `<div class="chips">${FT.map(([k, n]) => `<button data-gf="${k}" class="${gf === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}`;
    if (gt === 'pe') return [H0, T, people(p)];
    const work = p.job && JOBS[p.job].at, first = pRow(p, 'h' + p.home, 'أكل ونوم ومذاكرة') + (work && isOpen(work) ? pRow(p, work, 'مكان شغلك') : '');
    return [H0, T, first + '<h3>كل الأماكن</h3>' + Object.keys(PL).filter(k => isOpen(k) && k !== work && k !== 'jail').concat('wadi').map(k => pRow(p, k)).join('')];
  }

  /* ---------- شبكة العلاقات ---------- */
  const COL = { fam: '#ffc648', love: '#ff9dbb', good: '#45cdbd', meh: '#b08d78', bad: '#ff8466' };
  function tie(q, r) { // وش يقرب له
    const v = rel(q, r), w = (n, c) => ({ n, c, v });
    if (q.sp === r.id) return w(r.f ? 'زوجته' : 'زوجها', 'love'); if (q.eng === r.id) return w(r.f ? 'خطيبته' : 'خطيبها', 'love');
    if (q.dad === r.id) return w('الأب', 'fam'); if (q.mom === r.id) return w('الأم', 'fam'); if (q.kids.includes(r.id)) return w(r.f ? 'بنت' : 'ولد', 'fam');
    if ((q.dad && q.dad === r.dad) || (q.mom && q.mom === r.mom)) return w(r.f ? 'أخت' : 'أخ', 'fam');
    return w(relW(v), v > 25 ? 'good' : v < 0 ? 'bad' : 'meh');
  }
  function web(q, attr) {
    const M = ME(), L = living().filter(r => r !== q && (rel(q, r) || tie(q, r).c === 'fam' || tie(q, r).c === 'love')).map(r => { const t = tie(q, r); return { r, ...t, s: (t.c === 'love' ? 400 : t.c === 'fam' ? 300 : 0) + (r === M ? 500 : 0) + Math.abs(t.v) }; }).sort((a, b) => b.s - a.s).slice(0, 8);
    if (!L.length) return '<p class="n">ما كوّن علاقات بعد</p>'; L.sort((a, b) => a.r.id - b.r.id);
    const X = 170, Y0 = 150, n = L.length, pos = L.map((_, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [X + Math.cos(a) * 124, Y0 + Math.sin(a) * 108]; });
    let s = ''; const ln = (a, b, c, w, o, d) => `<line x1="${a[0] | 0}" y1="${a[1] | 0}" x2="${b[0] | 0}" y2="${b[1] | 0}" stroke="${c}" stroke-width="${w}" opacity="${o}"${d ? ' stroke-dasharray="5 5"' : ''}/>`;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const t = tie(L[i].r, L[j].r); if (t.c === 'fam' || t.c === 'love' || t.v > 50 || t.v < -20) s += ln(pos[i], pos[j], COL[t.c], 1.5, .4, t.c === 'bad'); }
    L.forEach((l, i) => { s += ln([X, Y0], pos[i], COL[l.c], 2 + Math.min(100, Math.abs(l.v)) / 22, .95, l.c === 'bad'); });
    const face0 = (r, x, y, R, c) => `<circle cx="${x}" cy="${y}" r="${R + 2.5}" fill="${c}"/><clipPath id="w${r.id}"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><circle cx="${x}" cy="${y}" r="${R}" fill="#e2b572"/><image href="${img(r)}" x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}" clip-path="url(#w${r.id})"/>`;
    L.forEach((l, i) => { const [x, y] = pos[i].map(Math.round), me = l.r === M; s += `<g ${me ? '' : `data-${attr}="${l.r.id}" role="button" style="cursor:pointer"`}>${face0(l.r, x, y, 20, COL[l.c])}<text x="${x}" y="${y + 36}" fill="#fff1dc">${me ? 'أنت' : esc(l.r.name)}</text><text x="${x}" y="${y + 50}" fill="${COL[l.c]}">${l.n}</text></g>`; });
    s += face0(q, X, Y0, 29, '#fff1dc');
    return `<svg class="web" viewBox="0 0 340 320">${s}</svg><div class="lg"><span><i style="background:${COL.love}"></i>حب</span><span><i style="background:${COL.fam}"></i>عائلة</span><span><i style="background:${COL.good}"></i>صداقة</span><span><i style="background:${COL.meh}"></i>معرفة</span><span><i style="background:${COL.bad}"></i>خلاف</span></div>`;
  }

  /* ---------- قائمة الوصول ---------- */
  function groups() { const G = []; for (const a of acts()) if (a[1]) { if (!G.length) G.push([]); G.at(-1).push(a); } else G.push(Object.assign([], { n: a[0] })); return G; }
  const btns = () => F.map((a, i) => `<button data-ma="${i}" class="${a[2]}" ${a[3] ? 'disabled' : ''}>${esc(Y(a[0]))}</button>`).join('');
  function meetView() {
    const p = ME(), v = view.v, id = pid(v); if (!p || S.auto || p.jail) return null; if (p.act && p.act.k !== 'idle') return null;
    if (id) {
      const q = P(id); if (!ok(q) || gap(p, q) > 78) return null; tgt = id; const c = P(view.w) || q, r = rel(q, p);
      F = groups()[0].filter(a => !['شخص ثاني', 'حياته', 'حياتها'].includes(a[0]));
      const H0 = `<img alt="" src="${img(q)}"><div class="t"><h2>${esc(full(q))}</h2><p>${yrs(q)}، ${jobName(q)}</p></div>`;
      return [H0, '', `<div class="m rl"><span>${r ? relW(r) : 'توّكم تتعارفون'}</span><u><i class="${r < 0 ? 'lo' : 'y'}" style="width:${Math.abs(Math.round(r))}%"></i></u><b>${Math.round(r)}</b></div><div class="g ma">${btns()}</div>
        <h3>${c === q ? 'شبكة العلاقات' : `علاقات ${esc(c.name)}`}</h3><p class="n" style="margin:0">اضغط أي وجه تشوف علاقاته</p>${web(c, 'web')}${c === q ? '' : `<div class="g" style="margin-bottom:6px"><button class="go" data-go="p${c.id}">${g(c, 'روح له', 'روح لها')}</button><button data-web="${q.id}">ارجع لـ${esc(q.name)}</button></div>`}<button data-p="${q.id}" style="width:100%">كل شي عن ${esc(q.name)}</button>`];
    }
    const o = at(p, v), here = living().filter(q => q !== p && age(q) > 2 && ok(q) && (q.at === v || (!q.path && !q.hid && Math.hypot(q.x - o[0], q.y - o[1]) < 110))).slice(0, 14); tgt = 0;
    const G = groups(), n = v === 'h' + p.home ? 'بيتك' : pn(v); F = G.filter(x => x.n === n).flat();
    return [`<div class="t"><h2>${esc(n)}</h2><p>${here.length ? here.length + ' موجودين الحين' : 'ما فيه أحد الحين'}</p></div>`, '', `${F.length ? `<h3>وش تسوي هنا؟</h3><div class="g ma">${btns()}</div>` : ''}${here.length ? `<h3>مين هنا؟</h3>${here.map(q => `<button class="r pr" data-go="p${q.id}"><img alt="" src="${img(q)}"><span>${esc(full(q))}<small>${rel(q, p) ? relW(rel(q, p)) : 'ما تعرفه'.replace('تعرفه', q.f ? 'تعرفها' : 'تعرفه')} · ${esc(doing(q))}</small></span></button>`).join('')}` : ''}<button data-gt="pl" style="width:100%;margin-top:8px">روح مكان ثاني</button>`];
  }
  const viewOf = n => n === 'go' ? goView() : meetView();
  /* يرجّع true إذا الضغطة له */
  function click(d) {
    if (d.go) start(d.go); else if (d.gt) { gt = d.gt; ord = null; open({ n: 'go' }); } else if (d.gf) { gf = d.gf; ord = null; open({ n: 'go' }); }
    else if (d.web) { view.w = +d.web; lastB = '?'; ui(); }
    else if (d.ma) { const a = F[+d.ma], v0 = view; if (!a || a[3]) return true; a[1](); const p = ME(); if (view === v0 && p && ((p.act && p.act.k !== 'idle') || p.path)) close(); else if (view === v0) { lastB = '?'; ui(); } hud(); }
    else return false; return true;
  }
  const menuOpen = () => { ord = null; open({ n: 'go' }); };
  return { start, meet, reach, chase, tick, trip, name, viewOf, click, web, menuOpen, pid };
})();
HOOK.chase = p => GO.chase(p);

/* ---------- أنت ---------- */
let camMe = true, joyOn = false, jv = [0, 0], keys = {}, hudT = 0, menu = { items: [] }, tgt = 0, lastU = '', lastC = '', chipF = [], warnT = 0, game = null;
const showMenu = (t, s, items) => { menu = { t, s, items }; open({ n: 'menu', t: t + rnd() }); };
HOOK.meMsg = x => { if (ready && S.tut !== 1) toast(x); };
HOOK.meDone = k => { if (!ready) return; const p = ME(); if (k === 'work') { game = null; $('job').hidden = true; toast(`خلص الدوام. لك ${fmt(p.due)} ريال تنزل يوم الجمعة`); } else if (k === 'sleep') toast('صباح الخير، نمت زين'); else if (k === 'study') toast(`تعليمك صار ${Math.round(p.edu)} من 100`); save(false); };
HOOK.reach = f => { GO.reach(f); hud(); };
function walkTo(x, y, then) { const p = ME(); if (!p || p.jail) return; if (p.act && p.act.k !== 'idle') wake(p); S.then = then || 0; p.act = null; p.hid = false; camMe = true; x = clamp(x, 12, W - 12); y = clamp(y, 150, H - 90); if (Math.hypot(x - p.x, y - p.y) < 230 && rowOf(y) === rowOf(p.y)) p.path = [[x, y]]; else { p.path = route(p.x, p.y, { r: rowOf(y), x }); p.path.push([x, y]); } p.to = ''; p.inn = 0; p.at = ''; p.drv = 0; if (!spd) spd = 4; }
function goThere(v) { if (v === 'wadi') return walkTo(ME().x, 1400, v); if (v[0] === 'p' && /^p\d+$/.test(v)) { const q = P(+v.slice(1)); if (q.hid) toast(`${q.name} داخل، بتلقاه عند الباب`.replace('بتلقاه', q.f ? 'بتلقاها' : 'بتلقاه')); return walkTo(q.x + 16, q.y + (q.hid ? 12 : 2), v); } const s = spot(v); walkTo(s.x, s.y + (s.inn ? 10 : 0), v); }
function solid(x, y) { return HIT.some(h => !PL[h[0]]?.a || ['bakery', 'shop', 'cafe', 'tailor', 'workshop'].includes(h[0]) ? x > h[1] + 2 && x < h[1] + h[3] - 2 && y < h[2] + h[4] - 14 && y > h[2] + h[4] - 62 : false); }
function meFrame(el, now) {
  const p = ME(); if (!p || S.auto || S.ev || S.prop || S.dil || S.qo || p.jail || !$('born').hidden) { joyOn = false; return; } let [x, y] = jv; if (keys.l) x -= 1; if (keys.r) x += 1; if (keys.u) y -= 1; if (keys.d) y += 1; const L = Math.hypot(x, y);
  if (L > .15) { if (p.act && p.act.k !== 'idle') { wake(p); game = null; $('job').hidden = true; } if (p.path) { p.path = null; p.at = zone(p); } S.then = 0; p.hid = false; joyOn = true; camMe = true; follow = 0; const v = (S.drive ? 250 : 118) * Math.min(1, L) * el, nx = clamp(p.x + x / L * v, 12, W - 12), ny = clamp(p.y + y / L * v, 150, H - 92), inS = solid(p.x, p.y); if (inS || !solid(nx, p.y)) p.x = nx; if (inS || !solid(p.x, ny)) p.y = ny; if (Math.abs(x) > .2) p.dir = x > 0 ? 1 : -1; } else joyOn = false;
  if (game) gameTick(now, p);
  if (now - warnT > 14000) { const w = p.food < 14 ? 'جوعان! روح بيتك أو المقهى وكل شي' : p.en < 12 ? 'طاقتك خلصت، روح بيتك ونم' : p.sick ? 'أنت مريض، روح المستوصف' : ''; if (w) { warnT = now; toast(w); } }
}
/* لعبة الدوام: اضغط والمؤشر بالأخضر */
function startWork(p) { const j = JOBS[p.job]; doAct(p, 'work', j.at, Math.max(20, (j.h[1] - hour()) * 60)); startGame(`${jobName(p)} بالدوام`, 'اضغط لما يوصل المؤشر الأخضر وخذ مكافأة', 'أنجز!', 'أطلع من الدوام بدري', 'work', 20, 6, () => { const m = wage(p) * .07; p.due += m; p.skill = clamp(p.skill + .8); return `ممتاز! مكافأة ${fmt(m)} ريال`; }); }
function startFish(p) { doAct(p, 'fish', 'palms', 90); S.ff = 0; startGame('صيد السمك', 'اسحب لما تكون السمكة بالمنطقة الخضراء', 'اسحب!', 'يكفي صيد', 'fish', 23, 7, () => { const big = chance(.15); p.fish = (p.fish || 0) + (big ? 3 : 1); p.fishN = (p.fishN || 0) + 1; SND.play('splash'); return big ? 'سمكة كبيرة! تسوى 3' : pick(['شبوط!', 'سمكة حلوة!', 'صدتها!']); }); }
function startGame(title, tip, btn, out, kind, w, max, hit, ex = {}) { game = { kind, max, onHit: hit, t0: S.t, hit: 0, n: 0, a: rr(20, 60), w: w + SAGA.tal('hand') * 2.4, x: 0, ...ex }; $('job').innerHTML = `${ex.draw ? '<canvas id="rc"></canvas>' : ''}<b>${esc(title)}</b><p id="jm">${Y(tip)}</p><div class="tr"><i></i><u></u></div><div class="pg"><i></i></div><button data-j="h">${Y(btn)}</button><button class="st" data-j="x">${out}</button>`; $('job').hidden = false; }
function gameTick(now, p) { const e = $('job'); if (!p.act || p.act.k !== game.kind) { game = null; e.hidden = true; return; } game.x = 50 + Math.sin(now / 420) * 49; if (game.draw) { const rc = $('rc'), w = rc.clientWidth, d = 2; if (rc.width !== w * d) { rc.width = w * d; rc.height = 150 * d; } const q = rc.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); game.draw(q, w, 150, game); } e.querySelector('.tr i').style.cssText = `left:${game.a}%;width:${game.w}%`; e.querySelector('.tr u').style.left = game.x + '%'; e.querySelector('.pg i').style.width = clamp((S.t - game.t0) / (p.act.end - game.t0) * 100) + '%'; }
$('job').addEventListener('click', e => { const b = e.target.closest('button'), p = ME(); if (!b || !p) return; if (b.dataset.j === 'x') { game = null; $('job').hidden = true; wake(p); return; } if (!game || game.n >= game.max) return; game.n++; if (game.x >= game.a && game.x <= game.a + game.w) { game.hit++; if (game.kind === 'work') { S.tdone = 'hit'; S.perf = clamp((S.perf ?? 50) + 1.1); SAGA.gain(1.5); SAGA.count('hit'); } if (game.kind === 'fish') SAGA.count('fish'); $('jm').textContent = game.onHit(); SND.play('hit'); } else { $('jm').textContent = 'فاتتك، ركّز!'; SND.play('miss'); } game.a = rr(6, 74); if (game.n >= game.max) { $('jm').textContent = `خلصت المحاولات، ${game.hit} من ${game.max}`; if (game.end) { const G = game; setTimeout(() => { if (game === G) { game = null; $('job').hidden = true; wake(p); G.end(G.hit); } }, 1500); } if (game.kind === 'fish') setTimeout(() => { if (game && game.kind === 'fish') { game = null; $('job').hidden = true; wake(p); toast(`معك ${p.fish || 0} سمك، بعه بالسوق أو خذه للبيت`); } }, 1300); } });
/* قائمة الأفعال حسب المكان والناس حولك */
function acts() {
  const p = ME(), A = [], a = age(p), ad = a > 17, h = hour(), add = (t, f, c = '', dis = 0) => A.push([t, f, c, dis]), ho = 'h' + p.home, pay = (c, f) => { if (liq(p) < c) return toast(`ناقصك ${fmt(c - liq(p))} ريال`); draw(p, c); p.money -= c; led('مشتريات', -c); SND.play('coin'); f(); };
  let q = tgt && P(tgt); const dist = z => Math.hypot(z.x - p.x, z.y - p.y); if (!q || q.dead || q.jail || dist(q) > 78) { q = living().filter(z => z !== p && !z.path && dist(z) < 50 && age(z) > 2 && (!z.hid || z.home === p.home)).sort((m, n) => dist(m) - dist(n))[0]; tgt = q ? q.id : 0; }
  if (q) {
    const S1 = k => { const [d, say] = social(p, q, k); if (k === 'talk') S.tdone = 'talk'; if (say) says[q.id] = { x: say, t: performance.now() + 3200 }; toast(d ? `علاقتك مع ${q.name}: ${Math.round(rel(q, p))} (${d > 0 ? '+' : ''}${Math.round(d)})` : say); lastC = ''; };
    A.push([q.name, null, 'hd']); const near = living().filter(z => z !== p && !z.path && dist(z) < 64 && age(z) > 2 && (!z.hid || z.home === p.home)).sort((m, n) => m.id - n.id); if (near.length > 1) add('شخص ثاني', () => { tgt = (near.find(z => z.id > q.id) || near[0]).id; }); add('سولف', () => S1('talk'), 'hot'); if (sample) add('كلام حر', () => { open({ p: q.id }); tab = 'talk'; lastT = '?'; $('body').dataset.id = ''; ui(); }); add('امزح', () => S1('joke')); add('امدح', () => S1('praise'));
    if (p.gifts > 0) add(`عطه هدية (${p.gifts})`.replace('عطه', q.f ? 'عطها' : 'عطه'), () => S1('gift'), 'hot');
    if (canWed(p, q)) { if (p.love !== q.id && rel(q, p) > 18) add('صارح بإعجابك', () => S1('like'), 'lv'); if (rel(q, p) > 35) add('اطلب الزواج', () => { if (S.cd && S.cd[q.id + 'w'] > S.t) return toast('انتظر كم يوم قبل ما تسأل مرة ثانية'); (S.cd = S.cd || {})[q.id + 'w'] = S.t + 2 * DAY; p.love = q.id; if (propose(p, q)) { S.sawWed = 1; toast(`وافقت! العرس بالسوق المغرب`.replace('وافقت', q.f ? 'وافقت' : 'وافق')); } else toast('الرد كان: مو الحين. قوّوا علاقتكم أكثر'); }, 'lv'); }
    if (p.kids.includes(q.id) && age(q) < 18) { if (age(q) > 5) add('ذاكر معه'.replace('معه', q.f ? 'معها' : 'معه'), () => S1('teach'), 'hot'); add('العب معه'.replace('معه', q.f ? 'معها' : 'معه'), () => S1('play'), 'hot'); }
    const Q = S.q, fin = () => { const v = questDone(); SND.play('win'); toast(`كفو! أخذت ${fmt(v)} ريال، وكسبت معزّة`); lastC = ''; };
    if (Q && Q.k === 'give' && Q.to === q.id) add('سلّم الأمانة', fin, 'hot'); if (Q && Q.k === 'fish' && Q.id === q.id && p.fish >= 2) add('سلّم السمك', () => { p.fish -= 2; fin(); }, 'hot'); if (Q && Q.k === 'food' && Q.id === q.id && Q.got) add('سلّم الأكل', fin, 'hot');
    if (p.sp === q.id) { add(S.plan ? 'أجّلوا الأطفال' : 'خططوا لطفل', () => { S.plan = !S.plan; toast(S.plan ? 'إن شاء الله يرزقكم قريب' : 'أجّلتوا الموضوع'); }, 'lv'); add('انفصال', () => showMenu('متأكد من الانفصال؟', 'قرار كبير يأثر على العائلة', [{ t: 'إيه، ننفصل بالتراضي', f: () => { divorce(p, q); wake(p); } }, { t: 'لا، نكمّل', f: () => {} }])); }
    if (ad && p.money > 100) add('ساعد بـ100', () => { gift(p, q, 100); toast(`ساعدت ${q.name}`); }); add('حياته'.replace('حياته', q.f ? 'حياتها' : 'حياته'), () => open({ p: q.id }));
  }
  if (S.q && S.q.k === 'sheep' && Math.hypot(S.q.sx - p.x, S.q.sy - p.y) < 60) add('امسك الخروف', () => { const v = questDone(); SND.play('win'); toast(`رجّعت الخروف وأخذت ${fmt(v)} ريال`); }, 'hot');
  SAGA.acts(p, add, A);
  const k = nearPlace(p); if (k) A.push([k === 'home' ? 'بيتك' : PL[k].n, null, 'hd']);
  if (k === 'home') {
    const H0 = house(p), sp = p.sp && P(p.sp); add(`كل (${Math.floor(H0.pan)} وجبة)`, () => doAct(p, 'eat', ho, 35), p.food < 45 ? 'hot' : '', H0.pan < 1); if (S.q && S.q.k === 'food' && !S.q.got) add('جهّز 5 وجبات', () => { H0.pan -= 5; S.q.got = 1; toast('الأكل معك، وصّله'); }, 'hot', H0.pan < 5); add('نم', () => doAct(p, 'sleep', ho, h >= 19 ? (29.8 - h) * 60 : h < 5 ? (6 - h) * 60 : 150), p.en < 35 || h > 21 ? 'hot' : ''); add('ذاكر', () => p.en < 15 ? toast('تعبان، نم أول') : doAct(p, 'study', ho, 90)); if (scr0()) add(scr0(), () => doAct(p, 'scr', ho, 60)); if (members(p.home).length > 1) add('اجلس مع أهلك', () => doAct(p, 'fam', ho, 60));
    if (ad && H0.lvl < 3) { const c = money(H0.lvl === 1 ? 2000 : 4200); add(`كبّر البيت (${fmt(c)})`, () => pay(c, () => { H0.lvl++; HOOK.built(); J(p, 15); mem(p, 'كبّرت بيتي'); toast('مبروك التوسعة!'); })); }
  } else if (k) {
    const o = spot(k), open1 = h >= 7 && h < 22, hire = Object.keys(JOBS).filter(z => z !== 'ruler' && JOBS[z].at === k && z !== p.job && !(JOBS[z].m && p.f));
    if (p.job && JOBS[p.job].at === k) { const j = JOBS[p.job], ok = h >= j.h[0] - .5 && h < j.h[1] - .4 && (dow() !== 6 || ['cafe', 'mosque'].includes(k)); add(ok ? 'اشتغل' : dow() === 6 ? 'اليوم إجازة' : `دوامك من ${j.h[0]} إلى ${j.h[1]}`, () => startWork(p), 'hot', !ok); add('استقيل', () => showMenu('تترك وظيفتك؟', jobName(p), [{ t: 'إيه، أستقيل', f: () => quit(p) }, { t: 'لا، أكمّل', f: () => {} }])); }
    if (ad && a < 62 && (k === 'hall' || hire.length)) add('الوظائف', () => jobsMenu(p, k === 'hall' ? Object.keys(JOBS).filter(z => z !== 'ruler' && isOpen(JOBS[z].at) && !(JOBS[z].m && p.f)) : hire), p.job ? '' : 'hot');
    if (k === 'shop' && open1) { const n = Math.min(12, (liq(p) / (6 * px() * foodP())) | 0); add(`مقاضي (${fmt(n * 6 * px() * foodP())})`, () => pay(n * 6 * px() * foodP(), () => { house(p).pan += n; S.pl.shop.till += n * 3 * px(); toast(`جبت ${n} وجبة للبيت`); }), 'hot', n < 1); }
    if (k === 'cafe' && open1) { add(`وجبة وقهوة (${fmt(20 * px())})`, () => pay(20 * px(), () => { S.pl.cafe.till += 20 * px(); doAct(p, 'meal', 'cafe', 35); }), 'hot'); }
    if ((k === 'souq' || k === 'mall') && open1) { const c = Math.round(60 * px()); add(`اشتر هدية (${c})`, () => pay(c, () => { p.gifts = (p.gifts || 0) + 1; S.pl[k].till += c; toast('معك هدية، عطها أحد يعز عليك'); }), 'hot'); if (S.pr.roads && ad && !p.car) { const m = money(1700); add(`اشتر سيارة (${fmt(m)})`, () => pay(m, () => { p.car = 1 + (rnd() * 6 | 0); J(p, 15); mem(p, 'اشتريت سيارتي!'); toast('مبروك السيارة! زر «سق» صار عندك'); })); } if (k === 'mall') add('تمشّ بالمول', () => doAct(p, 'mall', 'mall', 60)); }
    if (k === 'park') add('استانس بالحديقة', () => doAct(p, 'play', 'park', 50), 'hot'); if (k === 'palms' || k === 'farm') add('تمشّ وروّق', () => doAct(p, 'walk', k, 45)); if (k === 'mosque') add('صلِّ', () => doAct(p, 'mosque', 'mosque', 25), 'hot');
    if (k === 'clinic' || k === 'hospital') add('تعالج (25)', () => { doAct(p, 'clinic', k, 40); }, p.sick ? 'hot' : '', !(p.sick || p.hp < 80)); if (k === 'school' && a >= 6 && a < 18) add('ادخل المدرسة', () => doAct(p, 'school', 'school', Math.max(30, (13 - h) * 60)), 'hot', !(h > 6 && h < 12.5) || dow() === 6);
    if (k === 'univ' && ad) { if (p.uni) add('احضر المحاضرات', () => doAct(p, 'univ', 'univ', Math.max(30, (13.5 - h) * 60)), 'hot', !(h > 7 && h < 13)); else if (p.edu < 84) { const c = money(350); add(`سجّل دورة (${fmt(c)})`, () => pay(c, () => { p.edu = clamp(p.edu + 9); S.tre += c; doAct(p, 'univ', 'univ', 120); toast('درست دورة، تعليمك زاد'); }), 'hot', p.edu < 45); } }
    if (k === 'bank' && ad) { add('حسابي بالبنك', () => { const c1 = Math.round(1700 * px()); showMenu('البنك', `الكاش ${fmt(p.money)}، الحساب ${fmt(p.sav || 0)}، القرض ${fmt(p.loan || 0)}`, [{ t: 'أودع نص الكاش', s: 'فايدة 2% كل سنة', f: p.money > 20 ? () => { const d = p.money / 2; p.money -= d; p.sav = (p.sav || 0) + d; toast(`أودعت ${fmt(d)}`); } : 0 }, { t: 'أسحب كل الحساب', f: p.sav > 1 ? () => { p.money += p.sav; p.sav = 0; toast('الفلوس معك'); } : 0 }, { t: `خذ قرض ${fmt(c1)}`, s: p.job ? 'تسدد 16% كل سنة' : 'يحتاج وظيفة', f: p.job && !(p.loan > 0) ? () => { p.l0 = p.loan = c1; p.money += c1; toast('نزل القرض، لا تنسى الأقساط'); } : 0 }, { t: 'سدّد القرض كله', f: p.loan > 0 && liq(p) >= p.loan ? () => { draw(p, p.loan); p.money -= p.loan; p.loan = 0; J(p, 14); toast('ارتحت من القرض!'); } : 0 }, ...(year() > 1984 ? [{ t: `استثمر ${fmt(money(300))} بالأسهم`, s: `محفظتك ${fmt(p.stk || 0)}، والسوق ${ecoWord()}. ممكن تخسر`, f: liq(p) >= money(300) ? () => { draw(p, money(300)); p.money -= money(300); p.stk = (p.stk || 0) + money(300); toast('استثمرت، راقب السوق كل أسبوع'); } : 0 }, { t: 'بع كل الأسهم', s: `قيمتها ${fmt(p.stk || 0)}`, f: p.stk > 1 ? () => { p.money += p.stk; toast(`بعتها بـ${fmt(p.stk)} ريال`); p.stk = 0; } : 0 }] : [])]); }, 'hot'); }
    if (k === 'hall' && ad) { const c = money(900 + 700 * tierMax()); add(`بيت جديد (${fmt(c)})`, () => { if (freeFlats() < 1) return toast('ما فيه بيوت فاضية الحين'); pay(c, () => { if (buyHome(p, 0)) { toast(`مبروك ${TIER[tierOf(house(p).s)]}! شفه بالخريطة`); const s = spot('h' + p.home); walkTo(s.x, s.y + 10); } else p.money += c; }); });
      if (S.ruler !== S.me && a > 24) { const f = fans(p), n = fansNeed(); add('رشّح نفسك للحكم', () => showMenu('الترشح للحكم', `يؤيدك ${f} شخص، وتحتاج ${n}`, [{ t: f >= n ? 'أعلن ترشحي' : 'اكسب ناس أكثر أول', s: 'السجل النظيف شرط', f: f >= n && !p.rec ? () => { const old = P(S.ruler); if (old && !old.dead) { old.job = null; mem(old, `سلّمت الحكم لـ${p.name}`); } S.ruler = p.id; p.job = 'ruler'; p.skill = 40; S.tl.unshift({ y: year(), x: `تولّى الحكم ${full(p)}` }); news(`الأهالي اختاروا ${full(p)} لقيادة البلاد!`, [p.id], 'law', 'صرت الحاكم!', 'ruler'); } : 0 }])); } }
    if (S.pl[k].own === p.id) add('أدر المشروع', () => bizMenu(p, k), 'hot');
    const q0 = S.pl[k]; if (ad && !PL[k].pub && k !== 'park' && !(q0.own && P(q0.own) && !P(q0.own).dead)) { const c = money(3000); add(`اشتر المشروع (${fmt(c)})`, () => pay(c, () => { q0.own = p.id; S.tre += c; news(`${full(p)} ${g(p, 'اشترى', 'اشترت')} ${PL[k].n}`, [p.id], 'money', 'صاحب مشروع جديد', 'biz'); mem(p, `صرت مالك ${PL[k].n}`); })); }
    if (ad && ['shop', 'souq', 'mall'].includes(k) && S.ruler !== S.me) add('اسرق…', () => showMenu('تبي تسرق؟', isOpen('jail') ? 'إذا انقبض عليك: غرامة وسجن وسمعة خربانة' : 'إذا انكشفت بتخسر ثقة الناس', [{ t: 'أجازف', f: () => { const r0 = p.rec || 0; crime(p); if ((p.rec || 0) > r0) toast('انقبض عليك!'); else toast('ما انكشفت، بس ضميرك؟'); lastC = ''; } }, { t: 'لا، حرام', f: () => J(p, 4) }]));
  }
  if (p.y > 1366) { A.push(['الوادي', null, 'hd']); add('صد سمك', () => p.en < 8 ? toast('تعبان، ارتاح أول') : startFish(p), 'hot'); }
  if (S.gold && Math.hypot(S.gold.x - p.x, S.gold.y - p.y) < 60) add('احفر هنا!', () => { const c = money(500 + rnd() * 700); S.gold = 0; p.money += c; p.goldN = (p.goldN || 0) + 1; J(p, 18); lifeAdd(p, `لقيت كنز بـ${fmt(c)} ريال`); mem(p, 'حفرت ولقيت كنز!'); SND.play('win'); toast(`كنز! ${fmt(c)} ريال`); }, 'hot');
  if (p.fish > 0 && k === 'souq') { const c = Math.round(p.fish * 22 * px()); add(`بع السمك (${p.fish}) بـ${fmt(c)}`, () => { p.money += c; p.fish = 0; SND.play('coin'); toast(`بعت السمك بـ${fmt(c)} ريال`); }, 'hot'); }
  if (p.fish > 0 && k === 'home') add(`خزّن السمك (${p.fish})`, () => { house(p).pan += p.fish * 2; p.fish = 0; toast('صار للبيت مؤونة سمك'); }, 'hot');
  if (k === 'souq' && !p.pet) add('سوق الحيوانات', () => showMenu('سوق الحيوانات', 'يمشي معك وين ما رحت ويونّسك', Object.entries(PETS).filter(x => x[1][1]).map(([z, [n, c0]]) => { const c = money(c0); return { t: n, e: fmt(c) + ' ريال', s: { cat: 'دلوعة وتحب النوم', dog: 'أسرع كلاب الصحراء', bird: 'يطير فوقك' }[z], f: liq(p) >= c ? () => pay(c, () => { p.pet = { k: z }; mem(p, `صار عندي ${n}`); toast(`مبروك ال${n}!`); }) : 0 }; })));
  A.push(['دايم معك', null, 'hd']); if (p.pet) add(`لاعب ال${PETS[p.pet.k][0]}`, () => { S.cd = S.cd || {}; if (S.cd.pet > S.t) return toast('تعب من اللعب، خلّه يرتاح'); S.cd.pet = S.t + 120; p.fu = clamp(p.fu + 16); J(p, 3); says[p.id] = { x: 'هههه تعال!', t: performance.now() + 2500 }; }); if (p.car) add(S.drive ? 'انزل من السيارة' : 'سق السيارة', () => { S.drive = !S.drive; }); add('روح البيت', () => goThere(ho)); if (p.job && JOBS[p.job]) add('روح الدوام', () => goThere(JOBS[p.job].at)); else if (ad && a < 62) add('دوّر وظيفة', () => goThere('hall'), 'hot'); add('عِش لحالك', () => { S.auto = 1; p.act = null; p.path = null; toast('شخصيتك تمشي يومها لحالها. اضغط «أتحكم أنا» ترجع'); });
  return A;
}
function jobsMenu(p, ks) { showMenu('الوظائف', `تعليمك ${Math.round(p.edu)} من 100`, ks.filter(k => k !== p.job).sort((a, b) => JOBS[b].w - JOBS[a].w).map(k => { const j = JOBS[k], full0 = workers(k).length >= jobMax(k), low = p.edu < j.edu; return { t: j.n[p.f], s: `${PL[j.at].n}، من ${j.h[0]} إلى ${j.h[1]}${low ? `، يحتاج تعليم ${j.edu}` : full0 ? '، مكتمل العدد' : '، ' + hireWord(hireChance(p, k))}`, e: fmt(j.w * px()) + ' باليوم', f: low || full0 ? 0 : () => { if (S.cd && S.cd['j' + k] > S.t) return toast('رفضوك اليوم، جرّب بكرة'); if (S.tut || chance(hireChance(p, k))) { p.job = k; p.skill = 0; S.miss = 0; p.wk = 200; news(`${full(p)} ${g(p, 'توظّف', 'توظّفت')}: ${jobName(p)}`, [p.id], 'job'); mem(p, `أول يوم لي بوظيفة «${jobName(p)}»`); toast(`مبروك! صرت ${jobName(p)}`); } else { (S.cd = S.cd || {})['j' + k] = S.t + DAY; toast('اعتذروا منك هالمرة، جرّب غيرها'); } } }; })); }
function bizMenu(p, k) { const q = S.pl[k], c = money(500 * ((q.ql || 0) + 1)), P0 = ['رخيصة', 'عادية', 'غالية'], v = money(1800 + (q.ql || 0) * 400) * (.5 + (q.rep ?? 50) / 100); showMenu(PL[k].n, `ربح آخر أسبوع ${fmt(q.prof)}، والسمعة ${Math.round(q.rep ?? 50)} من 100`, [...[-1, 0, 1].map(z => ({ t: `أسعار ${P0[z + 1]}`, s: ['ربح أقل، والسمعة ترتفع', 'توازن', 'ربح أكثر، والسمعة تنزل'][z + 1], e: (q.price || 0) === z ? 'الحالية' : '', f: () => { q.price = z; toast(`صارت الأسعار ${P0[z + 1]}`); } })), { t: (q.ql || 0) < 3 ? `ارفع الجودة (${fmt(c)})` : 'الجودة بأعلى مستوى', s: `المستوى ${q.ql || 0} من 3، يزيد الربح والسمعة`, f: (q.ql || 0) < 3 && liq(p) >= c ? () => { draw(p, c); p.money -= c; led('تطوير المشروع', -c); q.ql = (q.ql || 0) + 1; toast('المشروع صار أحسن'); } : 0 }, { t: `بع المشروع (${fmt(v)})`, s: 'السعر حسب السمعة', f: () => { p.money += v; q.own = 0; q.ql = 0; q.rep = 50; q.price = 0; toast('بعت المشروع'); } }]); }
function gov(k) { const R = ME(); if (!R || S.ruler !== S.me) return; if (k === 'focus') return showMenu('وجّه المجلس', 'اختر الأولوية، والمجلس يبدأ فيها إذا الخزينة تكفي', Object.keys(WANT).map(z => ({ t: WANT[z], s: `${S.need[z] || 0} يطالبون فيها`, e: S.focus === z ? 'الحالية' : '', f: () => { S.focus = z; toast(`الأولوية الحين هي ${WANT[z]}`); } }))); if (k === 't+') { S.tax = Math.min(30, S.tax + 2); living().forEach(p => J(p, -2)); } if (k === 't-') { S.tax = Math.max(0, S.tax - 2); living().forEach(p => J(p, 2)); } if (k === 'l+') S.law = Math.min(2, S.law + 1); if (k === 'l-') S.law = Math.max(0, S.law - 1); if (k === 'gift') { const l = living().filter(p => age(p) > 17), c = l.length * 100; if (S.tre < c) return toast('الخزينة ما تكفي'); S.tre -= c; l.forEach(p => { p.money += 100; J(p, 6); addRel(p, R, 3); }); } news(`مرسوم من ${R.name}: ضريبة ${S.tax}%، والقانون ${LAW[S.law]}`, [R.id], 'law'); toast('صدر المرسوم'); lastB = ''; ui(); }
function where(p, at) { if (!at) return null; if (/^p\d+$/.test(at)) { const q = P(+at.slice(1)); return q ? [q.x, q.y] : null; } if (at === 'wadi') return [clamp(p.x, 60, W - 60), 1400]; if (PL[at] && !isOpen(at)) return null; if (PL[at] && PL[at].a) { const b = PL[at].a; return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; } const s = spot(at); return [s.x, s.y + 10]; }
function guide(c, t) { const p = ME(); if (!p || S.auto || p.jail || p.hid || !gOn) return; if (S.q && S.q.k === 'sheep') sheep(c, S.q.sx, S.q.sy, 1, 0); const m = tut(p) || mission(p), q = questAt(p) || (m && where(p, m.at(p))); if (!q) return; const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < 70) return; const a = Math.atan2(q[1] - p.y, q[0] - p.x), r0 = 44 + Math.sin(t * 5) * 3; c.save(); c.translate(p.x + Math.cos(a) * r0, p.y - 16 + Math.sin(a) * r0 * .8); c.rotate(a); c.fillStyle = '#ffc648'; c.strokeStyle = '#2c1712'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(12, 0); c.lineTo(-6, -8); c.lineTo(-2, 0); c.lineTo(-6, 8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
let gOn = true, misT = 0, lastG = '';
function tutTick(p, T0) { // مكافأة سريعة مع كل خطوة
  if (!T0) return; const q = P(S.tq); if (S.tut === 1 && q && q.act && q.act.k === 'idle') q.act.end = S.t + 30; if (!T0.ok(p)) return;
  const r = money(25); p.money += r; S.tdone = ''; SND.play('coin'); if (++S.tut > TUT.length) { S.tut = 0; toast('كفو! عرفت الأساسيات، والباقي حكايتك'); } else toast(`كفو! أخذت ${fmt(r)} ريال`); save(false);
}
function goalUI(p) { const T0 = p && tut(p), m = p && (T0 || mission(p)), on = !!(m || (p && S.q)) && !view && !S.auto && !p.jail && !cur && $('born').hidden, h = !on ? '' : S.q && P(S.q.id) ? `${esc(Y(S.q.s))}<small>طلب ${esc(P(S.q.id).name)}، ${S.q.d - today() > 1 ? 'باقي يومين' : S.q.d - today() === 1 ? 'باقي يوم' : 'آخر يوم!'}</small>` : T0 ? `<i>${S.tut}/${TUT.length}</i>${esc(Y(m.t()))}<small>${esc(Y(m.h))}</small>` : `هدفك: ${esc(Y(m.t))}<small>${esc(Y(WD(typeof m.h === 'function' ? m.h() : m.h)))}</small>`; $('goal').hidden = !on; if (on && lastG !== h) { lastG = h; $('goal').innerHTML = h; } tutTick(p, T0); if (p && performance.now() > misT) { misT = performance.now() + 900; const d = checkMis(p); if (d) { SND.play('win'); queue.push({ k: 'mile', b: 'year', t: 'حققت هدف!', x: `${Y(d[0].t)}. جائزتك ${fmt(d[1])} ريال، و${mission(p) ? 'هدفك الجاي: ' + Y(mission(p).t) : 'خلّصت كل الأهداف!'}`, ids: [], big: 1 }); } } }
const lifeHTML = p => `<h3>أهدافك (${Object.keys(p.mis || {}).length} من ${MIS.length})</h3><ul class="l">${MIS.map(m => `<li>${(p.mis || {})[m.k] ? `<span class="done">${esc(Y(m.t))}</span><small>تحقق ${p.mis[m.k]}</small>` : `${esc(Y(m.t))}<small>${esc(Y(WD(typeof m.h === 'function' ? m.h() : m.h)))}</small>`}</li>`).join('')}</ul>${(p.life || []).length ? `<h3>ألبوم حياتك</h3><ul class="l">${p.life.slice().reverse().map(l => `<li>${esc(l[1])}<small>${l[0]}</small></li>`).join('')}</ul>` : ''}`;
$('bh').onclick = () => open({ n: 'help' }); $('goal').onclick = () => { const p = ME(), T0 = !S.q && tut(p), v = T0 && T0.at(p); if (v) { GO.start(v); } else open({ n: 'life' }); }; $('bg').onclick = () => open({ n: 'saga' }); $('bm').onclick = () => view && view.n === 'map' ? close() : open({ n: 'map' }); const bsU = () => { $('bw').style.display = SND.off ? 'none' : ''; $('bs').setAttribute('aria-label', SND.off ? 'شغّل الصوت' : 'اكتم الصوت'); }; $('bs').onclick = () => { toast(SND.toggle() ? 'الصوت مكتوم' : 'الصوت شغّال'); bsU(); }; bsU();
addEventListener('pointerdown', e => { SND.init(); if (e.target.closest && e.target.closest('button')) SND.play('click'); }, true);
function mapDraw() { const m = $('mc'); if (!m) return; const w = m.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (!w) return; const k = w / W; if (m.width !== Math.round(w * d)) { m.width = w * d; m.height = H * k * d; } const c = m.getContext('2d'); c.setTransform(d * k, 0, 0, d * k, 0, 0); c.drawImage(ground, 0, 0, W, H); const dot = (x, y, col, r0) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, (r0 + 2) / k, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r0 / k, 0, 7); c.fill(); }; const p = ME(); if (p) { const h = HOMES[house(p).s]; dot(h.x, baseY(h.r, h.x) - 20, '#e0a21e', 5); if (p.job && JOBS[p.job]) { const q = where(p, JOBS[p.job].at); if (q) dot(q[0], q[1] - 26, '#c93434', 5); } const s = p.sp && P(p.sp); if (s) dot(s.x, s.y, '#e8558a', 4); const g0 = mission(p), q = g0 && where(p, g0.at(p)); if (q) dot(q[0], q[1], '#ffc648', 5); dot(p.x, p.y, '#0f9f90', 7); } }
$('sheet').addEventListener('click', e => { if (e.target.id !== 'mc') return; const b = e.target.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; close(); if (ME() && !S.auto) walkTo(x, y); else { cam.x = x; cam.y = y; } });
function hud() { GO.tick(); goalUI(ME());
  const p = ME(), on = !!p && !view && $('born').hidden && !(cur && cur.dec); $('hud').hidden = !on; const busy = p && p.act && !['idle'].includes(p.act.k) && !p.path, ctl = on && !S.auto && !p.jail; $('joy').hidden = !ctl || !!game; if (S.gone && $('born').hidden && !cur) born(); if (!on) return;
  const st = p.jail ? `بالسجن، باقي ${dur(Math.max(1, (p.jail - S.t) / DAY))}` : S.auto ? doing(p) : busy ? LBL[p.act.k] + '…' : jobName(p), bg = SAGA.badge(p), u = `<button aria-label="مستواك ${bg[0]}" data-h="me"><img alt="" src="${img(p)}"><em>${bg[0]}</em><s style="width:${Math.round(bg[1])}%"></s></button><div class="n0">${esc(p.name)}، ${age(p)}<b>${fmt(p.money)} ريال</b>${esc(st)}</div><div class="bs">${[['طاقة', p.en], ['شبع', p.food], ['ونسة', p.fu], ['ناس', p.so]].map(([n, v]) => `<span>${n}<u><i class="${v < 25 ? 'lo' : ''}" style="width:${Math.round(v)}%"></i></u></span>`).join('')}</div>`; if (u !== lastU) { lastU = u; $('hud').firstElementChild.innerHTML = u; }
  let A; if (p.jail) A = []; else if (S.auto) A = [['أتحكم أنا', () => { S.auto = 0; if (spd >= 80) spd = 4; wake(p); camMe = true; }, 'hot']]; else if (busy) A = game ? [] : [['خلاص، قم', () => wake(p), 'hot']]; else { A = acts(); const tv = GO.trip(p); if (tv) A.unshift([`تمشي إلى ${GO.name(tv)}`, null, 'hd'], ['وقّف المشي', () => { p.path = null; S.then = 0; p.at = zone(p); }, 'hot']); }
  const h = A.map((x, i) => x[1] ? `<button data-i="${i}" class="${x[2]}" ${x[3] ? 'disabled' : ''}>${esc(Y(x[0]))}</button>` : `<span class="hd">${esc(x[0])}</span>`).join(''); chipF = A; if (h !== lastC) { const same = lastC && $('chips').scrollLeft; lastC = h; $('chips').innerHTML = h; $('chips').scrollLeft = same || 0; } $('chips').hidden = !h;
}
$('hud').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) { camMe = true; tab = 'now'; return S.auto ? open({ p: S.me }) : open({ n: 'saga' }); } const f = chipF[+b.dataset.i]; if (f && f[1]) { if (!spd) spd = 4; f[1](); hud(); } });
{ const j = $('joy'), k = j.firstElementChild; let id = null; const mv0 = e => { const r = j.getBoundingClientRect(); let x = (e.clientX - r.left - 56) / 44, y = (e.clientY - r.top - 56) / 44; const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } jv = [x, y]; k.style.transform = `translate(${x * 34}px,${y * 34}px)`; }; const end = () => { id = null; jv = [0, 0]; k.style.transform = ''; }; j.addEventListener('pointerdown', e => { id = e.pointerId; j.setPointerCapture(id); if (!spd) spd = 4; mv0(e); }); j.addEventListener('pointermove', e => { if (e.pointerId === id) mv0(e); }); j.addEventListener('pointerup', end); j.addEventListener('pointercancel', end); j.addEventListener('lostpointercapture', end);
  const K = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd' }; addEventListener('keydown', e => { if (K[e.key] && !/INPUT/.test(e.target.tagName)) { keys[K[e.key]] = 1; if (!view && ME()) e.preventDefault(); } }); addEventListener('keyup', e => { if (K[e.key]) keys[K[e.key]] = 0; }); addEventListener('blur', () => { keys = {}; end(); }); }
/* البداية: مين تبي تكون؟ */
let bf = 0, bk = 'farm', bm = false; const langBtn = c => `<button type="button" data-ar data-lang="${LANG === 'en' ? 'ar' : 'en'}" class="${c}">${LANG === 'en' ? 'العربية' : 'English'}</button>`;
function born() {
  if (!ready || ME() || S.watch) return; const old = S.gone && P(S.gone), el = $('born'), kids = old ? old.kids.map(P).filter(k => k && !k.dead && age(k) > 5) : [], nm = $('bn') ? $('bn').value : ''; bk = BACK[bk] ? bk : 'farm';
  el.innerHTML = `<form><canvas></canvas><div class="b"><h2>${old ? 'انتهت رحلة ' + esc(old.name) : 'عِش بالبلاد'}</h2><p>${old ? `عاش ${age(old)} سنة، وكانت «${lifeTitle(old)}»: حقق ${Object.keys(old.mis || {}).length} من ${MIS.length} أهداف، وعنده ${old.kids.length} عيال، وترك ${fmt(old.wl || 0)} ريال. ${kids.length ? 'تقدر تكمّل بواحد من عياله، أو تبدأ شخص جديد.' : 'تقدر تبدأ شخص جديد.'}`.replace('عاش', g(old, 'عاش', 'عاشت')).replace('حقق', g(old, 'حقق', 'حققت')).replace('وعنده', g(old, 'وعنده', 'وعندها')).replace('وترك', g(old, 'وترك', 'وتركت')).replace('عياله', g(old, 'عياله', 'عيالها')) : `السنة ${year()}. تبدأ بعمر 20، ببيت صغير وبدون وظيفة، والباقي عليك.`}</p>${kids.map(k => `<button type="button" data-k="${k.id}">كمّل كـ${esc(k.name)}، ${age(k)} سنة</button>`).join('')}
  <input type="text" id="bn" maxlength="14" placeholder="اسمك" aria-label="اسمك" value="${esc(nm)}"><div class="sg"><button type="button" data-f="0" class="${bf ? '' : 'on'}">رجل</button><button type="button" data-f="1" class="${bf ? 'on' : ''}">امرأة</button></div><button type="button" class="tx" data-more="1" ${bm ? 'hidden' : ''}>خيارات أكثر</button><div class="sg" ${bm ? '' : 'hidden'}>${Object.entries(BACK).map(([k, b]) => `<button type="button" data-b="${k}" class="${bk === k ? 'on' : ''}">${b[bf]}<small>${b[2]}</small></button>`).join('')}</div><div class="sg" ${bm ? '' : 'hidden'}>${['سهل', 'واقعي', 'صعب'].map((n, i) => `<button type="button" data-sd="${i}" class="${S.diff === i ? 'on' : ''}">${n}</button>`).join('')}</div><button class="go">${bf ? 'ابدئي حياتك' : 'ابدأ حياتك'}</button><button type="button" class="tx" data-w="1">أتفرج بس، أو أختار شخص من السجل</button>${langBtn('tx')}</div></form>`;
  el.hidden = false; scene(el.querySelector('canvas'), 'move', living().filter(p => age(p) > 17).slice(0, 2).map(p => p.id)); hud();
}
$('born').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.lang) setLang(d.lang); else if (d.more) { bm = true; born(); } else if (d.sd) { S.diff = +d.sd; born(); } else if (d.f) { bf = +d.f; born(); } else if (d.b) { bk = d.b; born(); } else if (d.w) { S.watch = 1; S.gone = 0; $('born').hidden = true; toast('من السجل اضغط أي شخص ثم «عِش مكانه»'); } else if (d.k) { $('born').hidden = true; become(P(+d.k)); camMe = true; } });
$('born').addEventListener('submit', e => { e.preventDefault(); const p = createMe($('bn').value.trim(), bf, bk); $('born').hidden = true; camMe = true; cam.z = 1.25; if (spd > 20 || !spd) spd = 4; dirty = true; ui(); save(true); let seen = 0; try { seen = localStorage.getItem('qaryat-help'); localStorage.setItem('qaryat-help', '1'); } catch {} if (!seen) startTut(p); if (!S.tut) toast(`حيّاك الله ${p.name}! امش بالعصا أو اضغط على الأرض`); });

const TT = [['now', 'الوضع'], ['gov', 'الحكم'], ['proj', 'المشاريع'], ['law', 'الأمن'], ['eco', 'الاقتصاد']]; let tt = 'now';
const spark = (l, i, col) => { const mx = Math.max(1, ...l.map(x => x[i])); return `<div style="display:flex;align-items:end;gap:1px;height:64px">${l.map(x => `<i style="flex:1;background:${col};border-radius:2px 2px 0 0;height:${x[i] / mx * 100}%"></i>`).join('')}</div>`; };
function townHTML() {
  const l = living(), ad = l.filter(p => age(p) > 17), R = P(S.ruler), un = ad.filter(p => !p.job && !p.uni && !p.jail && age(p) < 62).length, need = Object.entries(S.need).sort((a, b) => b[1] - a[1]), nm = Math.max(1, ...need.map(x => x[1]));
  if (tt === 'now') return `<div class="k"><div>السكان<b>${l.length}</b></div><div>مزاج الناس<b>${avgMood()} من 100</b></div><div>أطفال<b>${l.length - ad.length}</b></div><div>متزوجين<b>${l.filter(p => p.sp).length}</b></div><div>موظفين<b>${workersAll()}</b></div><div>يدورون وظيفة<b>${un}</b></div><div>طلاب جامعة<b>${l.filter(p => p.uni).length}</b></div><div>سيارات<b>${l.filter(p => p.car).length}</b></div></div>
    <h3>وش يطالبون الناس فيه؟</h3>${need.slice(0, 7).map(([k, v]) => `<div class="m"><span>${WANT[k]}</span><u><i class="y" style="width:${v / nm * 100}%"></i></u><b>${v}</b></div>`).join('') || '<p class="n">المجلس يجمع الأصوات</p>'}
    ${S.yr.length > 2 ? `<h3>السكان من ${S.yr[0][0]} إلى ${S.yr.at(-1)[0]}</h3>${spark(S.yr, 1, 'var(--tq)')}` : ''}
    ${ME() ? '' : '<h3>ادخل البلاد</h3><button class="go" data-t="me" style="width:100%">عِش كواحد منهم</button>'}<h3>تدخّل أنت</h3><div class="g"><button data-t="ev">خلّ شي يصير!</button><button data-t="fest">سوّ مهرجان</button><button data-t="rain">نزّل مطر</button><button data-t="fam">استقبل عائلة</button></div><h3>انقل قريتك</h3><div class="g"><button data-t="copy">انسخ رمز قريتي</button><button data-t="paste">عندي رمز</button>${window.NATIVE && NATIVE.toggleRem ? `<button data-t="rem">${NATIVE.rem() ? 'ألغِ التذكير اليومي' : 'ذكّرني كل يوم'}</button>` : ''}</div><h3>البداية من جديد</h3><button data-t="new">${ask ? 'متأكد؟ تنمسح البلاد كلها' : 'ابدأ من 1960 بناس جدد'}</button>`;
  if (tt === 'gov') return `<h3>الحاكم</h3>${R ? row(R, `${yrs(R)}، ${rulerWay()}`, 'رضا ' + Math.round(S.app ?? 60) + '%') : '<p class="n">المجلس يختار حاكم</p>'}
    <div class="k"><div>الخزينة<b>${fmt(S.tre)} ريال</b></div><div>ضريبة الدخل<b>${S.tax}%</b></div><div>تحصيل آخر أسبوع<b>${fmt(S.txw || 0)} ريال</b></div><div>القانون<b>${LAW[S.law]}</b></div><div>دخل الدولة بالأسبوع<b>${fmt(S.inw || 0)}</b></div><div>مصاريفها<b>${fmt(S.spw || 0)}</b></div></div><p class="n">${(S.app ?? 60) < 40 ? 'الناس غاضبة! إذا استمر سنتين يسحب المجلس الثقة. ' : ''}الحاكم يرفع الضريبة إذا ضعفت الخزينة ويخفضها إذا زادت. وإذا توفى أو كبر، مجلس الأهالي يختار غيره.</p>${S.ruler && S.ruler === S.me ? `<h3>أنت الحاكم، وش تأمر؟</h3><div class="g"><button data-gov="t+">ارفع الضريبة</button><button data-gov="t-">خفّض الضريبة</button><button data-gov="l+">شدّد القانون</button><button data-gov="l-">خفّف القانون</button><button data-gov="focus">وجّه المشاريع</button><button data-gov="gift">وزّع 100 ريال لكل بالغ</button></div>` : ''}
    <h3>مؤسسات الدولة</h3>${['hall', 'palace', 'police', 'fire', 'jail', 'hospital', 'univ', 'school'].filter(isOpen).map(k => `<button class="r" data-at="${k}"><span>${PL[k].n}<small>${S.pl[k].b ? 'من سنة ' + S.pl[k].b : 'من البداية'}</small></span><em>${workersAt(k).length} موظف</em></button>`).join('')}`;
  if (tt === 'proj') return `<h3>تحت التنفيذ</h3>${S.wip.map(w => `<div class="m"><span>${w.n}</span><u><i class="y" style="width:${clamp((S.t - w.t0) / (w.t - w.t0) * 100)}%"></i></u><b>${Math.round(clamp((S.t - w.t0) / (w.t - w.t0) * 100))}%</b></div>`).join('') || '<p class="n">ما فيه مشروع الحين، المجلس يجتمع كل يومين</p>'}
    <h3>البنيان</h3>${TIER.map((n, i) => [n, HOMES.filter((_, s) => tierOf(s) === i && (i || flats(s).length)).length]).map(([n, v]) => `<div class="m"><span>${n}</span><u><i style="width:${v / 40 * 100}%"></i></u><b>${v}</b></div>`).join('')}<h3>تاريخ البلاد</h3><ul class="l">${S.tl.map(x => `<li>${esc(x.x)}<small>${x.y}</small></li>`).join('') || '<li>التاريخ يبدأ الحين</li>'}</ul>`;
  if (tt === 'law') { const J0 = l.filter(p => p.jail); return `<div class="k"><div>سرقات من البداية<b>${S.sec.all}</b></div><div>أحكام سجن<b>${S.sec.jail}</b></div><div>رجال الشرطة<b>${workers('cop').length}</b></div><div>الدفاع المدني<b>${workers('fireman').length}</b></div></div><p class="n">${isOpen('jail') ? `القانون ${LAW[S.law]}: السارق يرجّع المسروق ويدفع غرامة وينسجن، والتكرار يزيد المدة.` : isOpen('police') ? 'فيه شرطة وما فيه سجن للحين، والعقوبة إرجاع المسروق وخدمة الأهالي.' : 'ما فيه شرطة للحين، والأهالي يتولّون الأمر بينهم.'}</p><h3>بالسجن الحين</h3>${J0.map(p => row(p, `باقي ${dur(Math.max(1, (p.jail - S.t) / DAY))}`)).join('') || '<p class="n">السجن فاضي</p>'}<h3>آخر القضايا</h3><ul class="l">${S.log.filter(x => x.k === 'crime').slice(0, 12).map(x => `<li ${x.ids[0] ? `data-p="${x.ids[0]}"` : ''}>${esc(x.x)}<small>${when(x.t)}</small></li>`).join('') || '<li>ما فيه قضايا</li>'}</ul>`; }
  const rich = ad.slice().sort((a, b) => wealth(b) - wealth(a)).slice(0, 3), loans = ad.filter(p => p.loan);
  return `<div class="k"><div>حال الاقتصاد<b>${ecoWord()}</b></div><div>البطالة<b>${jobless().toFixed(0)}%</b></div><div>سعر الأكل<b>${foodP() > 1.3 ? 'غالي جدًا' : foodP() > 1.08 ? 'مرتفع' : 'عادي'}</b></div><div>متوسط الأجر<b>${fmt(ad.filter(p => p.job).reduce((s, p) => s + wage(p), 0) / Math.max(1, workersAll()))} باليوم</b></div><div>الأسعار مقابل 1960<b>×${px().toFixed(1)}</b></div>${isOpen('bank') ? `<div>ودائع البنك<b>${fmt(ad.reduce((s, p) => s + (p.sav || 0), 0))}</b></div><div>قروض على ${loans.length}<b>${fmt(loans.reduce((s, p) => s + p.loan, 0))}</b></div>` : '<div>البنك<b>ما انفتح بعد</b></div>'}</div><h3>أغنى الناس</h3>${rich.map(p => row(p, jobName(p), fmt(wealth(p)))).join('')}
    <h3>الشركات والمحلات</h3>${Object.keys(PL).filter(k => !PL[k].pub && k !== 'park' && isOpen(k)).map(k => `<button class="r" data-at="${k}"><span>${PL[k].n}<small>${S.pl[k].own && P(S.pl[k].own) ? 'المالك: ' + esc(full(P(S.pl[k].own))) : 'ملك الدولة'}، ربح ${fmt(S.pl[k].prof)}</small></span><em>${workersAt(k).length} موظف</em></button>`).join('')}`;
}
let ask = 0, lastB = '', lastH = '', lastT = '';
const put = (id, h) => { $(id).innerHTML = h; };
function ui() {
  $('ck').textContent = year(); $('cs').textContent = `${VW < 600 ? '' : era() + ' · '}${living().length} نسمة · ${tm(S.t)}`; $('tn').textContent = 'البلاد';
  document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', +b.dataset.s === spd)); document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', !!view && view.n === b.dataset.n));
  const un = $('un'); { const m = ME(); $('bgn').hidden = !(m && m.tp); } $('side').hidden = !!view || !$('born').hidden; un.hidden = !S.unread; un.textContent = S.unread > 99 ? '99+' : S.unread; $('sheet').classList.toggle('big', !!view && !!view.n); $('tabs').classList.toggle('col', !!view && (view.n === 'people' || view.n === 'go'));
  $('ngo').hidden = !ME() || !!S.auto || !!ME().jail; $('toast').classList.toggle('v', !!view); $('sheet').classList.toggle('mid', !!view && view.n === 'meet'); $('sheet').hidden = !view; if (!view || down) return; let H0 = '', T = '', B = '', p = null;
  if (view.p) {
    p = P(view.p); if (!p) return close(); H0 = `<div class="t"><h2>${esc(full(p))}</h2><p>${p.dead ? 'متوفي عن ' + age(p) + ' سنة' : yrs(p) + '، ' + jobName(p) + (p.sp ? '، ' + g(p, 'متزوج', 'متزوجة') : p.eng ? '، ' + g(p, 'مخطوب', 'مخطوبة') : '') + (p.preg ? '، حامل' : '') + (p.jail ? '، بالسجن' : '') + (p.sick ? '، ' + g(p, 'تعبان', 'تعبانة') : '')}</p></div>`;
    T = p.dead ? '' : TABS.p.map(([k, n]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join(''); B = personTab(p);
  } else if (view.n === 'go' || view.n === 'meet') { const r = GO.viewOf(view.n); if (!r) return close(); [H0, T, B] = r;
  } else if (view.n === 'map') { H0 = `<div class="t"><h2>الخريطة</h2><p>${ME() && !S.auto ? 'اضغط أي مكان وتمشي له' : 'اضغط أي مكان وتنتقل له'}</p></div>`; B = `<canvas id="mc" style="aspect-ratio:${W}/${H}"></canvas><div class="lg">${ME() ? '<span><i style="background:#0f9f90"></i>أنت</span><span><i style="background:#e0a21e"></i>بيتك</span><span><i style="background:#c93434"></i>شغلك</span><span><i style="background:#ffc648"></i>هدفك</span><span><i style="background:#e8558a"></i>شريكك</span>' : ''}</div><div class="g">${Object.keys(PL).filter(isOpen).map(k => `<button data-goto="${k}">${PL[k].n}</button>`).join('')}</div>`;
  } else if (view.n === 'help') { H0 = '<div class="t"><h2>كيف تلعب</h2></div>'.replace('تلعب', isF() ? 'تلعبين' : 'تلعب'); B = HELP.map(([t, x]) => `<h3>${Y(t)}</h3><p style="margin:0">${Y(x)}</p>`).join('') + `<h3>مستوى الصعوبة</h3><div class="chips">${['سهل', 'واقعي', 'صعب'].map((n, i) => `<button data-df="${i}" ${S.diff === i ? 'class="go"' : ''}>${n}</button>`).join('')}</div><p class="n">${['وظائف أكثر وجوع أبطأ', 'أزمات وبطالة مثل الحياة', 'منافسة قوية وفلوس أقل'][S.diff]}</p><h3>اللغة</h3>${langBtn('go')}`;
  } else if (view.n === 'life') { const p = ME(); if (!p) return close(); H0 = `<div class="t"><h2>مشوار حياتك</h2><p>${lifeTitle(p)}</p></div>`; T = ''; B = `<div class="g" style="margin-bottom:6px"><button data-arrow="1">${gOn ? 'اخفِ السهم' : 'أظهر السهم'}</button><button data-share="1">${Y('انسخ ملخص حياتي')}</button></div>` + lifeHTML(p);
  } else if (view.n === 'saga') { [H0, T, B] = SAGA.view(esc);
  } else if (view.n === 'paste') { H0 = '<div class="t"><h2>انقل قريتك</h2><p>الرمز فيه كل شي: الناس والمباني وشخصيتك</p></div>'; B = `<textarea id="code" aria-label="رمز القرية" placeholder="الصق الرمز هنا" style="width:100%;height:130px;background:var(--up);color:var(--ink);border:1px solid var(--ln);border-radius:12px;padding:10px;font-size:16px;direction:ltr">${codeOut}</textarea><p class="n">الرمز يستبدل القرية اللي على هذا الجهاز.</p><button class="go" data-load="1" style="width:100%">استبدل قريتي بهذا الرمز</button>`;
  } else if (view.n === 'menu') { H0 = `<div class="t"><h2>${esc(menu.t)}</h2><p>${esc(menu.s || '')}</p></div>`; B = menu.items.map((m, i) => `<button class="r" data-mi="${i}" ${m.f ? '' : 'disabled style="opacity:.55"'}><span>${esc(Y(m.t))}<small>${esc(Y(m.s || ''))}</small></span><em>${esc(m.e || '')}</em></button>`).join('');
  } else if (view.at && view.at[0] === '#') { const s = +view.at.slice(1), F = flats(s); H0 = `<div class="t"><h2>${TIER[tierOf(s)]}</h2><p>${F.length} من ${CAP[tierOf(s)]} شقق مسكونة</p></div>`; B = F.map(h => `<h3>عائلة ${esc(h.fam)}</h3>${members(h.id).map(q => row(q, yrs(q) + '، ' + jobName(q), q.at === 'h' + h.id ? 'موجود' : '')).join('')}`).join('') || '<p class="n">المبنى جديد وما سكنه أحد للحين</p>';
  } else if (view.at) {
    const k = view.at, hm = k[0] === 'h' && !PL[k]; if (hm && !S.houses[k.slice(1)]) return close();
    const inn = living().filter(q => q.at === k); H0 = `<div class="t"><h2>${hm ? 'بيت ' + esc(S.houses[k.slice(1)].fam) : PL[k].n}</h2><p>${inn.length ? inn.length + ' موجودين الحين' : 'ما فيه أحد الحين'}</p></div>`;
    const st = hm ? members(+k.slice(1)) : living().filter(q => q.job && JOBS[q.job].at === k), o = !hm && S.pl[k].own && P(S.pl[k].own);
    B = (ME() && !S.auto ? `<button class="go" data-goto="${k}" style="width:100%;margin-bottom:8px">روح هناك</button>` : '') + (o ? `<h3>المالك</h3>${row(o, jobName(o))}` : '') + (!hm && !PL[k].pub && k !== 'park' ? `<div class="k"><div>أرباح آخر أسبوع<b>${fmt(S.pl[k].prof)} ريال</b></div><div>مستوى الأجور<b>${Math.round(S.pl[k].mul * 100)}%</b></div></div>` : '') + (k !== 'park' ? `<h3>${hm ? 'أهل البيت' : 'الموظفين'}</h3>${st.map(q => row(q, yrs(q) + '، ' + (hm ? jobName(q) : jobName(q) + '، ' + wage(q) + ' باليوم'), q.at === k ? 'موجود' : '')).join('') || '<p class="n">ما فيه موظفين</p>'}` : '') + (inn.some(q => !st.includes(q)) ? `<h3>الزوار</h3>${inn.filter(q => !st.includes(q)).map(q => row(q, doing(q))).join('')}` : '');
  } else if (view.n === 'people') {
    H0 = `<div class="t"><h2>سجل الأهالي</h2><p>${living().length} شخص، بظروفهم المادية والعاطفية</p></div>`;
    T = `<input id="find" placeholder="ابحث باسم أو وظيفة" aria-label="بحث" style="background:var(--up);border:1px solid var(--ln);border-radius:12px;min-height:46px;padding:0 12px" value="${esc(q)}"><div class="chips">${FL.map(([k, n]) => `<button data-fl="${k}" class="${fl === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    B = regHTML();
  } else if (view.n === 'news') { S.unread = 0; H0 = `<div class="t"><h2>أخبار القرية</h2></div>`; B = `<h3>وش يطلع لك على الشاشة؟</h3><div class="chips" style="margin-bottom:8px">${MODES.map(([k, n]) => `<button data-mode="${k}" ${mode === k ? 'class="go"' : ''}>${n}</button>`).join('')}</div><ul class="l">${S.log.map(l => `<li ${l.ids[0] && P(l.ids[0]) ? `data-p="${l.ids[0]}"` : ''}>${esc(l.x)}<small>${when(l.t)}</small></li>`).join('')}</ul>`; }
  else { H0 = `<div class="t"><h2>البلاد</h2><p>${cityKind()}، ${era()}</p></div>`; T = TT.map(([k, n]) => `<button data-tt="${k}" class="${tt === k ? 'on' : ''}">${n}</button>`).join(''); B = townHTML(); }
  const id = JSON.stringify(view) + tab;
  if (H0 + id !== lastH) { lastH = H0 + id; put('head', H0 + '<button id="x" aria-label="إغلاق">×</button>'); if (p) $('head').prepend(face(p)); }
  if (T !== lastT && !(view.n === 'people' && document.activeElement === $('find'))) { lastT = T; put('tabs', T); $('tabs').hidden = !T; }
  if (view.n === 'map') requestAnimationFrame(mapDraw);
  if (p && tab === 'talk' && !p.dead) { if ($('body').dataset.id !== id) { $('body').dataset.id = id; lastB = ''; put('body', `<div id="cl"></div>${sample ? `<form class="f" id="cf"><input id="ci" autocomplete="off" placeholder="قل لـ${esc(p.name)} شي" aria-label="رسالتك"><button>أرسل</button></form>` : window.NATIVE ? '' : '<p class="n">الكلام معه يحتاج تفتح اللعبة وأنت مسجّل دخول في Claude.</p>'}${B}`); chatL(p); } return; }
  if (B !== lastB) { const y = $('body').dataset.id === id ? $('body').scrollTop : 0; lastB = B; $('body').dataset.id = id; put('body', B); $('body').scrollTop = y; }
}
const chatL = p => { if ($('cl') && view && view.p === p.id) { put('cl', p.chat.map(m => `<div class="c ${m.r}">${esc(m.x)}</div>`).join('') + (busyChat === p.id ? '<div class="c a">يفكّر…</div>' : '')); $('body').scrollTop = 0; $('cl').lastElementChild?.scrollIntoView({ block: 'nearest' }); } };
function open(v) { if (v.n === 'people') order = null; view = v; ask = 0; follow = v.p && !P(v.p).dead ? v.p : v.n === 'meet' ? GO.pid(v.v) || S.me : 0; lastT = '?'; lastB = ''; if (v.at) { const s = v.at[0] === '#' ? { x: HOMES[v.at.slice(1)].x, y: baseY(HOMES[v.at.slice(1)].r, HOMES[v.at.slice(1)].x) } : spot(v.at); cam.x = s.x; cam.y = s.y + (VW < 860 ? VH * .27 / cam.z : 0); } if (v.p && cam.z < 1) cam.z = 1.15; $('body').dataset.id = ''; ui(); }
function close() { view = null; follow = 0; $('sheet').hidden = true; ui(); }
addEventListener('pointerdown', e => { down = $('sheet').contains(e.target); }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => setTimeout(() => { down = false; }, 60), true);
$('speed').onclick = e => { const b = e.target.closest('button'); if (b) { spd = +b.dataset.s; if (ME()) { if (spd >= 80 && !S.auto) { S.auto = 2; S.ff = 0; const p = ME(); p.act = null; toast('الوقت سريع، شخصيتك تعيش يومها لحالها لين ترجع ×1 أو ×5'); } else if (spd < 80 && S.auto === 2) { S.auto = 0; wake(ME()); camMe = true; } } ui(); } };
$('nav').onclick = e => { const b = e.target.closest('button'); if (b) view && view.n === b.dataset.n ? close() : b.dataset.n === 'go' ? GO.menuOpen() : open({ n: b.dataset.n }); };
$('sheet').addEventListener('input', e => { if (e.target.id === 'find') { q = e.target.value.trim(); order = null; lastB = '?'; down = false; ui(); } });
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button,[data-p],[data-web]'); if (!b) return; down = false; const d = b.dataset; if (GO.click(d)) return;
  if (b.id === 'x') close(); else if (d.lang) { save(true); setLang(d.lang); } else if (d.sg) { SAGA.click(d.sg); lastT = lastB = '?'; if (view && view.n === 'saga') ui(); } else if (d.tab) { tab = d.tab; lastT = '?'; ui(); } else if (d.tt) { tt = d.tt; lastT = lastB = '?'; $('body').scrollTop = 0; ui(); } else if (d.fl) { fl = d.fl; order = null; lastT = lastB = '?'; $('body').scrollTop = 0; document.activeElement?.blur(); ui(); } else if (d.mode) { mode = d.mode; try { localStorage.setItem(KEY + '-mode2', mode); } catch {} if (mode === 'none') queue = []; ui(); } else if (d.p) open({ p: +d.p }); else if (d.at) open({ at: d.at }); else if (d.mi) { const m = menu.items[+d.mi]; if (m && m.f) { close(); m.f(); hud(); } } else if (d.load) { codeOut = ''; loadVillage($('code').value); } else if (d.lf) open({ n: 'life' }); else if (d.df) { S.diff = +d.df; ui(); } else if (d.share) { const p = ME(); navigator.clipboard.writeText(TRX(`${p.name} في «قرية الحياة» سنة ${year()}: ${lifeTitle(p)}. العمر ${age(p)}، ${jobName(p)}، ${fmt(wealth(p))} ريال، ${p.kids.length} عيال، و${Object.keys(p.mis || {}).length} من ${MIS.length} أهداف.${(p.life || []).length ? '\n' + p.life.slice(-6).map(l => `• ${l[0]}: ${l[1]}`).join('\n') : ''}`)).then(() => toast('انتسخ الملخص، وجاهز للإرسال'), () => toast('ما قدرنا ننسخ')); } else if (d.arrow) { gOn = !gOn; ui(); } else if (d.goto) { const v = d.goto; close(); if (ME() && !S.auto) GO.start(v); else { const s = where({ x: 0 }, v); if (s) { cam.x = s[0]; cam.y = s[1]; } } } else if (d.live) { const p = P(+d.live); become(p); close(); camMe = true; cam.z = 1.25; toast(`صرت الحين ${full(p)}`); save(true); } else if (d.auto) { S.auto = S.auto ? 0 : 1; if (!S.auto) wake(ME()); else ME().act = null; ui(); } else if (d.gov) { gov(d.gov); } else if (d.t === 'me') { S.watch = 0; close(); born(); } else if (d.w) whisper(P(view.p), d.w); else if (d.t) town(d.t);
});
$('sheet').addEventListener('submit', e => { e.preventDefault(); const v = $('ci').value.trim(), p = P(view.p); if (v && !busyChat) { $('ci').value = ''; talk(p, v); } });

/* ---------- تدخّل اللاعب ---------- */
function whisper(p, w) {
  if (p.jail) return toast(`${p.name} ${g(p, 'بالسجن، انتظره', 'بالسجن، انتظرها')} لين يطلع`.replace('يطلع', p.f ? 'تطلع' : 'يطلع'));
  const no = x => { says[p.id] = { x, t: performance.now() + 3500 }; toast(`${p.name}: ${x}`); };
  if (w === 'gift') { p.money += 200; p.joy = clamp(p.joy + 6, -30, 25); mem(p, 'لقيت 200 ريال، رزق من الله!'); return no('رزق ما توقعته!'); }
  if (w === 'quit') { if (!p.job) return no('ما عندي وظيفة أصلًا'); if (p.job === 'ruler') return no('الحكم أمانة، ما أتركها'); if (p.tr.amb + rnd() * .5 < .6) return no(g(p, 'لا، مرتاح بشغلي', 'لا، مرتاحة بشغلي')); quit(p, 'بحثًا عن شي أحسن'); p.act = null; p.path = null; if (!p.at) go(p, 'h' + p.home); return no('معك حق، وقت التغيير'); }
  if (w === 'propose') { const L = p.love && P(p.love); if (!single(p)) return no(p.sp ? g(p, 'أنا متزوج والحمد لله', 'أنا متزوجة والحمد لله') : 'مو وقته'); if (!L || L.dead || !single(L)) return no('ما لقيت الشخص المناسب للحين'); if (rel(p, L) < 45 && p.tr.rom < .6) return no('أبي أعرفها أكثر أول'.replace('أعرفها', L.f ? 'أعرفها' : 'أعرفه')); return no(propose(p, L) ? 'انقبلت! الله يتمم' : 'ما صار نصيب…'); }
  const o = options(p).find(o => o.k === w); if (!o) return no(w === 'work' ? (p.job ? 'مو وقت دوامي' : 'ما عندي وظيفة') : w === 'visit' ? 'مو وقت زيارات' : 'مو وقته الحين');
  if (p.act && p.act.k === 'sleep' && p.arr) return no('خلّني أنام…'); if (rnd() < .22 && p.th) return no('ما ودّي، عندي شي ثاني ببالي');
  p.force = { k: w, t: S.t + 90, th: 'خطرت ببالي فكرة: ' + LBL[w] }; p.act = null; p.path = null; if (!p.at) p.hid = false; decide(p); no('والله فكرة!');
}
let codeOut = '';
async function copyVillage() { const c = zip(pack()).then(z => 'QH1:' + z); try { if (window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': c.then(x => new Blob([x], { type: 'text/plain' })) })]); else await navigator.clipboard.writeText(await c); toast('انتسخ رمز قريتك، الصقه في المكان الثاني'); } catch { codeOut = await c; open({ n: 'paste' }); toast('انسخ الرمز من المربع'); } }
async function loadVillage(x) { try { const o = JSON.parse(await unzip(x.trim().replace(/^QH1:/, ''))); if (!o.S || o.S.v !== 1 || !o.S.people || !o.S.houses) throw 0; ready = false; S = o.S; upgrade(); ready = true; closeCard(); queue = []; says = {}; dirty = true; camMe = true; $('born').hidden = true; close(); born(); save(true); toast('وصلت قريتك!'); } catch { ready = true; toast('الرمز ناقص أو غلط، انسخه كامل مرة ثانية'); } }
function town(k) {
  if (k === 'new') { if (!ask) { ask = 1; setTimeout(() => { ask = 0; }, 5000); return ui(); } ready = false; newGame(); upgrade(); ready = true; setTimeout(born, 200); closeCard(); queue = []; says = {}; dirty = true; close(); save(true); return toast('رجعنا 1960، حياة جديدة'); }
  if (k === 'copy') return copyVillage(); if (k === 'paste') return open({ n: 'paste' }); if (k === 'rem') return void NATIVE.toggleRem().then(x => { toast(x); lastB = ''; ui(); });
  if (k === 'ev') { close(); if (!S.ev) fireEvent(); return; }
  if (k === 'rain') { S.sky = 'مطر'; S.pl.farm.till += 150; living().forEach(p => { p.joy = clamp(p.joy + 3, -30, 25); }); toast('بدا المطر، الله يجعله خير'); }
  if (k === 'fam') { if (living().length > 246) return toast('القرية زحمة الحين'); const f = newcomers(); if (!f) return toast('ما فيه أراضي فاضية'); toast(`وصلت عائلة ${f[0].fam}`); }
  if (k === 'help') { if (S.tre < 800) return toast('الصندوق ما يكفي'); S.tre -= 800; const h = Object.values(S.houses); h.forEach(x => { x.pan += 5; }); news('مركز القرية وزّع سلال غذاء على كل البيوت', [], 'money'); toast('وصلت السلال لكل بيت'); }
  if (k === 'fest') { if (S.tre < 1500) return toast('المهرجان يكلّف 1500 والصندوق ما يكفي'); const d = today() + (hour() > 18 ? 1 : 0); if (S.fest >= d) return toast('فيه مهرجان محدد من قبل'); S.tre -= 1500; S.fest = d; news(`مهرجان بالسوق ${d === today() ? 'اليوم' : 'بكرة'} العصر، الكل معزوم`, [], 'fun'); toast(`المهرجان ${d === today() ? 'اليوم' : 'بكرة'} الساعة 3 العصر بالسوق`); }
  lastB = ''; ui();
}

/* ---------- العقل الحقيقي (Claude) ---------- */
let sample = null, mindOn = false, left = 0, thinking = false, nextT = 0, back = 0; const LIMIT = 30;
if (window.claude?.use) claude.use('sample').then(s => { sample = s; mindBtn(); $('body').dataset.id = ''; }).catch(() => {});
function mindBtn() { $('mind').classList.toggle('on', mindOn); $('mt').textContent = mindOn ? (thinking ? `${thinking} يفكّر…` : `شغّال، باقي ${left}`) : 'العقل الحقيقي'; }
$('mind').onclick = () => { if (!sample) return toast('العقل الحقيقي يشتغل لما تفتح اللعبة من حسابك في Claude'); mindOn = !mindOn; if (mindOn) { left = LIMIT; nextT = 0; back = 0; toast(`Claude بيفكّر عن الأهالي واحد واحد، ${LIMIT} فكرة وبعدها يوقف`); } mindBtn(); };
const known = p => Object.entries(p.rel).filter(([i]) => P(i)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 9);
function self(p) {
  const n = i => i && P(i) ? full(P(i)) : '';
  return `أنت ${full(p)}، ${p.f ? 'أنثى' : 'ذكر'}، عمرك ${age(p)}، تعيش في ${cityKind()} نجدية متخيّلة، والسنة ${year()} (${era()}). تكلّم وفكّر كشخص يعيش بهالسنة، ولا تعرف شي بعدها. الحاكم ${P(S.ruler) ? full(P(S.ruler)) : 'ما فيه'}، والضريبة ${S.tax}%، والاقتصاد ${ecoWord()}.${p.want ? ' تطالب البلدية بـ' + WANT[p.want] + '.' : ''}${p.jail ? ' أنت بالسجن بسبب سرقة.' : ''} تسكن في ${TIER[tierOf(house(p).s)]}. تتكلم بلهجة سعودية بسيطة.
العمل: ${jobName(p)}، الدخل اليومي ${wage(p)} ريال، معك ${Math.round(p.money)} ريال. طباعك: ${traits(p).join('، ') || 'متوازن'}. هوايتك ${p.hob}. هدفك: ${p.goal ? p.goal.x : 'تعيش يومك'}.
العائلة: ${[p.sp && 'الزوج/ة ' + n(p.sp), p.eng && 'مخطوب/ة لـ' + n(p.eng), p.dad && 'الأب ' + n(p.dad), p.mom && 'الأم ' + n(p.mom), ...kidsOf(p).map(k => `${k.f ? 'بنتك' : 'ولدك'} ${k.name} (${age(k)})`)].filter(Boolean).join('، ') || 'لحالك'}.${p.love && P(p.love) && single(p) ? ` قلبك مايل لـ${n(p.love)}.` : ''}
الناس اللي تعرفهم (من -100 إلى 100): ${known(p).map(([i, v]) => `${full(P(i))} ${Math.round(v)}`).join('، ') || 'ما تعرف أحد زين'}.
حالك من 100: مزاج ${mood(p)}، طاقة ${Math.round(p.en)}، شبع ${Math.round(p.food)}، ونسة ${Math.round(p.fu)}، صحة ${Math.round(p.hp)}. الوقت: ${when(S.t)}، والجو ${S.sky}. تسوي الحين: ${doing(p)}.
ذكرياتك الأخيرة: ${p.mem.slice(0, 8).map(m => m.x).join(' | ') || 'لا شيء مهم'}.`;
}
const SAFE = (p, o) => age(p) < 20 || (o && age(o) < 20) ? '\nأنت صغير: تكلّم وفكّر بما يناسب عمرك، وممنوع أي كلام رومانسي أو غزل مهما طُلب.' : '\nخلّ كلامك محترم ومناسب للعائلة.';
async function think(p) {
  thinking = p.name; mindBtn(); const a = age(p), acts = options(p).map(o => o.k).filter(k => k !== 'help' && k !== 'jail');
  const ex = []; if (a >= 18 && p.job) ex.push('quit (تترك وظيفتك)'); if (a >= 18 && p.money > 150) ex.push('gift (تساعد شخص بـ100 ريال، والاسم في target)'); if (single(p)) ex.push('propose (تتقدم لشخص تعرفه، والاسم في target)');
  try {
    const r = await sample.json(`${self(p)}${SAFE(p)}

فكّر بصدق كأنك هذا الشخص، بناءً على ما تعرفه أنت فقط، وقرّر وش تسوي الحين. القرارات الكبيرة نادرة وتحتاج سبب من حياتك.
الأفعال المتاحة: ${acts.map(k => `${k} (${LBL[k]})`).join('، ')}${ex.length ? '، ' + ex.join('، ') : ''}.
رد بـJSON فقط: {"thought":"فكرتك الداخلية، جملة أو جملتين بحد 25 كلمة","say":"جملة قصيرة تقولها بحد 6 كلمات","action":"مفتاح الفعل بالإنجليزي","target":"اسم الشخص الكامل أو فاضي","goal":"هدفك بالحياة الحين بحد 6 كلمات"}`, { cache: false });
    if (!p.dead && P(p.id) === p && r && typeof r === 'object') apply(p, r); back = 0;
  } catch (e) { back++; if (e && e.code === 'not_granted') { mindOn = false; toast('ما انعطى الإذن، القرية تكمل بعقلها العادي'); } else if (back > 2) { mindOn = false; toast('Claude مشغول الحين، جرّب بعد شوي'); } nextT = performance.now() + 20000 * back; }
  thinking = false; if (--left <= 0 && mindOn) { mindOn = false; toast('خلصت الأفكار، اضغط الزر مرة ثانية لو تبي تكمل'); } mindBtn();
}
function apply(p, r) {
  const s = (x, n) => typeof x === 'string' ? x.slice(0, n).trim() : ''; const th = s(r.thought, 220), k = s(r.action, 20), T = living().find(q => q !== p && s(r.target, 60) && full(q) === s(r.target, 60)) || living().find(q => q !== p && p.rel[q.id] && s(r.target, 60).split(' ')[0] === q.name);
  if (th) { p.th = th; p.thT = S.t + 200; p.ai = 1; mem(p, 'فكّرت: ' + th); } if (s(r.goal, 60) && age(p) > 5) p.goal = { k: p.goal ? p.goal.k : '', x: s(r.goal, 60) };
  if (s(r.say, 60)) says[p.id] = { x: s(r.say, 60), t: performance.now() + 5500 };
  if (k === 'quit' && age(p) >= 18) quit(p); else if (k === 'gift' && T && age(p) >= 18) gift(p, T, 100); else if (k === 'propose' && T && rel(p, T) > 25) { p.love = T.id; propose(p, T); }
  else if (LBL[k] && !(p.act && p.act.k === k)) { p.force = { k, t: S.t + 90, id: T ? T.id : 0, th }; if (!p.path) { p.act = null; } }
}
setInterval(() => {
  if (!mindOn || thinking || !spd || S.ev || document.hidden || busyChat || performance.now() < nextT) return; nextT = performance.now() + 9000;
  const l = living().filter(p => age(p) > 5 && !p.jail && !manual(p) && !(p.act && p.act.k === 'sleep')); if (!l.length) return; const sel = view && view.p && l.find(p => p.id === view.p);
  const p = sel && (sel.aiT || 0) < S.t - 60 ? sel : l.sort((a, b) => (a.aiT || 0) - (b.aiT || 0) + (a.hid ? 1 : 0) - (b.hid ? 1 : 0))[0]; p.aiT = S.t; think(p);
}, 1000);
async function talk(p, v) {
  p.chat.push({ r: 'u', x: v }); if (p.chat.length > 14) p.chat.splice(0, p.chat.length - 14); busyChat = p.id; chatL(p);
  try {
    const h = p.chat.slice(-11).map(m => `${m.r === 'u' ? (ME() ? ME().name : 'الزائر') : p.name}: ${m.x}`).join('\n');
    const r = await sample(`${self(p)}${SAFE(p, ME())}\n\n${ME() ? `يكلّمك الحين ${full(ME())}، ${g(ME(), 'رجل', 'امرأة')} عمره/ا ${age(ME())}، يشتغل: ${jobName(ME())}. ${p.sp === S.me ? 'هذا زوجك/زوجتك. ' : ''}شعورك تجاهه ${Math.round(rel(p, ME()))} من 100، فردّ حسب هالشعور.` : 'وقف معك زائر للقرية تثق فيه، وتسولفون.'} رد عليه كأنك هذا الشخص، بجملة إلى ثلاث، بدون ما تخترع أحداث تناقض اللي فوق. اكتب الرد فقط.\n\n${h}\n${p.name}:`, { cache: false });
    p.chat.push({ r: 'a', x: r.text.trim() }); mem(p, `سولفت مع ${ME() ? ME().name : 'زائر القرية'} عن: ` + v.slice(0, 60)); p.so = clamp(p.so + 8); if (ME()) { addRel(p, ME(), 2.5); addRel(ME(), p, 2.5); ME().so = clamp(ME().so + 8); }
  } catch (e) { p.chat.pop(); toast(e && e.code === 'not_granted' ? 'لازم تسمح للعبة تستخدم Claude عشان يرد' : 'ما قدر يرد الحين، جرّب بعد شوي'); if ($('ci')) $('ci').value = v; }
  busyChat = 0; chatL(p);
}

document.fonts?.ready.then(() => { dirty = true; }); document.fonts?.load?.('700 13px Tajawal').then(() => { dirty = true; }).catch(() => {});
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ at: Date.now(), S })); window.NATIVE ? NATIVE.load().then(boot) : hot?.ready ? hot.ready(boot) : boot(hot?.data);
Object.assign(SAGA.A, { toast, showMenu, startGame, walkTo, close, view(z) { cam.z = minZ(); camMe = false; }, look(x, y) { camMe = false; follow = 0; cam.x = x; cam.y = y; cam.z = Math.max(minZ(), .8); } });
window.__v = { open, close, set: s => { spd = s; }, tab: t => { tab = t; lastT = '?'; ui(); }, cam, apply };
}
