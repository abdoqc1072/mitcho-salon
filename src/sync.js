// ---------- المزامنة ----------
let SY={url:'',key:'',rev:0,base:{},dev:'',st:'',err:''};
try{Object.assign(SY,JSON.parse(localStorage.getItem(SYNCK)||'{}'))}catch(e){}
const saveSY=()=>{const{st,err,...r}=SY;try{localStorage.setItem(SYNCK,JSON.stringify(r))}catch(e){}};
const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v);
const setRec=()=>{const{lang,lastBackup,sheetsWebhookUrl,...r}=S.settings;return{id:'main',...r}};
const rowsOf=c=>c==='settings'?[setRec()]:S[c];
function diff(){const out=[];[...COLS,'settings'].forEach(c=>{const b=SY.base[c]||{},seen={};rowsOf(c).forEach(o=>{seen[o.id]=1;const h=h53(canon(o));if(b[o.id]!==h)out.push({c,id:String(o.id),j:o,h})});if(c!=='log'||SY.wipeLog)Object.keys(b).forEach(id=>{if(!seen[id])out.push({c,id,j:null})})});return out}
const mark=(c,id,h)=>{const b=SY.base[c]=SY.base[c]||{};h?b[id]=h:delete b[id]};
async function call(url,body){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)});if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();if(!j.ok)throw new Error(j.error||'error');return j}
let syncT=null,syncing=false;
function scheduleSync(){if(!SY.url)return;clearTimeout(syncT);syncT=setTimeout(syncNow,2500)}
const pill=()=>{const e=$('sp');if(e)e.innerHTML=syncPill()};
async function syncNow(){
  if(!SY.url||syncing)return;syncing=true;SY.st='busy';pill();
  try{const wl=SY.wipeLog,ch=diff(),r=await call(SY.url,{action:'sync',key:SY.key,rev:SY.rev,changes:ch.map(({c,id,j})=>({c,id,j}))});
    ch.forEach(x=>mark(x.c,x.id,x.h));if(wl)delete SY.wipeLog;
    // سجل اتعدل هنا أثناء الإرسال يفضل زي ما هو ويتبعت في الدورة الجاية
    const dirty=new Set(diff().map(x=>x.c+'|'+x.id));let fresh=0,n=0;
    r.rows.forEach(({c,id,j})=>{if(dirty.has(c+'|'+id))return;if(c==='settings'){if(j){const{id:_,...s}=j;Object.assign(S.settings,s);mark(c,id,h53(canon(setRec())))}return}if(!COLS.includes(c))return;n++;if(j){if(c==='appointments'&&j.src==='online'&&!byId(c,id)&&j.status==='waiting')fresh++;put(c,j,!['branches','services','roles','barbers','products','cameras'].includes(c));if(S[c].find(x=>x.id===j.id))S[c][S[c].findIndex(x=>x.id===j.id)]=j;mark(c,id,h53(canon(j)))}else{drop(c,id);mark(c,id)}});
    SY.rev=r.rev;SY.st='ok';SY.err='';saveSY();
    if(n||r.rows.length){localStorage.setItem(KEY,JSON.stringify(S));refresh()}
    if(fresh&&can('appointments')){toast(`وصل ${fresh} حجز أونلاين جديد`);beep()}
  }catch(e){SY.st='err';SY.err={'bad key':'المفتاح السري غلط',"Failed to fetch":'مفيش اتصال بالإنترنت أو الرابط غلط'}[e.message]||e.message}
  syncing=false;pill()}
A.syncNow=async()=>{await syncNow();toast(SY.st==='ok'?'كل البيانات متزامنة':'المزامنة فشلت: '+SY.err,SY.st!=='ok');if(U.tab==='settings')view()};
setInterval(()=>{if(document.visibilityState==='visible'&&R.p!=='book'&&R.p!=='attendance')syncNow()},60000);
addEventListener('online',()=>syncNow());
function beep(){try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.15,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.5);o.start();o.stop(a.currentTime+.5)}catch(e){}}
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return[...a].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('')};
F.sheet=(d,v,f)=>{const m=d.sheetsUrl.match(/\/d\/([\w-]{20,})/);if(!m)return ferr(f,'الرابط ده مش رابط Google Sheet.');S.settings.sheetsUrl=d.sheetsUrl;if(!SY.key){SY.key=rnd(28);saveSY()}save();copy(GS.replace('__SHEET__',m[1]).replace('__KEY__',SY.key),'تم نسخ الكود. الصقه في Apps Script.')};
async function connect(url,key){
  const r=await call(url,{action:'sync',key,rev:0,changes:[]}),had=r.rows.some(x=>x.c==='barbers'&&x.j?.isSuperAdmin);
  const go=async()=>{Object.assign(SY,{url,key,rev:0,base:{},dev:SY.dev||rnd(2).toUpperCase()});
    if(had){const n={v:3,settings:{...DEF_SET,lang:S.settings.lang}};COLS.forEach(c=>n[c]=r.rows.filter(x=>x.c===c&&x.j).map(x=>x.j));const st=r.rows.find(x=>x.c==='settings')?.j;if(st){const{id,...s}=st;Object.assign(n.settings,s)}
      const by=(c,k)=>n[c].sort((a,b)=>String(k(b)).localeCompare(String(k(a))));by('invoices',i=>i.date+i.time);by('expenses',i=>i.date);by('attendance',i=>i.date+i.checkIn);by('log',l=>l.at);
      S=n;[...COLS,'settings'].forEach(c=>rowsOf(c).forEach(o=>mark(c,o.id,h53(canon(o)))));SY.rev=r.rev;localStorage.setItem(KEY,JSON.stringify(S))}
    saveSY();await syncNow();location.hash='#/admin';route();toast(SY.st==='ok'?'تم الربط بنجاح':'الربط فشل: '+SY.err,SY.st!=='ok')};
  had?ask('الشيت فيه بيانات','بيانات الجهاز ده هتتبدل بالبيانات الموجودة على الشيت.','استخدم بيانات الشيت',go):await go()}
F.link=async(d,v,f)=>{if(!apiId(d.url))return ferr(f,'الرابط لازم يبدأ بـ https://script.google.com/macros/s/ وينتهي بـ /exec');if(!SY.key)return ferr(f,'انسخ الكود من الخطوة الأولى قبل التوصيل.');const b=f.querySelector('.pri');b.disabled=true;try{await connect(d.url,SY.key)}catch(e){ferr(f,e.message==='bad key'?'المفتاح في الكود مختلف. انسخ الكود تاني واعمل نشر جديد.':'التوصيل فشل. اتأكد إن الوصول Anyone وإن النشر نوعه Web app.')}b.disabled=false};
A.devLink=()=>ask('رابط ربط جهاز','الرابط ده بيفتح كل بيانات الصالون. افتحه على أجهزة الفروع بس وماتبعتوش لزبون.','نسخ الرابط',()=>copy(`${(S.settings.publicUrl||location.href).split('#')[0]}#/link?api=${apiId(SY.url)}&k=${SY.key}`,'تم نسخ الرابط'));
A.unlink=()=>ask('فصل الجهاز','البيانات هتفضل على الجهاز ده بس مش هتتزامن.','فصل',()=>{SY={url:'',key:SY.key,rev:0,base:{},dev:SY.dev,st:'',err:''};saveSY();shell();toast('تم الفصل')});
P.link=()=>{const u=apiUrl(R.api);$('app').innerHTML=auth(`<h1>ربط الجهاز</h1>${u&&R.k?`<p class="lead">هيتحمّل بيانات الصالون على الجهاز ده، ويتزامن مع باقي الأجهزة.</p>${form('dev','','','ربط الجهاز')}`:'<p class="note bad">الرابط ناقص. انسخه تاني من الإعدادات.</p>'}`)};
F.dev=async(d,v,f)=>{const b=f.querySelector('.pri');b.disabled=true;try{await connect(apiUrl(R.api),R.k)}catch(e){ferr(f,'الربط فشل. اتأكد من الإنترنت ومن الرابط.')}b.disabled=false};
