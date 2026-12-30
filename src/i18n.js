// ---------- الترجمة: عربي هو الأصل، والإنجليزي من القاموس ----------
const DICT=/*DICT*/{}/*END*/;
const AR=/[\u0600-\u06FF]/;
function tr(s){
  if(!AR.test(s))return s;
  const t=s.trim(),w=x=>s.replace(t,()=>x);
  if(DICT[t])return w(DICT[t]);
  let m=t.match(/^([#+\-×]?\s?[\d.,:]+%?)\s+(.+)$/);if(m&&tr(m[2])!==m[2])return w(m[1]+' '+tr(m[2]));
  for(const[re,f]of DRE){const x=t.match(re);if(x)return w(f(...x.slice(1).map(v=>v===undefined?'':tr(v))))}
  for(const sep of[' • ',' — ',': ','، '])if(t.includes(sep)){const o=t.split(sep).map(tr).join(sep);if(o!==t)return w(o)}
  return s}
const DRE=/*DRE*/[]/*END*/;
function trDom(root){
  if(root.nodeType===3){if(!root.parentElement?.closest('textarea,script'))root.nodeValue=tr(root.nodeValue);return}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(AR.test(n.nodeValue)){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
  [root,...root.querySelectorAll('[placeholder],[title],[aria-label],[data-l]')].forEach(e=>['placeholder','title','aria-label','data-l'].forEach(a=>{const v=e.getAttribute?.(a);if(v&&AR.test(v)){const x=tr(v);if(x!==v)e.setAttribute(a,x)}}))}
new MutationObserver(l=>{if(isEn())l.forEach(m=>m.addedNodes.forEach(trDom))}).observe(document.body,{childList:true,subtree:true});
S=load();route();if(SY.url&&R.p==='app')syncNow();
