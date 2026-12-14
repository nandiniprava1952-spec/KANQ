/* KANQ-kayakalp & NQAS OSCE : app logic (cover, home, theme, online/offline, Kayakalp exam) */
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

/* ---------- toast ---------- */
let tt;function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3200)}

/* ---------- theme (light / dark, remembered; first run follows the phone) ---------- */
const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
function paintTheme(){
  const d=isDark();$('theme').innerHTML=d?SUN:MOON;
  $('theme').setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme');
  document.querySelector('meta[name=theme-color]').content=d?'#0a2523':'#0e5a52';
}
try{const t=localStorage.getItem(TH);if(t)document.documentElement.dataset.theme=t}catch(e){}
$('theme').onclick=()=>{const n=isDark()?'light':'dark';document.documentElement.dataset.theme=n;try{localStorage.setItem(TH,n)}catch(e){}paintTheme()};
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',paintTheme);
paintTheme();

/* ---------- online / offline (automatic) ---------- */
function paintNet(){
  const on=navigator.onLine,p=$('net');p.classList.toggle('off',!on);p.querySelector('em').textContent=on?'Online':'Offline';
}
addEventListener('online',()=>{paintNet();toast('Back online'+(outbox().length?' — sending saved results…':''));flush()});
addEventListener('offline',()=>{paintNet();toast('You’re offline — the app keeps working')});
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
  el.textContent=!CFG.SUBMIT_URL?'':wait?'Saved on this phone — will be submitted automatically when you are online.':'Result submitted ✓';
}

/* ---------- PWA install + service worker ---------- */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=$('inst');if(b)b.hidden=false});
addEventListener('appinstalled',()=>{deferred=null;const b=$('inst');if(b)b.hidden=true;toast('App installed')});
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
    r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{
      if(w.state==='installed')toast(navigator.serviceWorker.controller?'Update ready — reopen the app':'Ready to use offline ✓')})});
  }).catch(()=>{}));
}

/* ---------- views ---------- */
function setCover(on){document.body.classList.toggle('on-cover',on)}
function cover(){
  setCover(true);scrollTo(0,0);
  app.style.cssText='max-width:none;padding:0';
  app.innerHTML=`<section class="cover"><img src="icons/cover-icon.png" alt="KANQ app icon">
  <h1>KANQ-kayakalp<small>&amp; NQAS OSCE</small></h1>
  <p>National Health Mission, Odisha</p><p>Quality assessment, made simple</p>
  <div class="chips"><b>Kayakalp exam</b><b>NQAS OSCE</b><b>Works offline</b></div>
  <button class="btn" id="enter">Get started</button><div class="ver">v1.0</div></section>`;
  $('enter').onclick=()=>{try{sessionStorage.setItem('kq_seen',1)}catch(e){}home()};
}
function view(){setCover(false);app.style.cssText='';scrollTo(0,0)}
function home(){
  view();
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone();
  app.innerHTML=`<h1>Welcome</h1><p class="sub">Choose a module to begin.</p>
  <button class="mod" id="m1"><div class="ic">KY</div><div><h2>Kayakalp Assessor Exam</h2><p>30 questions · 30 seconds each</p></div><span class="tag">Open</span></button>
  <button class="mod soon" id="m2"><div class="ic">OS</div><div><h2>NQAS OSCE</h2><p>Station-based clinical assessment</p></div><span class="tag">Soon</span></button>
  <button class="btn" id="inst" hidden>Install app on this phone</button>
  ${ios?'<p class="note">To install: tap Share, then “Add to Home Screen”.</p>':''}
  <button class="btn ghost" id="cv">Back to cover</button>`;
  $('m1').onclick=landing;
  $('m2').onclick=()=>toast('NQAS OSCE content is coming soon');
  $('cv').onclick=()=>{try{sessionStorage.removeItem('kq_seen')}catch(e){}cover()};
  const b=$('inst');b.hidden=!deferred||standalone();
  b.onclick=async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;b.hidden=true};
}
const g=id=>$(id).value.trim();
function landing(){
  view();
  app.innerHTML=`<h1>Kayakalp External Assessor<br>Post-training examination</h1>
  <p class="sub">National Health Mission, Odisha · CHC, SDH and DHH</p>
  <div class="card"><label for="n">Name</label><input id="n" type="text" autocomplete="name">
  <label for="d">Designation</label><input id="d" type="text">
  <label for="f">Facility / District</label><input id="f" type="text">
  <p class="err" id="e"></p>
  <button class="btn" id="go">Start examination</button>
  <ul class="rules"><li>30 questions, one mark each.</li><li>Each question stays for ${CFG.SECONDS} seconds, then the next one appears on its own.</li><li>You cannot go back. Your paper is different from other participants’.</li><li>Works without internet. Your result is sent when you are online.</li></ul></div>
  <button class="btn ghost" id="hm">Back to home</button>
  <button class="btn ghost" id="sh">Show QR code to share this app</button><div id="qrbox"></div>`;
  $('hm').onclick=home;
  $('go').onclick=()=>{
    const n=g('n'),d=g('d'),f=g('f');
    if(!n||!d||!f){$('e').textContent='Please fill in your name, designation and facility or district.';return}
    const p=makePaper();S={stage:'exam',n,d,f,p,i:0,a:{},dl:Date.now()+CFG.SECONDS*1000,t0:Date.now()};save();run();
  };
  $('sh').onclick=()=>{
    const u=location.href.split('#')[0].split('?')[0],b=$('qrbox');let svg='';
    try{const q=qrcode(0,'M');q.addData(u);q.make();svg=q.createSvgTag(4,0)}catch(e){}
    b.innerHTML=(svg?`<div id="qr">${svg}</div>`:'')+`<div class="link">${esc(u)}</div>`;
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
  else body=`<input id="fi" type="text" autocomplete="off" autocapitalize="off" placeholder="Type your answer" value="${esc(sel||'')}">`;
  const q=esc(it.q).replace(/_{3,}/g,'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
  app.innerHTML=`<div class="top"><div class="bar"><i style="width:${S.i/n*100}%"></i></div><div class="meta">${S.i+1} of ${n}</div></div>
  <div class="card"><div class="ring" id="ring"><svg width="96" height="96" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><b></b></div>
  <div class="q">${q}</div>${body}
  ${CFG.EARLY_NEXT?`<button class="btn" id="nx">${S.i===n-1?'Finish examination':'Next question'}</button>`:''}
  <p class="note">${it.t==='m'?'Choose one option.':'For a blank with several answers, separate them with commas.'} The next question appears when the timer ends.</p></div>`;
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
  view();const r=S.res;
  app.innerHTML=`<h1>Examination complete</h1><p class="sub">Thank you, ${esc(S.n)}. Show this screen to the coordinator.</p>
  <div class="card"><div class="score">${r.total}<small style="font-size:28px;color:var(--mute)"> / ${r.max}</small></div>
  <dl class="slip"><dt>Name</dt><dd>${esc(S.n)}</dd><dt>Designation</dt><dd>${esc(S.d)}</dd><dt>Facility / District</dt><dd>${esc(S.f)}</dd><dt>Question set</dt><dd>${esc(S.p.id)}</dd><dt>Multiple choice</dt><dd>${r.m} / 25</dd><dt>Fill in the blanks</dt><dd>${r.f} / 5</dd><dt>Submitted</dt><dd>${esc(r.end)}</dd></dl>
  <div class="sync" id="sync"></div></div>
  <button class="btn ghost" id="rs">Start for a new participant</button>
  <button class="btn ghost" id="hm">Back to home</button>`;
  paintSync();
  const clear=()=>{try{localStorage.removeItem(K)}catch(e){}S=null};
  const b=$('rs');b.onclick=()=>{if(b.dataset.s){clear();landing()}else{b.dataset.s=1;b.textContent='Tap again to clear this result'}};
  $('hm').onclick=()=>{if(outbox().length&&S&&outbox().some(p=>p.id===S.t0)){toast('Result will be sent automatically when you are online');}clear();home()};
}

/* ---------- start ---------- */
flush();
if(S&&S.stage==='exam')run();
else if(S&&S.stage==='done')result();
else{let seen=false;try{seen=sessionStorage.getItem('kq_seen')}catch(e){}seen?home():cover()}
