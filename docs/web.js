'use strict';
/* نسخة الويب: الحفظ في المتصفح، وتشتغل بدون نت بعد أول فتحة */
window.NATIVE = { load: async () => { try { const o = JSON.parse(localStorage.getItem('qaryat-alhayat-v1')); return o && o.S ? o : null; } catch { return null; } }, save() {} };
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
