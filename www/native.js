'use strict';
/* جسر التطبيق: حفظ داخل الآيفون، اهتزاز، تذكير يومي. يشتغل في المتصفح كمان بدون هذه المزايا. */
window.NATIVE = (() => {
  const KEY = 'qaryat-alhayat-v1', RK = 'qaryat-rem', plug = n => (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins[n]) || null;
  const parse = s => { try { const o = JSON.parse(s); return o && o.S ? o : null; } catch { return null; } }; let last = 0, on = false; try { on = localStorage.getItem(RK) === '1'; } catch {}
  const buzz = k => { const H = plug('Haptics'); if (!H) return; const p = ['win', 'joy', 'coin'].includes(k) ? H.notification({ type: 'SUCCESS' }) : ['alarm', 'miss', 'sad'].includes(k) ? H.notification({ type: 'WARNING' }) : k === 'hit' || k === 'splash' ? H.impact({ style: 'MEDIUM' }) : k === 'click' ? H.impact({ style: 'LIGHT' }) : null; if (p && p.catch) p.catch(() => {}); };
  addEventListener('DOMContentLoaded', () => { const play = SND.play; SND.play = k => { play(k); buzz(k); }; });
  return {
    async load() { // يرجّع أحدث نسخة بين مخزن التطبيق والمتصفح
      let a = null, b = null; try { b = parse(localStorage.getItem(KEY)); } catch {} const Q = plug('Preferences');
      if (Q) try { a = parse((await Promise.race([Q.get({ key: KEY }), new Promise((_, r) => setTimeout(r, 4000))])).value); } catch {}
      return a && (!b || (a.at || 0) >= (b.at || 0)) ? a : b;
    },
    save(j, now) { const Q = plug('Preferences'); if (!Q || (!now && Date.now() - last < 30000)) return; last = Date.now(); Q.set({ key: KEY, value: j }).catch(() => {}); },
    rem: () => on,
    async toggleRem() {
      const N = plug('LocalNotifications'); if (!N) return 'التذكير يشتغل داخل التطبيق بس';
      try {
        if (on) { await N.cancel({ notifications: [{ id: 1 }] }); on = false; } else {
          const r = await N.requestPermissions(); if (r.display !== 'granted') return 'ما انعطى إذن الإشعارات، فعّله من إعدادات الآيفون';
          await N.schedule({ notifications: [{ id: 1, title: 'قرية الحياة', body: 'أهل قريتك ينتظرونك، شف وش صار معهم', schedule: { on: { hour: 20, minute: 0 }, allowWhileIdle: true } }] }); on = true;
        } try { localStorage.setItem(RK, on ? '1' : '0'); } catch {} return on ? 'بنذكّرك كل يوم الساعة 8 مساءً' : 'ألغينا التذكير';
      } catch { return 'ما ضبط التذكير، جرّب مرة ثانية'; }
    }
  };
})();
