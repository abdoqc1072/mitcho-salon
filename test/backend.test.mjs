// اختبار كود الشيت على محاكي بسيط لخدمات Google
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';import {randomUUID} from 'node:crypto';
const KEY='k'.repeat(28), src=readFileSync(new URL('../apps-script/Code.gs',import.meta.url),'utf8');
function backend(key=KEY){
  const sheets={},cache={};
  const mk=()=>{const d=[];return{getLastRow:()=>d.length,clearContents(){d.length=0},getRange:(r,c,h,w)=>({getValues:()=>d.slice(r-1,r-1+h).map(x=>x.slice(c-1,c-1+w)),setNumberFormat(){},setValues(v){v.forEach((x,i)=>d[r-1+i]=x)}})}};
  const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>sheets[n]=mk()};
  const ctx=vm.createContext({SpreadsheetApp:{openById:()=>ss},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},ContentService:{MimeType:{},createTextOutput:t=>({setMimeType:()=>t})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v}})},
    Utilities:{getUuid:randomUUID,formatDate:(d,tz,f)=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return f.replace('yyyy',p.year).replace('MM',p.month).replace('dd',p.day).replace('HH',p.hour).replace('mm',p.minute)}}});
  vm.runInContext(src.replace('__SHEET__','x').replace("'__KEY__'",`'${key}'`),ctx);
  return b=>{ctx.E={postData:{contents:JSON.stringify(b)}};return JSON.parse(vm.runInContext('doPost(E)',ctx))}}
const seed=[['settings','main',{id:'main',shopName:'T'}],['branches','br1',{id:'br1',name:'B',open:'12:00',close:'00:00'}],['services','s1',{id:'s1',name:'S',price:100,duration:30}],['barbers','b2',{id:'b2',name:'Y',branchId:'br1',role:'x',bookable:true,pin:'2222',pass:'h$h',salary:9}]].map(([c,id,j])=>({c,id,j}));
const day=new Date(Date.now()+2*864e5).toISOString().slice(0,10), apt=(time,o={})=>({action:'book',apt:{branchId:'br1',serviceId:'s1',barberId:'b2',date:day,time,customer:'A',phone:'01012345678',...o}});
const ready=()=>{const c=backend();c({action:'sync',key:KEY,rev:0,changes:seed});return c};
test('المفتاح مطلوب، والقالب من غير مفتاح مقفول',()=>{assert.equal(ready()({action:'sync',key:'no',rev:0}).ok,false);assert.equal(backend('__KEY__')({action:'sync',key:'__KEY__',rev:0}).ok,false)});
test('جهاز جديد يستلم كل البيانات',()=>assert.equal(ready()({action:'sync',key:KEY,rev:0,changes:[]}).rows.length,4));
test('البيانات العامة من غير أسرار',()=>assert.doesNotMatch(JSON.stringify(ready()({action:'catalog'})),/"(pin|pass|salary)"/));
test('الحجز: تعارض ومواعيد مقفولة',()=>{const c=ready();assert.equal(c(apt('15:00')).code,'W-101');assert.equal(c(apt('15:15')).error,'taken');assert.equal(c(apt('06:00')).ok,false);assert.equal(c(apt('16:00',{phone:'1'})).ok,false)});
test('الحضور: PIN وقفل بعد 5 محاولات',()=>{const c=ready(),p=(pin,dir='in')=>c({action:'punch',staffId:'b2',pin,dir});assert.ok(p('2222').time);assert.equal(p('2222').error,'already in');for(let i=0;i<5;i++)p('0');assert.equal(p('2222','out').error,'locked')});
