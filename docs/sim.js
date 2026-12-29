'use strict';
/* محرك القرية: كل شخص له حاجات وطباع وذاكرة وعلاقات، ويوزن خياراته لحاله. بدون أي رسم هنا. */
const DAY = 1440, YEAR = 7; // أسبوع في القرية = سنة من العمر
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], clamp = (v, a = 0, b = 100) => v < a ? a : v > b ? b : v;
const chance = x => rnd() < x, rr = (a, b) => a + rnd() * (b - a);
const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const HOOK = { say() {}, news() {}, built() {}, card() {}, ask() { autoPick(); }, gap: () => 1, reach() {}, chase() {}, meDone() {}, meMsg() {}, prop: () => false, busy: () => false };

/* ---------- الخريطة ---------- */
const W = 3240, H = 1500, ROADY = [300, 580, 860, 1140], ROADX = [430, 905, 1375, 1712, 2155, 2700];
const SX = [95, 215, 335, 530, 660, 790, 1010, 1140, 1265, 1485, 1610];
const ry = (r, x) => ROADY[r] + 9 * Math.sin(x / 150 + r * 2), rx = (c, y) => ROADX[c] + 8 * Math.sin(y / 130 + c);
const baseY = (r, x) => ry(r, x) - 46;
const apron = (r, c, w = 50) => [SX[c] - w, ROADY[r] - 36, SX[c] + w, ROADY[r] - 14];
const PL = {
  school: { n: 'المدرسة', r: 0, x: 725, inn: 1, pub: 1 },
  clinic: { n: 'المستوصف', r: 1, x: SX[2], inn: 1, pub: 1 },
  bakery: { n: 'المخبز', r: 1, x: SX[3], a: apron(1, 3) },
  mosque: { n: 'المسجد', r: 1, x: SX[4], inn: 1, pub: 1 },
  shop: { n: 'البقالة', r: 1, x: SX[5], a: apron(1, 5) },
  souq: { n: 'السوق', r: 1, x: 1075, a: [965, 475, 1190, 562] },
  cafe: { n: 'المقهى', r: 1, x: SX[8], a: apron(1, 8, 58) },
  tailor: { n: 'المشغل', r: 2, x: SX[2], a: apron(2, 2) },
  workshop: { n: 'المنجرة', r: 2, x: SX[3], a: apron(2, 3) },
  hall: { n: 'مركز القرية', r: 2, x: SX[4], inn: 1, pub: 1 },
  park: { n: 'الحديقة', r: 2, x: 795, a: [735, 755, 860, 838] },
  barn: { n: 'الحظيرة', r: 3, x: 1545, a: [1450, 1040, 1650, 1115] },
  farm: { n: 'المزرعة', r: 3, x: 560, a: [150, 1200, 980, 1345] },
  palms: { n: 'النخيل', r: 3, x: 1300, a: [1040, 1200, 1620, 1350] }
};
const HOMES = [];
[[0, [0, 1, 2, 3, 6, 7, 8, 9, 10]], [1, [0, 1, 9, 10]], [2, [0, 1, 6, 7, 8, 9, 10]], [3, [0, 1, 2, 3, 4, 5, 6, 7, 8]]]
  .forEach(([r, cs]) => cs.forEach(c => HOMES.push({ r, x: SX[c] })));

/* ---------- الوظائف (الأجر لليوم) ---------- */
const JOBS = {
  farmer: { n: ['مزارع', 'مزارعة'], at: 'farm', max: 6, w: 95, h: [6, 14], edu: 0 },
  palm: { n: ['نخّال', 'نخّالة'], at: 'palms', max: 3, w: 100, h: [6, 13], edu: 0 },
  shepherd: { n: ['راعي', 'راعية'], at: 'barn', max: 2, w: 85, h: [6, 14], edu: 0 },
  baker: { n: ['خبّاز', 'خبّازة'], at: 'bakery', max: 3, w: 105, h: [5, 13], edu: 0 },
  grocer: { n: ['بقّال', 'بقّالة'], at: 'shop', max: 3, w: 115, h: [8, 17], edu: 20 },
  seller: { n: ['بائع في السوق', 'بائعة في السوق'], at: 'souq', max: 5, w: 110, h: [12, 20], edu: 10 },
  waiter: { n: ['قهوجي', 'قهوجية'], at: 'cafe', max: 3, w: 95, h: [14, 22], edu: 0 },
  tailor: { n: ['خيّاط', 'خيّاطة'], at: 'tailor', max: 3, w: 115, h: [9, 17], edu: 10 },
  carpenter: { n: ['نجّار', 'نجّارة'], at: 'workshop', max: 4, w: 135, h: [7, 15], edu: 20 },
  teacher: { n: ['معلّم', 'معلّمة'], at: 'school', max: 3, w: 170, h: [7, 14], edu: 60 },
  nurse: { n: ['ممرّض', 'ممرّضة'], at: 'clinic', max: 2, w: 155, h: [8, 16], edu: 55 },
  doctor: { n: ['طبيب', 'طبيبة'], at: 'clinic', max: 1, w: 270, h: [8, 16], edu: 78 },
  clerk: { n: ['موظف المركز', 'موظفة المركز'], at: 'hall', max: 3, w: 150, h: [8, 14], edu: 45 },
  imam: { n: ['إمام المسجد', ''], at: 'mosque', max: 1, w: 130, h: [11, 19], edu: 45, m: 1 }
};
const MN = 'سعد فهد خالد ناصر عبدالله محمد سلمان تركي ماجد بندر راشد يوسف إبراهيم حمد فيصل عمر زياد مشاري نواف طلال وليد أنس صالح بدر هاني ريان سامي حسن علي جابر'.split(' ');
const FN = 'نورة سارة ريم هند لطيفة منيرة أمل حصة مها دانة شهد لمى وفاء عبير العنود جود رهف موضي هيا غادة أسماء مريم ليلى سلمى بدور رنا نجلاء خلود ديمة فاطمة'.split(' ');
const FAM = ['آل راشد', 'آل سالم', 'آل نصار', 'آل فوزان', 'آل زيد', 'آل مبارك', 'آل عامر', 'آل غانم', 'آل مرزوق', 'آل هلال', 'آل ياسر', 'آل منيف'];
const HOB = ['القراءة', 'الشعر', 'الزراعة المنزلية', 'الرسم', 'الطبخ', 'لعب الكورة', 'صيد السمك', 'الحرف اليدوية', 'مراقبة النجوم', 'البلوت'];
const TR = { amb: ['قنوع', 'طموح'], soc: ['هادي', 'اجتماعي'], kind: ['حادّ', 'حنون'], frug: ['كريم الصرف', 'مقتصد'], dil: ['كسول شوي', 'مجتهد'], rom: ['عملي', 'رومانسي'] };
const FEMTR = { 'قنوع': 'قنوعة', 'طموح': 'طموحة', 'هادي': 'هادية', 'اجتماعي': 'اجتماعية', 'حادّ': 'حادّة', 'حنون': 'حنونة', 'كريم الصرف': 'كريمة الصرف', 'مقتصد': 'مقتصدة', 'كسول شوي': 'كسولة شوي', 'مجتهد': 'مجتهدة', 'عملي': 'عملية', 'رومانسي': 'رومانسية' };

let S = null;
const P = id => S.people[id], g = (p, m, f) => p.f ? f : m;
const today = () => Math.floor(S.t / DAY), hour = () => S.t % DAY / 60, dow = () => today() % 7;
const age = p => Math.max(0, Math.floor(((p.dead || S.t) / DAY - p.born) / YEAR));
const full = p => p.name + ' ' + p.fam;
let LV = null, LVS = null; const bustLiving = () => { LV = null; };
const living = () => { if (!LV || LVS !== S) { LVS = S; LV = Object.values(S.people).filter(p => !p.dead); } return LV; };
const jobName = p => { const a = age(p); return p.job ? JOBS[p.job].n[p.f] : a < 6 ? g(p, 'طفل', 'طفلة') : a < 18 ? g(p, 'طالب', 'طالبة') : a >= 62 ? g(p, 'متقاعد', 'متقاعدة') : g(p, 'يدوّر وظيفة', 'تدوّر وظيفة'); };
const wage = p => p.job ? Math.round(px() * JOBS[p.job].w * (1 + p.skill / 200) * (1 + (p.lj === p.job ? p.lvl || 0 : 0) * .13) * (S.pl[JOBS[p.job].at].mul || 1)) : age(p) >= 62 ? Math.round(60 * px()) : 0;
const traits = p => Object.keys(TR).filter(k => p.tr[k] > .66 || p.tr[k] < .3).map(k => { const s = TR[k][p.tr[k] > .5 ? 1 : 0]; return p.f ? FEMTR[s] : s; });
const mood = p => Math.round(clamp((p.en * .2 + p.food * .22 + p.so * .2 + p.fu * .2 + p.hp * .18 - 60) * 1.6 + 36 + p.joy - (age(p) > 17 && p.money < 60 ? 12 : 0)));
const house = p => S.houses[p.home];
const members = hid => living().filter(p => p.home === hid);
const kidsOf = p => p.kids.map(P).filter(k => k && !k.dead);
const mem = (p, x) => { x = WD(x); p.mem.unshift({ t: S.t, x }); if (p.mem.length > (living().length > 110 ? 9 : 16)) p.mem.pop(); };
const rel = (a, b) => a.rel[b.id] || 0;
const addRel = (a, b, d) => { a.rel[b.id] = Math.round(clamp(rel(a, b) + d, -100, 100) * 10) / 10; };
function news(x, ids = [], k = '', T = '', ck = '') { x = WD(x); S.unread = (S.unread || 0) + 1; if (T) HOOK.card({ k: ck || k, t: T, x, ids }); S.log.unshift({ t: S.t, x, ids, k }); if (S.log.length > 140) S.log.pop(); HOOK.news(x, k, ids); }
function kin(a, b) {
  const up = p => { const s = new Set([p.id]); [p.dad, p.mom].forEach(i => { if (i) { s.add(i); const q = P(i); if (q) { q.dad && s.add(q.dad); q.mom && s.add(q.mom); } } }); return s; };
  const A = up(a); for (const i of up(b)) if (A.has(i)) return true; return false;
}

/* ---------- إنشاء ---------- */
function person(o) {
  const f = o.f ?? (chance(.5) ? 1 : 0), used = new Set(living().map(p => p.name));
  const pool = (f ? FN : MN).filter(n => !used.has(n));
  const mix = k => o.par ? clamp((o.par[0].tr[k] + o.par[1].tr[k]) / 2 + rr(-.35, .35), 0, 1) : rnd();
  const tr = {}; for (const k in TR) tr[k] = Math.round(mix(k) * 100) / 100;
  const p = {
    id: ++S.nid, f, name: pick(pool.length ? pool : f ? FN : MN), fam: o.fam, born: S.t / DAY - (o.age || 0) * YEAR - rnd() * (o.age ? 6 : 0),
    dad: o.dad || 0, mom: o.mom || 0, sp: 0, kids: [], home: o.home, job: null, skill: 0, edu: o.edu ?? 0, money: o.money || 0, due: 0,
    tr, hob: pick(HOB), en: 85, food: 75, so: 60, fu: 60, hp: 92, joy: 0, sick: 0, rel: {}, mem: [], love: 0, eng: 0, preg: 0,
    goal: null, th: '', opts: [], act: null, x: 0, y: 0, at: 'h' + o.home, hid: true, path: null, look: rnd(), chat: []
  };
  const h = HOMES[S.houses[o.home].s]; p.x = h.x; p.y = baseY(h.r, h.x) + 2;
  S.people[p.id] = p; bustLiving(); return p;
}
function newHouse(fam) {
  const mid = pickSlot(); if (mid < 0) return 0;
  const id = ++S.nh; S.houses[id] = { id, s: mid, lvl: 1, fam, pan: 30, hue: rnd() }; HOOK.built(); return id;
}
function link(a, b, v) { a.rel[b.id] = v; b.rel[a.id] = v; }
function family(nk, base) {
  const fams = new Set(living().map(p => p.fam)), fam = pick(FAM.filter(f => !fams.has(f)).concat(fams.size > 11 ? FAM : []));
  const home = newHouse(fam); if (!home) return null;
  const a = base || 25 + rnd() * 15 | 0;
  const d = person({ f: 0, fam, home, age: a + 3, edu: rr(15, 90), money: rr(200, 900) }), m = person({ f: 1, fam: pick(FAM), home, age: a, edu: rr(15, 90), money: rr(100, 700) });
  d.sp = m.id; m.sp = d.id; link(d, m, 80);
  for (let i = 0; i < nk; i++) {
    const k = person({ fam, home, age: Math.max(1, a - 21 - i * 3), edu: 0, par: [d, m], dad: d.id, mom: m.id });
    k.edu = clamp((Math.min(18, age(k)) - 5) * 6 * rr(.6, 1.1)); if (age(k) > 17) k.money = rr(80, 400); d.kids.push(k.id); m.kids.push(k.id); link(k, d, 70); link(k, m, 75);
  }
  const ks = d.kids.map(P); ks.forEach((x, i) => ks.slice(i + 1).forEach(y => link(x, y, 55)));
  return [d, m, ...ks];
}
function newGame() {
  S = { v: 1, t: 5 * 60, nid: 0, nh: 0, people: {}, houses: {}, pl: {}, tre: 9000, log: [], wed: [], sky: 'صحو', fest: 0, hist: [], y0: 1960, fx: [], evT: 1e9, unread: 0 };
  upgrade();
  family(3, 45); family(2, 43); family(2, 31); family(3, 47); family(1, 27); family(2, 42); family(1, 45);
  const e = family(0, 63); if (e) e.forEach(p => { p.money += 1500; });
  const all = living();
  // يضمن وجود طبيب ومعلم
  all.filter(p => age(p) > 25 && age(p) < 60).slice(0, 5).forEach((p, i) => p.edu = [82, 70, 66, 62, 58][i]);
  all.filter(p => age(p) >= 18 && age(p) < 62).sort((a, b) => b.edu - a.edu).forEach(p => findJob(p, true));
  for (const a of all) for (let i = 0; i < 4; i++) { const b = pick(all); if (b !== a && !rel(a, b)) link(a, b, rr(5, 48) | 0); }
  all.forEach(setGoal); S.log = [];
  pickRuler(); while (S.t < DAY + 7.5 * 60) step(2); S.evT = S.t + 260; S.unread = 0;
}

/* ---------- الشغل ---------- */
const workers = k => living().filter(p => p.job === k);
function openJobs(p) { return Object.keys(JOBS).filter(k => { const j = JOBS[k]; return p.edu >= j.edu && !(j.m && p.f) && k !== p.job && workers(k).length < jobMax(k); }); }
function findJob(p, quiet) {
  const o = openJobs(p).map(k => { const j = JOBS[k]; return [k, j.w * (.5 + p.tr.amb) + (j.edu ? 25 : 0) + (k === 'waiter' || k === 'seller' ? p.tr.soc * 50 : 0) + (k === 'farmer' || k === 'palm' ? (p.hob === 'الزراعة المنزلية' ? 60 : 0) : 0) + rr(0, 50) - workers(k).length * (PL[j.at].nw ? 9 : 34) + (PL[j.at].pub && workers(k).length < 2 ? 70 : 0)]; }).sort((a, b) => b[1] - a[1]);
  if (!o.length) return false;
  p.job = o[0][0]; p.skill = quiet ? rr(5, 50) : 0; p.joy = clamp(p.joy + 8, -30, 25);
  if (!quiet) { news(`${full(p)} ${g(p, 'توظّف', 'توظّفت')}: ${jobName(p)}، بأجر ${wage(p)} ريال باليوم`, [p.id], 'job'); mem(p, `أول يوم لي بوظيفة «${jobName(p)}»`); }
  return true;
}
function quit(p, why) { if (!p.job) return; news(`${full(p)} ${g(p, 'ترك', 'تركت')} وظيفة «${jobName(p)}»${why ? '، ' + why : ''}`, [p.id], 'job'); mem(p, `تركت وظيفتي «${jobName(p)}»`); p.job = null; p.skill = 0; }
function payday() {
  let sum = 0; S.txw = 0; bankWeek(); let inc = px() * pop() * 74 * ECO(), pubW = 0; if (isOpen('oilco')) inc += 1300 * px() * S.pl.oilco.size * Math.pow(ECO(), 2.2);
  for (const p of living()) {
    if (p.due < 1) continue; const tx = p.due * S.tax / 100, d = Math.round(p.due - tx); S.tre += tx; S.txw = (S.txw || 0) + tx; if (p.job && PL[JOBS[p.job].at].pub) pubW += p.due; if (mine(p)) { led('الراتب', p.due); led('الضريبة', -tx); } p.due = 0; p.money += d; sum += d; p.joy = clamp(p.joy + 5, -30, 25);
    mem(p, `استلمت راتبي: ${d} ريال بعد الضريبة`);
  }
  for (const k in S.pl) {
    const q = S.pl[k]; if (PL[k].pub) continue;
    let pr = q.till - 600; if (q.own && q.own === S.me) { const rp = q.rep ?? 50, pc = q.price || 0; q.rep = clamp(rp + (pc < 0 ? 5 : pc > 0 ? -6 : .5) + (q.ql || 0) * 1.6 - 1.2 + rr(-2, 2)); pr = (Math.max(150, pr) + 260 * px() * (1 + (q.ql || 0) * .35)) * [.78, 1, 1.32][pc + 1] * (.45 + rp / 90) * Math.pow(ECO(), 1.3) - 210 * px(); if (pr <= 100) { const l = Math.min(liq(P(q.own)), Math.max(0, 100 - pr)); draw(P(q.own), l); P(q.own).money -= l; led('خسارة المشروع', -l); q.prof = Math.round(pr); q.till = 600; continue; } }
    if (pr > 100) {
      const fee = pr * .25; inc += fee; let left = pr - fee;
      if (q.own && P(q.own) && !P(q.own).dead) { const o = left * .5; P(q.own).money += o; left -= o; if (q.own === S.me) led('أرباح المشروع', o); mem(P(q.own), `أرباح ${PL[k].n} هالأسبوع: ${Math.round(o)} ريال`); }
      q.mul = clamp(q.mul + .04, .8, 1.5); q.prof = Math.round(pr); q.till = 600 + left * .4;
    } else if (q.till < 0) { q.mul = clamp(q.mul - .06, .8, 1.5); q.prof = Math.round(pr); q.till += 400; S.tre -= 400; }
  }
  for (const p of living()) { const T0 = 4500 * px(); if (liq(p) > T0) { const c = (liq(p) - T0) * .2; draw(p, c); p.money -= c; S.tre += c; S.txw += c; } } // ضريبة الثروة
  for (const p of living()) weekStocks(p); inc += 0; S.rev = S.rev ? S.rev * .72 + (inc + S.txw) * .28 : inc + S.txw; { const R = P(S.ruler), fr = R ? R.tr.frug : .5, sp = Math.max(0, S.rev - pubW) * (.8 + (1 - fr) * .16); S.tre += inc - sp; S.spw = sp + pubW; S.inw = inc + S.txw; } closeWeek();
  if (S.tre > 90000 * px()) { S.tre = 60000 * px(); living().forEach(p => { p.joy = clamp(p.joy + 8, -30, 25); }); news('الخزينة صرفت مبلغ كبير على الصيانة والخدمات', [], 'money'); }
  if (S.tre < -22000 * px()) { const c = Math.round(30000 * px()); S.tre += c; S.app = clamp((S.app ?? 60) - 9); living().forEach(p => J(p, -4)); news(`البلاد أخذت قرض خارجي ${c.toLocaleString('en')} ريال، والناس متضايقة`, [], 'money', 'الخزينة مفلسة!', 'bust'); }
  news(`يوم الرواتب! نزل للأهالي ${sum.toLocaleString('en')} ريال`, [], 'money');
}

/* ---------- الأهداف ---------- */
const single = p => !p.jail && !p.sp && !p.eng && age(p) >= 20 && age(p) < 56;
function setGoal(p) {
  const a = age(p), o = [];
  if (a < 6) { p.goal = { k: 'play', x: 'ألعب وأكبر' }; return; }
  if (a < 18) { p.goal = p.tr.amb > .5 ? { k: 'study', x: g(p, 'أتخرّج وأصير ', 'أتخرّج وأصير ') + (p.tr.kind > .5 ? g(p, 'طبيب', 'طبيبة') : g(p, 'معلّم', 'معلّمة')) } : { k: 'play', x: 'أكوّن أصدقاء وأستانس' }; return; }
  if (!p.job && a < 62) o.push(['job', 'ألقى وظيفة زينة', 90]);
  if (single(p)) o.push(['marry', 'ألقى شريك حياتي', 40 + p.tr.rom * 50]);
  if (p.sp && house(p) && house(p).lvl < 3) o.push(['house', 'أكبّر بيتنا', 35 + p.tr.frug * 30]);
  if (p.sp && !kidsOf(p).length && a < 43) o.push(['kids', 'يصير عندنا أطفال', 55 + p.tr.kind * 25]);
  if (p.job && p.tr.amb > .6) o.push(['biz', 'أمتلك مشروعي الخاص', 30 + p.tr.amb * 50]);
  o.push(['friends', 'أقرّب من أهل القرية', 25 + p.tr.soc * 45]);
  if (kidsOf(p).length) o.push(['family', 'أربّي عيالي زين', 40 + p.tr.kind * 40]);
  if (a >= 60) o.push(['rest', 'أعيش بهدوء بين أحبابي', 70]);
  o.forEach(x => x[2] += rr(0, 20)); o.sort((x, y) => y[2] - x[2]); p.goal = { k: o[0][0], x: o[0][1] };
}

/* ---------- التنقل ---------- */
const rowOf = y => y < 318 ? 0 : y < 598 ? 1 : y < 878 ? 2 : 3;
function spot(at) {
  if (at[0] === 'h' && !PL[at]) { const h = HOMES[S.houses[at.slice(1)].s]; return { r: h.r, x: h.x, y: baseY(h.r, h.x) + 2, inn: 1 }; }
  if (at === 'aid') { const x = clamp(S.rally.x + rr(-75, 75), 20, W - 20); return { r: S.rally.r, x, y: /السيل|المحصول|النخيل/.test(S.rally.th) ? rr(1190, 1350) : ry(S.rally.r, x) - rr(12, 36), inn: 0 }; }
  const q = PL[at]; if (q.inn) return { r: q.r, x: q.x, y: baseY(q.r, q.x) + 2, inn: 1 };
  return { r: q.r, x: rr(q.a[0], q.a[2]), y: rr(q.a[1], q.a[3]), inn: 0 };
}
function route(x0, y00, s) {
  const r0 = rowOf(y00), pts = [], hz = (r, a, b) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / 45)); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, ry(r, x)]); } };
  if (r0 === s.r) hz(r0, x0, s.x);
  else {
    let c = 0, bd = 1e9; ROADX.forEach((v, i) => { const d = Math.abs(x0 - v) + Math.abs(s.x - v); if (d < bd) { bd = d; c = i; } });
    hz(r0, x0, rx(c, ROADY[r0])); const y0 = ROADY[r0], y1 = ROADY[s.r], n = Math.ceil(Math.abs(y1 - y0) / 45);
    for (let i = 1; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; pts.push([rx(c, y), y]); }
    hz(s.r, rx(c, y1), s.x);
  } return pts;
}
function go(p, at) {
  if (p.at === at && !p.path) { p.arr = true; return; }
  const s = spot(at), pts = route(p.x, p.y, s); p.drv = p.car && age(p) > 17 && Math.abs(p.x - s.x) + Math.abs(p.y - s.y) > 330 ? 1 : 0;
  const off = (p.id % 5 - 2) * 3.2; pts.forEach(q => { q[1] += off; }); pts.push([s.x, s.y]);
  p.path = pts; p.to = at; p.inn = s.inn; p.hid = false; p.at = ''; p.arr = false;
}
function move(p, dt) {
  const a = age(p); let d = dt * (p.drv ? 34 : S.pr.roads && a > 5 ? 19 : a > 65 ? 10 : a < 10 ? 12 : 14.5);
  while (d > 0 && p.path.length) {
    const q = p.path[0], dx = q[0] - p.x, dy = q[1] - p.y, L = Math.hypot(dx, dy);
    if (Math.abs(dx) > .5) p.dir = dx > 0 ? 1 : -1;
    if (L <= d) { p.x = q[0]; p.y = q[1]; d -= L; p.path.shift(); } else { p.x += dx / L * d; p.y += dy / L * d; d = 0; }
  }
  if (!p.path.length) { p.path = null; p.drv = 0; p.at = p.to; p.hid = !!p.inn; p.arr = true; arrive(p); }
}

/* ---------- العقل: كل شخص يوزن خياراته ---------- */
const LBL = {
  sleep: 'النوم', eat: 'الأكل', work: 'الشغل', school: 'المدرسة', shop: 'مقاضي البيت', cafe: 'المقهى', visit: 'زيارة', souq: 'تمشية بالسوق', play: 'اللعب بالحديقة',
  mosque: 'الصلاة بالمسجد', clinic: 'مراجعة المستوصف', seek: 'البحث عن وظيفة', wed: 'حضور عرس', date: 'لقاء بالسوق', fam: 'جلسة مع الأهل', hob: 'ممارسة هواية', walk: 'مشي بين النخيل', help: 'طلب سلة غذاء', rest: 'راحة بالبيت', rally: 'الفزعة', jail: 'السجن', univ: 'الجامعة', scr: 'الشاشة', mall: 'المول', fest: 'المهرجان'
};
function bestFriend(p, min = 15) { let b = null, v = min; for (const i in p.rel) { const q = P(i); if (q && !q.dead && q.home !== p.home && age(q) > 5 && Math.abs(age(q) - age(p)) < 30) { const s = p.rel[i] + rr(-15, 15); if (s > v) { v = s; b = q; } } } return b; }
function options(p) {
  const h = hour(), a = age(p), T = p.tr, H0 = house(p), o = [], n = 14, ho = 'h' + p.home, fri = dow() === 6, G = p.goal ? p.goal.k : '';
  if (p.jail) { if (p.jail > S.t) return [{ k: 'jail', s: 100, th: 'غلطت، ولازم أتحمّل. أبي أبدأ من جديد', at: 'jail', dur: p.jail - S.t }]; release(p); }
  const add = (k, s, th, at, dur, x) => o.push({ k, s: Math.max(0, s + rnd() * n - (p.last === k && k !== 'work' && k !== 'sleep' ? 14 : 0)), th, at, dur, x });
  const night = h >= 22 || h < 5;
  const till = h >= 12 ? (29.2 - h) * 60 : Math.max(60, (5.2 - h) * 60);
  add('sleep', (100 - p.en) * .7 + (night ? 72 : 0) + (a < 13 && (h >= 20.5) ? 45 : 0), night ? 'الليل تأخر، وجسمي يبي ينام' : 'تعبان، غفوة قصيرة تكفيني', ho, night || h > 20 ? till + rr(0, 70) : 80);
  if (H0.pan >= 1) add('eat', (100 - p.food) * .92 + ([7, 14, 20].some(m => Math.abs(h - m) < 1) ? 14 : 0), p.food < 35 ? 'بطني يقرقر، لازم آكل' : 'وقت الأكل مع أهلي', ho, 35);
  add('rest', 22 + (p.sick ? 60 : 0) + (100 - p.en) * .15, p.sick ? 'مريض، الراحة أولى' : 'ما عندي شي مستعجل، أجلس بالبيت', ho, 70);
  if (a < 4) return o;
  if (S.rally && S.rally.t > S.t && a > 13 && !p.sick) add('rally', 170, S.rally.th, 'aid', 60);
  if (S.fest === today() && h >= 15 && h < 21.5) add('fest', 84, 'المهرجان ما يتفوّت!', 'souq', 100);
  const w = S.wed.find(w => w.d === today()); if (w && h >= 18 && h < 21.5) { const mine = w.a === p.id || w.b === p.id; add('wed', mine ? 240 : 82, mine ? 'الليلة عرسي!' : `عرس ${P(w.a).name} و${P(w.b).name} الليلة، لازم أحضر`, 'souq', mine ? (21.6 - h) * 60 : 90); }
  if (a >= 6 && a < 18 && !fri && h >= 6.7 && h < 12.5) add('school', 92 - (p.sick ? 70 : 0) + (G === 'study' ? 10 : 0), T.amb > .5 ? 'أبي أتفوّق، ما أفوّت درس' : 'لازم أروح المدرسة', 'school', (13 - h) * 60);
  if (p.job) { const j = JOBS[p.job]; if ((!fri || ['cafe', 'mosque'].includes(j.at)) && h >= j.h[0] - .6 && h < j.h[1] - .4) add('work', 74 + T.dil * 18 - (p.sick ? 65 : 0) + p.joy * .2, T.dil > .6 ? 'شغلي أمانة، أتقنه' : T.dil < .3 ? 'مالي خلق، بس الراتب يحتاج شغل' : 'وقت الدوام', j.at, Math.min(130, (j.h[1] - h) * 60)); }
  const pray = (h >= 11.7 && h < 12.5) || (h >= 17.9 && h < 18.7); if (pray && a > 7) add('mosque', (fri && h < 13 ? 95 : 48) + (p.look * 40), fri && h < 13 ? 'صلاة الجمعة' : 'أذّن، أروح أصلي', 'mosque', 32);
  if (p.sick && h >= 8 && h < 16) add('clinic', 96, 'ما أحس إني بخير، لازم أشوف الدكتور', isOpen('hospital') && p.id % 3 ? 'hospital' : 'clinic', 45);
  if (p.uni && !fri && h >= 7.5 && h < 13) add('univ', 88 + T.dil * 12, 'محاضراتي اليوم مهمة لمستقبلي', 'univ', (13.5 - h) * 60);
  const sn = scr0(); if (sn && a > 5 && h > 15 && h < 23) add('scr', (100 - p.fu) * .5 + 12, sn + ' يروّق علي', ho, 70);
  if (isOpen('mall') && a > 10 && h > 15.5 && h < 21.5) add('mall', (100 - p.fu) * .45 + 12 + (a < 35 ? 9 : 0), 'نروح المول؟ تكييف وناس', 'mall', 75);
  if (a >= 14 && h >= 8 && h < 21) {
    const need = members(p.home).length * 5 - H0.pan; if (need > 0 && p.money > 20 * px() && !(H0.sh > S.t)) add('shop', 38 + need * 2.6 + (a < 18 ? -15 : 0), 'المؤونة قلّت، أجيب مقاضي للبيت', 'shop', 25);
    if (H0.pan < 2 && p.money < 20 && a >= 18) add('help', 90, 'البيت فاضي والفلوس خلصت، أطلب مساعدة القرية', 'hall', 25);
  }
  if (a >= 18 && a < 62 && !p.job && !p.uni && h >= 8 && h < 14 && !fri) add('seek', 62 + T.amb * 22, 'لازم ألقى وظيفة وأعتمد على نفسي', 'hall', 40);
  if (h >= 14.5 && h < 22) {
    const eve = h >= 16 && h < 21.3;
    if (a >= 16 && p.money > 40) add('cafe', (100 - p.fu) * .4 + (100 - p.so) * .3 + T.soc * 16 - T.frug * 14, 'أحتاج قهوة وسوالف', 'cafe', 75);
    if (eve && a > 7) { const f = bestFriend(p); if (f) add('visit', (100 - p.so) * .55 + T.soc * 16 + (G === 'friends' ? 16 : 0), `مشتاق أشوف ${f.name}`, 'h' + f.home, 80, f.id); }
    if (eve) add('souq', (100 - p.fu) * .42 + 10 + T.soc * 8, 'أتمشى بالسوق وأشوف الجديد', 'souq', 60);
    if (a < 14 && h < 19.5) add('play', 44 + (100 - p.fu) * .55, 'بلعب مع العيال بالحديقة!', 'park', 80);
    if (h >= 17.5 && members(p.home).length > 1) add('fam', 34 + T.kind * 18 + (G === 'family' ? 14 : 0), 'أجلس مع أهلي، هم أغلى شي', ho, 70);
    const L = p.love && P(p.love); if (eve && L && !L.dead && single(p)) add('date', 46 + T.rom * 26 + (G === 'marry' ? 14 : 0), `يمكن أصادف ${L.name} بالسوق…`, 'souq', 75, L.id);
    if (p.inv && p.inv.t > S.t && P(p.inv.id) && !P(p.inv.id).dead) add('date', 40 + rel(p, P(p.inv.id)) * .4, `${P(p.inv.id).name} بالسوق، ودّي أسلّم`, 'souq', 70, p.inv.id);
  }
  if (a > 9 && h > 6 && h < 22) add('hob', (100 - p.fu) * .5 + 8, `${p.hob} تروّق بالي`, p.hob === 'لعب الكورة' ? 'park' : p.hob === 'صيد السمك' ? 'palms' : ho, 80);
  if (a > 12 && h > 6 && h < 19) add('walk', (100 - p.fu) * .35 + (1 - T.soc) * 16, 'أبي هدوء، أمشي بين النخيل', 'palms', 60);
  return o;
}
function decide(p) {
  const o = options(p);
  if (p.force) { const f = p.force; if (f.t < S.t) p.force = null; else { const m = o.find(q => q.k === f.k); if (m) { m.s += 200; if (f.id && f.k === 'visit' && P(f.id) && !P(f.id).dead) { m.at = 'h' + P(f.id).home; m.x = f.id; } if (f.th) m.th = f.th; p.force = null; } } }
  o.sort((a, b) => b.s - a.s); const c = o[0];
  p.opts = o.slice(0, 4).map(q => [q.k, Math.round(q.s)]);
  p.act = { k: c.k, x: c.x || 0, dur: c.dur, end: 0 }; if (!(p.thT > S.t)) p.th = c.th; p.last = c.k;
  if (c.k === 'shop') house(p).sh = S.t + 180;
  if (c.k === 'date' && c.x) { const q = P(c.x); if (!q.inv || q.inv.t < S.t) q.inv = { id: p.id, t: S.t + 120 }; }
  go(p, c.at); if (p.arr) arrive(p);
}
function arrive(p) {
  const A = p.act; if (!A) return; A.end = S.t + Math.max(8, A.dur); const H0 = house(p);
  if (A.k === 'shop') {
    const want = Math.min(members(p.home).length * 14 - H0.pan, (p.money - 5) / (6 * px() * foodP()) | 0); if (want > 0) { const c = want * 6 * px() * foodP(); if (mine(p)) led('مقاضي', -c); p.money -= c; H0.pan += want; S.pl.shop.till += c * .45; S.pl.bakery.till += c * .25; S.pl.farm.till += c * .3; }
  } else if (A.k === 'cafe' && p.money >= 12 * px()) { p.money -= 12 * px(); S.pl.cafe.till += 12 * px(); p.food = clamp(p.food + 12); }
  else if (A.k === 'souq' && age(p) > 17 && p.money > 120 && chance(.5 - p.tr.frug * .35)) { const c = rr(15, 45) | 0; p.money -= c; S.pl.souq.till += c * .7; S.pl.tailor.till += c * .3; p.fu = clamp(p.fu + 10); }
  else if (A.k === 'mall' && age(p) > 17 && p.money > 150 * px()) { const c = rr(15, 60) * px(); p.money -= c; S.pl.mall.till += c; p.fu = clamp(p.fu + 10); }
  else if (A.k === 'help') { const n = members(p.home).length * 5; H0.pan += n; S.tre -= n * 6; mem(p, 'القرية وقفت معي بسلة غذاء'); }
  else if (A.k === 'date') { const q = P(A.x); if (q && q.at !== 'souq' && !q.path && ['rest', 'hob', 'souq', 'fam'].includes(q.act && q.act.k) && chance(.6)) { q.act = null; } }
}
function finish(p) {
  const A = p.act; p.act = null; if (!A) return;
  if (A.k === 'eat') { const n = age(p) < 10 ? .6 : 1; const H0 = house(p); H0.pan = Math.max(0, H0.pan - n); p.food = clamp(p.food + 62); }
  else if (A.k === 'seek' && !p.job) { if (chance(1 - clamp(.33 * ECO() + p.tr.dil * .15, .1, .6)) || !findJob(p)) mem(p, 'قدّمت على وظائف وما ردّوا علي'); }
  else if (A.k === 'clinic') { if (workers('doctor').length + workers('nurse').length + workers('surgeon').length) { p.sick = 0; p.hp = clamp(p.hp + 25); mem(p, 'الدكتور طمّني، الحمد لله'); } p.money = Math.max(0, p.money - 25); S.tre += 25; }
}
function live(p, dt) {
  const A = p.act, k = A && p.arr ? A.k : '', z = k === 'sleep';
  p.en = clamp(p.en + dt * (z ? .19 : k === 'rest' ? .04 : k === 'work' ? -.075 : -.055)); p.food = clamp(p.food - dt * (z ? .035 : .1));
  p.so = clamp(p.so - dt * (z ? .005 : .03)); p.fu = clamp(p.fu - dt * (z ? 0 : k === 'work' || k === 'school' ? .045 : .022));
  if (p.food < 5) p.hp = clamp(p.hp - dt * .01); else if (p.hp < 90 && !p.sick && age(p) < 60) p.hp = clamp(p.hp + dt * .004);
  if (p.sick) p.hp = clamp(p.hp - dt * .004, 5, 100);
  const F = { cafe: [.28, .3], visit: [.2, .4], souq: [.24, .15], play: [.45, .3], fam: [.12, .32], hob: [.35, 0], walk: [.3, 0], wed: [.4, .4], date: [.3, .4], fest: [.5, .4], scr: [.36, .02], mall: [.4, .2], fish: [.4, 0], meal: [.25, .3], univ: [.02, .15], jail: [0, .012], mosque: [.08, .15], school: [0, .08] }[k];
  if (F) { p.fu = clamp(p.fu + F[0] * dt); p.so = clamp(p.so + F[1] * dt); }
  if (k === 'study') p.edu = clamp(p.edu + dt * .016 * (.7 + p.tr.dil * .5));
  if (k === 'meal') p.food = clamp(p.food + dt * 1.5);
  if (k === 'jail') { p.food = Math.max(p.food, 45); p.en = Math.max(p.en, 50); }
  if (k === 'univ') p.edu = clamp(p.edu + dt * .004 * (.6 + p.tr.dil * .8));
  if (k === 'school') p.edu = clamp(p.edu + dt * .0033 * (.6 + p.tr.dil * .8));
  if (k === 'work') {
    const j = JOBS[p.job]; if (!j) return; if (mine(p)) p.wk = (p.wk || 0) + dt; const e = wage(p) * dt / ((j.h[1] - j.h[0]) * 60); p.due += e; p.skill = clamp(p.skill + dt * .004 * (.5 + p.tr.dil)); const q = S.pl[j.at];
    if (PL[j.at].pub) S.tre -= e; else q.till += e * (.02 + (j.at === 'cafe' || j.at === 'shop' ? 0 : .13 + p.tr.dil * .1)) - (j.at === 'cafe' || j.at === 'shop' ? e * .35 : 0);
  }
}

/* ---------- السوالف والعلاقات ---------- */
const TALK = {
  hi: ['السلام عليكم!', 'هلا والله', 'وش أخبارك؟', 'صباح الخير', 'نورت'], money: ['الأسعار مرتفعة', 'متى الرواتب؟', 'لازم نوفّر', 'السوق زين اليوم'],
  work: ['الشغل اليوم متعب', 'أبشّرك أموري ماشية', 'تعلمت شي جديد'], kids: ['العيال كبروا بسرعة', 'ولدي شاطر بالمدرسة'], fun: ['ههههه', 'تذكر ذيك السالفة؟', 'الجو حلو اليوم', 'تجي نتقهوى؟'],
  kid: ['يلا نلعب!', 'أنا أسرع منك', 'شف طيارتي!', 'مين يعدّ؟'], love: ['ارتحت لسوالفك', 'اليوم أحلى بوجودك', 'ودّي أشوفك دايم'], mad: ['ما عجبني كلامك', 'خلاص، نتفاهم بعدين', 'أنت دايم كذا!']
};
function chat(p) {
  const near = living().filter(q => q !== p && q.at === p.at && !q.path && q.act && q.act.k !== 'sleep' && age(q) > 3); if (!near.length) return;
  near.sort((a, b) => rel(p, b) - rel(p, a)); const q = p.act.x && near.find(n => n.id === p.act.x) || (chance(.5) ? near[0] : pick(near));
  let c = 0; for (const k in TR) c += Math.abs(p.tr[k] - q.tr[k]); c = 1 - c / 6;
  const bad = (100 - mood(p)) / 100 + (1 - p.tr.kind) * .4, d = chance(.05 + bad * .1) ? -rr(2, 8) : c * rr(2, 6.5);
  addRel(p, q, d); addRel(q, p, d * rr(.7, 1.1)); p.so = clamp(p.so + 7); q.so = clamp(q.so + 7);
  const ap = age(p), aq = age(q), cour = p.love === q.id && single(p) && single(q);
  let t; if (d < 0) { t = 'mad'; if (d < -5) mem(p, `تزاعلت مع ${q.name}`); } else t = ap < 14 ? 'kid' : cour ? 'love' : pick(['hi', 'fun', 'money', p.job ? 'work' : 'fun', p.kids.length ? 'kids' : 'fun']);
  HOOK.say(p, t !== 'mad' && t !== 'kid' && t !== 'love' && chance(.4) ? eraSay() : pick(TALK[t]));
  if (single(p) && single(q) && p.f !== q.f && Math.abs(ap - aq) < 12 && rel(p, q) > 30 && !kin(p, q)) {
    if (!p.love && !mine(p) && chance(.25 + p.tr.rom * .35)) { p.love = q.id; mem(p, `قلبي مال لـ${q.name}`); }
    if (p.love === q.id) addRel(p, q, 3);
  }
}
function propose(p, q, yes) {
  if (!single(p) || !single(q) || p.f === q.f || kin(p, q)) return false;
  if (q.id === S.me && !yes) { if (!S.prop) { S.prop = p.id; HOOK.prop(p); } return false; }
  mem(p, `${g(p, 'تقدّمت لخطبة', 'صارحت')} ${q.name}`);
  if (!yes && rel(q, p) + q.tr.rom * 15 + (p.job ? 8 : -12) + rr(-12, 12) < 58) { news(`${full(p)} ${g(p, 'تقدّم', 'تقدّمت')} لـ${full(q)}، والرد كان: مو الحين`, [p.id, q.id], 'sad'); addRel(p, q, -14); p.love = chance(.5) ? 0 : p.love; p.joy = clamp(p.joy - 12, -30, 25); mem(q, `${p.name} ${g(p, 'تقدّم لي', 'صارحتني')} واعتذرت`); return false; }
  let d = today() + 1; while (S.wed.some(w => w.d === d)) d++;
  p.eng = q.id; q.eng = p.id; p.love = q.id; q.love = p.id; S.wed.push({ d, a: p.f ? q.id : p.id, b: p.f ? p.id : q.id });
  news(`خطوبة! ${full(p)} و${full(q)}، والعرس ${DAYS[d % 7]} المغرب بالسوق`, [p.id, q.id], 'love', 'خطوبة جديدة', 'eng'); [p, q].forEach(z => { z.joy = 22; mem(z, 'انخطبنا! أسعد يوم'); }); return true;
}
function marry(w) {
  const m = P(w.a), f = P(w.b); if (!m || !f || m.dead || f.dead) { [m, f].forEach(p => { if (p) p.eng = 0; }); return; }
  S.tot.w++; m.sp = f.id; f.sp = m.id; m.eng = f.eng = 0; m.love = f.love = m.wid = f.wid = m.div = f.div = 0; const mh = Math.min(800, m.money * .5) | 0; m.money -= mh; f.money += mh;
  link(m, f, Math.max(75, rel(m, f)));
  let hid = 0; if (m.money + f.money > 700) { hid = newHouse(m.fam); if (hid) { let c = 600; const a = Math.min(m.money, c); m.money -= a; f.money -= c - a; S.tre += c; } }
  const solo = [m, f].find(p => !members(p.home).some(q => age(q) >= 18 && q !== p && q !== m && q !== f)); if (!hid) hid = solo ? solo.home : m.home;
  const minors = [m, f].flatMap(p => kidsOf(p).filter(k => age(k) < 18 && k.home === p.home)); [m, f, ...minors].forEach(p => rehome(p, hid)); S.houses[hid].pan += 20;
  news(`ألف مبروك! تزوّج ${full(m)} و${full(f)}`, [m.id, f.id], 'love', 'ألف مبروك!', 'wed'); [m, f].forEach(p => { p.joy = 25; mem(p, 'ليلة العرس، القرية كلها فرحت لنا'); setGoal(p); }); HOOK.say(m, 'الحمد لله!');
}
function rehome(p, hid) { if (p.home === hid) return; const M0 = manual(p); const old = p.home; p.home = hid; if (p.at === 'h' + old || p.to === 'h' + old) { p.act = null; if (M0) wake(p); else go(p, 'h' + hid); } if (!members(old).length) { delete S.houses[old]; living().forEach(q => { if (q.at === 'h' + old || (q.path && q.to === 'h' + old) ) { q.act = null; if (manual(q)) wake(q); else go(q, 'h' + q.home); } }); HOOK.built(); } }
function die(p) {
  const n = age(p); p.dead = S.t; bustLiving(); if (p.id === S.me) { S.gone = p.id; S.me = 0; S.ff = 0; } const wasRuler = S.ruler === p.id; news(`${g(p, 'انتقل', 'انتقلت')} إلى رحمة الله ${full(p)} عن ${n} سنة`, [p.id], 'sad', 'خبر حزين', 'death');
  if (p.job) p.job = null; for (const k in S.pl) if (S.pl[k].own === p.id) S.pl[k].own = kidsOf(p).filter(k => age(k) > 17).map(k => k.id)[0] || 0;
  p.money = p.wl = Math.max(0, wealth(p)); p.sav = p.loan = 0; p.jail = 0;
  const sp = p.sp && P(p.sp), heirs = sp && !sp.dead ? [sp] : kidsOf(p); if (heirs.length) heirs.forEach(q => q.money += p.money / heirs.length); else S.tre += p.money; p.money = 0;
  if (sp) { sp.sp = 0; sp.wid = 1; }
  living().forEach(q => { const near = (sp && q.id === sp.id) || p.kids.includes(q.id) || q.kids.includes(p.id), r = rel(q, p); if (near || r > 50) { q.joy = clamp(q.joy - (near ? 26 : 10), -30, 25); mem(q, `فقدنا ${p.name}، الله يرحمه`.replace('يرحمه', p.f ? 'يرحمها' : 'يرحمه')); } if (q.love === p.id) q.love = 0; if (q.eng === p.id) q.eng = 0; delete q.rel[p.id]; });
  S.wed = S.wed.filter(w => w.a !== p.id && w.b !== p.id);
  const left = members(p.home), H0 = p.home;
  if (left.length && !left.some(q => age(q) >= 18)) { // الأيتام يضمّهم أقرب بيت
    const al = living().filter(q => age(q) >= 20 && q.home !== H0).sort((a, b) => (kin(b, left[0]) ? 100 : 0) + b.tr.kind * 40 + rel(b, left[0]) - (kin(a, left[0]) ? 100 : 0) - a.tr.kind * 40 - rel(a, left[0])); if (al[0]) { left.forEach(k => rehome(k, al[0].home)); news(`${full(al[0])} ${g(al[0], 'ضمّ', 'ضمّت')} ${left.map(k => k.name).join(' و')} لبيته`.replace('لبيته', al[0].f ? 'لبيتها' : 'لبيته'), [al[0].id], 'kids'); }
  } else if (!left.length) { delete S.houses[H0]; living().forEach(q => { if (q.at === 'h' + H0 || (q.path && q.to === 'h' + H0)) { q.act = null; if (manual(q)) wake(q); else go(q, 'h' + q.home); } }); HOOK.built(); }
  p.rel = {}; p.mem = []; p.chat = []; p.opts = []; p.path = null; p.act = null; if (wasRuler) pickRuler(p);
}

/* ---------- كل يوم ---------- */
function daily() {
  const all = living().slice(), n = all.length, d = today();
  if (dow() === 6) payday(); cityDay(); meDay(); extraDay(); lifeDay();
  S.sky = chance(.16) ? 'مطر' : chance(.14) ? 'غبار' : 'صحو'; if (S.sky === 'مطر') { news('مطر على القرية اليوم، والوادي يسيل', [], 'sky'); S.pl.farm.till += 150; }
  for (const id in S.houses) {
    const h = S.houses[id], m = members(+id).filter(p => age(p) >= 18).sort((a, b) => b.money - a.money); if (!m.length) continue;
    const bill = (8 + h.lvl * 4) * px(), pay = Math.min(bill, m[0].money); m[0].money -= pay; S.tre += pay; if (mine(m[0])) led('الفواتير', -pay);
    const rich = liq(m[0]) + (m[1] ? liq(m[1]) : 0), cost = money(h.lvl === 1 ? 2000 : 4200);
    if (h.lvl < 3 && !m.some(mine) && rich > cost * (1.15 + m[0].tr.frug * .5)) { draw(m[0], cost); const a = Math.min(m[0].money, cost); if (m[1]) draw(m[1], cost - a); m[0].money -= a; if (m[1]) m[1].money -= cost - a; h.lvl++; S.tre += cost * .3; S.pl.workshop.till += cost * .3; m.forEach(p => { p.joy = clamp(p.joy + 12, -30, 25); mem(p, 'كبّرنا بيتنا!'); }); news(`${full(m[0])} ${g(m[0], 'كبّر بيته', 'كبّرت بيتها')} بـ${cost} ريال`, [m[0].id], 'money'); HOOK.built(); }
  }
  for (const p of all) {
    if (p.dead) continue; const a = age(p); p.joy *= .86;
    if (a >= 62) { if (p.job && p.job !== 'ruler') { news(`${full(p)} ${g(p, 'تقاعد', 'تقاعدت')} بعد عمر من العطاء`, [p.id], 'job'); mem(p, 'تقاعدت، والحين وقت الراحة'); p.job = null; } if (!p.job) { p.money += 60 * px(); S.tre -= 60 * px(); } }
    if (a >= 18 && !p.grad) { p.grad = 1; if (p.born > -120 && p.edu && a === 18) { news(`${full(p)} ${g(p, 'تخرّج', 'تخرّجت')} من المدرسة، والمستقبل قدّامه`.replace('قدّامه', p.f ? 'قدّامها' : 'قدّامه'), [p.id], 'kids'); p.money += 100; setGoal(p); if (isOpen('univ') && p.edu > 48 && chance(.35 + p.tr.amb * .5)) { p.uni = 1; mem(p, 'انقبلت بالجامعة!'); } } }
    if (!p.sick && chance((.012 + (a > 60 ? .02 : 0)) * (S.pr.water ? .7 : 1.2))) { p.sick = 1; p.hp = clamp(p.hp - 15); mem(p, 'تعبت ومرضت'); } else if (p.sick && chance(.25)) p.sick = 0;
    if (a >= 60 && (chance(Math.pow((a - 58) / 40, 3) * .06 * (p.hp < 40 ? 2.5 : 1) * (isOpen('hospital') ? .75 : 1)) || a >= 102)) { die(p); continue; }
    if (p.preg && d >= p.preg) birth(p);
    const s = p.sp && P(p.sp); if (p.f && s && !p.preg && a >= 20 && a < 43 && p.home === s.home && !p.jail && !s.jail && n < popCap()) { const k = kidsOf(p).length; if (k < 4 && chance([.2, .13, .08, .04][k] * (mine(p) || mine(s) ? (S.plan ? 2.6 : 0) : .6 + p.tr.kind * .6))) { p.preg = d + 3; mem(p, 'بنرزق بطفل إن شاء الله!'); mem(s, `${p.name} حامل، يا فرحتي`); s.joy = p.joy = 20; news(`بشرى! ${full(p)} و${s.name} ينتظرون مولود`, [p.id, s.id], 'kids'); } }
    if (s && p.id < s.id) { addRel(p, s, rr(-1.6, 2.2)); addRel(s, p, rr(-1.6, 2.2)); if (rel(p, s) < 5 && rel(s, p) < 15 && chance(.2)) divorce(p, s); }
    const L = p.love && P(p.love); if (L) { if (L.dead || !single(L)) { p.love = 0; if (!p.eng && !p.sp) { p.joy -= 8; mem(p, 'ما كتب الله نصيب، أكمّل حياتي'); } } else if (!mine(p) && single(p) && rel(p, L) > 58 && chance(.22 + p.tr.rom * .25)) propose(p, L); }
    if (single(p) && !mine(p) && !p.love && a > 21 && chance(.09)) { // الخطّابة تعرّف العزّاب على بعض
      const q = all.filter(q => single(q) && !q.love && q.f !== p.f && Math.abs(age(q) - a) < 12 && !kin(p, q)).sort((x, y) => rel(p, y) - rel(p, x))[0];
      if (q) { addRel(p, q, 28); addRel(q, p, 28); p.love = q.id; if (chance(.6) && !mine(q)) q.love = p.id; mem(p, `الخطّابة ذكرت لي ${q.name}، وارتحت للفكرة`); mem(q, `الخطّابة ذكرت لي ${p.name}`); }
    }
    if (p.job && !mine(p) && p.job !== 'ruler' && p.tr.amb > .55 && chance(.03)) { const b = openJobs(p).filter(k => JOBS[k].w > JOBS[p.job].w * 1.25); if (b.length) { const o = jobName(p); p.job = b.sort((x, y) => JOBS[y].w - JOBS[x].w)[0]; p.skill *= .3; news(`${full(p)} ${g(p, 'انتقل', 'انتقلت')} من «${o}» إلى «${jobName(p)}»`, [p.id], 'job'); mem(p, 'وظيفة أحسن، خطوة لقدّام'); } }
    if (p.job && !mine(p) && p.job !== 'ruler' && p.tr.dil < .25 && mood(p) < 35 && chance(.05)) quit(p, g(p, 'تعب منها', 'تعبت منها'));
    if (p.job && !mine(p) && p.tr.amb > .6 && liq(p) > 3600 * px() && !PL[JOBS[p.job].at].pub && !S.pl[JOBS[p.job].at].own) { const k = JOBS[p.job].at; const c = money(3000); S.pl[k].own = p.id; draw(p, c); p.money -= c; S.tre += c; news(`${full(p)} ${g(p, 'اشترى', 'اشترت')} ${PL[k].n} بـ${c.toLocaleString('en')} ريال، صار مشروع العمر`, [p.id], 'money', 'صاحب مشروع جديد', 'biz'); mem(p, `صرت ${g(p, 'صاحب', 'صاحبة')} ${PL[k].n}!`); p.joy = 24; }
    if (!mine(p) && p.money > 900 && p.tr.kind > .6 && chance(.035)) { const q = all.find(q => !q.dead && age(q) >= 18 && q.money < 30 && q.home !== p.home); if (q) gift(p, q, 120); }
    for (const i in p.rel) { const q = P(i); if (!q || q.dead) { delete p.rel[i]; continue; } if (q.home !== p.home) { p.rel[i] = Math.round(p.rel[i] * .985 * 10) / 10; if (Math.abs(p.rel[i]) < 2) delete p.rel[i]; } }
    if (!p.goal || chance(.15)) setGoal(p);
  }
  if (dow() === 3 && living().length < 30 && freeFlats() > 0) newcomers();
  S.hist.push([living().length, avgMood()]); if (S.hist.length > 60) S.hist.shift();
  const old = Object.values(S.people).filter(p => p.dead); if (old.length > 130) old.slice(0, 50).forEach(p => delete S.people[p.id]);
}
function birth(p) {
  p.preg = 0; S.tot.b++; const s = P(p.sp) || Object.values(S.people).find(q => q.kids.includes(p.kids[0]) && q !== p) || p;
  const k = person({ fam: s.fam, home: p.home, par: [p, s], dad: s !== p ? s.id : 0, mom: p.id }); p.kids.push(k.id); if (s !== p) { s.kids.push(k.id); link(k, s, 60); } link(k, p, 70);
  kidsOf(p).forEach(b => b !== k && link(b, k, 45)); [p, s].forEach(q => { q.joy = 25; mem(q, `جانا ${k.name}! نوّر البيت`.replace('جانا', k.f ? 'جتنا' : 'جانا')); setGoal(q); }); setGoal(k);
  news(`${g(k, 'مولود جديد', 'مولودة جديدة')}! ${g(k, 'أسموه', 'أسموها')} ${full(k)}`, [p.id, k.id], 'kids', g(k, 'جانا مولود', 'جتنا مولودة'), 'birth');
}
function divorce(a, b) {
  a.sp = b.sp = 0; a.div = b.div = 1; news(`انفصل ${full(a)} و${full(b)} بالتراضي`, [a.id, b.id], 'sad', 'انفصال', 'split'); [a, b].forEach(p => { p.joy = -18; mem(p, 'انفصلنا، كل واحد بطريقه'); });
  const m = a.f ? b : a, par = [m.dad, m.mom].map(i => i && P(i)).find(q => q && !q.dead); const h = par ? par.home : newHouse(m.fam) || pick(Object.values(S.houses)).id; rehome(m, h);
}
function gift(p, q, n) { n = Math.min(n, p.money | 0); if (n < 1) return; p.money -= n; q.money += n; addRel(q, p, 14); addRel(p, q, 5); mem(q, `${p.name} ${g(p, 'ساعدني', 'ساعدتني')} بـ${n} ريال، ما أنساها`); mem(p, `ساعدت ${q.name} بـ${n} ريال`); news(`${full(p)} ${g(p, 'ساعد', 'ساعدت')} ${full(q)} بـ${n} ريال`, [p.id, q.id], 'money'); }
function newcomers() { const f = family(1 + rnd() * 3 | 0, 24 + rnd() * 20 | 0); if (f) { f.forEach(setGoal); news(`عائلة ${f[0].fam} انتقلت للقرية (${f.length} أفراد)، حيّاهم الله`, f.map(p => p.id), 'kids', 'عائلة جديدة', 'move'); } return f; }
const avgMood = () => { const l = living(); return Math.round(l.reduce((s, p) => s + mood(p), 0) / (l.length || 1)); };

function step(dt) {
  const d0 = today(); S.t += dt; if (today() !== d0) daily(); evTick(); cityTick();
  const h = hour(); if (h >= 21.4) { const w = S.wed.filter(w => w.d <= today()); if (w.length) { S.wed = S.wed.filter(w => w.d > today()); w.forEach(marry); } }
  for (const id in S.people) {
    const p = S.people[id]; if (p.dead) continue; live(p, dt); if (id == S.me && !S.auto) { meStep(p, dt); continue; }
    if (HOOK.hold === p.id) continue; // واقف يكلّمك
    if (p.path) { move(p, dt); continue; }
    if (!p.act) { decide(p); continue; }
    if (S.t >= p.act.end) { finish(p); if (!p.dead) decide(p); continue; }
    if (p.act.k !== 'sleep' && age(p) > 3 && chance((living().length > 120 ? .6 : 1) * dt / (p.act.k === 'work' || p.act.k === 'school' ? 110 : 38))) chat(p);
  }
}
const doing = p => {
  if (p.path) return 'بالطريق: ' + (p.act ? LBL[p.act.k] : 'البيت'); if (!p.act) return 'يفكّر';
  const w = p.act.x && P(p.act.x); return (p.act.k === 'scr' ? scr0() : LBL[p.act.k]) + (w && p.act.k === 'visit' ? ' ' + w.name : '') + (p.act.k === 'work' ? ' في ' + PL[p.at]?.n : '');
};
if (typeof module !== 'undefined') module.exports = { get S() { return S; }, newGame, step, living, age, mood, avgMood, today, members, jobName, wage };
