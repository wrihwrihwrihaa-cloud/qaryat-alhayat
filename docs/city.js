'use strict';
/* الدولة والزمن: السنين، الحاكم، البلدية، الضريبة، البنك، الأمن والسجن، المشاريع اللي يصوّت عليها الأهالي. */
const year = () => S.y0 + Math.floor(today() / 7), px = () => 1 + Math.max(0, year() - 1960) * .03;
const money = n => Math.round(n * px() / 10) * 10, liq = p => p.money + (p.sav || 0), wealth = p => liq(p) - (p.loan || 0);
const draw = (p, c) => { if (p.money < c && p.sav) { const d = Math.min(p.sav, c - p.money); p.sav -= d; p.money += d; } };
const isOpen = k => !PL[k].nw || !!(S.pl[k] && S.pl[k].b);
const pop = () => living().length;
const ERAS = [[1970, 'زمن الطين'], [1980, 'بداية الطفرة'], [1990, 'زمن الإسمنت'], [2000, 'زمن العمائر'], [2010, 'زمن الأبراج'], [2020, 'زمن الزجاج'], [9999, 'زمن ناطحات السحاب']];
const shuffle = a => a.map(x => [rnd(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const era = () => ERAS.find(e => year() < e[0])[1];
const cityKind = () => { const n = pop(); return n < 70 ? 'قرية' : n < 120 ? 'بلدة' : n < 180 ? 'مدينة' : 'مدينة كبيرة'; };
const popCap = () => { const T = [[1960, 60], [1970, 80], [1980, 115], [1990, 150], [2000, 185], [2010, 215], [2026, 245]], y = year(); for (let i = 1; i < T.length; i++) if (y < T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 245; };

/* ---------- مواقع ووظائف الدولة ---------- */
const NP = (n, r, x, pub, c) => ({ n, r, x, inn: 1, pub, nw: 1, c });
Object.assign(PL, {
  univ: NP('الجامعة', 0, 1920, 1, '#7a3d2a'), palace: NP('قصر الحكم', 0, 2370, 1, '#0f6f73'),
  bank: NP('البنك', 1, 1800, 0, '#a87b16'), police: NP('الشرطة', 1, 1920, 1, '#1f4fa3'), hospital: NP('المستشفى', 1, 2040, 1, '#c93434'), mall: NP('المول', 1, 2370, 0, '#8a3f78'),
  fire: NP('الدفاع المدني', 2, 1800, 1, '#c9341c'), buildco: NP('شركة المقاولات', 2, 1920, 0, '#c47a12'), telco: NP('شركة الاتصالات', 2, 2040, 0, '#5b2c86'), techco: NP('شركة التقنية', 2, 2370, 0, '#0f8f8a'),
  factory: NP('المصنع', 3, 1850, 0, '#5a5f66'), oilco: NP('شركة الطاقة', 3, 2250, 0, '#1d6b3f'), jail: NP('السجن', 3, 2490, 1, '#4a4a4a')
});
[[0, 1800], [0, 2040], [0, 2250], [0, 2490], [1, 2250], [1, 2490], [2, 2250], [2, 2490], [3, 2020], [3, 2370]].forEach(([r, x]) => HOMES.push({ r, x }));
const J2 = (m, f, at, max, w, h, edu) => ({ n: [m, f], at, max, w, h, edu });
Object.assign(JOBS, {
  ruler: { n: ['حاكم البلاد', 'حاكمة البلاد'], get at() { return isOpen('palace') ? 'palace' : 'hall'; }, max: 0, w: 300, h: [8, 14], edu: 0 },
  mayor: J2('رئيس البلدية', 'رئيسة البلدية', 'hall', 1, 210, [8, 14], 50), cop: J2('شرطي', 'شرطية', 'police', 3, 155, [8, 17], 25), fireman: J2('رجل إطفاء', 'مسعفة', 'fire', 3, 155, [8, 17], 20), guard: J2('حارس السجن', 'حارسة السجن', 'jail', 2, 145, [8, 17], 10),
  banker: J2('موظف بنك', 'موظفة بنك', 'bank', 3, 190, [8, 15], 52), surgeon: J2('طبيب بالمستشفى', 'طبيبة بالمستشفى', 'hospital', 3, 310, [8, 17], 76), nurse2: J2('ممرّض بالمستشفى', 'ممرّضة بالمستشفى', 'hospital', 5, 175, [8, 17], 50),
  worker: J2('عامل مصنع', 'عاملة مصنع', 'factory', 8, 130, [7, 15], 0), driller: J2('فنّي طاقة', 'فنّية طاقة', 'oilco', 6, 205, [7, 15], 32), engineer: J2('مهندس طاقة', 'مهندسة طاقة', 'oilco', 4, 320, [7, 15], 72),
  builder: J2('عامل بناء', 'منسّقة مشاريع', 'buildco', 6, 145, [7, 15], 0), architect: J2('مهندس معماري', 'مهندسة معمارية', 'buildco', 3, 270, [8, 16], 68), tele: J2('فنّي اتصالات', 'فنّية اتصالات', 'telco', 5, 215, [8, 16], 42),
  prof: J2('أستاذ جامعي', 'أستاذة جامعية', 'univ', 4, 285, [8, 14], 84), clerk2: J2('بائع بالمول', 'بائعة بالمول', 'mall', 7, 140, [13, 21], 8), coder: J2('مبرمج', 'مبرمجة', 'techco', 8, 340, [9, 17], 62)
});
const GROW = { teacher: 45, grocer: 70, seller: 60, waiter: 70, baker: 80, tailor: 90, nurse: 0, clerk: 60, cop: 60, fireman: 90, mayor: 0 };
const jobN = k => { const j = JOBS[k], q = S.pl[j.at]; if (k === 'ruler' || !isOpen(j.at)) return 0; return Math.round(j.max * (PL[j.at].nw ? q.size || 1 : 1)) + (GROW[k] ? Math.floor(Math.max(0, pop() - 40) / GROW[k]) : 0); };
const jobMax = k => { const n = jobN(k), c = S.cap && S.cap[k]; return n && c !== undefined ? Math.min(n, c) : n; };

/* ---------- المباني السكنية ---------- */
const CAP = [1, 1, 4, 8, 12], TIER = ['بيت طين', 'بيت إسمنتي', 'عمارة', 'برج سكني', 'ناطحة سحاب'], OLD = [20, 21]; // الحي القديم يبقى تراث
const tierOf = s => (S.slots && S.slots[s]) || 0;
const tierMax = () => { const y = year(); return y < 1967 ? 0 : y < 1979 ? 1 : y < 1994 ? 2 : y < 2009 ? 3 : 4; };
const flats = s => Object.values(S.houses).filter(h => h.s === s);
const slotOpen = s => (s < 29 || !!S.pr.roads) && !S.wip.some(w => w.s === s);
function pickSlot() {
  const n = {}; for (const h of Object.values(S.houses)) n[h.s] = (n[h.s] || 0) + 1;
  const f = HOMES.map((_, i) => i).filter(i => (i < 29 || S.pr.roads) && !(OLD.includes(i) && year() > 1970) && (n[i] || 0) < CAP[tierOf(i)]); if (!f.length) return -1;
  f.sort((a, b) => (tierOf(b) > 1 ? 1 : 0) - (tierOf(a) > 1 ? 1 : 0) || Math.abs(HOMES[a].x - 900) - Math.abs(HOMES[b].x - 900) + (rnd() - .5) * 500);
  const s = f[0]; if (!n[s] && !tierOf(s) && year() > 1970) S.slots[s] = 1; return s;
}
const freeFlats = () => { let c = 0; HOMES.forEach((_, i) => { if (i < 29 || S.pr.roads) c += CAP[tierOf(i)]; }); return c - Object.keys(S.houses).length; };

/* ---------- حاجات الأهالي: كل واحد يطالب باللي ينقصه هو ---------- */
const WANT = { house: 'سكن', job: 'فرص عمل', health: 'علاج أفضل', safe: 'أمان', fire: 'دفاع مدني', edu: 'تعليم', water: 'ماء بالأنابيب', power: 'كهرباء', roads: 'طرق', money: 'بنك وقروض', fun: 'ترفيه', gov: 'تنظيم وخدمات' };
function wantOf(p) {
  const a = age(p), m = members(p.home), o = [];
  if (a < 6) return ''; const ad = m.filter(q => age(q) > 17).length, add = (k, v) => o.push([k, v + rnd() * 22]);
  add('house', (ad > 2 ? 24 + ad * 9 : 0) + (m.length > 6 ? 20 : 0) + (single(p) && a > 23 ? 20 : 0) + (freeFlats() < 3 ? 30 : 0)); add('job', a > 17 && a < 62 ? (p.job ? p.tr.amb * 22 : 72) : 0);
  add('health', (p.sick ? 60 : 0) + (100 - p.hp) * .7 + (a > 58 ? 22 : 0)); add('safe', Math.min(60, S.sec.rec * 14 * 50 / Math.max(50, pop())) + (p.vic ? 45 : 0)); add('fire', Math.min(60, S.sec.fires * 24 * 50 / Math.max(50, pop()))); add('edu', (a < 18 ? 22 + p.tr.amb * 30 : 0) + kidsOf(p).filter(k => age(k) < 20).length * 11);
  if (!S.pr.water) add('water', 48); if (!S.pr.power) add('power', 40 + (a < 30 ? 14 : 0)); if (!S.pr.roads) add('roads', 26 + p.tr.amb * 20); if (!isOpen('bank')) add('money', p.tr.amb * 40 + (p.goal && ['biz', 'house'].includes(p.goal.k) ? 18 : 0));
  add('fun', (100 - p.fu) * .6 + (a < 30 ? 14 : 0)); add('gov', !S.pr.baladia ? pop() * .5 : !isOpen('palace') ? 24 : 0);
  return o.sort((x, y) => y[1] - x[1])[0][0];
}
/* المشاريع: الحاجة، الاسم، من أي سنة ممكنة، التكلفة، الأثر */
const PROJ = {
  water: ['water', 'شبكة الماء', 1961, 2600, 'وصل الماء لكل بيت، وارتاحوا من جلب القِرب.'], power: ['power', 'الكهرباء', 1963, 4200, 'نورت الشوارع والبيوت لأول مرة بالليل!'], baladia: ['gov', 'البلدية', 1964, 3200, 'صار للخدمات والرخص والنظافة جهة تنظمها.'],
  police: ['safe', 'مركز الشرطة', 1965, 3500, 'أول دورية تمشي بالشوارع.'], jail: ['safe', 'السجن', 1966, 3000, 'السارق صار يتحاسب بحكم ومدة، ويطلع بفرصة ثانية.'], fire: ['fire', 'الدفاع المدني', 1967, 3800, 'سيارة الإطفاء جاهزة لأي حريق.'],
  roads: ['roads', 'تعبيد الطرق', 1968, 6000, 'الأسفلت وصل، وانفتح الحي الشرقي للبناء.'], bank: ['money', 'البنك', 1970, 5000, 'حسابات وادخار وقروض للبيوت والمشاريع.'], factory: ['job', 'المصنع', 1971, 6500, 'وظائف جديدة للي ما يبي الزراعة.'],
  hospital: ['health', 'المستشفى', 1973, 9000, 'أطباء وعمليات وإسعاف، والناس تعيش أطول.'], oilco: ['job', 'شركة الطاقة', 1974, 9000, 'خير كثير دخل على خزينة البلاد.'], buildco: ['job', 'شركة المقاولات', 1976, 8000, 'العمائر بتطلع أسرع من الحين.'],
  palace: ['gov', 'قصر الحكم', 1978, 12000, 'مقر الحكم ومجلس الناس.'], trees: ['fun', 'تشجير الشوارع', 1980, 6000, 'الظل والخضار غيّروا شكل البلاد.'], univ: ['edu', 'الجامعة', 1981, 14000, 'العيال يقدرون يصيرون أطباء ومهندسين وهم عند أهلهم.'],
  telco: ['job', 'شركة الاتصالات', 1988, 13000, 'تلفون بكل بيت، وبعده الجوال.'], mall: ['fun', 'المول', 1995, 16000, 'تكييف ومطاعم ومحلات تحت سقف واحد.'], net: ['edu', 'الإنترنت', 1999, 9000, 'العالم كله صار بالبيت.'], techco: ['job', 'شركة التقنية', 2002, 18000, 'شباب البلاد يكتبون برامجهم بنفسهم.'],
  fiber: ['fun', 'واجهة الوادي', 2012, 20000, 'ممشى وإنارة ومقاهي على الوادي.'], solar: ['power', 'الطاقة الشمسية', 2017, 22000, 'كهرباء نظيفة من الشمس.']
};
const have = k => PL[k] && PL[k].nw ? isOpen(k) : !!S.pr[k];
function council() { // مجلس البلدية: يجمع مطالب الناس، والحاكم يرجّح حسب طبعه
  const v = {}; living().forEach(p => { if (p.want) v[p.want] = (v[p.want] || 0) + 1; }); S.need = v; if (S.wip.length > (S.tre > 30000 * px() ? 3 : 1)) return;
  const R = P(S.ruler), W = k => (v[k] || 0) * (R ? { safe: .8 + R.tr.dil * .5, health: .8 + R.tr.kind * .5, edu: .8 + R.tr.amb * .5, fun: .6 + R.tr.soc * .5 }[k] || 1 : 1) + (S.focus === k && S.ruler === S.me ? 500 : 0) + rnd() * 2, y = year(), ks = Object.keys(WANT).sort((a, b) => W(b) - W(a));
  const buy = (c, o) => { S.tre -= c; S.wip.push({ t0: S.t, t: S.t + rr(3, 6) * DAY * (isOpen('buildco') ? .7 : 1), ...o }); HOOK.built(); };
  if (year() > 1980 && S.tre > 26000 * px() && chance(.55)) { const s = pickBuild(1); if (s >= 0) { const t = Math.min(tierMax(), Math.max(tierOf(s) + 1, tierMax())); buy(money([0, 700, 2200, 4200, 7500][t]), { k: 'home', s, tier: t, n: TIER[t] }); news(`الخزينة بخير، و${R ? R.name : 'المجلس'} اعتمد ${TIER[t]} ضمن خطة التطوير`, [], 'build'); return; } }
  for (const w of ks) {
    if (!v[w] && w !== 'gov') continue;
    if (w === 'house') { const s = pickBuild(); if (s >= 0) { const t = Math.min(tierMax(), Math.max(tierOf(s) + 1, tierMax() - (chance(.4) ? 1 : 0))), c = money([0, 700, 2200, 4200, 7500][t]); if (S.tre > c * 1.3 && freeFlats() < 9) { buy(c, { k: 'home', s, tier: t, n: TIER[t] }); news(`البلدية بدت تبني ${TIER[t]}، لأن ${v.house} من الأهالي يطالبون بالسكن`, [], 'build'); return; } } continue; }
    const k = Object.keys(PROJ).find(k => (PROJ[k][0] === w || (w === 'power' && k === 'solar')) && !have(k) && y >= PROJ[k][2] && !S.wip.some(q => q.k === k) && (!PL[k] || !PL[k].nw || S.pr.roads || PL[k].r < 3 || k === 'jail'));
    if (k) { const c = money(PROJ[k][3]); if (S.tre > c * 1.1) { buy(c, { k, n: PROJ[k][1] }); news(`بدأ مشروع «${PROJ[k][1]}» بـ${c.toLocaleString('en')} ريال، ${v[w] || 'كثير'} من الأهالي طالبوا بـ${WANT[w]}`, [], 'build'); return; } S.save = w; continue; }
    if (['job', 'health', 'safe'].includes(w) && v[w] > pop() * .1) { const e = Object.keys(PROJ).filter(k => PROJ[k][0] === w && PL[k] && PL[k].nw && isOpen(k) && (S.pl[k].size || 1) < (k === 'jail' ? 2 : 3)).sort((a, b) => S.pl[a].size - S.pl[b].size)[0], c = e && money(PROJ[e][3] * .7); if (e && S.tre > c * 1.4) { S.tre -= c; S.pl[e].size = (S.pl[e].size || 1) + .5; HOOK.built(); news(`توسعة ${PL[e].n}، وظائف وخدمات أكثر`, [], 'build'); return; } }
  }
}
function pickBuild(dev) { const mx = tierMax(), n = {}; for (const h of Object.values(S.houses)) n[h.s] = 1; const f = HOMES.map((_, i) => i).filter(i => slotOpen(i) && !OLD.includes(i) && tierOf(i) < mx && (mx > 1 || !n[i])); if (!f.length) return -1; if (dev && f.length < HOMES.length * .3) return -1; return f.sort((a, b) => tierOf(a) - tierOf(b) + (HOMES[b].x - HOMES[a].x) / 2600 + (rnd() - .5) * 1.4)[0]; }
function finishWork(w) {
  if (w.k === 'home') { S.slots[w.s] = w.tier; HOOK.built(); if (w.tier === 4 && !S.pr.sky) { S.pr.sky = year(); mile('أول ناطحة سحاب!', 'اللي كان بيت طين صار برج يلمس الغيم.', 'sky'); } else if (w.tier === 2 && !S.pr.apt) { S.pr.apt = year(); mile('أول عمارة', 'أربع عوائل في مبنى واحد، والجيران صاروا فوق وتحت.', 'apt'); } else news(`${w.tier > 2 ? 'ارتفع' : 'اكتمل'} مبنى جديد: ${TIER[w.tier]}`, [], 'build'); return; }
  if (PL[w.k] && PL[w.k].nw) { const q = S.pl[w.k]; q.b = year(); q.size = 1; q.till = 1500; } else S.pr[w.k] = year();
  if (w.k === 'baladia') PL.hall.n = 'البلدية'; living().forEach(p => { p.joy = clamp(p.joy + 5, -30, 25); }); HOOK.built(); mile(`افتتاح ${PROJ[w.k][1]}`, PROJ[w.k][4], w.k);
}
function mile(t, x, k) { S.tl.unshift({ y: year(), x: t }); if (S.tl.length > 90) S.tl.pop(); news(`${t}. ${x}`, [], 'mile'); HOOK.card({ k: 'mile', b: k, t, x, ids: [], big: 1 }); }

/* ---------- الحاكم ---------- */
function pickRuler(old) {
  const like = p => { let s = 0; for (const i in p.rel) s += p.rel[i]; return s; };
  const c = living().filter(p => age(p) >= 32 && age(p) < 66 && !p.jail && !p.rec && !mine(p) && !(p.nr > year())).sort((a, b) => sc(b) - sc(a)); function sc(p) { return p.edu * .35 + p.tr.kind * 28 + p.tr.amb * 26 + Math.min(40, like(p) / 14); }
  const r = c[0]; if (!r) { S.ruler = 0; return; } S.ruler = r.id; r.job = 'ruler'; r.skill = 40; r.goal = { k: 'family', x: 'أخدم بلادي وأترك أثر' }; mem(r, 'اختارني مجلس الأهالي للحكم'); S.tl.unshift({ y: year(), x: `تولّى الحكم ${full(r)}` });
  news(`مجلس الأهالي اختار ${full(r)} ${old ? 'خلفًا لـ' + full(old) : 'لقيادة البلاد'}`, [r.id], 'law', old ? 'حاكم جديد للبلاد' : '', 'ruler');
}
const rulerWay = () => { const r = P(S.ruler); if (!r) return ''; return [r.tr.kind > .5 ? 'يميل للعفو والمساعدة' : 'حازم', r.tr.frug > .5 ? 'يحافظ على الخزينة' : 'يصرف على الناس', r.tr.amb > .5 ? 'يحب المشاريع الكبيرة' : 'يمشي بهدوء'].map(x => r.f ? x.replace('يميل', 'تميل').replace('حازم', 'حازمة').replace('يحافظ', 'تحافظ').replace('يصرف', 'تصرف').replace('يحب', 'تحب').replace('يمشي', 'تمشي') : x).join('، '); };
const LAW = ['متساهل', 'متوازن', 'صارم'];

/* ---------- الأمن: سرقة، قبض، حكم، سجن ---------- */
function crime(p) {
  const v = pick(living().filter(q => q !== p && age(q) > 20 && q.home !== p.home && q.money > 150)); if (!v) return; const amt = Math.round(Math.min(v.money * .35, 450 * px())); v.money -= amt; v.vic = today() + 14; J(v, -12); S.sec.rec++; S.sec.all++;
  const cops = workers('cop').length, police = isOpen('police'), ok = chance(police ? .5 + Math.min(.4, cops * .09) : .4); mem(v, `انسرق مني ${amt} ريال`);
  if (police) veh('cop', 'police', HOMES[house(v).s]);
  if (!ok) { p.money += amt; mem(p, 'أخذت شي مو لي، وضميري يأنّبني'); addRel(p, v, -5); news(`سرقة! ${full(v)} ${g(v, 'فقد', 'فقدت')} ${amt} ريال، والفاعل ما انعرف`, [v.id], 'crime', police ? '' : 'سرقة بالبلاد', 'crime'); return; }
  v.money += amt; p.rec = (p.rec || 0) + 1; addRel(v, p, -45); J(p, -16); const n = Object.values(S.sec), R = P(S.ruler);
  if (!isOpen('jail')) { p.money = Math.max(0, p.money - 80); mem(p, 'انكشفت، ورجّعت الفلوس وخدمت الأهالي كعقوبة'); living().forEach(q => rel(q, p) && addRel(q, p, -6)); news(`انقبض على ${full(p)} بعد سرقة ${amt} ريال. الحكم: يرجّع الفلوس ويخدم الأهالي`, [p.id, v.id], 'crime', 'انكشف السارق', 'court'); return; }
  let d = Math.round(rr(4, 9) * (.6 + S.law * .5) + (p.rec - 1) * 4); if (R && R.tr.kind > .75 && p.rec === 1) d = Math.ceil(d / 2); const fine = Math.min(p.money, 150 * px() * (S.law + 1)) | 0; p.money -= fine; S.tre += fine;
  p.jail = S.t + d * DAY; S.sec.jail++; if (p.job && p.job !== 'ruler') { p.job = null; p.skill *= .6; } p.act = null; if (p.path) { p.path = null; p.at = ''; p.hid = false; } mem(p, `انحكم علي بالسجن ${dur(d)} بسبب السرقة`);
  news(`${full(p)} ${g(p, 'سرق', 'سرقت')} ${amt} ريال من ${full(v)}. الحكم: سجن ${dur(d)} وغرامة ${fine} ريال، والفلوس رجعت لصاحبها`, [p.id, v.id], 'crime', 'الشرطة قبضت على السارق', 'court');
}
const dur = d => d < 7 ? `${Math.max(1, Math.round(d / 7 * 12))} شهور` : d < 11 ? 'سنة' : d < 18 ? 'سنتين' : `${Math.round(d / 7)} سنوات`;
function release(p) { p.jail = 0; p.tr.kind = Math.min(1, p.tr.kind + .18); p.tr.dil = Math.min(1, p.tr.dil + .1); p.joy = 12; mem(p, 'طلعت من السجن، وبأبدأ صفحة جديدة'); news(`${full(p)} ${g(p, 'أنهى مدته وطلع', 'أنهت مدتها وطلعت')} من السجن، وأهله ينتظرونه`.replace('وأهله ينتظرونه', p.f ? 'وأهلها ينتظرونها' : 'وأهله ينتظرونه'), [p.id], 'crime'); }
function veh(v, from, to) { const f = PL[from], pts = route(f.x, ry(f.r, f.x), { r: to.r, x: to.x }); pts.push([to.x, ry(to.r, to.x) - 4]); let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); S.fx.push({ k: 'veh', v, pts: pts.map(q => q.map(Math.round)), t0: S.t, L, t: S.t + L / 26 + 50 }); }

/* ---------- البنك والضريبة ---------- */
function bankWeek() {
  if (!isOpen('bank')) return; const B = S.pl.bank;
  for (const p of living()) {
    if (age(p) < 18) continue; if (p.sav) { const i = p.sav * .02; p.sav += i; }
    const keep = 500 * px(); if (mine(p)) {} else if (p.money > keep * 1.4) { const d = (p.money - keep) * .7; p.money -= d; p.sav = (p.sav || 0) + d; } else if (p.money < keep * .25 && p.sav) draw(p, keep * .5);
    if (p.loan) { const c = Math.min(p.loan, p.l0 * .16); draw(p, c); const a = Math.min(c, p.money); p.money -= a; p.loan -= a; B.till += a * .1; if (a < c) { p.loan += (c - a) * .05; J(p, -5); if (chance(.2)) mem(p, 'قسط البنك ثقيل علي هالسنة'); } if (p.loan < 5) { p.loan = 0; J(p, 14); mem(p, 'سدّدت قرض البنك كله!'); } }
    else if (p.job && !mine(p) && age(p) < 52 && liq(p) < 1500 * px() && chance(.035 + p.tr.amb * .07) && p.goal && ['house', 'biz', 'marry', 'kids'].includes(p.goal.k)) { p.l0 = p.loan = Math.round(1700 * px()); p.money += p.loan; mem(p, `أخذت قرض ${p.loan} ريال من البنك`); }
  }
}
function newYear() {
  const y = year(), n = pop(), tre = S.tre / px(), R = P(S.ruler), old = S.tax;
  S.yr.push([y, n, avgMood()]); if (S.yr.length > 90) S.yr.shift(); S.sec.rec *= .55; S.sec.fires *= .6; living().forEach(p => { if (p.vic && p.vic < today()) p.vic = 0; });
  if (tre < 9000 && S.tax < 18) S.tax += 2; else if (tre > 30000 && S.tax > 5) S.tax -= 2; if (S.tax !== old) news(`مرسوم: الضريبة على الدخل صارت ${S.tax}% ${S.tax > old ? 'لأن الخزينة تحتاج' : 'لأن الخزينة بخير'}`, R ? [R.id] : [], 'law');
  const l0 = S.law; S.law = clamp(Math.round((R ? 1.4 - R.tr.kind * 1.1 : 1) + S.sec.rec * .16), 0, 2); if (S.law !== l0) news(`القانون صار ${LAW[S.law]} مع السرقات`, R ? [R.id] : [], 'law');
  if (S.tax > 13) living().forEach(p => J(p, -3));
  // التحديث: بيوت الطين تتبدّل مع الزمن
  const mx = tierMax(); HOMES.forEach((_, s) => { const t = tierOf(s); if (OLD.includes(s) || !flats(s).length || S.wip.some(w => w.s === s)) return; if (t < Math.min(mx, 1) ? chance(.13) : t < mx && t < 3 && y > 1984 && chance(.022)) { S.slots[s] = t + 1; HOOK.built(); if (t === 0) flats(s).forEach(h => members(h.id).filter(p => age(p) > 17).forEach(p => mem(p, 'هدمنا بيت الطين وبنينا بيت إسمنتي'))); } });
  for (const k in PL) if (!PL[k].nw && S.pl[k] && !['souq', 'park', 'barn', 'farm', 'palms'].includes(k)) { const s = S.pl[k].sk || 0; if ((s === 0 && y > 1970 && chance(.16)) || (s === 1 && y > 1999 && chance(.14))) { S.pl[k].sk = s + 1; HOOK.built(); } }
  const vac = Object.keys(JOBS).reduce((s, k) => s + Math.max(0, jobMax(k) - workers(k).length), 0); let m = 0; while (m < 3 && pop() < popCap() - 6 && freeFlats() > 0 && (m === 0 ? vac > 2 || n < 45 : vac > 6 + m * 5)) { if (!newcomers()) break; m++; }
  lifeYear(); if (false) { const l = shuffle(living().filter(p => p.job && !PL[JOBS[p.job].at].pub)).slice(0, Math.ceil(n * .07)); l.forEach(p => { mem(p, 'سرّحوني من الشغل بسبب الركود'); p.job = null; J(p, -14); }); if (l.length > 2) news(`ركود اقتصادي: ${l.length} فقدوا وظائفهم هالسنة`, l.slice(0, 3).map(p => p.id), 'ev', 'سنة صعبة على السوق', 'raise'); }
  const T = TECH.find(t => t[0] <= y && !S.pr[t[1]] && (!t[4] || have(t[4]))); if (T) { S.pr[T[1]] = y; mile(T[2], T[3], T[1]); }
  if (y % 10 === 0 && y > 1960) mile(`دخلنا ${y}`, `${era()}. صرنا ${n} نسمة، و${Object.values(S.slots).filter(t => t > 1).length} مبنى متعدد الأدوار، و${workersAll()} موظف.`, 'year');
  if (y === 2026) mile('وصلنا 2026!', `من قرية طين إلى ${cityKind()} فيها ${n} نسمة. ${S.tot.b} مولود و${S.tot.w} زواج، و${S.sec.all} سرقة انكشف أغلبها. والحياة مكمّلة.`, 'sky');
}
const workersAll = () => living().filter(p => p.job).length;
const TECH = [[1961, 'radio', 'أول راديو', 'الكل متجمّع حول الصندوق اللي يتكلم.'], [1966, 'tv', 'أول تلفزيون', 'الأبيض والأسود وصل، والسهرة صارت غير.', 'power'], [1976, 'ac', 'المكيّفات وصلت', 'الصيف ما عاد يخوّف.', 'power'], [1987, 'pc', 'أول كمبيوتر', 'شاشة خضراء، وعيال المدرسة منبهرين.', 'power'], [1996, 'gsm', 'أول جوال', 'ثقيل، بس يرن بأي مكان.', 'telco'], [2009, 'smart', 'الجوالات الذكية', 'الكل راسه بالجوال، حتى بالمقهى.', 'telco'], [2019, 'ev', 'السيارات الكهربائية', 'هادية وما تحتاج بنزين.', 'roads'], [2023, 'ai', 'الذكاء الاصطناعي', 'صار يساعدهم بالدراسة والشغل.', 'net']];
const scr0 = () => S.pr.smart ? 'تصفّح الجوال' : S.pr.net ? 'الإنترنت' : S.pr.tv ? 'مشاهدة التلفزيون' : S.pr.radio ? 'سماع الراديو' : '';

/* ---------- كل يوم ---------- */
function cityDay() {
  if (today() % 7 === 0) newYear(); if (!P(S.ruler) || P(S.ruler).dead) pickRuler(P(S.ruler)); else { const r = P(S.ruler); if (age(r) > 79) { r.job = null; mem(r, 'سلّمت الأمانة'); pickRuler(r); } }
  const l = living(), R = S.ruler;
  for (const p of l) {
    if (p.dead) continue; const a = age(p); if (!p.want || chance(.2)) p.want = wantOf(p); if (a < 18) continue;
    if (!p.jail && !mine(p) && p.id !== R && a < 66) { const poor = wealth(p) < 130 * px(); if (chance(.0009 * (poor ? 6 : 1) * (1.45 - p.tr.kind) * (p.job ? 1 : 2) * (isOpen('police') ? .75 : 1.2) * (S.law === 2 ? .75 : 1) * (p.rec ? 1.4 : 1))) crime(p); }
    if (S.pr.roads && !mine(p) && !(p.sp && p.sp === S.me) && !p.car && liq(p) > 2600 * px() && chance(.06)) { const c = 1700 * px(); draw(p, c); p.money -= c; p.car = 1 + (rnd() * 6 | 0); S.pl.souq.till += c * .1; J(p, 12); mem(p, 'اشتريت سيارة!'); if (!S.pr.car) { S.pr.car = year(); mile('أول سيارة بالبلاد', `${full(p)} ${g(p, 'اشترى', 'اشترت')} سيارة، والعيال يركضون وراها.`, 'car'); } }
    if (a > 23 && !mine(p) && p.sp !== S.me && !p.jail && p.id !== R && liq(p) > 500 * px() && chance(.05) && freeFlats() > 6) { // يستقل ببيته
      const sp = p.sp && P(p.sp), mine = new Set([p.id, p.sp, ...p.kids]), rest = members(p.home).filter(q => !mine.has(q.id) && age(q) > 17);
      if (rest.some(q => age(q) > a + 15 || rest.length > 1) && (!sp || sp.home === p.home)) { const o = p.home, id = newHouse(p.f && sp ? sp.fam : p.fam); if (id) { [p, sp, ...kidsOf(p).filter(k => age(k) < 18 && k.home === o)].filter(Boolean).forEach(q => rehome(q, id)); mem(p, 'استقلّيت ببيت لحالي'); J(p, 10); } }
    }
    if (p.uni && a >= 22) { p.uni = 0; p.edu = clamp(p.edu + 12); mem(p, 'تخرّجت من الجامعة!'); J(p, 18); news(`${full(p)} ${g(p, 'تخرّج', 'تخرّجت')} من الجامعة`, [p.id], 'kids'); }
    const ks = Object.keys(p.rel); if (ks.length > 32) ks.sort((x, y) => Math.abs(p.rel[x]) - Math.abs(p.rel[y])).slice(0, ks.length - 32).forEach(k => { if (+k !== p.sp && +k !== p.love && +k !== p.eng) delete p.rel[k]; });
  }
  if (today() % 2 === 0) council();
}
function cityTick() { if (S.wip.length) { const d = S.wip.filter(w => w.t <= S.t); if (d.length) { S.wip = S.wip.filter(w => w.t > S.t); d.forEach(finishWork); } } }
const upgrade0 = upgrade;
upgrade = function () {
  upgrade0(); bustLiving();
  if (S.y0 === undefined) { S.y0 = 1960 - Math.floor(today() / 7); S.old = 1; }
  S.pr = S.pr || {}; S.slots = S.slots || {}; S.wip = S.wip || []; S.tl = S.tl || []; S.yr = S.yr || []; S.need = S.need || {}; S.tax = S.tax ?? 8; S.law = S.law ?? 1; S.sec = S.sec || { rec: 0, all: 0, jail: 0, fires: 0 }; S.tot = S.tot || { b: 0, w: 0 }; S.diff = S.diff ?? 1; S.eco = S.eco || 1; S.food = S.food || 1; S.app = S.app ?? 60;
  for (const k in PL) S.pl[k] = S.pl[k] || { till: 600, mul: 1, own: 0, prof: 0 };
  PL.hall.n = S.pr.baladia ? 'البلدية' : 'مركز القرية'; if (!S.ruler && living().length) pickRuler();
};
