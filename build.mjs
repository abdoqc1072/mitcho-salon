// بيجمع src/ في ملف واحد: index.html  |  التشغيل: node build.mjs
import {readFileSync as r, writeFileSync} from 'node:fs';
const t=f=>r(new URL(f,import.meta.url),'utf8'), b=f=>r(new URL(f,import.meta.url)).toString('base64');
const put=(s,a,v)=>{if(!s.includes(a))throw new Error('missing marker '+a);return s.replace(a,()=>v)};
const ranges={arabic:'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'};
const font=Object.entries(ranges).map(([n,u])=>`@font-face{font-family:Cairo;font-weight:200 1000;font-display:swap;src:url(data:font/woff2;base64,${b(`src/assets/cairo-${n}-wght-normal.woff2`)}) format('woff2');unicode-range:${u}}`).join('');
let js=['core','seed','ui','sync','views-daily','views-admin','portals','i18n'].map(f=>t(`src/${f}.js`)).join('\n');
js=put(js,'/*DICT*/{}/*END*/',JSON.stringify(JSON.parse(t('src/en.json'))));
js=put(js,'/*DRE*/[]/*END*/',t('src/en-patterns.js').trim());
js=put(js,"'use strict';",`'use strict';\nconst LOGO='data:image/jpeg;base64,${b('src/assets/logo.jpg')}';\nconst GS=${JSON.stringify(t('apps-script/Code.gs')).replaceAll('</','<\\/')};\n`);
const icons=t('src/assets/icons.svg'), have=new Set([...icons.matchAll(/id="i-([a-z0-9-]+)"/g)].map(m=>m[1]));
for(const [,n] of js.matchAll(/\bic\('([a-z0-9-]+)'\)/g)) if(!have.has(n)) throw new Error('missing icon '+n);
const html=`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#26252a">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>Mitcho Hair Stylist | نظام إدارة الفروع والصالون</title>
<style>${font}
${t('src/app.css')}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${icons.trim()}</svg>
<div id="app"></div>
<div id="mb"><div id="mc" role="dialog" aria-modal="true" tabindex="-1"></div></div>
<div id="toast" role="status" aria-live="polite"></div>
<div id="pr"></div>
<script>
${js}
</script>
</body>
</html>`;
writeFileSync(new URL('index.html',import.meta.url),html);
console.log('index.html', Math.round(Buffer.byteLength(html)/1024)+' KB');
