/* KANQ (Kayakalp & NQAS OSCE) : app logic (cover, home, theme, online/offline, Kayakalp exam) */
const CFG={SECONDS:30,MODE:'set',EARLY_NEXT:true,
  SUBMIT_URL:'https://script.google.com/macros/s/AKfycbzjzwfLGgNQqqi8xBCzYDen99uOY-f2QR9EBJAXnyPpJeJL0lWbfOTCKMyo7iM_Tjg8Cg/exec'};
/* MODE 'set' = each person gets one random set (A-D); 'pool' = random mix of 25 MCQ + 5 blanks from all sets.
   SUBMIT_URL = Google Apps Script web-app URL that records results. Results taken offline are queued and sent when online. */
const K='kayakalp_exam_v1',OB='kq_outbox',TH='kq_theme',app=document.getElementById('app');
let S=null,timer=null,shown=-1,deferred=null;
try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
/* ---------- language (English / Odia / Hindi, remembered) ---------- */
const LK='kq_lang';let lang='en';
try{const s=localStorage.getItem(LK);if(L[s])lang=s}catch(e){}
const t=(k,...x)=>{const v=(L[lang][k]!==undefined?L[lang][k]:L.en[k]);return typeof v==='function'?v(...x):v};

/* ---------- toast ---------- */
let tt;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3200)}

/* ---------- theme (light / dark, remembered; first run follows the phone) ---------- */
const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
function paintTheme(){
  const d=isDark();$('theme').innerHTML=d?SUN:MOON;
  const al=t(d?'toLight':'toDark');$('theme').setAttribute('aria-label',al);$('theme').title=al;
  document.querySelector('meta[name=theme-color]').content=d?'#0a2523':'#0e5a52';
}
try{const t=localStorage.getItem(TH);if(t)document.documentElement.dataset.theme=t}catch(e){}
$('theme').onclick=()=>{const n=isDark()?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem(TH,n)}catch(e){}paintTheme()};
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',paintTheme);
paintTheme();

/* ---------- online / offline (automatic) ---------- */
function paintNet(){
  const on=navigator.onLine,p=$('net');p.classList.toggle('off',!on);p.querySelector('em').textContent=t(on?'online':'offline');
}
addEventListener('online',()=>{paintNet();toast(t('back')+(outbox().length?t('sending'):''));flush()});
addEventListener('offline',()=>{paintNet();toast(t('offToast'))});
paintNet();

/* ---------- outbox: results are queued, sent when online ---------- */
const outbox=()=>{try{return JSON.parse(localStorage.getItem(OB))||[]}catch(e){return[]}};
const setOb=a=>{try{localStorage.setItem(OB,JSON.stringify(a))}catch(e){}};
let flushing=false;
async function flush(){
  if(flushing||!CFG.SUBMIT_URL||!navigator.onLine)return;flushing=true;
  for(const p of outbox()){
    try{await fetch(CFG.SUBMIT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify(p)});setOb(outbox().filter(x=>x.id!==p.id))}
    catch(e){break}
  }
  flushing=false;paintSync();
}
function paintSync(){
  const el=$('sync');if(!el||!S||!S.res)return;
  const wait=outbox().some(p=>p.id===S.t0);
  el.className='sync'+(wait?' wait':'');
  el.textContent=!CFG.SUBMIT_URL?'':t(wait?'syncWait':'syncOk');
}

/* ---------- PWA install + service worker ---------- */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=$('inst');if(b)b.hidden=false});
addEventListener('appinstalled',()=>{deferred=null;const b=$('inst');if(b)b.hidden=true;toast(t('inst'))});
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
    r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{
      if(w.state==='installed')toast(t(navigator.serviceWorker.controller?'upd':'rdy'))})});
  }).catch(()=>{}));
}

/* ---------- header: language + share (QR / link) ---------- */
function applyLang(){
  const h=document.documentElement;h.lang=LH[lang];h.dataset.lang=lang;
  $('langc').textContent=LC[lang];$('lang').setAttribute('aria-label',t('langT'));$('lang').title=t('langT');
  $('share').setAttribute('aria-label',t('shT'));$('share').title=t('shT');
  document.title='KANQ – '+L.en.sub;paintNet();paintTheme();
}
function setLang(l){
  lang=l;try{localStorage.setItem(LK,l)}catch(e){}applyLang();
  const keep=cur===landing?['n','d','f'].map(k=>$(k)?$(k).value:''):null;
  if(S&&S.stage==='exam'){shown=-1;tick()}else if(S&&S.stage==='done')result();
  else{cur();if(keep)['n','d','f'].forEach((k,x)=>{if($(k))$(k).value=keep[x]})}
}
function closeSheet(){const b=$('bk');if(b)b.remove()}
function sheet(html){
  closeSheet();const b=document.createElement('div');b.className='bk';b.id='bk';
  b.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${html}<button class="btn ghost" id="sx">${t('close')}</button></div>`;
  b.onclick=e=>{if(e.target===b)closeSheet()};document.body.appendChild(b);$('sx').onclick=closeSheet;return b;
}
$('lang').onclick=()=>{
  const b=sheet(`<h2>${t('langT')}</h2>`+Object.keys(LN).map(k=>`<button class="lopt${k===lang?' on':''}" data-l="${k}"><span>${LN[k]}</span><span>${k===lang?'✓':''}</span></button>`).join(''));
  b.querySelectorAll('.lopt').forEach(x=>x.onclick=()=>{setLang(x.dataset.l);closeSheet()});
};
$('share').onclick=()=>{
  const u=location.href.split('#')[0].split('?')[0];let svg='';
  try{const q=qrcode(0,'M');q.addData(u);q.make();svg=q.createSvgTag(4,0)}catch(e){}
  const b=sheet(`<h2>${t('shT')}</h2><p class="sub" style="margin:0">${t('shD')}</p>${svg?`<div id="qr">${svg}</div>`:''}<div class="link">${esc(u)}</div>
  ${navigator.share?`<button class="btn" id="shn">${t('shLink')}</button>`:''}<button class="btn${navigator.share?' ghost':''}" id="cp">${t('copy')}</button>`);
  const sn=b.querySelector('#shn');if(sn)sn.onclick=()=>navigator.share({title:'KANQ',text:L.en.sub,url:u}).catch(()=>{});
  b.querySelector('#cp').onclick=async()=>{
    try{await navigator.clipboard.writeText(u)}catch(e){const x=document.createElement('textarea');x.value=u;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(_){}x.remove()}
    toast(t('copied'));
  };
};

/* ---------- views ---------- */
let cur=cover;
function setCover(on){document.body.classList.toggle('on-cover',on)}
function cover(){
  cur=cover;setCover(true);scrollTo(0,0);
  app.style.cssText='max-width:none;padding:0';
  app.innerHTML=`<section class="cover"><img src="icons/cover-icon.png" alt="KANQ">
  <h1>KANQ<small>${esc(t('sub'))}</small></h1>
  <p>${t('org')}</p><p>${t('tag')}</p>
  <div class="chips"><b>${t('chipK')}</b><b>NQAS OSCE</b><b>${t('chipO')}</b></div>
  <button class="btn" id="enter">${t('start')}</button><div class="ver">v1.1</div></section>`;
  $('enter').onclick=()=>{try{sessionStorage.setItem('kq_seen',1)}catch(e){}home()};
}
function view(){setCover(false);app.style.cssText='';scrollTo(0,0)}
function home(){
  cur=home;view();
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone();
  app.innerHTML=`<h1>${t('welcome')}</h1><p class="sub">${t('choose')}</p>
  <button class="mod" id="m1"><div class="ic">KY</div><div><h2>${t('m1')}</h2><p>${t('m1d',CFG.SECONDS)}</p></div><span class="tag">${t('open')}</span></button>
  <button class="mod soon" id="m2"><div class="ic">OS</div><div><h2>${t('m2')}</h2><p>${t('m2d')}</p></div><span class="tag">${t('soon')}</span></button>
  <button class="btn" id="inst" hidden>${t('install')}</button>
  ${ios?`<p class="note">${t('ios')}</p>`:''}
  <button class="btn ghost" id="cv">${t('toCover')}</button>`;
  $('m1').onclick=landing;
  $('m2').onclick=()=>toast(t('soonT'));
  $('cv').onclick=()=>{try{sessionStorage.removeItem('kq_seen')}catch(e){}cover()};
  const b=$('inst');b.hidden=!deferred||standalone();
  b.onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;b.hidden=true};
}
const g=id=>$(id).value.trim();
function landing(){
  cur=landing;view();
  app.innerHTML=`<h1>${t('l1')}<br>${t('l2')}</h1>
  <p class="sub">${t('lsub')}</p>
  <div class="card"><label for="n">${t('name')}</label><input id="n" type="text" autocomplete="name">
  <label for="d">${t('desig')}</label><input id="d" type="text">
  <label for="f">${t('fac')}</label><input id="f" type="text">
  <p class="err" id="e"></p>
  <button class="btn" id="go">${t('go')}</button>
  <ul class="rules"><li>${t('r1')}</li><li>${t('r2',CFG.SECONDS)}</li><li>${t('r3')}</li><li>${t('r4')}</li></ul></div>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  $('hm').onclick=home;
  $('go').onclick=()=>{
    const n=g('n'),d=g('d'),f=g('f');
    if(!n||!d||!f){$('e').textContent=t('err');return}
    const p=makePaper();S={stage:'exam',n,d,f,p,i:0,a:{},dl:Date.now()+CFG.SECONDS*1000,t0:Date.now()};save();run();
  };
}

/* ---------- exam engine (unchanged behaviour) ---------- */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makePaper(){
  const ks=Object.keys(D);let id,mcq,fib;
  if(CFG.MODE==='pool'){id='Mixed';mcq=shuffle(ks.flatMap(k=>D[k].mcq)).slice(0,25);fib=shuffle(ks.flatMap(k=>D[k].fib)).slice(0,5)}
  else{id=ks[Math.floor(Math.random()*ks.length)];mcq=shuffle([...D[id].mcq]);fib=shuffle([...D[id].fib])}
  return{id,items:[...mcq.map(m=>({t:'m',q:m.q,o:shuffle(m.o.map((x,i)=>({x,ok:i===m.a})))})),...fib.map(f=>({t:'f',q:f.q,a:f.a,alt:f.alt||[]}))]};
}
const W={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
const norm=s=>String(s||'').toLowerCase().replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/g,m=>W[m]).replace(/-/g,' ').replace(/[^a-z0-9.,\s]/g,'').replace(/\s+/g,' ').trim();
const nums=s=>(norm(s).match(/\d+(\.\d+)?/g)||[]).join(',');
function fibOk(it,v){
  const ni=norm(v);if(!ni)return false;
  for(const a of [it.a,...it.alt]){const na=norm(a);
    if(ni===na||ni.replace(/ /g,'')===na.replace(/ /g,''))return true;
    if((na.match(/\d+/g)||[]).length>1&&nums(v)===nums(a))return true;
    if(!na.includes(' ')&&ni.split(' ').length<=3&&ni.split(' ').includes(na))return true}
  return false;
}
function run(){view();shown=-1;clearInterval(timer);tick();timer=setInterval(tick,250)}
function tick(){
  const n=S.p.items.length,now=Date.now();
  while(S.i<n&&now>=S.dl){S.i++;S.dl+=CFG.SECONDS*1000}
  if(S.i>=n){finish();return}
  if(shown!==S.i){save();draw()}
  const rem=Math.max(0,S.dl-now),r=$('ring');if(!r)return;
  r.querySelector('.fg').style.strokeDashoffset=276.46*(1-rem/(CFG.SECONDS*1000));
  r.querySelector('b').textContent=Math.ceil(rem/1000);r.classList.toggle('low',rem<=8000);
}
function draw(){
  shown=S.i;const it=S.p.items[S.i],n=S.p.items.length,sel=S.a[S.i];
  let body;
  if(it.t==='m')body=it.o.map((o,k)=>`<button class="opt${sel===k?' on':''}" data-k="${k}"><span>${'ABCD'[k]}</span>${esc(o.x)}</button>`).join('');
  else body=`<input id="fi" type="text" autocomplete="off" autocapitalize="off" placeholder="${t('ph')}" value="${esc(sel||'')}">`;
  const q=esc(it.q).replace(/_{3,}/g,'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
  app.innerHTML=`<div class="top"><div class="bar"><i style="width:${S.i/n*100}%"></i></div><div class="meta">${t('of',S.i+1,n)}</div></div>
  <div class="card"><div class="ring" id="ring"><svg width="96" height="96" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><b></b></div>
  <div class="q">${q}</div>${body}
  ${CFG.EARLY_NEXT?`<button class="btn" id="nx">${t(S.i===n-1?'fin':'next')}</button>`:''}
  <p class="note">${t(it.t==='m'?'n1':'n2')}${t('n3')}</p></div>`;
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{S.a[S.i]=+b.dataset.k;save();app.querySelectorAll('.opt').forEach(x=>x.classList.toggle('on',x===b))});
  const fi=$('fi');if(fi)fi.oninput=()=>{S.a[S.i]=fi.value;save()};
  const nx=$('nx');if(nx)nx.onclick=()=>{S.i++;S.dl=Date.now()+CFG.SECONDS*1000;tick()};
}
function finish(){
  clearInterval(timer);const its=S.p.items;let m=0,f=0;
  its.forEach((it,i)=>{const a=S.a[i];if(it.t==='m'){if(a!==undefined&&it.o[a].ok)m++}else if(fibOk(it,a))f++});
  S.stage='done';S.res={m,f,total:m+f,max:its.length,end:new Date().toLocaleString('en-IN')};save();
  if(CFG.SUBMIT_URL){
    const ob=outbox();
    if(!ob.some(p=>p.id===S.t0)){ob.push({id:S.t0,name:S.n,designation:S.d,facility:S.f,set:S.p.id,mcq:m,fib:f,total:m+f,max:its.length,submitted:S.res.end});setOb(ob)}
    flush();
  }
  result();
}
function result(){
  cur=result;view();const r=S.res;
  app.innerHTML=`<h1>${t('done')}</h1><p class="sub">${t('thanks',esc(S.n))}</p>
  <div class="card"><div class="score">${r.total}<small style="font-size:28px;color:var(--mute)"> / ${r.max}</small></div>
  <dl class="slip"><dt>${t('cName')}</dt><dd>${esc(S.n)}</dd><dt>${t('cDes')}</dt><dd>${esc(S.d)}</dd><dt>${t('cFac')}</dt><dd>${esc(S.f)}</dd><dt>${t('cSet')}</dt><dd>${esc(S.p.id)}</dd><dt>${t('cMcq')}</dt><dd>${r.m} / 25</dd><dt>${t('cFib')}</dt><dd>${r.f} / 5</dd><dt>${t('cSub')}</dt><dd>${esc(r.end)}</dd></dl>
  <div class="sync" id="sync"></div></div>
  <button class="btn ghost" id="rs">${t('newP')}</button>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  paintSync();
  const clear=()=>{try{localStorage.removeItem(K)}catch(e){}S=null};
  const b=$('rs');b.onclick=()=>{if(b.dataset.s){clear();landing()}else{b.dataset.s=1;b.textContent=t('clr')}};
  $('hm').onclick=()=>{if(outbox().length&&S&&outbox().some(p=>p.id===S.t0)){toast(t('willSend'));}clear();home()};
}

/* ---------- start ---------- */
applyLang();flush();
if(S&&S.stage==='exam')run();
else if(S&&S.stage==='done')result();
else{let seen=false;try{seen=sessionStorage.getItem('kq_seen')}catch(e){}seen?home():cover()}
