// ---------- أدوات الواجهة ----------
const U={tab:'',branch:'all',q:{},cart:[],pay:'كاش',cat:'الكل',cust:{name:'',phone:''},disc:0,dtype:'v',given:'',posBarber:'',posBranch:'',aptId:null,sub:'staff',fail:0,lock:0};
const A={},F={},C={};
const btn=(act,label,o={})=>`<button type="button" class="btn ${o.k||''}" data-a="${act}" data-v="${esc(o.v??'')}" ${o.t?`title="${esc(o.t)}" aria-label="${esc(o.t)}"`:''} ${o.x||''}>${o.i?ic(o.i):''}${label?`<span>${label}</span>`:''}</button>`;
const icb=(act,v,i,t,k='')=>btn(act,'',{v,i,t,k:'sq '+k});
const opts=(l,v)=>l.map(o=>{const[a,b]=Array.isArray(o)?o:[o,o];return`<option value="${esc(a)}" ${String(a)===String(v??'')?'selected':''}>${esc(b)}</option>`}).join('');
const fld=(l,x,h='')=>`<label class="fld"><span>${l}</span>${x}${h?`<small>${h}</small>`:''}</label>`;
const inp=(n,v='',x='')=>`<input name="${n}" value="${esc(v)}" ${x}>`;
const sel=(n,l,v,x='')=>`<select name="${n}" ${x}>${opts(l,v)}</select>`;
const tag=(t,k='')=>`<span class="tag ${k}">${esc(t)}</span>`;
const empty=(t,b='')=>`<div class="empty"><p>${t}</p>${b}</div>`;
const tbl=(H,R,msg,b='')=>!R.length?empty(msg,b):`<div class="tw"><table class="tbl"><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>{const c=r.c||r;return`<tr class="${r.k||''}">${c.map((x,i)=>`<td data-l="${esc(H[i])}">${x}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>`;
const card=(t,body,o={})=>`<section class="card ${o.k||''}">${t?`<header><h3>${t}</h3>${o.r||''}</header>`:''}${body}</section>`;
const search=(k,ph)=>`<div class="srch">${ic('search')}<input id="q_${k}" data-q="${k}" type="search" value="${esc(U.q[k]||'')}" placeholder="${ph}" aria-label="${ph}"></div>`;
const seg=(act,l,cur)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button type="button" data-a="${act}" data-v="${esc(v)}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div>`;
const stat=(l,v,s='',k='')=>`<div class="st ${k}"><span>${l}</span><b>${v}</b>${s?`<small>${s}</small>`:''}</div>`;
const n_=(n,w)=>`${n} ${w}`;
const row2=(a,b)=>`<div class="r2">${a}${b}</div>`;
const hit=(q,...a)=>{q=String(q||'').trim().toLowerCase();return!q||a.some(x=>String(x??'').toLowerCase().includes(q))};
const cap=(l,n=200)=>l.slice(0,U.q._all?1e9:n);
const more=(l,n=200)=>l.length>n&&!U.q._all?`<div class="more">${btn('showAll',`عرض الكل (${l.length})`,{k:'gh'})}</div>`:'';
A.showAll=()=>{U.q._all=1;view()};
// أعمدة: سلسلة واحدة، قيمة ظاهرة على الأعلى والأخير، والباقي عند الوقوف
function bars(lbl,val,o={}){
  const mx=Math.max(...val,1),hiI=val.indexOf(Math.max(...val));
  return`<div class="bars ${val.length>16?'dense':''}" role="img" aria-label="${esc(o.t||'')}">${val.map((v,i)=>`<div class="b" tabindex="0"><em>${o.f?o.f(v):v}<i>${esc(o.full?o.full[i]:lbl[i])}</i></em><div class="bv">${v&&(i===hiI||(o.last&&i===val.length-1))?`<span>${r2(v).toLocaleString('en-US')}</span>`:''}<div class="bf ${o.last&&i===val.length-1?'on':''}" style="height:${v?Math.max(2,v/mx*100):0}%"></div></div><small>${val.length>16&&i%Math.ceil(val.length/10)?'':esc(lbl[i])}</small></div>`).join('')}</div>`}
const hbars=(rows,f)=>{const m=Math.max(...rows.map(r=>r[1]),1);return rows.length?`<div class="hb">${rows.map(([l,v,s])=>`<div><span>${esc(l)}</span><b>${f(v)}</b><i style="width:${v/m*100}%;${v?'':'min-width:0'}"></i>${s?`<small>${s}</small>`:''}</div>`).join('')}</div>`:empty('لا توجد بيانات في الفترة دي')};

function toast(m,bad,fn){const e=$('toast');e.className='show'+(bad?' bad':'');e.innerHTML=ic(bad?'alert-triangle':'check')+`<span>${esc(m)}</span>`;clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',bad?5000:2800)}
let lastFocus=null;
function modal(t,html,wide){if($('mb').className!=='on')lastFocus=document.activeElement;$('mc').className=wide?'wide':'';$('mc').innerHTML=`<header><h3>${t}</h3>${icb('close','','x','إغلاق','gh')}</header><div class="mbody">${html}</div>`;$('mb').className='on';const f=$('mc').querySelector('.mbody input:not([type=hidden]):not([type=checkbox]),.mbody select');if(f&&innerWidth>800)f.focus();else $('mc').focus()}
const closeM=()=>{$('mb').className='';$('mc').innerHTML='';lastFocus?.focus?.()};
A.close=closeM;
const form=(f,v,body,submit='حفظ')=>`<form data-f="${f}" data-v="${esc(v||'')}">${body}<div class="ferr" hidden role="alert"></div><button class="btn pri full" type="submit">${submit}</button></form>`;
const ferr=(f,m)=>{const e=f.querySelector('.ferr');e.textContent=isEn()?tr(m):m;e.hidden=false;return false};
let askFn=null;
const ask=(t,m,b,fn,extra='')=>{askFn=fn;modal(t,form('ask','',`<p class="lead">${m}</p>${extra}`,b));$('mc').querySelector('.pri').classList.add('dng')};
F.ask=(d,v,f)=>{const g=askFn;closeM();g(d)};
function copy(t,m='تم النسخ'){const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?m:'النسخ التلقائي مش متاح',!ok)};navigator.clipboard?.writeText?navigator.clipboard.writeText(t).then(()=>toast(m),fb):fb()}
function dl(name,txt,type){const u=URL.createObjectURL(new Blob([txt],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const csv=(name,H,R)=>{const c=v=>{v=String(v??'');if(typeof v==='string'&&/^[=+@\-]/.test(v)&&isNaN(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'};dl(name,'\uFEFF'+[H,...R].map(r=>r.map(c).join(',')).join('\r\n'),'text/csv;charset=utf-8');toast('تم تنزيل الملف')};
function printHTML(h,cls='rc'){$('pr').className=cls;$('pr').innerHTML=h;if(isEn())trDom($('pr'));setTimeout(()=>window.print(),60)}

// ---------- الربط بين الروابط ----------
function parseRoute(){const[p,q]=(location.hash||'').replace(/^#\/?/,'').split('?');const s=new URLSearchParams(q||'');return{p:['book','attendance','queue','link'].includes(p)?p:'app',branch:s.get('branch')||'',api:s.get('api')||'',k:s.get('k')||''}}
let R={p:'app'};
const apiUrl=id=>/^[\w-]{20,}$/.test(id||'')?`https://script.google.com/macros/s/${id}/exec`:'';
const apiId=u=>(String(u||'').match(/^https:\/\/script\.google\.com\/macros\/s\/([\w-]{20,})\/exec$/)||[])[1]||'';
function shareLink(p,br){const base=(S.settings.publicUrl||location.href).split('#')[0],q=new URLSearchParams();if(br&&br!=='all')q.set('branch',br);if(apiId(SY.url)&&p!=='queue')q.set('api',apiId(SY.url));const s=q.toString();return`${base}#/${p}${s?'?'+s:''}`}
A.copyLink=v=>{const[p,b]=v.split('|');copy(shareLink(p,b||curBranch()),!S.settings.publicUrl&&location.protocol==='file:'?'اتنسخ — بس الرابط ده شغال على جهازك بس لحد ما ترفع الملف على استضافة':'تم نسخ الرابط بنجاح')};
A.go=v=>{const[p,b]=v.split('|');location.hash=p==='app'?'#/admin':`#/${p}${b?'?branch='+b:''}`};

// ---------- الأحداث ----------
const run=(m,e,k)=>{const t=e.target.closest?.(`[data-${k}]`);if(!t)return;const fn=m[t.dataset[k]];if(!fn)return;fn(t.dataset.v,t,e)};
document.addEventListener('click',e=>{if(e.target.id==='mb')return closeM();run(A,e,'a')});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.q&&t.type!=='search'){U.q[t.dataset.q]=t.type==='checkbox'?t.checked:t.value;return view()}if(t.dataset.c)C[t.dataset.c]?.(t.value,t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.q&&t.type==='search'){U.q[t.dataset.q]=t.value;view()}if(t.dataset.i)C[t.dataset.i]?.(t.value,t)});
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f)return;e.preventDefault();const d=Object.fromEntries(new FormData(f));Object.keys(d).forEach(k=>typeof d[k]==='string'&&(d[k]=d[k].trim()));F[f.dataset.f](d,f.dataset.v,f)});
document.addEventListener('keydown',e=>{const on=$('mb').className==='on';if(e.key==='Escape'){if(on)closeM();document.body.classList.remove('nav')}
  if(e.key==='Tab'&&on){const l=[...$('mc').querySelectorAll('button,input,select,textarea,a[href]')].filter(x=>!x.disabled&&x.offsetParent);if(!l.length)return;if(e.shiftKey&&document.activeElement===l[0]){e.preventDefault();l.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===l.at(-1)){e.preventDefault();l[0].focus()}}
  if(e.key==='F2'&&!on&&can('pos')&&R.p==='app'){e.preventDefault();A.tab('pos')}});
addEventListener('hashchange',()=>{if(JSON.stringify(parseRoute())!==JSON.stringify(R))route()});
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){S=JSON.parse(e.newValue);refresh()}});

// ---------- الهيكل ----------
const TABS=[['me','صفحتي','user','حضورك وإجازاتك ومستحقاتك'],['dashboard','داشبورد الأدمن','layout-dashboard','متابعة الفروع والحسابات والموظفين'],['pos','نقطة البيع (الكاشير)','receipt','إصدار فواتير سريعة وطباعة الإيصال'],['appointments','الحجوزات والانتظار','calendar-clock','مواعيد رابط الحجز والاستقبال'],['customers','العملاء','users','سجل كل عميل وزياراته وتفضيلاته'],['invoices','سجل الفواتير','file-text','عرض وطباعة وتصدير الفواتير'],['expenses','المصروفات والصندوق','wallet','مصروفات كل فرع وتقفيل الدرج اليومي'],['inventory','المنتجات والمخزون','package','بيع المنتجات ومتابعة الكميات'],['attendance','الحضور والانصراف','fingerprint','حضور الموظفين وطلبات الإجازات'],['payroll','المرتبات والعمولات','hand-coins','راتب وعمولة وسلف كل موظف شهرياً'],['reports','التقارير','chart-column','أداء الفترة مقارنة بالفترة اللي قبلها'],['services','الخدمات والأسعار','sparkles','الأسعار ومدة كل خدمة'],['cameras','الكاميرات والمراقبة','cctv','كاميرات كل فرع'],['branches','الفروع','building-2','بيانات ومواعيد عمل كل فرع'],['staff','الإدارة والصلاحيات','shield-check','الموظفين ونظام المرتب والصلاحيات'],['settings','الإعدادات والربط','settings','بيانات المحل والمزامنة والنسخ الاحتياطي']];
const allowed=()=>{const u=me();if(!u)return[];const self=!u.isSuperAdmin&&['self_attendance','leave_requests','monthly_report'].some(can);return TABS.filter(([k])=>k==='me'?self:['branches','staff','settings'].includes(k)?u.isSuperAdmin:can(k))};
const V={};
const logo=k=>`<img class="logo ${k||''}" src="${LOGO}" alt="Mitcho Salon" width="96" height="96">`;
const langB=()=>`<button type="button" class="btn sq gh" data-a="lang" lang="${isEn()?'ar':'en'}">${isEn()?'ع':'EN'}</button>`;
A.lang=()=>{S.settings.lang=isEn()?'ar':'en';save();route()};
function syncPill(){if(!SY.url)return superA()?`<button type="button" class="pill" data-a="tab" data-v="settings">${ic('hard-drive')}<span>على الجهاز ده بس</span></button>`:'';const m={ok:['cloud','متزامن',''],busy:['refresh-cw','جاري المزامنة',''],err:['cloud-off','المزامنة متوقفة','bad']}[SY.st]||['cloud','متزامن',''];return`<button type="button" class="pill ${m[2]}" data-a="syncNow" title="${esc(SY.err||'')}">${ic(m[0])}<span>${m[1]}</span></button>`}
function shell(){
  const t=allowed(),u=me(),solo=t.length<2;
  if(!t.some(x=>x[0]===U.tab))U.tab=(t.find(x=>x[0]==='dashboard')||t[0]||['none'])[0];
  document.body.className=solo?'solo':'';
  const main=['dashboard','pos','appointments','me','customers','invoices'].filter(k=>t.some(x=>x[0]===k)).slice(0,4);
  const nb=(x,s)=>`<button type="button" data-a="tab" data-v="${x[0]}" class="nv">${ic(x[2])}<span>${s||x[1]}</span>${x[0]==='appointments'?'<i class="qb"></i>':''}${x[0]==='attendance'?'<i class="lb"></i>':''}</button>`;
  $('app').innerHTML=`${solo?'':`<div class="ov" data-a="nav"></div><aside>
    <div class="brand">${logo()}<div><b>${esc(S.settings.shopName)}</b><small>Since 2000</small></div></div>
    ${lockedBranch()?`<div class="brl">${ic('map-pin')}${esc(bName(lockedBranch()))}</div>`:`<label class="brs"><span>الفرع الحالي</span><select data-c="branch">${opts([['all','كل الفروع'],...S.branches.map(b=>[b.id,b.name])],U.branch)}</select></label>`}
    <nav>${t.map(x=>nb(x)).join('')}</nav>
    <div class="usr"><div><b>${esc(u.name)}</b><small>${esc(u.role)}</small></div>${icb('pass','','key-round','تغيير كلمة المرور','gh')}${icb('logout','','log-out','تسجيل الخروج','gh')}</div></aside>`}
    <div class="main"><div class="top">${solo?logo('s'):`<button type="button" class="btn sq gh menu" data-a="nav" aria-label="القائمة">${ic('menu')}</button>`}<div class="ttl"><h1 id="pt"></h1><p id="ps"></p></div><div class="acts"><span id="sp">${syncPill()}</span>${langB()}${can('appointments')?btn('newApt','حجز جديد',{i:'calendar-plus',k:'hm'}):''}${can('pos')?btn('tab','فاتورة جديدة',{i:'plus',k:'gold hm',v:'pos'}):''}${solo?icb('pass','','key-round','تغيير كلمة المرور','gh')+icb('logout','','log-out','تسجيل الخروج','gh'):''}</div></div><div id="view"></div></div>
    ${solo?'':`<div class="bot">${main.map(k=>nb(TABS.find(x=>x[0]===k),{dashboard:'الرئيسية',pos:'الكاشير',appointments:'الحجوزات',me:'صفحتي',customers:'العملاء',invoices:'الفواتير'}[k])).join('')}<button type="button" class="nv" data-a="nav">${ic('menu')}<span>المزيد</span></button></div>`}`;
  view()}
function view(){
  const el=$('view');if(!el||R.p!=='app')return;
  const t=TABS.find(x=>x[0]===U.tab);if(!t){el.innerHTML=empty('حسابك لسه مالوش صلاحيات. كلّم الإدارة.');return}
  const f=document.activeElement,fid=f?.id,ss=f?.selectionStart;
  $('pt').textContent=t[1];$('ps').textContent=t[3]+(U.tab==='me'?'':' • '+(curBranch()==='all'?'كل الفروع':bName(curBranch())));
  document.querySelectorAll('.nv').forEach(b=>b.dataset.v===U.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  const q=S.appointments.filter(a=>scope(a)&&aptBiz(a)===todayISO()&&a.status==='waiting').length,l=S.leaveRequests.filter(x=>scope(x)&&x.status==='pending').length;
  document.querySelectorAll('.qb').forEach(e=>e.textContent=q||'');document.querySelectorAll('.lb').forEach(e=>e.textContent=l||'');
  el.innerHTML=V[U.tab]();
  if(fid&&fid!==''&&$(fid)&&$(fid)!==document.activeElement){$(fid).focus();try{$(fid).setSelectionRange(ss,ss)}catch(e){}}}
const refresh=()=>{if(R.p==='app'){if(!me())return route();if($('mb').className==='on'||$('view')?.querySelector('input:focus:not([type=search]),select:focus'))return;view()}else if(R.p==='queue')P.queue()};
A.tab=v=>{if(!allowed().some(x=>x[0]===v))return;U.tab=v;U.q={};document.body.classList.remove('nav');view();scrollTo(0,0)};
A.nav=()=>document.body.classList.toggle('nav');
C.branch=v=>{U.branch=v;U.posBranch='';U.posBarber='';view()};
A.pickBranch=v=>{if(lockedBranch())return;U.branch=v;U.tab='dashboard';shell()};
function route(){R=parseRoute();document.documentElement.lang=isEn()?'en':'ar';document.documentElement.dir=isEn()?'ltr':'rtl';if($('mb').className==='on')closeM();document.body.className='';scrollTo(0,0);
  if(R.p==='app')return me()?shell():P.login();P[R.p]()}
const P={};

// ---------- الدخول ----------
const auth=(b,pub)=>`<div class="auth"><div class="ring"><i></i><i></i></div><div class="abox">${logo('l')}${b}</div>${pub||''}<div class="alang">${langB()}</div></div>`;
P.login=()=>{$('app').innerHTML=auth(`<h1>${esc(S.settings.shopName)}</h1>${form('login','',fld('رقم الموبايل',inp('phone','','type="tel" autocomplete="username" required placeholder="01xxxxxxxxx" dir="ltr"'))+fld('كلمة المرور',inp('pass','','type="password" autocomplete="current-password"'),'أول مرة تدخل؟ سيبها فاضية ودوس دخول'),'تسجيل الدخول')}<div class="apub">${btn('go','حجز موعد',{v:'book',k:'gh',i:'calendar-check'})}${btn('go','تسجيل الحضور',{v:'attendance',k:'gh',i:'fingerprint'})}</div>`)};
const enter=u=>{sessionStorage.setItem(SESS,u.id);U.tab='';U.branch='all';U.cart=[];U.fail=0;audit('تسجيل دخول');save();location.hash='#/admin';route();toast((isEn()?'Welcome, ':'أهلاً ')+u.name);if(u.mustChange)A.pass()};
F.login=(d,v,f)=>{
  if(Date.now()<U.lock)return ferr(f,'محاولات كتير غلط. استنى نص دقيقة وجرّب تاني.');
  const u=S.barbers.find(b=>phone(b.phone)===phone(d.phone)),bad=()=>{if(++U.fail>=5){U.lock=Date.now()+3e4;U.fail=0}return ferr(f,'رقم الموبايل أو كلمة المرور غير صحيحة.')};
  if(!u)return bad();
  if(u.status==='موقوف')return ferr(f,'الحساب ده موقوف. كلّم الإدارة.');
  if(!u.pass&&!u.isSuperAdmin){U.first=u.id;return P.first(u)}
  if(!checkPass(d.pass,u.pass))return bad();enter(u)};
P.first=u=>{$('app').innerHTML=auth(`<h1>${esc(u.name)}</h1><p class="lead">أول دخول ليك. أكّد كود البصمة بتاعك واختار كلمة مرور.</p>${form('first','',(u.pin?fld('كود الموظف (PIN)',inp('pin','','inputmode="numeric" type="password" required autocomplete="off"'),'لو مش معاك الكود اسأل الإدارة'):'')+fld('كلمة المرور الجديدة',inp('p1','','type="password" minlength="6" required autocomplete="new-password"'),'6 حروف أو أرقام على الأقل')+fld('تأكيد كلمة المرور',inp('p2','','type="password" required autocomplete="new-password"')),'حفظ والدخول')}<div class="apub">${btn('back','رجوع',{k:'gh'})}</div>`)};
A.back=()=>route();
F.first=(d,v,f)=>{const u=byId('barbers',U.first);if(!u||u.pass)return route();if(Date.now()<U.lock)return ferr(f,'محاولات كتير غلط. استنى نص دقيقة وجرّب تاني.');if(u.pin&&d.pin!==String(u.pin)){if(++U.fail>=5){U.lock=Date.now()+3e4;U.fail=0}return ferr(f,'كود الموظف غير صحيح.')}if(d.p1.length<6)return ferr(f,'كلمة المرور لازم 6 حروف على الأقل.');if(d.p1!==d.p2)return ferr(f,'كلمتا المرور غير متطابقتين.');u.pass=hashPass(d.p1);enter(u)};
A.pass=()=>modal('تغيير كلمة المرور',(me().mustChange?`<p class="note warn">حسابك لسه على كلمة المرور الافتراضية. غيّرها دلوقتي قبل ما تشارك أي رابط.</p>`:'')+form('pass','',fld('كلمة المرور الحالية',inp('old','','type="password" required'))+fld('كلمة المرور الجديدة',inp('p1','','type="password" minlength="6" required'))+fld('تأكيد كلمة المرور',inp('p2','','type="password" required'))));
F.pass=(d,v,f)=>{const u=me();if(!checkPass(d.old,u.pass))return ferr(f,'كلمة المرور الحالية غير صحيحة.');if(d.p1.length<6)return ferr(f,'كلمة المرور لازم 6 حروف على الأقل.');if(d.p1!==d.p2)return ferr(f,'كلمتا المرور غير متطابقتين.');u.pass=hashPass(d.p1);delete u.mustChange;audit('غيّر كلمة المرور');save();closeM();toast('تم تغيير كلمة المرور')};
A.logout=()=>{sessionStorage.removeItem(SESS);U.cart=[];U.aptId=null;route()};
