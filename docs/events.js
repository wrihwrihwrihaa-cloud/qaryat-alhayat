'use strict';
/* أحداث القرية: بعضها خبر يطلع ببطاقة، وبعضها قرار ينتظر اللاعب. النتائج تأثر فعليًا على الفلوس والمزاج والعلاقات. */
const J = (p, n) => { p.joy = clamp(p.joy + n, -30, 25); };
const allJ = n => living().forEach(p => J(p, n));
const adults = () => living().filter(p => age(p) > 17);
const rally = (r, x, th, mins = 90) => { S.rally = { r, x, t: S.t + mins, th }; living().forEach(p => { if (age(p) > 13 && !p.sick && p.arr && !manual(p) && !p.path && p.act && (p.act.k !== 'sleep' || chance(.5)) && chance(.75)) p.act = null; }); };
const fx = (k, mins, o = {}) => S.fx.push({ k, t: S.t + mins, ...o });
const hx = h => HOMES[S.houses[h].s];
const bond = (l, n) => l.forEach((a, i) => l.slice(i + 1).forEach(b => { addRel(a, b, n); addRel(b, a, n); }));
const each = (ids, f) => ids.map(P).filter(p => p && !p.dead).forEach(f);

/* make: يجهّز الحدث أو يرجع null. c: [النص، التكلفة من الصندوق، التنفيذ ← يرجع النتيجة] */
const EV = {
  fire: { t: 'حريق!', w: 1, make() { const h = pick(Object.values(S.houses)), m = members(h.id).filter(p => age(p) > 17); if (!m.length) return null; fx('fire', 100, { h: h.id }); S.sec.fires++; if (isOpen('fire')) veh('fire', 'fire', HOMES[h.s]); return { h: h.id, ids: m.slice(0, 2).map(p => p.id), x: `شبّت النار في بيت ${h.fam}، والدخان واصل للسوق. وش نسوي؟` }; },
    c: [['نطفّيها بسرعة', 0, d => { const q = hx(d.h); rally(q.r, q.x, 'بيت جارنا يحترق، لازم أفزع!'); bond(adults().filter(() => chance(.35)).slice(0, 10), 5); if (chance(isOpen('fire') ? .97 : .7)) { each(d.ids, p => { J(p, 10); mem(p, 'احترق بيتنا والقرية كلها فزعت لنا'); }); return 'هبّوا كلهم بالماء وطفّوها قبل ما تأكل البيت. القرية قرّبت من بعض.'; } const h = S.houses[d.h]; h.lvl = Math.max(1, h.lvl - 1); h.pan *= .3; HOOK.built(); each(d.ids, p => { J(p, -8); mem(p, 'النار أكلت نص بيتنا، بس الناس وقفت معنا'); }); return 'طفّوها، بس النار أكلت المؤونة وجزء من البيت. الحمد لله على سلامة أهله.'; }],
      ['عوّضهم من الصندوق', 1500, d => { each(d.ids, p => { J(p, 14); p.money += 500; mem(p, 'القرية عوّضتنا بعد الحريق'); }); allJ(2); return 'الصندوق رمّم البيت وعوّض أهله. الناس حسّت إن وراها سند.'; }],
      ['يدبّرون أمرهم', 0, d => { const h = S.houses[d.h]; h.lvl = 1; h.pan *= .2; HOOK.built(); each(d.ids, p => { p.money *= .6; J(p, -24); mem(p, 'احترق بيتنا وما وقف معنا أحد'); }); allJ(-4); return 'خسروا كثير، والقرية تتكلم: ليش ما ساعدناهم؟'; }]] },
  flood: { t: 'سيل الوادي', w: .8, make() { S.sky = 'مطر'; fx('flood', 1300); return { ids: workersAt('farm').slice(0, 2), x: 'الوادي ارتفع بسرعة، والماء يقرّب من المزرعة والنخيل.' }; },
    c: [['ابنوا ساتر ترابي', 1200, d => { rally(3, 700, 'السيل جاي، نبني الساتر!'); S.pl.farm.till += 500; allJ(3); return 'الساتر صدّ السيل، والأرض ارتوت. موسم الزرع بيكون قوي.'; }],
      ['فزعة وننقل المحصول', 0, d => { rally(3, 620, 'لازم ننقذ المحصول!'); if (chance(.55)) { bond(adults().slice(0, 9), 4); return 'لحقوا على أغلب المحصول، وضحكوا على ثيابهم المليانة طين.'; } S.pl.farm.till -= 600; workersAt('farm').forEach(i => J(P(i), -10)); return 'لحقوا على شوي، والباقي أخذه الماء. المزرعة خسرت 600 ريال.'; }],
      ['نستنّى يمر', 0, () => { S.pl.farm.till -= 1100; S.pl.palms.till -= 500; allJ(-3); return 'غرق المحصول، والمزرعة والنخيل خسروا 1600 ريال.'; }]] },
  flu: { t: 'زكام منتشر', w: 1, make() { const l = living().filter(p => !p.sick && chance(.28)); if (l.length < 4) return null; l.forEach(p => { p.sick = 1; p.hp = clamp(p.hp - 8, 10); mem(p, 'صادني الزكام اللي بالقرية'); }); return { ids: l.slice(0, 3).map(p => p.id), all: l.map(p => p.id), x: `${l.length} من الأهالي تعبوا بيوم واحد، والمستوصف زحمة.` }; },
    c: [['اشترِ أدوية للكل', 1000, d => { each(d.all, p => { p.sick = 0; p.hp = clamp(p.hp + 15); }); allJ(3); return 'وصلت الأدوية وتعافى الكل خلال يوم.'; }],
      ['الكل يرتاح ببيته', 0, d => { each(d.all, p => { if (chance(.55)) p.sick = 0; }); living().forEach(p => { p.so = clamp(p.so - 15); }); return 'خفّ الزكام شوي شوي، بس الناس طفشت من القعدة.'; }]] },
  raise: { t: 'العمال يبون زيادة', w: 1.1, make() { const k = pick(['farm', 'bakery', 'workshop', 'tailor', 'souq', 'cafe', 'shop', 'barn']), l = workersAt(k); if (l.length < 2) return null; return { at: k, ids: l.slice(0, 3), x: `عمال ${PL[k].n} وقفوا عند مركز القرية: «الشغل زاد والراتب ما كفّى».` }; },
    c: [['زيدوا رواتبهم 12%', 600, d => { S.pl[d.at].mul = Math.min(1.6, S.pl[d.at].mul + .12); workersAt(d.at).forEach(i => { J(P(i), 16); mem(P(i), 'زادوا رواتبنا!'); }); return 'رجعوا لشغلهم مبسوطين، والأجور ارتفعت.'; }],
      ['مكافأة مرة وحدة', 300, d => { workersAt(d.at).forEach(i => { P(i).money += 100; J(P(i), 6); }); return 'كل واحد أخذ 100 ريال، وهدت الأمور للحين.'; }],
      ['ما نقدر الحين', 0, d => { const l = workersAt(d.at).map(P); l.forEach(p => J(p, -15)); const q = l.sort((a, b) => a.tr.dil - b.tr.dil)[0]; if (q && chance(.45)) { const n = full(q); quit(q, 'زعلًا على الراتب'); return `زعلوا، و${n} ${g(q, 'ترك', 'تركت')} الشغل.`; } return 'رجعوا لشغلهم وهم زعلانين.'; }]] },
  feud: { t: 'خلاف بين جارين', w: 1.1, make() { const a = pick(adults()), b = pick(adults().filter(q => q.home !== a.home && !kin(a, q) && q.id !== a.eng)); if (!b) return null; addRel(a, b, -30); addRel(b, a, -30); return { ids: [a.id, b.id], x: `${full(a)} و${full(b)} تخاصموا على ${pick(['حدود الأرض', 'دين قديم', 'كلمة انقالت بالمقهى', 'غنمة دخلت الحوش'])}، والكل ينتظر حكمك.` }; },
    c: [['اعزمهم على صلح', 100, d => { const [a, b] = d.ids.map(P); if (chance(.7)) { addRel(a, b, 45); addRel(b, a, 45); return 'تصافحوا على فنجال قهوة، ورجعت المياه لمجاريها.'; } return 'حضروا وسكتوا طول الجلسة. يمكن الوقت يحلّها.'; }], ['الحق مع الأول', 0, d => side(d, 0)], ['الحق مع الثاني', 0, d => side(d, 1)]] },
  grant: { t: 'منحة دراسية', w: 1, make() { const l = living().filter(p => age(p) >= 12 && age(p) < 25 && p.edu < 80).sort((a, b) => b.tr.dil + b.tr.amb - a.tr.dil - a.tr.amb); if (!l[0]) return null; return { ids: [l[0].id], x: `المعلّم يقول إن ${full(l[0])} (${age(l[0])} سنة) ${g(l[0], 'موهوب ويستاهل', 'موهوبة وتستاهل')} دورة متقدمة.` }; },
    c: [['ادفعوا له الدورة', 700, d => { const p = P(d.ids[0]); p.edu = clamp(p.edu + 30); J(p, 20); mem(p, 'القرية آمنت فيني ودفعت لي دورة'); return `${p.name} ${g(p, 'رجع', 'رجعت')} بشهادة، ${g(p, 'وتعليمه', 'وتعليمها')} صار ${Math.round(p.edu)} من 100.`; }], ['الصندوق ما يتحمّل', 0, d => { J(P(d.ids[0]), -10); return `${P(d.ids[0]).name} ${g(P(d.ids[0]), 'قال: ما عليه، بأتعلم لحالي', 'قالت: ما عليه، بأتعلم لحالي')}.`; }]] },
  trade: { t: 'قافلة تجّار وصلت', w: 1, make() { fx('camel', 900); return { ids: workersAt('souq').slice(0, 1), x: 'قافلة وصلت السوق وتعرض شراكة: ندفع 1500 ريال الحين، ويمكن ترجع أضعاف.' }; },
    c: [['نشارك معهم', 1500, () => { if (chance(.62)) { const n = 2500 + rnd() * 2500 | 0; S.tre += n; allJ(4); return `ربحت القافلة! رجع للصندوق ${n.toLocaleString('en')} ريال.`; } allJ(-3); return 'القافلة تعطّلت بالطريق وراحت الفلوس. نصيب.'; }], ['بس نستضيفهم', 200, () => { living().forEach(p => { p.fu = clamp(p.fu + 25); }); S.pl.souq.till += 300; return 'سهرة وسوالف مع الضيوف، والسوق تحرّك.'; }], ['شكرًا، مو الحين', 0, () => 'كمّلت القافلة طريقها.']] },
  mahr: { t: 'المهر متعثّر', w: 1.4, make() { const w = S.wed.find(w => w.d >= today() && P(w.a) && P(w.a).money < 700); if (!w) return null; return { ids: [w.a, w.b], x: `عرس ${P(w.a).name} و${P(w.b).name} قرّب، والعريس ناقصه مبلغ.` }; },
    c: [['ساعدوه بـ800', 800, d => { P(d.ids[0]).money += 800; each(d.ids, p => { J(p, 18); mem(p, 'القرية ساعدتنا بالعرس'); }); return 'فرحوا فرحة كبيرة، والعرس بيكون أحلى.'; }], ['قطّة من الأهالي', 0, d => { let s = 0; adults().forEach(p => { if (p.money > 300 && p.tr.kind > .4 && !d.ids.includes(p.id)) { p.money -= 30; s += 30; addRel(P(d.ids[0]), p, 6); } }); P(d.ids[0]).money += s; return `كل واحد دفع اللي يقدر عليه، وجمعوا ${s} ريال.`; }], ['عرس بسيط يكفي', 0, d => { each(d.ids, p => J(p, -4)); return 'قالوا: المهم نكون سوا.'; }]] },
  lost: { t: 'طفل ضايع!', w: .9, make() { const l = living().filter(p => age(p) >= 4 && age(p) < 11); if (!l.length) return null; const k = pick(l); return { ids: [k.id, k.mom].filter(i => i && P(i) && !P(i).dead), x: `${full(k)} (${age(k)} سنوات) ما ${g(k, 'رجع', 'رجعت')} للبيت، وأهله خايفين.` }; },
    c: [['فزعة ندوّر بالنخيل', 0, d => { rally(3, 1300, 'ندوّر بين النخيل!'); each(d.ids, p => J(p, 8)); bond(adults().slice(0, 8), 3); return `${g(P(d.ids[0]), 'لقوه نايم', 'لقوها نايمة')} تحت نخلة وبجنبه خروف. الحمد لله.`.replace('بجنبه', P(d.ids[0]).f ? 'بجنبها' : 'بجنبه'); }], ['نسأل بالسوق والمقهى', 0, d => { each(d.ids, p => J(p, 5)); return `${g(P(d.ids[0]), 'كان جالس يسمع سوالف الشيبان بالمقهى', 'كانت جالسة تسمع السوالف بالمقهى')} ولا حسّ بالوقت.`.replace('حسّ', P(d.ids[0]).f ? 'حسّت' : 'حسّ'); }]] },
  gold: { t: 'لقية بالمزرعة!', w: .7, make() { const i = workersAt('farm')[0] || workersAt('palms')[0]; if (!i) return null; return { ids: [i], x: `${full(P(i))} ${g(P(i), 'لقى', 'لقت')} جرّة نقود قديمة تحت التراب، قيمتها كبيرة.` }; },
    c: [['حلال على اللي لقاها', 0, d => { const p = P(d.ids[0]); p.money += 2000; J(p, 25); mem(p, 'لقيت جرّة نقود وصارت لي!'); adults().filter(q => q !== p && q.tr.kind < .35).forEach(q => addRel(q, p, -8)); return `${p.name} ${g(p, 'ما نام', 'ما نامت')} من الفرحة، وفيه ناس غارت.`; }], ['نصها للقرية', 0, d => { const p = P(d.ids[0]); p.money += 1000; S.tre += 1000; J(p, 10); return 'قسمة عادلة، والصندوق زاد 1000 ريال.'; }]] },
  match: { t: 'مباراة ضد القرية الثانية', w: .9, make() { const l = living().filter(p => !p.f && age(p) > 14 && age(p) < 40).slice(0, 3); if (l.length < 2) return null; const a = rnd() * 4 | 0, b = rnd() * 4 | 0; allJ(a > b ? 9 : a < b ? -4 : 2); l.forEach(p => mem(p, a > b ? 'فزنا بالمباراة!' : 'لعبنا ضد القرية الثانية')); return { ids: l.map(p => p.id), x: a > b ? `فزنا ${a}-${b}! و${l[0].name} سجّل هدف الفوز.` : a < b ? `خسرنا ${b}-${a}. ${l[0].name} يقول: الجاية لنا.` : `تعادل ${a}-${b}، والكل تعشّى سوا.` }; } },
  dates: { t: 'موسم تمر ما صار مثله', w: .8, make() { const l = workersAt('palms'); if (!l.length) return null; S.pl.palms.till += 1200; l.forEach(i => { P(i).money += 150; J(P(i), 14); mem(P(i), 'موسم التمر هالسنة خير وبركة'); }); return { ids: l.slice(0, 3), x: 'النخل محمّل، وكل نخّال أخذ مكافأة 150 ريال.' }; } },
  poem: { t: 'أمسية شعر بالمقهى', w: .7, make() { const p = adults().find(q => q.hob === 'الشعر') || pick(adults()); living().forEach(q => { q.fu = clamp(q.fu + 12); if (q !== p) addRel(q, p, 5); }); J(p, 15); mem(p, 'ألقيت قصيدة والكل صفّق'); return { ids: [p.id], x: `${full(p)} ${g(p, 'ألقى قصيدة', 'ألقت قصيدة')} خلّت المقهى كله يصفّق.` }; } },
  theft: { t: 'نقص بصندوق البقالة', w: .8, make() { const l = workersAt('shop'); if (!l.length) return null; S.pl.shop.till -= 250; return { ids: [l[0]], x: 'نقص 250 ريال من البقالة، وفيه شخص محتاج لمّح إنه أخذها.' }; },
    c: [['نستر عليه ونساعده', 300, () => { const q = adults().sort((a, b) => a.money - b.money)[0]; q.money += 300; J(q, 12); mem(q, 'سترت علي القرية وساعدتني، ما أنساها'); return 'رجّع المبلغ لحاله بعد يومين واعتذر.'; }], ['نحط مراقبة بالسوق', 400, () => { allJ(-2); return 'ما تكررت، بس بعض الناس تضايقت من المراقبة.'; }], ['نتجاهل الموضوع', 0, () => { S.pl.shop.till -= 200; allJ(-1); return 'تكررت مرة ثانية، والبقّال معصّب.'; }]] }
};
function workersAt(k) { return living().filter(p => p.job && JOBS[p.job].at === k).map(p => p.id); }
function side(d, i) { const a = P(d.ids[i]), b = P(d.ids[1 - i]); J(a, 10); J(b, -14); addRel(b, a, -15); mem(b, 'حكموا علي وأنا أشوف الحق معي'); return `${a.name} ${g(a, 'ارتاح', 'ارتاحت')} للحكم، و${b.name} ${g(b, 'طلع زعلان', 'طلعت زعلانة')}.`; }

function fireEvent(force) {
  const ks = force ? [force] : Object.keys(EV).filter(k => !(S.evs || []).includes(k)).sort((a, b) => rnd() / EV[a].w - rnd() / EV[b].w);
  for (const k of ks) {
    const d = EV[k].make(); if (!d) continue; d.k = k; S.evs = [k, ...(S.evs || [])].slice(0, 6); news(`${EV[k].t.replace(/!$/, '')}: ${d.x}`, d.ids, 'ev');
    if (EV[k].c) { S.ev = d; HOOK.ask(d); } else HOOK.card({ k, t: EV[k].t, x: d.x, ids: d.ids }); return true;
  } return false;
}
function choose(i) {
  const d = S.ev; if (!d) return ''; S.ev = null; const c = EV[d.k].c[i]; S.tre -= costOf(c); S.lastC = c[0]; let r; d.ids = d.ids.filter(id => P(id) && !P(id).dead);
  if (!d.ids.length && !['flood', 'trade'].includes(d.k)) return 'فات الأوان.';
  r = WD(c[2](d)); news(`القرار «${c[0]}»: ${r}`, d.ids, 'ev'); return r;
}
const costOf = c => c[1] ? money(c[1]) : 0;
// لو الخزينة ما تكفي لأي خيار، يبقى الأرخص متاح عشان ما يعلق الحدث
const canPick = (c, i) => costOf(c[i]) <= Math.max(S.tre, Math.min(...c.map(costOf)));
const autoPick = () => { const c = EV[S.ev.k].c, R = P(S.ruler), o = c.map((x, i) => i).filter(i => canPick(c, i)); return choose(chance(R ? .35 + R.tr.kind * .6 : .6) ? o[0] : pick(o)); };
function evTick() {
  if (S.fx.length) S.fx = S.fx.filter(f => f.t > S.t && (!f.h || S.houses[f.h]));
  if (S.ev) return; if (HOOK.busy()) { S.evT = Math.max(S.evT, S.t + 15); return; } const h = hour(); if (S.t >= S.evT && h > 8.5 && h < 21) { S.evT = S.t + rr(.8, 1.7) * DAY * HOOK.gap(); fireEvent(); }
}
let upgrade = function () { S.fx = S.fx || []; if (S.evT === undefined) S.evT = S.t + 50; S.unread = S.unread || 0; };

/* ---------- الظروف المادية والعاطفية ---------- */
function moneyOf(p) {
  const kid = age(p) < 18, l = members(p.home), sum = l.reduce((s, q) => s + wealth(q), 0), v0 = kid ? sum / Math.max(1, l.filter(q => age(q) > 17).length) : p.sp && P(p.sp) ? Math.max(wealth(p), (wealth(p) + wealth(P(p.sp))) / 2) : wealth(p), v = v0 / px();
  const c = v >= 4000 ? ['ثري', 5] : v >= 1800 ? [g(p, 'مرتاح', 'مرتاحة'), 4] : v >= 600 ? ['مستور', 3] : v >= 120 ? ['على قدّه', 2] : [g(p, 'محتاج', 'محتاجة'), 1]; if (c[1] === 2 && p.f) c[0] = 'على قدّها';
  return { w: c[0], n: c[1], sum, kid, why: kid ? 'على مصروف أهله'.replace('أهله', p.f ? 'أهلها' : 'أهله') : p.jail ? 'بالسجن، بدون دخل' : p.uni ? 'طالب جامعي'.replace('طالب جامعي', g(p, 'طالب جامعي', 'طالبة جامعية')) : p.job ? `${wage(p)} ريال باليوم` : age(p) > 61 ? `تقاعد ${wage(p)} ريال باليوم` : 'بدون دخل' };
}
function heartOf(p) {
  const a = age(p), n = i => P(i).name; let w, c = 'n';
  if (p.sp && P(p.sp)) { const r = rel(p, P(p.sp)); w = r > 65 ? [`${g(p, 'سعيد', 'سعيدة')} مع ${n(p.sp)}`, 'g'] : r > 30 ? [`${g(p, 'مستقر', 'مستقرة')} مع ${n(p.sp)}`, 'n'] : [`العلاقة متوترة مع ${n(p.sp)}`, 'b']; [w, c] = w; }
  else if (p.eng && P(p.eng)) { w = `${g(p, 'خاطب', 'مخطوبة لـ')}${g(p, ' ', '')}${n(p.eng)}`; c = 'g'; }
  else if (a < 18) { const b = Object.values(p.rel).filter(v => v > 25).length; w = b > 4 ? 'محبوب بين الناس' : b > 1 ? 'مع أهله وربعه' : 'يحتاج أصدقاء'; if (p.f) w = b > 4 ? 'محبوبة بين الناس' : b > 1 ? 'مع أهلها وصديقاتها' : 'تحتاج صديقات'; c = b > 4 ? 'g' : b > 1 ? 'n' : 'b'; }
  else if (p.love && P(p.love) && !P(p.love).dead && single(p)) { w = `${g(p, 'قلبه مايل', 'قلبها مايل')} لـ${n(p.love)}`; c = 'l'; }
  else w = p.wid ? g(p, 'أرمل', 'أرملة') : p.div ? g(p, 'منفصل', 'منفصلة') : g(p, 'أعزب', 'عزباء');
  const m = mood(p), md = m > 80 ? g(p, 'مبسوط جدًا', 'مبسوطة جدًا') : m > 60 ? g(p, 'مرتاح', 'مرتاحة') : m > 42 ? g(p, 'عادي', 'عادية') : m > 26 ? g(p, 'متضايق', 'متضايقة') : g(p, 'تعبان نفسيًا', 'تعبانة نفسيًا');
  const why = p.joy < -10 ? (p.mem[0] ? p.mem[0].x : '') : p.sick ? 'مريض'.replace('مريض', g(p, 'مريض', 'مريضة')) : p.so < 25 ? 'يحس بالوحدة'.replace('يحس', g(p, 'يحس', 'تحس')) : p.fu < 25 ? g(p, 'طفشان', 'طفشانة') : p.en < 20 ? g(p, 'مرهق', 'مرهقة') : p.food < 20 ? g(p, 'جوعان', 'جوعانة') : '';
  return { w, c, m, md, why };
}
