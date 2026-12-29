'use strict';
/* أنت داخل البلاد: شخصية يتحكم فيها اللاعب. القرارات الكبيرة (زواج، وظيفة، بيت) ما تصير إلا منه. */
Object.assign(LBL, { idle: 'واقف', study: 'المذاكرة', meal: 'وجبة بالمقهى' });
const ME = () => { const p = S.me && P(S.me); return p && !p.dead ? p : null; };
const mine = p => p.id === S.me, manual = p => mine(p) && !S.auto;
const BACK = { farm: ['ولد مزارعين', 'بنت مزارعين', 'فلوس متوسطة وتعليم بسيط', 22, 500, 'dil'], book: ['طالب علم', 'طالبة علم', 'تعليم قوي وفلوس قليلة', 64, 150, 'amb'], trade: ['ولد تجّار', 'بنت تجّار', 'فلوس كثيرة وتعليم متوسط', 38, 1400, 'soc'] };
function createMe(name, f, back) {
  const B = BACK[back], fam = pick(FAM), home = newHouse(fam) || pick(Object.values(S.houses)).id;
  const p = person({ f: f ? 1 : 0, fam, home, age: 20, edu: B[3], money: B[4] * px() * [1.6, 1, .55][S.diff ?? 1] }); p.name = name || p.name; p.born = S.t / DAY - 20 * YEAR - 1; p.grad = 1; p.tr[B[5]] = .9; p.food = 80; p.en = 90;
  become(p); p.mem = []; mem(p, 'بديت حياتي بهالبلاد'); news(`${full(p)} ${g(p, 'وصل البلاد وسكن', 'وصلت البلاد وسكنت')} بيننا، ${g(p, 'حيّاه', 'حيّاها')} الله`, [p.id], 'kids');
  living().filter(q => q !== p).sort(() => rnd() - .5).slice(0, 5).forEach(q => link(p, q, rr(6, 16) | 0)); return p;
}
function become(p) { S.me = p.id; S.auto = 0; S.ff = 0; S.miss = 0; S.drive = 0; S.plan = false; S.prop = 0; S.gone = 0; S.watch = 0; S.q = 0; S.qo = 0; S.dil = 0; S.perf = 50; S.led = {}; S.owe = []; S.land = 0; S.dilT = S.t + 200; S.qT = S.t + 420; p.path = null; p.act = null; p.love = p.eng ? p.love : 0; wake(p); }
/* يوقف قدّام المكان */
function wake(p) { S.fishing = 0; p.act = null; p.path = null; p.arr = false; S.ff = 0; if (p.hid) { p.hid = false; p.y += 9; } p.at = zone(p); p.drv = 0; }
const inBox = (a, x, y, m = 8) => x > a[0] - m && x < a[2] + m && y > a[1] - m && y < a[3] + m;
function zone(p) { for (const k in PL) if (PL[k].a && isOpen(k) && inBox(PL[k].a, p.x, p.y)) return k; return ''; }
function nearPlace(p) {
  const hm = HOMES[house(p).s], hy = baseY(hm.r, hm.x); let b = null, bd = 78; const t = (k, x, y) => { const d = Math.hypot(p.x - x, (p.y - y) * 1.1); if (d < bd) { bd = d; b = k; } };
  t('home', hm.x, hy + 8); for (const k in PL) if (isOpen(k)) { if (PL[k].a) { if (inBox(PL[k].a, p.x, p.y, 16)) return bd < 45 ? b : k; } else t(k, PL[k].x, baseY(PL[k].r, PL[k].x) + 8); } return b;
}
/* تنفيذ فعل: الوقت يتسارع لين يخلص */
function doAct(p, k, at, dur, x = 0) {
  const s = spot(at); if (s.inn) { p.x = s.x; p.y = s.y; p.hid = true; } p.path = null; p.act = { k, x, dur, end: 0 }; p.at = at; p.arr = true; arrive(p); p.act.end = S.t + dur; S.ff = p.act.end;
}
function meStep(p, dt) { meLife(p, dt);
  if (p.path && S.then) HOOK.chase(p);
  if (p.path) { move(p, dt * (S.then ? 3.8 : 2.1)); if (!p.path) { p.hid = false; p.y += p.inn ? 9 : 0; p.at = zone(p); if (S.then) { const f = S.then; S.then = 0; HOOK.reach(f); } } return; }
  if (p.jail) { if (p.jail > S.t) { const s = spot('jail'); p.x = s.x; p.y = s.y; p.hid = true; p.at = 'jail'; p.arr = true; if (!p.act || p.act.k !== 'jail') p.act = { k: 'jail', end: p.jail }; return; } release(p); wake(p); return; }
  if (p.act && p.act.k !== 'idle' && S.t >= p.act.end) { const k = p.act.k; finish(p); wake(p); HOOK.meDone(k); return; }
  if (!p.act || p.act.k === 'idle') { p.at = zone(p); p.arr = true; p.act = { k: 'idle', end: 1e12 }; if (p.en < 3) { HOOK.meMsg('طحت من التعب، ورجّعوك لبيتك تنام'); doAct(p, 'sleep', 'h' + p.home, 420); } }
}
function meDay() { // دوام أمس
  const p = ME(); if (!p) return; const y = (dow() + 6) % 7; if (p.job && !S.auto) S.perf = clamp((S.perf ?? 50) + ((p.wk || 0) > 300 ? 2.4 : (p.wk || 0) > 100 ? .6 : 0)); if (p.job && p.job !== 'ruler' && !S.auto && y !== 6 && !p.jail && !p.sick) { if ((p.wk || 0) < 100) { S.miss = (S.miss || 0) + 1; S.perf = clamp((S.perf ?? 50) - 11); if (S.miss >= 4) { quit(p, 'بعد غياب متكرر'); S.miss = 0; HOOK.meMsg('انفصلت من شغلك بسبب الغياب'); } else HOOK.meMsg(`غبت عن دوامك أمس (${S.miss} من 4 وتنفصل)`); } else S.miss = Math.max(0, (S.miss || 0) - .5); } p.wk = 0;
}
const canWed = (p, q) => single(p) && single(q) && p.f !== q.f && !kin(p, q) && age(p) >= 20 && age(q) >= 20;
function social(p, q, kind) { // سوالف وعلاقات
  S.cd = S.cd || {}; const key = q.id + kind, wait = { talk: 45, joke: 70, praise: 90, gift: 200, like: 300, cash: 100 }[kind] || 60; if (S.cd[key] > S.t) return [0, 'خلّها بعد شوي، توّك مسوّيها']; S.cd[key] = S.t + wait; for (const k in S.cd) if (S.cd[k] < S.t) delete S.cd[k];
  let c = 0; for (const k in TR) c += Math.abs(p.tr[k] - q.tr[k]); c = 1 - c / 6; let d = 0, say = '';
  if (kind === 'talk') { d = chance(.07) ? -3 : 3 + c * 6; say = d < 0 ? pick(TALK.mad) : pick(age(q) < 14 ? TALK.kid : TALK.hi.concat(TALK.fun)); }
  if (kind === 'joke') { d = chance(.3 + q.tr.soc * .5) ? 9 : -4; say = d > 0 ? 'هههههه' : 'ما ضحكتني'; }
  if (kind === 'praise') { d = chance(.4 + q.tr.kind * .5) ? 8 : 1; say = d > 2 ? g(q, 'الله يسعدك', 'الله يسعدك') : 'طيب'; }
  if (kind === 'teach') { d = 5; q.edu = clamp(q.edu + 1.6); p.en = clamp(p.en - 4); say = 'فهمتها!'; }
  if (kind === 'play') { d = 8; q.fu = clamp(q.fu + 25); p.fu = clamp(p.fu + 8); say = 'مرة ثانية!'; }
  if (kind === 'gift') { p.gifts--; d = 17 + q.tr.rom * 6; say = 'هدية؟ لي أنا؟'; mem(q, `${p.name} ${g(p, 'عطاني', 'عطتني')} هدية`); J(q, 8); }
  if (kind === 'like') { if (rel(q, p) > 28 + (1 - q.tr.rom) * 18) { q.love = p.id; p.love = q.id; d = 12; say = 'وأنا بعد أرتاح لك'; mem(p, `صارحت ${q.name} بإعجابي، وطلع متبادل`); mem(q, `${p.name} ${g(p, 'صارحني', 'صارحتني')} بإعجابه`.replace('بإعجابه', p.f ? 'بإعجابها' : 'بإعجابه')); } else { d = -5; say = 'خلّنا نعرف بعض أكثر'; } }
  addRel(q, p, d); addRel(p, q, d); p.so = clamp(p.so + 9); q.so = clamp(q.so + 9); p.fu = clamp(p.fu + 3); return [d, say];
}
function buyHome(p, c) { const old = p.home, sp = p.sp && P(p.sp), id = newHouse(p.f && sp ? sp.fam : p.fam); if (!id) return 0; draw(p, c); p.money -= c; S.tre += c * .5; [p, sp, ...kidsOf(p).filter(k => age(k) < 18 && k.home === old)].filter(q => q && !q.jail).forEach(q => rehome(q, id)); wake(p); p.hid = false; mem(p, 'اشتريت بيتي'); J(p, 20); return id; }
const fans = p => living().filter(q => rel(q, p) > 30).length, fansNeed = () => Math.min(28, 8 + pop() * .09 | 0);
