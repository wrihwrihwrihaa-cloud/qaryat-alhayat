// ينسخ الخطوط داخل التطبيق عشان يشتغل بدون نت
import { cpSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const F = [['tajawal', [400, 500, 700, 800]], ['lalezar', [400]]];
let css = '';
for (const [name, weights] of F) {
  const src = `node_modules/@fontsource/${name}`;
  mkdirSync(`www/fonts/${name}/files`, { recursive: true });
  for (const w of weights) {
    const c = `${src}/${w}.css`;
    if (!existsSync(c)) throw new Error('missing font css: ' + c);
    const text = readFileSync(c, 'utf8');
    for (const m of text.matchAll(/\.\/files\/([\w.-]+)/g)) cpSync(`${src}/files/${m[1]}`, `www/fonts/${name}/files/${m[1]}`);
    css += text.replaceAll('./files/', `./${name}/files/`) + '\n';
  }
}
writeFileSync('www/fonts/fonts.css', css);
console.log('fonts ready');
