// ---------- بوابة الحجز ----------
let BK={};
const remote=()=>apiUrl(R.api);
const pubTop=()=>`<div class="ptop">${me()?btn('go','العودة للوحة الإدارة',{v:'app',k:'gh',i:'arrow-right'}):'<span></span>'}${langB()}</div>`;
async function catalog(){return remote()?call(remote(),{action:'catalog'}):localCatalog()}
P.book=async()=>{
  $('app').innerHTML=`<div class="pub">${pubTop()}<div class="empty"><p>لحظة واحدة...</p></div></div>`;
  let cat;try{cat=await catalog()}catch(e){$('app').innerHTML=`<div class="pub">${pubTop()}${empty('تعذر تحميل المواعيد. اتأكد من الإنترنت وجرّب تاني.',btn('back','إعادة المحاولة',{k:'gold'}))}</div>`;return}
  if(R.p!=='book')return;
  const br=cat.branches.find(b=>b.id===R.branch)||cat.branches[0];BK={cat,br:br.id,svc:'',barber:'',date:iso(new Date()),time:'',name:BK.name||'',phone:BK.phone||'',notes:''};drawBook()};
function drawBook(){
  const{cat}=BK,s=cat.services.find(x=>x.id===BK.svc),staff=cat.staff.filter(x=>x.branchId===BK.br),D=[...Array(14)].map((_,i)=>addDays(iso(new Date()),i)),b=cat.branches.find(x=>x.id===BK.br);
  let sl=s?slots(cat,BK.br,BK.barber,BK.date,s.duration):[];const y=scrollY,f=document.activeElement?.id;
  const cats=[...new Set(cat.services.map(x=>x.category))];
  const pick=(a,v,on,h,x='')=>`<button type="button" data-a="${a}" data-v="${esc(v)}" aria-pressed="${on}" ${x}>${h}</button>`;
  $('app').innerHTML=`<div class="pub">${pubTop()}<header class="phead"><div class="ring"><i></i><i></i></div>${logo('l')}<h1>احجز ميعادك</h1><p>${esc(b.name)}${b.address?'<br>'+esc(b.address):''}</p></header>
  ${cat.branches.length>1?`<section><h2>الفرع</h2><div class="pk">${cat.branches.map(x=>pick('bBr',x.id,x.id===BK.br,esc(x.name))).join('')}</div></section>`:''}
  <section><h2>الخدمة</h2><div class="sl">${cats.flatMap(c=>cat.services.filter(x=>x.category===c)).map(x=>pick('bSv',x.id,x.id===BK.svc,`<b>${esc(x.name)}</b><small>${x.duration} دقيقة</small><strong>${money(x.price)}</strong>`)).join('')}</div></section>
  ${s?`<section><h2>الحلاق</h2><div class="pk">${pick('bBa','',!BK.barber,'أي حلاق متاح')}${staff.map(x=>pick('bBa',x.id,x.id===BK.barber,esc(x.name))).join('')}</div></section>
  <section><h2>اليوم</h2><div class="days">${D.map((d,i)=>pick('bDt',d,d===BK.date,`<small>${i===0?'النهارده':i===1?'بكرة':fDate(d,{weekday:'long'})}</small><b>${fDate(d,{day:'numeric'})}</b><small>${fDate(d,{month:'short'})}</small>`)).join('')}</div></section>
  <section id="tm"><h2>الساعة</h2>${sl.some(x=>x.free.length)?`<div class="tms">${sl.map(x=>pick('bTm',x.t,x.t===BK.time,fTime(x.t),x.free.length?'':'disabled')).join('')}</div>`:`<div class="empty"><p>${!staff.length?'مفيش حلاقين متاحين للحجز في الفرع ده دلوقتي. كلّمنا على التليفون.':'مفيش مواعيد فاضية في اليوم ده. جرّب يوم تاني أو حلاق تاني.'}</p></div>`}</section>`:''}
  ${BK.time?`<section id="inf"><h2>بياناتك</h2>${form('book','',row2(fld('الاسم',inp('name',BK.name,'id="bn" data-i="bn" required maxlength="60" autocomplete="name"')),fld('الموبايل / واتساب',inp('phone',BK.phone,'id="bp" data-i="bp" type="tel" dir="ltr" required placeholder="01xxxxxxxxx" autocomplete="tel"')))+fld('ملاحظات (اختياري)',inp('notes',BK.notes,'id="bo" data-i="bo" maxlength="200" placeholder="مثال: تدريج خفيف"'))+`<p class="sumr"><b>${esc(s.name)}</b> ${fDate(BK.date,{weekday:'long',day:'numeric',month:'long'})} الساعة ${fTime(BK.time)}<strong>${money(s.price)}</strong></p>`,'تأكيد الحجز')}</section>`:''}</div>`;
  scrollTo(0,y);if(f&&$(f))$(f).focus()}
A.bBr=v=>{Object.assign(BK,{br:v,barber:'',time:''});drawBook()};
A.bSv=v=>{Object.assign(BK,{svc:v,time:''});drawBook()};A.bBa=v=>{Object.assign(BK,{barber:v,time:''});drawBook()};A.bDt=v=>{Object.assign(BK,{date:v,time:''});drawBook()};
A.bTm=v=>{BK.time=v;drawBook();$('inf').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
C.bn=v=>BK.name=v;C.bp=v=>BK.phone=v;C.bo=v=>BK.notes=v;
F.book=async(d,v,f)=>{
  const p=phone(d.phone);if(!okPhone(p))return ferr(f,'اكتب رقم موبايل مصري صحيح من 11 رقم.');
  const b=f.querySelector('.pri');b.disabled=true;
  try{BK.cat=remote()?await catalog():localCatalog()}catch(e){b.disabled=false;return ferr(f,'مفيش اتصال. الحجز ما اتبعتش، جرّب تاني.')}
  const s=BK.cat.services.find(x=>x.id===BK.svc),x=s&&slots(BK.cat,BK.br,BK.barber,BK.date,s.duration).find(x=>x.t===BK.time);
  if(!x||!x.free.length){BK.time='';drawBook();return toast('المعاد ده اتحجز من لحظات. اختار ساعة تانية.',true)}
  const a={branchId:BK.br,serviceId:BK.svc,barberId:leastBusy(BK.cat,x.free,BK.date),date:BK.date,time:BK.time,customer:d.name,phone:p,notes:d.notes};let code,sent=false;
  if(remote()){try{code=(await call(remote(),{action:'book',apt:a})).code;sent=true}catch(e){b.disabled=false;if(e.message==='taken'){BK.time='';drawBook();return toast('المعاد ده اتحجز من لحظات. اختار ساعة تانية.',true)}return ferr(f,e.message==='too many'?'عندك 3 حجوزات مفتوحة بالرقم ده. كلّم الصالون لو محتاج أكتر.':'الحجز ما اتبعتش. جرّب تاني أو كلّم الصالون.')}}
  else{if(S.appointments.filter(z=>z.phone===p&&z.status==='waiting').length>=3){b.disabled=false;return ferr(f,'عندك 3 حجوزات مفتوحة بالرقم ده. كلّم الصالون لو محتاج أكتر.')}code=nextCode();S.appointments.unshift({id:uid('a'),code,...a,status:'waiting',src:'online'});save()}
  const br=BK.cat.branches.find(z=>z.id===a.branchId),st=BK.cat.staff.find(z=>z.id===a.barberId),tel=okPhone(br.phone)?br.phone:BK.cat.settings.phone,msg=`حجز جديد ${code}\nالاسم: ${a.customer}\nالموبايل: ${p}\nالفرع: ${br.name}\nالخدمة: ${s.name}\nالحلاق: ${st?.name||''}\nالموعد: ${fDate(a.date,{weekday:'long',day:'numeric',month:'long'})} الساعة ${fTime(a.time)}${a.notes?'\nملاحظات: '+a.notes:''}`;
  const done=sent||!!me();
  $('app').innerHTML=`<div class="pub">${pubTop()}<section class="done">${ic(done?'check':'message-circle')}<h1>${done?'تم تأكيد حجزك':'فاضل خطوة واحدة'}</h1><p>${done?'مستنيينك. لو هتتأخر أو هتلغي كلّمنا.':'ابعت تفاصيل الحجز للصالون على واتساب عشان يتأكد.'}</p><dl class="dw"><div><dt>كود الحجز</dt><dd><b>${esc(code)}</b></dd></div><div><dt>الفرع</dt><dd>${esc(br.name)}</dd></div><div><dt>الخدمة</dt><dd>${esc(s.name)}</dd></div><div><dt>الحلاق</dt><dd>${esc(st?.name||'—')}</dd></div><div><dt>الموعد</dt><dd>${fDate(a.date)} ${fTime(a.time)}</dd></div><div><dt>السعر</dt><dd>${money(s.price)}</dd></div></dl><a class="btn full big ${done?'':'gold'}" target="_blank" rel="noopener" href="${esc(wa(tel,msg))}">${ic('message-circle')}<span>${done?'كلّم الصالون على واتساب':'إرسال الحجز على واتساب'}</span></a>${btn('back','حجز موعد آخر',{k:'gh full'})}</section></div>`;scrollTo(0,0)};

// ---------- بوابة الحضور ----------
let AC=null;
P.attendance=async()=>{$('app').innerHTML=`<div class="pub"><div class="empty"><p>لحظة واحدة...</p></div></div>`;
  try{AC=remote()?await call(remote(),{action:'catalog'}):{branches:S.branches,crew:S.barbers.filter(b=>!b.isSuperAdmin&&b.status!=='موقوف'),att:S.attendance.filter(a=>a.date===todayISO())}}catch(e){$('app').innerHTML=`<div class="pub">${empty('تعذر التحميل. اتأكد من الإنترنت.',btn('back','إعادة المحاولة',{k:'gold'}))}</div>`;return}
  const br=AC.branches.find(b=>b.id===(AC.br||R.branch))||AC.branches[0];drawAtt(br.id)};
function drawAtt(br,msg){AC.br=br;const crew=AC.crew.filter(b=>b.branchId===br),l=AC.att.filter(a=>a.branchId===br);
  $('app').innerHTML=`<div class="pub nar">${pubTop()}<header class="phead">${logo('l')}<h1>الحضور والانصراف</h1><p id="clk"></p></header><section>${AC.branches.length>1?fld('الفرع',`<select data-c="attBr">${opts(AC.branches.map(b=>[b.id,b.name]),br)}</select>`):''}<form data-f="att2" id="af">${crew.length?fld('الموظف',sel('staffId',crew.map(b=>[b.id,`${b.name} — ${b.role}`]),AC.who))+fld('كود الموظف (PIN)',inp('pin','','id="pin" type="password" inputmode="numeric" required autocomplete="off"')):empty('لا يوجد موظفين بهذا الفرع')}<div class="ferr" hidden role="alert"></div>${msg?`<p class="note ok" role="status">${esc(msg)}</p>`:''}<div class="r2"><button class="btn gold big" name="d" value="in" ${crew.length?'':'disabled'}>${ic('log-in')}<span>تسجيل حضور</span></button><button class="btn big" name="d" value="out" ${crew.length?'':'disabled'}>${ic('log-out')}<span>تسجيل انصراف</span></button></div></form></section><section><h2>حركات اليوم</h2>${l.length?`<ul class="q">${l.map(a=>`<li><div>${esc(AC.crew.find(b=>b.id===a.staffId)?.name||'—')}<small>${fTime(a.checkIn)}${a.checkOut?' – '+fTime(a.checkOut):''}</small></div>${a.checkOut?tag('انصرف'):tag('متواجد','ok')}</li>`).join('')}</ul>`:empty('لا توجد حركات مسجلة اليوم')}</section></div>`;clk()}
C.attBr=v=>drawAtt(v);
let dirBtn='in';document.addEventListener('click',e=>{const b=e.target.closest?.('button[name=d]');if(b)dirBtn=b.value},true);
F.att2=async(d,v,f)=>{const who=d.staffId;AC.who=who;f.querySelectorAll('button').forEach(b=>b.disabled=true);const fin=m=>{f.querySelectorAll('button').forEach(b=>b.disabled=false);f.pin.value='';ferr(f,m)};
  const E={'bad pin':'كود الموظف (PIN) غير صحيح','already in':'مسجل حضور بالفعل','not in':'لا يوجد تسجيل حضور مفتوح اليوم','locked':'محاولات كتير غلط. استنى 10 دقايق.'};
  if(remote()){try{const r=await call(remote(),{action:'punch',staffId:who,pin:d.pin,dir:dirBtn});AC={...await call(remote(),{action:'catalog'}),who};const b=AC.crew.find(x=>x.id===who);drawAtt(b.branchId,`${b.name}: ${dirBtn==='in'?'تم تسجيل الحضور الساعة':'تم تسجيل الانصراف الساعة'} ${fTime(r.time)}`)}catch(e){fin(E[e.message]||'التسجيل ما وصلش. جرّب تاني.')}return}
  if(Date.now()<U.lock)return fin('محاولات كتير غلط. استنى نص دقيقة وجرّب تاني.');
  const u=byId('barbers',who);if(!u.pin||String(u.pin)!==d.pin){if(++U.fail>=5){U.lock=Date.now()+3e4;U.fail=0}return fin(E['bad pin'])}U.fail=0;
  const[m,bad]=punch(who,dirBtn);if(bad)return fin(m);AC.att=S.attendance.filter(a=>a.date===todayISO());drawAtt(u.branchId,u.name+': '+m)};
const clk=()=>{const e=$('clk');if(e)e.textContent=new Date().toLocaleString(loc(),{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',second:'2-digit'})};
setInterval(clk,1000);

// ---------- شاشة الانتظار ----------
P.queue=()=>{const br=byId('branches',R.branch)||S.branches[0],t=todayISO(),l=S.appointments.filter(a=>a.branchId===br.id&&aptBiz(a)===t).sort((a,b)=>ts(a.date,a.time)-ts(b.date,b.time)),n=l.filter(a=>a.status==='in_progress'),w=l.filter(a=>a.status==='waiting').slice(0,8),fn=s=>esc(String(s).split(' ')[0]);
  $('app').innerHTML=`<div class="tv"><header>${logo()}<div><h1>${esc(S.settings.shopName)}</h1><p>${esc(br.name)}</p></div><b id="clk2"></b>${me()?btn('go','رجوع',{v:'app',k:'gh np'}):''}</header><main><section><h2>على الكرسي دلوقتي</h2>${n.length?n.map(a=>`<div class="now"><b>${fn(a.customer)}</b><span>${esc(sName(a.barberId))}</span></div>`).join(''):'<p>الكراسي فاضية</p>'}</section><section><h2>اللي عليه الدور</h2>${w.length?`<ol>${w.map(a=>`<li><b>${fn(a.customer)}</b><span>${esc(sName(a.barberId))}</span><time>${fTime(a.time)}</time></li>`).join('')}</ol>`:'<p>مفيش انتظار</p>'}</section></main></div>`;clk2()};
const clk2=()=>{const e=$('clk2');if(e)e.textContent=fTime(nowTimeStr())};setInterval(clk2,5000);
