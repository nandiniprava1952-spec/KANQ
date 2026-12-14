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
/* Header badge: appears while the app is installing / updating, then shows "Done" briefly and disappears. */
let bt,bMode=null;
function badge(mode,done){
  const el=$('busy');if(!el)return;clearTimeout(bt);
  if(!mode){el.classList.remove('show','done');bMode=null;return}
  bMode=mode;el.classList.add('show');el.classList.toggle('done',!!done);
  el.querySelector('em').textContent=t(done?'bDone':mode==='upd'?'bUpd':'bInst');
  if(done)bt=setTimeout(()=>badge(null),2200);
  else bt=setTimeout(()=>badge(null),60000);          // safety: never get stuck on screen
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=$('inst');if(b)b.hidden=false});
addEventListener('appinstalled',()=>{deferred=null;const b=$('inst');if(b)b.hidden=true;badge('inst',true);toast(t('inst'))});
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function trackWorker(w,isUpdate){
  if(!w)return;const mode=isUpdate?'upd':'inst';
  if(w.state==='activated'||w.state==='redundant')return;
  badge(mode);
  w.addEventListener('statechange',()=>{
    if(w.state==='installed'&&isUpdate)toast(t('upd'));
    if(w.state==='activated')badge(mode,true);                 // finished: show Done, then hide
    if(w.state==='redundant')badge(null);                      // failed: just hide
  });
}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  const had=!!navigator.serviceWorker.controller;               // true = an older version already runs this page
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
    if(r.installing)trackWorker(r.installing,had);              // worker already busy when the page loaded
    r.addEventListener('updatefound',()=>trackWorker(r.installing,!!navigator.serviceWorker.controller));
    const check=()=>{r.update().catch(()=>{})};                  // look for a new version now and whenever the app is reopened
    check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  }).catch(()=>{}));
}

/* ---------- header: language + share (QR / link) ---------- */
function applyLang(){
  const h=document.documentElement;h.lang=LH[lang];h.dataset.lang=lang;
  $('langc').textContent=LC[lang];$('lang').setAttribute('aria-label',t('langT'));$('lang').title=t('langT');
  $('share').setAttribute('aria-label',t('shT'));$('share').title=t('shT');
  document.title='KANQ – '+L.en.sub;paintNet();paintTheme();if(bMode&&$('busy'))badge(bMode,$('busy').classList.contains('done'));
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
/* QR + link as ONE picture (so both travel together when shared to WhatsApp etc.) */
function qrPng(u){
  const q=qrcode(0,'M');q.addData(u);q.make();
  const n=q.getModuleCount(),px=10,quiet=4,qs=(n+quiet*2)*px,pad=40,W=Math.max(qs+pad*2,640);
  const c=document.createElement('canvas'),x=c.getContext('2d');
  const fs=u.length>46?22:26,ff='600 '+fs+'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  x.font=ff;const lines=[];let ln='';
  for(const ch of u){if(x.measureText(ln+ch).width>W-pad*2){lines.push(ln);ln=ch}else ln+=ch}
  if(ln)lines.push(ln);
  const top=pad+64,H=top+qs+28+lines.length*(fs+8)+pad;
  c.width=W;c.height=H;x.fillStyle='#fff';x.fillRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='alphabetic';
  x.fillStyle='#0e5a52';x.font='700 46px Georgia,serif';x.fillText('KANQ',W/2,pad+40);
  const ox=(W-qs)/2;x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(ox+(k+quiet)*px,top+(r+quiet)*px,px,px);
  x.fillStyle='#0e5a52';x.font=ff;
  lines.forEach((l,i)=>x.fillText(l,W/2,top+qs+28+fs+i*(fs+8)));
  return new Promise(res=>c.toBlob(res,'image/png'));
}
$('share').onclick=()=>{
  const u=location.href.split('#')[0].split('?')[0];let svg='';
  try{const q=qrcode(0,'M');q.addData(u);q.make();svg=q.createSvgTag(4,0)}catch(e){}
  const msg=t('shTxt')+'\n'+u;
  const b=sheet(`<h2>${t('shT')}</h2><p class="sub" style="margin:0 0 10px">${t('shD')}</p>
  <div class="sharebox">${svg?`<div id="qr">${svg}</div>`:''}<div class="link">${esc(u)}</div></div>
  <button class="btn" id="shn">${t('shAll')}</button>
  <div class="row2"><button class="btn ghost" id="cp">${t('copy')}</button><button class="btn ghost" id="sv">${t('saveQr')}</button></div>`);
  const file=async()=>{const bl=await qrPng(u);return bl?new File([bl],'KANQ-QR.png',{type:'image/png'}):null};
  b.querySelector('#shn').onclick=async()=>{
    try{
      const f=await file();
      if(navigator.share){
        if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'KANQ',text:msg});return}
        await navigator.share({title:'KANQ',text:t('shTxt'),url:u});return;
      }
    }catch(e){if(e&&e.name==='AbortError')return}
    copyLink(u);
  };
  b.querySelector('#cp').onclick=()=>copyLink(u);
  b.querySelector('#sv').onclick=async()=>{
    const f=await file();if(!f)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='KANQ-QR.png';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  };
};
async function copyLink(u){
  try{await navigator.clipboard.writeText(u)}catch(e){const x=document.createElement('textarea');x.value=u;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(_){}x.remove()}
  toast(t('copied'));
}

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
  <button class="btn" id="enter">${t('start')}</button><div class="ver" id="ver">v1.2</div></section>`;
  {let c=0,tm;$('ver').onclick=()=>{c++;clearTimeout(tm);tm=setTimeout(()=>c=0,2000);if(c>=5){c=0;admin()}}}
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
  b.onclick=async()=>{if(!deferred)return;deferred.prompt();const c=await deferred.userChoice;deferred=null;b.hidden=true;if(c&&c.outcome==='accepted')badge('inst')};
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

/* ---------- question bank: built-in sets (data.js) or sets published by the admin ---------- */
const QB='kq_bank';let BANK=D,BANKV='';
/*QHELP-START*/
function chkSets(s){
  if(!s||typeof s!=='object')return 'No question sets found in the file.';
  const ks=Object.keys(s);if(!ks.length||ks.length>12)return 'Use 1 to 12 sets.';
  for(const k of ks){const v=s[k];
    if(!k.trim()||k.length>12)return 'Set names must be 1–12 characters.';
    if(!v||!Array.isArray(v.mcq)||!Array.isArray(v.fib))return 'Set '+k+' is not valid.';
    if(v.mcq.length!==25)return 'Set '+k+' has '+v.mcq.length+' MCQ — exactly 25 are needed.';
    if(v.fib.length!==5)return 'Set '+k+' has '+v.fib.length+' fill-in-the-blank — exactly 5 are needed.';
    for(const m of v.mcq)if(!m||!String(m.q||'').trim()||!Array.isArray(m.o)||m.o.length!==4||m.o.some(x=>!String(x).trim())||!(m.a>=0&&m.a<=3&&m.a%1===0))return 'Set '+k+' has an incomplete MCQ.';
    for(const f of v.fib)if(!f||!String(f.q||'').trim()||!String(f.a==null?'':f.a).trim())return 'Set '+k+' has an incomplete fill-in-the-blank.';
  }
  return '';
}
function parseCSV(t,d){
  const rows=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
    else if(ch==='"')q=true;
    else if(ch===d){r.push(c);c=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x.trim()!==''))rows.push(r);r=[]}
    else c+=ch}
  r.push(c);if(r.some(x=>x.trim()!==''))rows.push(r);return rows;
}
function rowsToSets(rows){
  const sets={},err=[];let off=1;
  if(rows.length&&/^set$/i.test(String(rows[0][0]).trim())){rows=rows.slice(1);off=2}
  rows.forEach((r,i)=>{
    const n=i+off,c=Array.from({length:9},(_,k)=>String(r[k]==null?'':r[k]).trim()),ty=c[1].toUpperCase();
    if(!c[0]||!c[2]){err.push('Row '+n+': Set and Question are required.');return}
    const S=sets[c[0]]=sets[c[0]]||{mcq:[],fib:[]};
    if(ty==='MCQ'){
      const o=c.slice(3,7);let a=c[7].toUpperCase();a=/^[1-4]$/.test(a)?+a-1:/^[A-D]$/.test(a)?'ABCD'.indexOf(a):-1;
      if(o.some(x=>!x))err.push('Row '+n+': all 4 options are needed.');
      else if(a<0)err.push('Row '+n+': Answer must be 1, 2, 3 or 4.');
      else S.mcq.push({q:c[2],o,a});
    }else if(ty==='FIB'||ty==='FILL'){
      if(!c[7])err.push('Row '+n+': the Answer is empty.');
      else S.fib.push({q:c[2],a:c[7],alt:c[8].split('|').map(x=>x.trim()).filter(Boolean)});
    }else err.push('Row '+n+': Type must be MCQ or FIB.');
  });
  return{sets,err};
}
const cq=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
function bankCSV(sets){
  const rows=[['Set','Type','Question','Option 1','Option 2','Option 3','Option 4','Answer','Alt answers (separate with |)']];
  for(const k of Object.keys(sets)){
    sets[k].mcq.forEach(m=>rows.push([k,'MCQ',m.q,...m.o,m.a+1,'']));
    sets[k].fib.forEach(f=>rows.push([k,'FIB',f.q,'','','','',f.a,(f.alt||[]).join(' | ')]));
  }
  return '\ufeff'+rows.map(r=>r.map(cq).join(',')).join('\r\n');
}
/*QHELP-END*/
function applyBank(sets,v){BANK=sets;BANKV=String(v);try{localStorage.setItem(QB,JSON.stringify({v:BANKV,sets}))}catch(e){}}
function resetBank(){BANK=D;BANKV='';try{localStorage.removeItem(QB)}catch(e){}}
try{const b=JSON.parse(localStorage.getItem(QB));if(b&&b.sets&&!chkSets(b.sets)){BANK=b.sets;BANKV=String(b.v)}}catch(e){}
async function syncBank(){            // fetch the latest published sets when online; keep cached/built-in ones otherwise
  if(!CFG.SUBMIT_URL||!navigator.onLine)return;
  try{
    const j=await(await fetch(CFG.SUBMIT_URL+'?action=questions',{cache:'no-store'})).json();
    if(!j||!j.ok)return;
    if(!j.sets){if(BANKV)resetBank();return}
    if(String(j.version)===BANKV||chkSets(j.sets))return;
    applyBank(j.sets,j.version);
  }catch(e){}
}
addEventListener('online',syncBank);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncBank()});

/* ---------- exam engine (unchanged behaviour) ---------- */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makePaper(){
  const ks=Object.keys(BANK);let id,mcq,fib;
  if(CFG.MODE==='pool'){id='Mixed';mcq=shuffle(ks.flatMap(k=>BANK[k].mcq)).slice(0,25);fib=shuffle(ks.flatMap(k=>BANK[k].fib)).slice(0,5)}
  else{id=ks[Math.floor(Math.random()*ks.length)];mcq=shuffle([...BANK[id].mcq]);fib=shuffle([...BANK[id].fib])}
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

/* ---------- admin: PIN, results table, facility averages, CSV (open with #admin, or tap the version on the cover 5 times) ---------- */
const EYE='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
const AP='kq_admin_pin';let AD=[];
const num=x=>Number(x)||0,pct=r=>num(r.total)/(num(r.max)||30)*100,f1=x=>(Math.round(x*10)/10).toFixed(1);
const fdate=s=>{const d=new Date(s);return isNaN(d)?String(s):d.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})};
function adminLock(msg){
  cur=admin;view();app.style.maxWidth='980px';
  app.innerHTML=`<h1>Admin</h1><p class="sub">Enter the admin PIN to view results.</p>
  <div class="card"><label for="ap">PIN</label><div class="pinrow"><input id="ap" type="password" autocomplete="off" autocapitalize="off"><button type="button" class="ibtn" id="apv" aria-pressed="false" aria-label="Show PIN" title="Show PIN">${EYE}</button></div>
  <p class="err" id="ae">${esc(msg||'')}</p><button class="btn" id="ago">View results</button></div>
  <button class="btn ghost" id="ahm">${t('toHome')}</button>`;
  const go=()=>{const v=$('ap').value.trim();if(!v){$('ae').textContent='Enter the PIN.';return}adminLoad(v)};
  $('apv').onclick=()=>{const i=$('ap'),show=i.type==='password';i.type=show?'text':'password';
    $('apv').innerHTML=show?EYEOFF:EYE;$('apv').setAttribute('aria-pressed',show);
    const l=show?'Hide PIN':'Show PIN';$('apv').setAttribute('aria-label',l);$('apv').title=l;i.focus()};
  $('ago').onclick=go;$('ap').onkeydown=e=>{if(e.key==='Enter')go()};$('ahm').onclick=leaveAdmin;
}
function leaveAdmin(){try{sessionStorage.removeItem(AP)}catch(e){}if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()}
function admin(){
  let pin='';try{pin=sessionStorage.getItem(AP)||''}catch(e){}
  pin?adminLoad(pin):adminLock();
}
async function adminLoad(pin){
  cur=admin;view();app.style.maxWidth='980px';
  if(!CFG.SUBMIT_URL){adminLock('No submit URL is set in the app.');return}
  if(!navigator.onLine){adminLock('You are offline. Connect to the internet to view results.');return}
  app.innerHTML='<p class="sub">Loading results…</p>';
  try{
    const r=await fetch(CFG.SUBMIT_URL+'?action=results&pin='+encodeURIComponent(pin),{cache:'no-store'});
    const j=await r.json();
    if(!j.ok){try{sessionStorage.removeItem(AP)}catch(e){}adminLock(j.error||'Could not load results.');return}
    try{sessionStorage.setItem(AP,pin)}catch(e){}
    AD=j.rows||[];adminView();
  }catch(e){adminLock('Could not reach the results server. Check the internet and the script deployment.')}
}
function adminView(){
  const n=AD.length,avg=n?AD.reduce((s,r)=>s+num(r.total),0)/n:0,mx=n?Math.max(...AD.map(r=>num(r.total))):0,mn=n?Math.min(...AD.map(r=>num(r.total))):0;
  const grp={};
  AD.forEach(r=>{const raw=String(r.facility||'').trim()||'(blank)',k=raw.toLowerCase().replace(/\s+/g,' ');(grp[k]=grp[k]||{name:raw,n:0,sum:0,p:0});const g=grp[k];g.n++;g.sum+=num(r.total);g.p+=pct(r)});
  const fac=Object.values(grp).sort((a,b)=>b.p/b.n-a.p/a.n);
  app.innerHTML=`<h1>Results</h1><p class="sub">${n} attempt${n===1?'':'s'} recorded</p>
  <div class="stats"><div><b>${n}</b><span>Attempts</span></div><div><b>${n?f1(avg):'–'}</b><span>Average score</span></div><div><b>${n?mx:'–'}</b><span>Highest</span></div><div><b>${n?mn:'–'}</b><span>Lowest</span></div></div>
  <h2 style="font-size:20px;margin:22px 0 8px">Facility-wise average</h2>
  <div class="tw"><table class="tbl"><thead><tr><th>Facility / District</th><th>Attempts</th><th>Avg score</th><th>Avg %</th></tr></thead><tbody>
  ${fac.map(g=>`<tr><td>${esc(g.name)}</td><td>${g.n}</td><td>${f1(g.sum/g.n)}</td><td>${f1(g.p/g.n)}%</td></tr>`).join('')||'<tr><td colspan="4">No data yet</td></tr>'}</tbody></table></div>
  <h2 style="font-size:20px;margin:22px 0 8px">All results</h2>
  <div class="atools"><input id="aq" type="text" placeholder="Search name, facility, designation…" autocomplete="off">
  <select id="as" aria-label="Sort"><option value="new">Newest first</option><option value="hi">Highest score</option><option value="lo">Lowest score</option><option value="nm">Name A–Z</option></select></div>
  <div class="tw"><table class="tbl"><thead><tr><th>#</th><th>Name</th><th>Designation</th><th>Facility / District</th><th>Set</th><th>MCQ</th><th>Fill</th><th>Total</th><th>Received</th></tr></thead><tbody id="ab"></tbody></table></div>
  <p class="note" id="ac"></p>
  <h2 style="font-size:20px;margin:22px 0 8px">Question sets</h2>
  <div class="card">
    <p class="note" id="qsrc"></p>
    <p class="note">Each set needs exactly 25 MCQ and 5 fill-in-the-blank questions. Download the current sets as a CSV, edit it in Excel, then choose it again to publish. (JSON in the same format as data.js also works.)</p>
    <input type="file" id="qf" accept=".csv,.json,text/csv,application/json" hidden>
    <button class="btn ghost" id="qdl">Download current sets (CSV template)</button>
    <button class="btn ghost" id="qch">Choose file to upload…</button>
    <p class="err" id="qe" style="white-space:pre-line"></p><p class="note" id="qm"></p>
    <div id="qpv"></div>
    <button class="btn" id="qup" hidden>Publish to all phones</button>
    <button class="btn ghost" id="qrs" hidden>Go back to built-in questions</button>
  </div>
  <button class="btn" id="adl">Download CSV (opens in Excel)</button>
  <button class="btn ghost" id="arf">Refresh</button>
  <button class="btn ghost" id="aout">Lock &amp; exit admin</button>`;
  const draw=()=>{
    const q=$('aq').value.trim().toLowerCase(),s=$('as').value;
    let l=AD.filter(r=>!q||[r.name,r.facility,r.designation,r.set].join(' ').toLowerCase().includes(q));
    l=[...l].sort(s==='hi'?(a,b)=>num(b.total)-num(a.total):s==='lo'?(a,b)=>num(a.total)-num(b.total):s==='nm'?(a,b)=>String(a.name).localeCompare(String(b.name)):(a,b)=>new Date(b.received)-new Date(a.received));
    $('ab').innerHTML=l.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${esc(r.designation)}</td><td>${esc(r.facility)}</td><td>${esc(r.set)}</td><td>${esc(r.mcq)}</td><td>${esc(r.fib)}</td><td><b>${esc(r.total)}</b>/${esc(r.max)}</td><td>${esc(fdate(r.received))}</td></tr>`).join('')||'<tr><td colspan="9">No matching results</td></tr>';
    $('ac').textContent=l.length+' shown';
  };
  $('aq').oninput=draw;$('as').onchange=draw;draw();
  adminQ();$('adl').onclick=csv;$('arf').onclick=()=>adminLoad(sessionStorage.getItem(AP));$('aout').onclick=leaveAdmin;
}

function adminQ(){
  let pend=null;
  const qe=m=>{$('qe').textContent=m||'';$('qm').textContent=''},qm=m=>{$('qm').textContent=m||'';$('qe').textContent=''};
  const paint=()=>{
    const ks=Object.keys(BANK);
    $('qsrc').textContent=(BANKV&&BANKV!=='0'?'In use: sets published '+fdate(Number(BANKV)):'In use: built-in questions')+' — '+ks.length+' set'+(ks.length===1?'':'s')+' ('+ks.join(', ')+').';
    $('qrs').hidden=!BANKV||BANKV==='0';
  };
  const post=body=>fetch(CFG.SUBMIT_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({pin:sessionStorage.getItem(AP)||''},body))}).then(r=>r.json());
  paint();
  $('qdl').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bankCSV(BANK)],{type:'text/csv;charset=utf-8'}));
    a.download='KANQ-questions-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  };
  $('qch').onclick=()=>$('qf').click();
  $('qf').onchange=async()=>{
    const f=$('qf').files[0];$('qf').value='';if(!f)return;
    pend=null;$('qup').hidden=true;$('qpv').innerHTML='';qe('');
    let txt=await f.text();txt=txt.replace(/^\ufeff/,'');
    let sets,errs=[];
    try{
      if(/\.json$/i.test(f.name)||/^\s*[{\[]/.test(txt)){const j=JSON.parse(txt);sets=j.sets||j}
      else{
        const first=txt.split(/\r?\n/)[0],d=[',',';','\t'].map(x=>[x,first.split(x).length]).sort((a,b)=>b[1]-a[1])[0][0];
        const o=rowsToSets(parseCSV(txt,d));sets=o.sets;errs=o.err;
      }
    }catch(e){qe('Could not read this file. Use the CSV template or a JSON file.');return}
    const bad=errs.length?errs.slice(0,6).join('\n')+(errs.length>6?'\n…and '+(errs.length-6)+' more problems':''):chkSets(sets);
    if(bad){qe('Not published — please fix:\n'+bad);return}
    pend=sets;
    $('qpv').innerHTML='<div class="tw"><table class="tbl"><thead><tr><th>Set</th><th>MCQ</th><th>Fill blanks</th><th>First question</th></tr></thead><tbody>'+
      Object.keys(sets).map(k=>`<tr><td>${esc(k)}</td><td>${sets[k].mcq.length}</td><td>${sets[k].fib.length}</td><td>${esc(sets[k].mcq[0].q.slice(0,60))}</td></tr>`).join('')+'</tbody></table></div>';
    qm('File is valid. Check the preview, then publish. Phones pick it up the next time they are online. Exams already in progress are not affected.');
    $('qup').hidden=false;
  };
  $('qup').onclick=async()=>{
    if(!pend)return;if(!navigator.onLine){qe('You are offline. Connect to the internet to publish.');return}
    $('qup').disabled=true;qm('Publishing…');let j;
    try{j=await post({action:'saveQuestions',sets:pend})}
    catch(e){                                   // reply unreadable: check whether the server actually took it
      try{const g=await(await fetch(CFG.SUBMIT_URL+'?action=questions',{cache:'no-store'})).json();
        if(g&&g.sets&&String(g.version)!==BANKV&&Object.keys(g.sets).join()===Object.keys(pend).join())j={ok:true,version:g.version}}catch(e2){}
      if(!j)j={ok:false,error:'Could not reach the server. Check the internet and that the script is deployed as a new version.'};
    }
    $('qup').disabled=false;
    if(!j.ok){qe(j.error||'Could not publish.');return}
    applyBank(pend,j.version);pend=null;$('qup').hidden=true;$('qpv').innerHTML='';paint();qm('Published ✓ — all phones will use these sets.');
  };
  $('qrs').onclick=async()=>{
    if(!navigator.onLine){qe('You are offline.');return}
    if(!confirm('Go back to the questions built into the app for all phones?'))return;
    qm('Working…');
    try{const j=await post({action:'resetQuestions'});if(!j.ok){qe(j.error||'Could not reset.');return}}
    catch(e){qe('Could not reach the server.');return}
    resetBank();paint();qm('Done — phones will use the built-in questions.');
  };
}
function csv(){
  const H=['Received','Name','Designation','Facility / District','Set','MCQ (of 25)','Fill blanks (of 5)','Total','Out of','Percent','Submitted (participant device)'];
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const rows=AD.map(r=>[fdate(r.received),r.name,r.designation,r.facility,r.set,r.mcq,r.fib,r.total,r.max,f1(pct(r)),r.submitted]);
  const txt='\ufeff'+[H,...rows].map(r=>r.map(q).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));
  a.download='KANQ-results-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
addEventListener('hashchange',()=>{if(location.hash==='#admin')admin()});

/* ---------- start ---------- */
applyLang();flush();syncBank();
if(location.hash==='#admin')admin();
else if(S&&S.stage==='exam')run();
else if(S&&S.stage==='done')result();
else{let seen=false;try{seen=sessionStorage.getItem('kq_seen')}catch(e){}seen?home():cover()}
