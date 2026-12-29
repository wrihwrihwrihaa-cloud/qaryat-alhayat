'use strict';
/* إضافات: الأهداف، الكنز، العيد، الحيوان، الصيد، كلام كل زمن */
Object.assign(LBL, { fish: 'صيد السمك' });
const placeWord = () => { const n = LV ? pop() : 0; return n < 70 ? 'القرية' : n < 120 ? 'البلدة' : 'المدينة'; };
const WD = x => typeof x === 'string' ? x.replace(/القرية/g, placeWord()).replace(/للقرية/g, 'لل' + placeWord().slice(2)) : x;
const SAYS = [[1960, ['وصلنا الماء من البير', 'الجمّال وصل اليوم', 'سمعت الراديو؟', 'النخل محمّل هالسنة']], [1970, ['شفت المسلسل أمس؟', 'الأسفلت غيّر كل شي', 'فلان شرى سيارة!', 'المكيّف نعمة']], [1980, ['بنسافر بالطيارة', 'سجّلت لك شريط كاسيت', 'العمارة الجديدة عالية!', 'المباراة الليلة']], [1990, ['عطني رقم بيتكم', 'نتقابل عند المول', 'رن البيجر!', 'ركّبنا دش']], [2000, ['أرسل لي مسج', 'دخلت المنتدى؟', 'جوالي خلص شحنه', 'النت بطيء اليوم']], [2010, ['صوّرني بالجوال', 'وش الباسوورد؟', 'شفت المقطع؟', 'أرسل لي اللوكيشن']], [2020, ['اطلبها توصيل', 'اسأل الذكاء الاصطناعي', 'عندي اجتماع عن بعد', 'سيارتي تشحن']]];
const eraSay = () => pick(SAYS.filter(s => s[0] <= year()).at(-1)[1]);

/* ---------- مشوار حياتك ---------- */
const bestPal = p => Math.max(0, ...living().filter(q => q !== p).map(q => rel(q, p)));
const MIS = [
  { k: 'job', t: 'القَ أول وظيفة', h: 'روح مركز القرية واضغط «الوظائف»', at: () => 'hall', ok: p => !!p.job, a: 18 },
  { k: 'pal', t: 'كوّن صديق مقرّب', h: 'سولف مع نفس الشخص أكثر من مرة وعطه هدية', at: () => 'souq', ok: p => bestPal(p) > 45, a: 0 },
  { k: 'help', t: 'ساعد 3 أشخاص بطلباتهم', h: 'الناس بيطلبون منك أشياء، وافق وسوّها قبل ما ينتهي الوقت', at: () => '', ok: () => (S.qn || 0) >= 3, a: 8 },
  { k: 'rank', t: 'خذ ترقية بشغلك', h: 'لا تغيب، وأنجز مهام الدوام. الترقيات كل سنة', at: p => p.job ? JOBS[p.job].at : 'hall', ok: p => (p.lvl || 0) > 0, a: 18 },
  { k: 'fish', t: 'صد 3 سمكات من الوادي', h: 'امش لآخر الجنوب عند الماء', at: () => 'wadi', ok: p => (p.fishN || 0) >= 3, a: 0 },
  { k: 'pet', t: 'ربِّ حيوان أليف', h: 'من السوق: قطة أو سلوقي أو صقر', at: () => 'souq', ok: p => !!p.pet, a: 0 },
  { k: 'save', t: 'اجمع ثروة صغيرة', h: () => `اجمع ${money(1500).toLocaleString('en')} ريال من شغلك`, at: p => p.job ? JOBS[p.job].at : 'hall', ok: p => wealth(p) >= money(1500), a: 18 },
  { k: 'wed', t: 'تزوّج', h: 'قوّ علاقتك مع أحد، صارحه، ثم اطلب الزواج', at: () => 'souq', ok: p => !!p.sp, a: 20 },
  { k: 'home', t: 'كبّر بيتك أو اشتر بيت', h: 'من بيتك «كبّر البيت»، أو بيت جديد من مركز القرية', at: p => 'h' + p.home, ok: p => house(p).lvl > 1 || tierOf(house(p).s) > 1, a: 18 },
  { k: 'edu', t: 'وصّل تعليمك إلى 70', h: 'ذاكر بالبيت أو خذ دورات بالجامعة', at: p => isOpen('univ') ? 'univ' : 'h' + p.home, ok: p => p.edu >= 70, a: 6 },
  { k: 'gold', t: 'القَ كنز مدفون', h: 'كل سنة فيه كنز، والأخبار تعطيك مكانه تقريبًا', at: () => '', ok: p => (p.goldN || 0) > 0, a: 0 },
  { k: 'kid', t: 'صر أب أو أم', h: 'قف جنب شريك حياتك واضغط «خططوا لطفل»', at: p => 'h' + p.home, ok: p => p.kids.length > 0, a: 20, if: p => !!p.sp },
  { k: 'car', t: 'اشتر سيارة', h: 'من السوق بعد ما تتعبّد الطرق', at: () => 'souq', ok: p => !!p.car, a: 18, if: () => !!S.pr.roads },
  { k: 'biz', t: 'امتلك مشروعك', h: 'اجمع المبلغ واشتر محل من مكانه', at: () => 'bakery', ok: p => Object.values(S.pl).some(q => q.own === p.id), a: 18 },
  { k: 'boss', t: 'صر حاكم البلاد', h: 'اكسب قلوب الناس وترشّح من مركز القرية', at: () => 'hall', ok: p => S.ruler === p.id, a: 25 }
];
/* أول دقيقة: أربع خطوات قصيرة قبل الأهداف */
const TUT = [
  { t: () => `سلّم على جارك ${P(S.tq)?.name || ''}`, h: 'اضغط هنا وتمشي له لحالك، ثم «سولف»', at: () => 'p' + S.tq, ok: () => S.tdone === 'talk' },
  { t: () => 'القَ أول وظيفة', h: 'روح مركز القرية واضغط «الوظائف»', at: () => 'hall', ok: p => !!p.job },
  { t: () => 'ابدأ أول دوام', h: 'روح مكان شغلك، واضغط لما يوصل المؤشر الأخضر', at: p => p.job ? JOBS[p.job].at : 'hall', ok: () => S.tdone === 'hit' },
  { t: () => 'ارجع لبيتك وكل', h: 'الأكل والنوم يرجّعون طاقتك', at: p => 'h' + p.home, ok: p => p.act && ['eat', 'sleep'].includes(p.act.k) }
];
const tut = p => { if (!S.tut) return null; if (!p || age(p) < 18 || (S.tut === 1 && (!P(S.tq) || P(S.tq).dead))) { S.tut = 0; return null; } return TUT[S.tut - 1] || null; };
function startTut(p) { // جار واقف قريب ينتظرك
  const q = living().filter(z => z !== p && age(z) > 19 && age(z) < 70 && !z.jail && z.home !== p.home).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!q) return;
  q.path = null; q.hid = false; q.x = clamp(p.x + (p.x > W / 2 ? -150 : 150), 40, W - 40); q.y = p.y + 6; q.at = ''; q.arr = true; q.act = { k: 'idle', x: 0, end: S.t + 60 }; S.tut = 1; S.tq = q.id; S.tdone = '';
}
const mission = p => { p.mis = p.mis || {}; const a = age(p); return MIS.find(m => !p.mis[m.k] && a >= m.a && (!m.if || m.if(p))); };
function checkMis(p) { p.mis = p.mis || {}; for (const m of MIS) if (!p.mis[m.k] && m.ok(p)) { p.mis[m.k] = year(); const r = money(120); p.money += r; J(p, 10); lifeAdd(p, m.t); return [m, r]; } return null; }
const lifeAdd = (p, x) => { (p.life = p.life || []).push([year(), x]); };
const lifeTitle = p => { const n = Object.keys(p.mis || {}).length; return n > 11 ? 'أسطورة البلاد' : n > 8 ? 'حياة عظيمة' : n > 5 ? 'حياة مليانة' : n > 2 ? 'حياة هادية' : 'رحلة قصيرة'; };

/* ---------- الكنز والعيد ---------- */
function hideGold() { const k = pick(['farm', 'palms', 'park', 'souq', 'school', 'mosque', 'barn', 'cafe', 'hall', 'tailor']), q = PL[k], x = clamp(q.x + rr(-150, 150), 60, W - 60), y = ROADY[q.r] + (q.a && q.a[1] > 1150 ? rr(70, 180) : rr(-30, 24)); S.gold = { x: Math.round(x), y: Math.round(y), k }; if (ME()) news(`يقولون فيه كنز مدفون قريب من ${q.n}…`, [], 'ev'); }
function extraDay() {
  if (dow() === 1 && !S.gold) hideGold(); const M = ME(); if (M && M.pet) { M.fu = clamp(M.fu + 8); J(M, 2); }
  if (dow() === 3) { S.fest = today(); S.eid = today(); let n = 0; living().forEach(p => { J(p, 8); if (age(p) < 15) { p.money += 15 * px(); n++; mem(p, 'أخذت العيدية!'); } }); news(`عيدكم مبارك! ${n} ${n < 11 ? 'أطفال' : 'طفل'} أخذوا العيدية، والليلة ألعاب نارية بالسوق`, [], 'love', 'العيد وصل', 'eid'); }
}
const eidNight = () => (S.eid === today() || S.fest === today() || S.wed.some(w => w.d === today())) && hour() > 19 && hour() < 22.5;
const PETS = { cat: ['قطة', 80], dog: ['سلوقي', 160], bird: ['صقر', 420], wolf: ['ذيب', 0] };

/* ---------- رسم الإضافات ---------- */
function petDraw(c, k, x, y, t, dir = 1, walk = 0, col = '#d9924a') {
  c.save(); c.translate(x, y); if (k !== 'bird') { c.fillStyle = 'rgba(50,25,10,.26)'; c.beginPath(); c.ellipse(0, 0, 11, 3, 0, 0, 7); c.fill(); } c.scale(dir, 1); const l = walk ? Math.sin(t * 16) * 3 : 0;
  if (k === 'bird') { const w = Math.sin(t * 9) * 8; c.fillStyle = '#6b4426'; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-13, -8 - w, -22, -2 - w); c.quadraticCurveTo(-10, 2, 0, 4); c.quadraticCurveTo(10, 2, 22, -2 - w); c.quadraticCurveTo(13, -8 - w, 3, 0); c.fill(); c.fillStyle = '#e9d6b4'; c.beginPath(); c.ellipse(2, 2, 9, 4.4, 0, 0, 7); c.fill(); c.fillStyle = '#4a2a16'; c.beginPath(); c.arc(10, 0, 4, 0, 7); c.fill(); c.fillStyle = '#ffc648'; c.beginPath(); c.moveTo(13, -1); c.lineTo(18, 1); c.lineTo(13, 2.4); c.fill(); c.restore(); return; }
  const D = k === 'dog' || k === 'wolf', H0 = D ? 13 : 7, b = k === 'wolf' ? '#7d7f86' : D ? '#e6cda0' : col; c.strokeStyle = b; c.lineWidth = D ? 2.6 : 3; c.lineCap = 'round'; [[-7, l], [-4, -l], [5, -l], [8, l]].forEach(([d, m]) => { c.beginPath(); c.moveTo(d, -H0); c.lineTo(d + m, -1); c.stroke(); });
  c.fillStyle = b; c.beginPath(); c.ellipse(0, -H0 - 2, D ? 12 : 10, D ? 4.6 : 5, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-10, -H0 - 3); c.quadraticCurveTo(-18, -H0 - (D ? 4 : 16) + Math.sin(t * 5) * 3, -16, -H0 - 12); c.stroke();
  if (D) { c.beginPath(); c.moveTo(9, -H0 - 3); c.lineTo(14, -H0 - 11); c.stroke(); c.beginPath(); c.ellipse(17, -H0 - 12, 6.5, 2.8, .12, 0, 7); c.fill(); c.fillStyle = '#b98b52'; c.beginPath(); c.ellipse(13, -H0 - 9, 2.2, 5, .2, 0, 7); c.fill(); } else { c.beginPath(); c.arc(10, -H0 - 6, 5.4, 0, 7); c.fill(); [6.4, 13].forEach(d => { c.beginPath(); c.moveTo(d - 2, -H0 - 9); c.lineTo(d, -H0 - 15); c.lineTo(d + 2.4, -H0 - 9); c.fill(); }); c.fillStyle = 'rgba(120,60,20,.4)'; [-5, 0, 5].forEach(d => c.fillRect(d, -H0 - 6, 1.8, 5)); }
  c.fillStyle = '#20100a'; c.beginPath(); c.arc(D ? 17 : 12, -H0 - (D ? 13 : 7), 1, 0, 7); c.fill(); c.restore();
}
function strays(c, t) { [[1130, 608, 90, '#d9924a'], [640, 890, 110, '#5c5a5c'], [230, 330, 90, '#f1e6d2'], [1520, 890, 90, '#c97a3a']].forEach(([x, y, r, col], i) => { const q = t * .16 + i * 2, m = Math.sin(q * 2.1) > .1; petDraw(c, 'cat', x + Math.sin(q) * r, y + Math.sin(q * 1.7) * 4, t, Math.cos(q) > 0 ? 1 : -1, m, col); }); }
function fireworks(c, t, x, y) { for (let i = 0; i < 5; i++) { const q = (t * .42 + i * .21) % 1, n = Math.floor(t * .42 + i * .21), sx = x + (seed(n * 7 + i) - .5) * 330, sy = y - 90 - seed(n * 3 + i) * 130, col = ['#ffd04f', '#ff6f91', '#45e0cd', '#ffffff', '#b58cff'][(n + i) % 5]; if (q < .28) { c.strokeStyle = 'rgba(255,230,170,.8)'; c.lineWidth = 2; const k = q / .28; c.beginPath(); c.moveTo(sx, y + (sy - y) * k); c.lineTo(sx, y + (sy - y) * k + 13); c.stroke(); continue; } const k = (q - .28) / .72; c.globalAlpha = 1 - k; c.fillStyle = col; for (let j = 0; j < 22; j++) { const a = j / 22 * 6.283, R = (j % 2 ? 72 : 46) * Math.sqrt(k); c.beginPath(); c.arc(sx + Math.cos(a) * R, sy + Math.sin(a) * R + k * k * 26, 2.6 * (1 - k * .5), 0, 7); c.fill(); } if (k < .3) glow(c, sx, sy, 110 * (1 - k * 2)); c.globalAlpha = 1; } }
function cityBlocks(c) { // أرض المدينة: من رمل إلى أرصفة وحدائق
  const y0 = year(), v = !S.pr.roads || y0 < 1978 ? 0 : y0 < 1996 ? 1 : 2; if (!v) return; const X = [-40, ...ROADX, W + 40];
  for (let r = 0; r < 4; r++) for (let k = 0; k < X.length - 1; k++) {
    const x = X[k] + 34, w = X[k + 1] - X[k] - 68, y = (r ? ROADY[r - 1] : 158) + 34, h = ROADY[r] - 32 - y; c.fillStyle = v === 1 ? 'rgba(222,208,178,.75)' : '#d9d3c2'; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill();
    c.strokeStyle = 'rgba(140,125,100,.16)'; c.lineWidth = 1; for (let i = x + 26; i < x + w - 8; i += 26) { c.beginPath(); c.moveTo(i, y + 4); c.lineTo(i, y + h - 4); c.stroke(); } for (let i = y + 24; i < y + h - 6; i += 24) { c.beginPath(); c.moveTo(x + 4, i); c.lineTo(x + w - 4, i); c.stroke(); }
    if (v === 2 && !(r === 3 && k === 3)) { const gh = r ? 74 : 60, G = c.createLinearGradient(0, y + 8, 0, y + 8 + gh); G.addColorStop(0, '#86b257'); G.addColorStop(1, '#6d9c45'); c.fillStyle = G; c.beginPath(); c.roundRect(x + 10, y + 8, w - 20, gh, 14); c.fill(); c.strokeStyle = '#e9e0c8'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 12, y + gh * .72); c.bezierCurveTo(x + w * .3, y + gh * .3, x + w * .6, y + gh * 1.1, x + w - 12, y + gh * .5); c.stroke(); for (let i = 0; i < w / 58; i++) bush(c, x + 34 + i * 58 + seed(i + k * 9 + r) * 22, y + 26 + seed(i * 3 + r) * 18, .8, i + r); if (w > 300 && (r + k) % 2) { const fx1 = x + w * .5, fy = y + gh * .52; c.fillStyle = '#efe8d6'; c.beginPath(); c.ellipse(fx1, fy, 32, 13, 0, 0, 7); c.fill(); c.fillStyle = '#5cc0cf'; c.beginPath(); c.ellipse(fx1, fy, 26, 9.5, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; [-9, 0, 9].forEach(d => { c.beginPath(); c.moveTo(fx1, fy); c.quadraticCurveTo(fx1 + d * .5, fy - 27, fx1 + d, fy - 4); c.stroke(); }); } }
  }
}
function mosque2(c, x, y) {
  slab(c, x, y, 112, 60, '#f6efdf'); c.fillStyle = '#1f7a5a'; c.beginPath(); c.arc(x + 4, y - 66, 27, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(x - 8, y - 78, 5, 10, .5, 0, 7); c.fill(); c.fillStyle = '#d9a441'; c.fillRect(x + 3, y - 104, 2.4, 13); c.beginPath(); c.arc(x + 4, y - 107, 4, 0, 7); c.fill();
  for (let i = -2; i <= 2; i++) { if (!i) continue; c.fillStyle = '#2b6f7a'; c.beginPath(); c.arc(x + i * 20, y - 32, 6, Math.PI, 0); c.lineTo(x + i * 20 + 6, y - 14); c.lineTo(x + i * 20 - 6, y - 14); c.fill(); LIT.push([x + i * 20, y - 24, 10, 18]); } door(c, x, y, 22, 33, '#1f7a5a');
  [-66, 70].forEach(d => { const m = x + d; slab(c, m, y, 15, 112, '#f6efdf'); c.fillStyle = '#e2d6bb'; c.fillRect(m - 11, y - 88, 24, 5); c.fillStyle = '#1f7a5a'; c.beginPath(); c.moveTo(m - 8, y - 113); c.quadraticCurveTo(m + 3, y - 140, m + 14, y - 113); c.fill(); LIT.push([m, y - 100, 6, 9]); });
}
