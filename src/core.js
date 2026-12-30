'use strict';
const KEY='mitsho_salon_enterprise_v2',SESS='mitsho_session_user_id',SYNCK='mitsho_sync_v1';
var S=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const uid=p=>p+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const num=v=>Number(v)||0;
const sum=(a,f)=>a.reduce((s,x)=>s+num(f(x)),0);
const r2=n=>Math.round(n*100)/100;
// يوم العمل: أي حركة قبل ساعة القفل (5 الفجر افتراضياً) تتحسب على اليوم اللي قبله
const cut=()=>num(S?.settings?.dayCut??5);
const bizOf=d=>{d=new Date(d);d.setHours(d.getHours()-cut());return iso(d)};
const todayISO=()=>bizOf(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const daysAgoISO=n=>addDays(todayISO(),-n);
const nowTimeStr=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const mins=t=>{const[a,b]=String(t||'0:0').split(':');return num(a)*60+num(b)};
const ts=(d,t)=>new Date(d+'T'+(t||'00:00')).getTime();
const aptBiz=a=>mins(a.time)<cut()*60?addDays(a.date,-1):a.date;
const isEn=()=>S?.settings?.lang==='en';
const loc=()=>isEn()?'en-GB':'ar-EG-u-nu-latn';
const money=n=>(num(n)<0?'\u200e':'')+r2(num(n)).toLocaleString('en-US')+(isEn()?' EGP':' ج.م');
const fDate=(d,o)=>d?new Date(d+'T12:00:00').toLocaleDateString(loc(),o||{weekday:'short',day:'numeric',month:'short'}):'—';
const fTime=t=>{if(!t)return'—';const m=mins(t),h=Math.floor(m/60);return (h%12||12)+':'+pad(m%60)+(isEn()?(h<12?' AM':' PM'):(h<12?' ص':' م'))};
const phone=p=>{let s=String(p??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'');if(s.startsWith('0020'))s=s.slice(4);else if(s.startsWith('20')&&s.length===12)s=s.slice(2);if(s.length===10&&s[0]==='1')s='0'+s;return s};
const wa=(p,txt)=>`https://wa.me/${phone(p).length===11?'2'+phone(p):phone(p)}?text=${encodeURIComponent(txt)}`;
const okPhone=p=>/^01[0125]\d{8}$/.test(phone(p));

// ---------- تشفير كلمات المرور (SHA-256 مع salt) ----------
function sha256(str){
  const K=sha256.K||(sha256.K=(()=>{const r=[];let n=2;while(r.length<64){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break}if(p)r.push((Math.pow(n,1/3)%1*4294967296)|0);n++}return r})());
  const b=[...new TextEncoder().encode(str)],L=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);
  for(let i=7;i>=0;i--)b.push(Math.floor(L/Math.pow(2,i*8))&255);
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19].map(x=>x|0);
  const R=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<64;i++){if(i<16)w[i]=(b[o+i*4]<<24)|(b[o+i*4+1]<<16)|(b[o+i*4+2]<<8)|b[o+i*4+3];else{const x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}}
    let[a,c,d,e,f,g,h,j]=H;
    for(let i=0;i<64;i++){const t=(j+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;j=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0}
    H=[a,c,d,e,f,g,h,j].map((v,i)=>(v+H[i])|0)}
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const stretch=(p,salt)=>{let h=salt+p;for(let i=0;i<500;i++)h=sha256(h+salt);return h};
const hashPass=p=>{const s=Math.random().toString(36).slice(2,12);return s+'$'+stretch(p,s)};
const checkPass=(p,h)=>{const[s,x]=String(h||'').split('$');return !!x&&stretch(p,s)===x};

// ---------- الصلاحيات ----------
const PERMS={
  self_attendance:'تسجيل حضور وانصراف',leave_requests:'طلب إجازة / إذن',monthly_report:'متابعة السجل الشهري',
  dashboard:'داشبورد الأدمن',pos:'نقطة البيع (الكاشير)',appointments:'الحجوزات والانتظار',customers:'العملاء',
  attendance:'إدارة الحضور والإجازات',payroll:'المرتبات والعمولات',expenses:'المصروفات والصندوق',inventory:'المنتجات والمخزون',
  services:'الخدمات والأسعار',invoices:'سجل الفواتير',reports:'التقارير',cameras:'الكاميرات والمراقبة',
  delete:'حذف السجلات وإلغاء الفواتير',all_branches:'الاطلاع على كل الفروع'};
const roleOf=b=>(S.roles||[]).find(r=>r.name===b?.role);
const me=()=>{try{const id=sessionStorage.getItem(SESS);return id?S.barbers.find(b=>b.id===id)||null:null}catch(e){return null}};
const can=p=>{const u=me();if(!u)return false;if(u.isSuperAdmin)return !['self_attendance','leave_requests','monthly_report'].includes(p);return !!roleOf(u)?.permissions?.includes(p)};
const superA=()=>!!me()?.isSuperAdmin;
const lockedBranch=()=>{const u=me();return u&&!can('all_branches')?u.branchId:null};
const curBranch=()=>lockedBranch()||U.branch;
const scope=x=>curBranch()==='all'||x.branchId===curBranch();
const myBranches=()=>lockedBranch()?S.branches.filter(b=>b.id===lockedBranch()):S.branches;

// ---------- البيانات ----------
const COLS=['branches','services','roles','barbers','cameras','products','customers','appointments','invoices','expenses','attendance','leaveRequests','adjustments','payouts','closings','log'];
const DEF_SET={dayCut:5,loyaltyOn:false,loyaltyEvery:10,loyaltyPct:50,publicUrl:'',lang:'ar'};
function migrate(d){
  const v=d.v||2;
  COLS.forEach(c=>{if(!Array.isArray(d[c]))d[c]=[]});
  d.settings={...DEF_SET,...(d.settings||{})};
  if(!d.roles.length)d.roles=createDefaultData().roles;
  d.branches.forEach(b=>{b.open=b.open||'12:00';b.close=b.close||'00:00'});
  if(v<3){
    const booky=['حلاق','مدير فرع'];
    d.roles.forEach(r=>{r.permissions=r.permissions||[];if(r.id==='role_manager')['self_attendance','leave_requests','monthly_report','customers','inventory','reports','delete'].forEach(p=>r.permissions.includes(p)||r.permissions.push(p));if(r.id==='role_cashier'&&!r.permissions.includes('customers'))r.permissions.push('customers')});
    let sa=d.barbers.find(b=>b.isSuperAdmin)||d.barbers.find(b=>b.id==='b1')||d.barbers[0];
    if(sa){Object.assign(sa,{isSuperAdmin:true,role:'سوبر أدمن',payType:'none',salary:0,commission:0,pin:''});if(!sa.phone)sa.phone='01554019000';if(!sa.pass)sa.password=sa.password||sa.adminPassword||'admin123'}
    d.barbers.forEach(b=>{
      if(b.bookable===undefined)b.bookable=!b.isSuperAdmin&&booky.includes(b.role);
      if(!b.payType)b.payType=b.salary>0&&b.commission>0?'both':b.salary>0?'salary':'commission';
      if(b.password){if(b.isSuperAdmin&&b.password==='admin123')b.mustChange=true;b.pass=hashPass(String(b.password))}
      delete b.password;delete b.adminPassword;delete b.mustSetPassword;b.phone=phone(b.phone)});
    d.invoices.forEach(i=>{i.id=String(i.id);
      if(typeof i.items==='string')i.items=[{name:i.items,price:num(i.total)+num(i.discount),qty:1}];
      i.date=String(i.date||'').slice(0,10);if(i.rate===undefined){const b=d.barbers.find(x=>x.id===i.barberId);i.rate=b&&b.payType!=='salary'?num(b.commission):0}});
    d.v=3}
  return d}
function load(){
  try{const raw=localStorage.getItem(KEY);if(raw){const p=JSON.parse(raw);if((p.v||2)<3)try{localStorage.setItem(KEY+'_before_upgrade',raw)}catch(e){}const m=migrate(p);if((JSON.parse(raw).v||2)<3)localStorage.setItem(KEY,JSON.stringify(m));return m}}catch(e){console.error(e)}
  const d=createDefaultData();d.products=DEMO_PRODUCTS.map(p=>({...p}));return migrate(d)}
const DEMO_PRODUCTS=[{id:'p1',branchId:'br1',name:'واكس شعر مات',price:120,cost:70,stock:14,low:5},{id:'p2',branchId:'br1',name:'زيت دقن',price:150,cost:90,stock:3,low:4},{id:'p3',branchId:'br2',name:'شامبو عناية',price:180,cost:110,stock:9,low:3}];
function save(){
  if(S.log.length>400)S.log.length=400;
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('مساحة التخزين في المتصفح امتلأت — نزّل نسخة احتياطية فوراً',true)}
  scheduleSync()}
const audit=txt=>S.log.unshift({id:uid('l'),at:Date.now(),by:me()?.name||'—',branchId:me()?.branchId||'',txt});
const byId=(c,id)=>S[c].find(x=>x.id===id);
const bName=id=>byId('branches',id)?.name||'غير محدد';
const sName=id=>byId('barbers',id)?.name||'غير محدد';
const drop=(c,id)=>{S[c]=S[c].filter(x=>x.id!==id)};
const put=(c,o,top)=>{const i=S[c].findIndex(x=>x.id===o.id);if(i>=0)S[c][i]={...S[c][i],...o};else top?S[c].unshift(o):S[c].push(o)};
const live=i=>!i.void;
const canServe=b=>b.bookable||b.isSuperAdmin;
const nextInv=()=>{const n=Math.max(1000,...S.invoices.map(i=>parseInt(i.id)||0))+1;return n+(SY.url?'-'+SY.dev:'')};
const nextCode=()=>'M-'+(Math.max(100,...S.appointments.map(a=>/^M-/.test(a.code||'')?parseInt(a.code.slice(2))||0:0))+1);

// ---------- الحسابات ----------
const isProd=it=>it.kind==='product';
const invSub=i=>sum(i.items,x=>x.price*x.qty);
// العمولة على الخدمات فقط، بعد نصيبها من الخصم
const svcNet=i=>{const s=invSub(i);if(!s)return 0;return sum(i.items.filter(x=>!isProd(x)),x=>x.price*x.qty)*(num(i.total)/s)};
const commOf=i=>svcNet(i)*num(i.rate)/100;
const inRange=(x,a,b)=>x.date>=a&&x.date<=b;
const invs=(a,b)=>S.invoices.filter(i=>live(i)&&scope(i)&&inRange(i,a,b));
const exps=(a,b)=>S.expenses.filter(e=>scope(e)&&inRange(e,a,b));
const workMins=r=>{if(!r.checkOut)return 0;let m=mins(r.checkOut)-mins(r.checkIn);return m<0?m+1440:m};
const fHrs=m=>Math.floor(m/60)+':'+pad(Math.round(m%60));
const lateMin=r=>{const s=byId('barbers',r.staffId)?.shiftStart;if(!s)return 0;const m=mins(r.checkIn)-mins(s);return m>10&&m<720?m:0};
function payrollRow(b,month){
  const paid=S.payouts.find(p=>p.staffId===b.id&&p.month===month);
  const mine=S.invoices.filter(i=>live(i)&&i.barberId===b.id&&i.date.startsWith(month));
  const adj=S.adjustments.filter(a=>a.staffId===b.id&&a.date.startsWith(month));
  const g=t=>sum(adj.filter(a=>a.type===t),a=>a.amount);
  const att=S.attendance.filter(a=>a.staffId===b.id&&a.date.startsWith(month));
  const base=b.payType==='commission'?0:num(b.salary),comm=b.payType==='salary'?0:r2(sum(mine,commOf));
  const r={b,sales:sum(mine,i=>i.total),cnt:mine.length,base,comm,bonus:g('bonus'),ded:g('deduction'),adv:g('advance'),adj,days:new Set(att.map(a=>a.date)).size,mins:sum(att,workMins),late:sum(att,lateMin),paid};
  r.net=r2(r.base+r.comm+r.bonus-r.ded-r.adv);return r}
function drawer(br,date){
  const f=x=>x.branchId===br&&x.date===date;
  const I=S.invoices.filter(i=>live(i)&&f(i)),cash=sum(I.filter(i=>i.payment==='كاش'),i=>i.total),digital=sum(I.filter(i=>i.payment!=='كاش'),i=>i.total);
  const E=S.expenses.filter(f),out=sum(E.filter(e=>e.from!=='out'),e=>e.amount),off=sum(E.filter(e=>e.from==='out'),e=>e.amount);
  const prev=S.closings.filter(c=>c.branchId===br&&c.date<date).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const done=S.closings.find(c=>c.branchId===br&&c.date===date);
  const opening=done?num(done.opening):prev?Math.max(0,num(prev.counted)-num(prev.handed)):0;
  return{cash,digital,out,off,opening,expected:r2(opening+cash-out),done}}
function customers(){
  const m={};
  const get=(p,n)=>m[p]||(m[p]={id:p,phone:p,name:n,visits:0,spent:0,last:'',first:'',barbers:{},svcs:{},noshow:0,next:null});
  S.invoices.filter(i=>live(i)&&i.phone&&scope(i)).forEach(i=>{const c=get(i.phone,i.customer);c.visits++;c.spent+=num(i.total);if(i.date>=c.last){c.last=i.date;c.name=i.customer}if(!c.first||i.date<c.first)c.first=i.date;c.barbers[i.barberId]=(c.barbers[i.barberId]||0)+1;i.items.forEach(x=>c.svcs[x.name]=(c.svcs[x.name]||0)+x.qty)});
  S.appointments.filter(a=>okPhone(a.phone)&&scope(a)).forEach(a=>{const c=get(phone(a.phone),a.customer);if(a.status==='noshow')c.noshow++;if(a.status==='waiting'&&a.date>=todayISO())c.next=a});
  S.customers.forEach(x=>{if(m[x.id]){m[x.id].notes=x.notes;if(x.name)m[x.id].name=x.name}else if(curBranch()==='all'||!x.branchId||x.branchId===curBranch()){Object.assign(get(x.id,x.name),{notes:x.notes})}});
  return Object.values(m)}
const top1=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0];
// زيارة المكافأة: الزيارة رقم N, 2N, ...
const loyalty=p=>{const s=S.settings,n=S.invoices.filter(i=>live(i)&&i.phone===p).length,e=Math.max(2,num(s.loyaltyEvery));return{n,due:s.loyaltyOn&&(n+1)%e===0,left:e-1-(n%e)}};

// ---------- محرك المواعيد (نفسه للحجز العام والاستقبال) ----------
function localCatalog(){return{settings:{shopName:S.settings.shopName,phone:S.settings.phone,address:S.settings.address},branches:S.branches,services:S.services,
  staff:S.barbers.filter(b=>b.bookable&&b.status!=='موقوف').map(b=>({id:b.id,name:b.name,branchId:b.branchId,specialty:b.specialty})),
  leaves:S.leaveRequests.filter(l=>l.status==='approved'&&l.type==='إجازة').map(l=>({staffId:l.staffId,date:l.date})),
  busy:S.appointments.filter(a=>['waiting','in_progress'].includes(a.status)).map(a=>({id:a.id,barberId:a.barberId,date:a.date,time:a.time,dur:byId('services',a.serviceId)?.duration||30}))}}
const clash=(cat,barber,date,time,dur,skip)=>{const a=ts(date,time),b=a+dur*6e4;return cat.busy.some(x=>!(skip&&x.id===skip)&&x.barberId===barber&&ts(x.date,x.time)<b&&ts(x.date,x.time)+x.dur*6e4>a)};
const onLeave=(cat,b,date)=>cat.leaves.some(l=>l.staffId===b&&l.date===date);
const openAt=(br,t,dur)=>{const o=mins(br.open),c=mins(br.close),m=mins(t);return c>o?m>=o&&m+dur<=c:(m>=o&&m+dur<=1440+c)||(m<c&&m+dur<=c)};
function slots(cat,brId,barber,date,dur){
  const br=cat.branches.find(b=>b.id===brId),staff=cat.staff.filter(s=>s.branchId===brId&&(!barber||s.id===barber)&&!onLeave(cat,s.id,date)),out=[];
  if(!br)return out;
  for(let m=0;m<1440;m+=30){const t=pad(Math.floor(m/60))+':'+pad(m%60);if(!openAt(br,t,dur)||ts(date,t)<Date.now()+6e5)continue;
    const free=staff.filter(s=>!clash(cat,s.id,date,t,dur)).map(s=>s.id);out.push({t,free})}
  return out}
const leastBusy=(cat,ids,date)=>[...ids].sort((a,b)=>cat.busy.filter(x=>x.barberId===a&&x.date===date).length-cat.busy.filter(x=>x.barberId===b&&x.date===date).length)[0];
