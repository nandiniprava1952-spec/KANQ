/* KANQI (Kayakalp & NQAS initiative) : app logic (cover, home, theme, online/offline, Kayakalp exam) */
const CFG={SECONDS:45,MODE:'set',EARLY_NEXT:true,PASS_PCT:70,
  SUBMIT_URL:'https://script.google.com/macros/s/AKfycbzjzwfLGgNQqqi8xBCzYDen99uOY-f2QR9EBJAXnyPpJeJL0lWbfOTCKMyo7iM_Tjg8Cg/exec'};
/* MODE 'set' = each person gets one random set; 'pool' = random mix of 30 questions from all sets.
   PASS_PCT = pass mark in percent of the paper (70 = 21 of 30, 28 of 40, ...).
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
/* Header badge: appears while the app is installing / updating (kept visible long enough to notice),
   then shows "Done" briefly and disappears. */
const BUSY_MIN=1600,DONE_SHOW=2500;
let bt,bMode=null,bStart=0,bDone=false;
const canInstall=()=>!!deferred&&!standalone();
function paintBadge(){                                    // draws the state on the header pill and on the cover badge (under "Get started")
  const txt=bMode?t(bDone?'bDone':bMode==='upd'?'bUpd':'bInst'):'';
  ['busy','cbusy'].forEach(id=>{const el=$(id);if(!el)return;
    el.classList.toggle('show',!!bMode);el.classList.toggle('done',!!bMode&&bDone);
    const em=el.querySelector('em');if(em)em.textContent=txt});
  const ci=$('cinst');if(ci)ci.hidden=!canInstall()||!!bMode;   // the Install button gives way to the progress badge
}
function badge(mode,done){
  clearTimeout(bt);
  if(!mode){bMode=null;bDone=false;paintBadge();return}
  if(!bMode)bStart=Date.now();
  if(done&&!bDone){                                       // never flash: keep the busy state visible long enough
    const wait=BUSY_MIN-(Date.now()-bStart);
    if(wait>0){bMode=mode;bDone=false;paintBadge();bt=setTimeout(()=>badge(mode,true),wait);return}
  }
  bMode=mode;bDone=!!done;paintBadge();
  bt=setTimeout(()=>badge(null),done?DONE_SHOW:60000);     // 60 s safety: never get stuck on screen
}
const quick=mode=>{badge(mode);badge(mode,true)};        // "it already finished": show busy briefly, then done
async function doInstall(){                               // used by the Install button on the cover and on Home
  const d=deferred;if(!d)return;deferred=null;
  let c=null;try{d.prompt();c=await d.userChoice}catch(e){}
  const b=$('inst');if(b)b.hidden=true;
  if(c&&c.outcome==='accepted')badge('inst');             // shows "Installing…" until the browser reports it is installed
  paintBadge();
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;const b=$('inst');if(b)b.hidden=false;paintBadge()});
addEventListener('appinstalled',()=>{deferred=null;const b=$('inst');if(b)b.hidden=true;badge('inst');badge('inst',true);toast(t('inst'))});
const standalone=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
/* Remember which app version this phone last had. If it changed (or is new) the install/update finished before
   the page could watch it, so we still show the badge. */
async function verStamp(show,fresh){
  try{
    const vs=(await caches.keys()).filter(k=>/^kanq-v\d+$/.test(k)).map(k=>+k.slice(6));if(!vs.length)return;
    const v='v'+Math.max(...vs),old=localStorage.getItem('kq_sw');localStorage.setItem('kq_sw',v);
    if(show&&!bMode&&old!==v&&(old||fresh))quick(old?'upd':'inst');   // no stamp yet + app was already installed = existing user, stay silent
  }catch(e){}
}
function trackWorker(w,isUpdate){
  if(!w)return;const mode=isUpdate?'upd':'inst';
  if(w.state==='redundant')return;
  badge(mode);
  const fin=()=>{badge(mode,true);verStamp(false)};
  if(w.state==='activated'){fin();return}
  w.addEventListener('statechange',()=>{
    if(w.state==='installed'&&isUpdate)toast(t('upd'));
    if(w.state==='activated')fin();                            // finished: show Done, then hide
    if(w.state==='redundant')badge(null);                      // failed: just hide
  });
}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  const had=!!navigator.serviceWorker.controller;               // true = an older version already runs this page
  const go=()=>navigator.serviceWorker.register('sw.js').then(r=>{
    r.addEventListener('updatefound',()=>trackWorker(r.installing,!!navigator.serviceWorker.controller));
    if(r.installing)trackWorker(r.installing,had);              // worker already busy when we looked
    else navigator.serviceWorker.ready.then(()=>{if(!r.installing)verStamp(true,!had)});   // or it already finished
    const check=()=>{r.update().catch(()=>{})};                  // look for a new version now and whenever the app is reopened
    check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  }).catch(()=>{});
  go();                                                         // start right away - do not wait for the page 'load' event
}

/* ---------- header: language + share (QR / link) ---------- */
function applyLang(){
  const h=document.documentElement;h.lang=LH[lang];h.dataset.lang=lang;
  $('langc').textContent=LC[lang];$('lang').setAttribute('aria-label',t('langT'));$('lang').title=t('langT');
  $('share').setAttribute('aria-label',t('shT'));$('share').title=t('shT');
  document.title='KANQI – '+L.en.sub;paintNet();paintTheme();paintBadge();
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
  x.fillStyle='#0e5a52';x.font='700 46px Georgia,serif';x.fillText('KANQI',W/2,pad+40);x.fillStyle='#ff9933';x.fillRect(W/2-36,pad+50,72,5);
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
  const file=async()=>{const bl=await qrPng(u);return bl?new File([bl],'KANQI-QR.png',{type:'image/png'}):null};
  b.querySelector('#shn').onclick=async()=>{
    try{
      const f=await file();
      if(navigator.share){
        if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'KANQI',text:msg});return}
        await navigator.share({title:'KANQI',text:t('shTxt'),url:u});return;
      }
    }catch(e){if(e&&e.name==='AbortError')return}
    copyLink(u);
  };
  b.querySelector('#cp').onclick=()=>copyLink(u);
  b.querySelector('#sv').onclick=async()=>{
    const f=await file();if(!f)return;
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='KANQI-QR.png';document.body.appendChild(a);a.click();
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
  cur=cover;liveStopAll();setCover(true);scrollTo(0,0);
  app.style.cssText='max-width:none;padding:0';
  app.innerHTML=`<section class="cover"><img src="icons/cover-icon.png" alt="KANQI">
  <h1>KANQI<small>${esc(t('sub'))}</small></h1>
  <p>${t('org')}</p><p>${t('tag')}</p>
  <div class="chips"><b>${t('chipK')}</b><b>NQAS OSCE</b><b>${t('chipO')}</b></div>
  <button class="btn" id="enter">${t('start')}</button>
  <div class="cslot"><button class="cinst" id="cinst" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>${t('install')}</button>
  <div class="pill busy cb" id="cbusy" role="status" aria-live="polite"><i></i><em style="font-style:normal"></em></div>
  ${/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone()?`<p class="chint">${t('ios')}</p>`:''}</div>
  <div class="ver" id="ver">v1.9</div></section>`;
  {let c=0,tm;$('ver').onclick=()=>{c++;clearTimeout(tm);tm=setTimeout(()=>c=0,2000);if(c>=5){c=0;admin()}}}
  $('enter').onclick=()=>{try{sessionStorage.setItem('kq_seen',1)}catch(e){}home()};
  $('cinst').onclick=doInstall;paintBadge();
}
function view(){liveStopAll();setCover(false);app.style.cssText='';scrollTo(0,0);const hd=$('hdist');if(hd)hd.style.display='none'}
/* ---- module scope: a phone that arrived by a module's QR, started its exam or joined its live session can open the questions of THAT module only (12 hours) ---- */
const SK='kq_scope',SG={ky:'m1',ot:'m3',nq:'m2'};
function scopeGet(){try{const o=JSON.parse(localStorage.getItem(SK));if(o&&SG[o.g]&&Date.now()-o.t<43200000)return o.g}catch(e){}return''}
function scopeSet(g){return;if(SG[g])try{localStorage.setItem(SK,JSON.stringify({g:g,t:Date.now()}))}catch(e){}}
function scopeClear(){try{localStorage.removeItem(SK)}catch(e){}}
const scopeBlock=g=>false;                                                   // no more 'this phone belongs to one module': every module is guarded by its own host gate (padlock until the host opens it)
const scopeMsg=()=>t('scopeT',t(SG[scopeGet()]));
function scopeScreen(){
  cur=scopeScreen;view();const s=scopeGet();
  app.innerHTML=`<h1>${t(SG[s]||'m1')}</h1><div class="card" style="text-align:center"><p style="font-size:44px;margin:4px 0">🔒</p><p class="lvwait">${scopeMsg()}</p></div><button class="btn ghost" id="sch">${t('toHome')}</button>`;
  $('sch').onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()};
}
function home(){DCH='';
  cur=home;view();
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!standalone();
  app.innerHTML=`<h1>${t('welcome')}</h1><p class="sub">${t('choose')}</p>
  ${[['m1','ky','m1'],['m3','ot','m3'],['m2','nq','m2']].map(([id,g,tt])=>!setsOf(g).length
    ?`<button class="mod soon" id="${id}"><div class="ic">${GROUPS.find(x=>x.id===g).ic}</div><div><h2>${t(tt)}</h2><p>${t('m3x')}</p></div></button>`
    :scopeBlock(g)
    ?`<button class="mod lock" id="${id}" aria-disabled="true"><div class="ic">${GROUPS.find(x=>x.id===g).ic}</div><div><h2>${t(tt)}</h2><p>${t('scopeD')}</p></div><svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Locked"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>`
    :hgOk(g)
    ?`<button class="mod" id="${id}"><div class="ic">${GROUPS.find(x=>x.id===g).ic}</div><div><h2>${t(tt)}</h2><p>${t('m1d',secOf(g),nqText(g))}</p></div></button>`
    :`<button class="mod lock" id="${id}" aria-disabled="true"><div class="ic">${GROUPS.find(x=>x.id===g).ic}</div><div><h2>${t(tt)}</h2><p>${t('lockedD')}</p></div><svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Locked"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>`).join('\n  ')}
  ${hgLive()?`<button class="mod" id="mlv"><div class="ic">LV</div><div><h2>${t(LVS?'lvBack':'lvJoinT')}</h2><p>${t('lvJoinD')}</p></div></button>`
    :`<button class="mod lock" id="mlv" aria-disabled="true"><div class="ic">LV</div><div><h2>${t('lvJoinT')}</h2><p>${t('lockedLiveD')}</p></div><svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Locked"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>`}
  <button class="btn" id="inst" hidden>${t('install')}</button>
  ${ios?`<p class="note">${t('ios')}</p>`:''}
  <button class="btn ghost" id="cv">${t('toCover')}</button>`;
  $('m1').onclick=()=>hmTap('ky');
  $('m3').onclick=()=>hmTap('ot');
  $('mlv').onclick=()=>hmLive();
  $('m2').onclick=()=>hmTap('nq');
  $('cv').onclick=()=>{try{sessionStorage.removeItem('kq_seen')}catch(e){}cover()};
  const b=$('inst');b.hidden=!deferred||standalone();
  b.onclick=doInstall;
  hgRefresh();                                                    // which tests has the host opened? (padlocks)
}
const g=id=>$(id).value.trim();
function landing(grp){
  if(scopeBlock(grp||LG)){scopeScreen();return}
  if(grp)LG=grp;cur=landing;view();const ot=LG==='ot',nq=LG==='nq';
  app.innerHTML=`<h1>${nq?t('m2'):t(ot?'l1b':'l1')}<br>${t(ot||nq?'l2b':'l2')}</h1>
  <p class="sub">${t('lsub')}</p>
  <div class="card"><label for="n">${t('name')}</label><input id="n" type="text" autocomplete="name">
  <label for="d">${t('desig')}</label><input id="d" type="text">
  ${locHtml('fx')}
  <p class="err" id="e"></p>
  <button class="btn" id="go">${t('go')}</button>
  <ul class="rules"><li>${t('r1',nqText(LG))}</li><li>${t('r2',secOf(LG))}</li><li>${t('r3')}</li><li>${t('r4')}</li></ul></div>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  $('hm').onclick=home;
  if(DCH)locPreset('fx',dnameOf(DCH));
  if(navigator.onLine&&typeof lvGet==='function')lvGet('action=testgate&g='+LG).then(j=>{if(j&&j.ok&&j.dist)locPreset('fx',j.dist)}).catch(()=>{});     // the hosting district appears on its own
  $('go').onclick=async()=>{
    const n=g('n'),d=g('d'),f=locGet('fx');
    if(!n||!d||!f){$('e').textContent=t('err');return}
    const gb=$('go'),gt=gb.textContent;gb.disabled=true;gb.textContent='…';                  // instant feedback; the sync and the host-gate check run together (not one after the other)
    const gs=(await Promise.all([freshSync(1500),gateStart(LG)]))[1];if(!gs){gb.disabled=false;gb.textContent=gt;return}
    scopeSet(LG);                                                              // from now on this phone belongs to this module          // host-controlled test: waiting / closed / needs internet
    const p=makePaper(LG,f);S={stage:'exam',n,d,f,p,i:0,a:{},dl:Date.now()+secOf(LG)*1000,sec:secOf(LG),t0:Date.now(),end:gs.end||0};save();run();
  };
}

/* ---------- question bank: built-in sets (data.js) or sets published by the admin ---------- */
const QB='kq_bank';let BANK=D,BANKV='';
/* ---------- which set participants get: chosen by admin (random / one set / mixed); default = random ---------- */
const EK='kq_examcfg';let EXC={mode:CFG.MODE==='pool'?'pool':'random',set:'',ver:'',groups:{},gm:{},dt:{}};
/* ---------- training groups (home-screen tabs); the admin decides which sets appear under which group ---------- */
const GROUPS=[{id:'ky',ic:'KY',n:'Kayakalp Assessor Exam'},{id:'ot',ic:'OT',n:'Other Training'},{id:'nq',ic:'NQ',n:'NQAS OSCE'}];let LG='ky';
const gName=id=>(GROUPS.find(x=>x.id===id)||GROUPS[0]).n;
const DEFAULT_GRP={G:'ot'};                                                                    // built-in Set G (MCH / immunization training MCQs) starts under Other Training
const grpOf=k=>{const v=EXC.groups&&EXC.groups[k];return v==='ot'||v==='nq'||v==='none'||v==='ky'?v:(DEFAULT_GRP[k]||'ky')};            // a set nobody has assigned stays under Kayakalp
const setsOf=g=>Object.keys(BANK).filter(k=>grpOf(k)===g);
/* ---------- location: State and District dropdowns + facility name; stored as one text "Facility name, District, State" ---------- */
const STATE='Odisha';
const DISTRICTS=['Angul','Balangir','Balasore','Bargarh','Bhadrak','Boudh','Cuttack','Deogarh','Dhenkanal','Gajapati','Ganjam','Jagatsinghpur','Jajpur','Jharsuguda','Kalahandi','Kandhamal','Kendrapara','Keonjhar','Khordha','Koraput','Malkangiri','Mayurbhanj','Nabarangpur','Nayagarh','Nuapada','Puri','Rayagada','Sambalpur','Subarnapur','Sundargarh'];
function locParse(f){                                                       // lv: 'district' | 'state' | ''
  const a=String(f||'').split(',').map(x=>x.trim()).filter(Boolean);let lv='',ds='';
  const low=x=>String(x).toLowerCase();
  if(a.length&&low(a[a.length-1])===low(STATE)){a.pop();lv='state'}
  const d0=a.length&&DISTRICTS.find(x=>low(x)===low(a[a.length-1]));if(d0){ds=d0;a.pop();lv='district'}
  return{lv,ds,fac:a.join(', ')}
}
const locDist=f=>{const L=locParse(f);return L.ds||(L.lv==='state'?'State level':'')};
const locLabel=f=>{const L=locParse(f);return L.ds?L.ds+' · '+(L.fac||'—'):L.lv==='state'?'State level · '+(L.fac||'—'):String(f||'')};   // host screens: the district first
function locHtml(p,f,opt){                                                  // choice: State level or District level; the District list appears when District is chosen
  const L=locParse(f),o=opt?` <small style="font-weight:400;color:var(--mute)">${t('lvOpt')}</small>`:'';
  return `<label for="${p}s">${t('stt')}${o}</label><select id="${p}s" data-loc="${p}"><option value="">${t('pickSt')}</option><option value="state"${L.lv==='state'?' selected':''}>${t('lvS')}</option><option value="district"${L.lv==='district'?' selected':''}>${t('lvD')}</option></select>
  <div id="${p}dw" style="display:${L.lv==='district'?'block':'none'}"><label for="${p}d">${t('dst')}${o}</label><select id="${p}d"><option value="">${t('pickDst')}</option>${DISTRICTS.map(x=>`<option value="${x}"${x===L.ds?' selected':''}>${x}</option>`).join('')}</select></div>
  <label for="${p}f">${t('facn')}${o}</label><input id="${p}f" type="text" value="${esc(L.fac)}">`
}
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.loc)return;const p=el.dataset.loc,w=$(p+'dw');if(w)w.style.display=el.value==='district'?'block':'none';if(el.value!=='district'&&$(p+'d'))$(p+'d').value=''});
function locPreset(p,dist){                                               // fill State/District from the host's district ('STATE' = state-level host) when the person has not chosen yet
  if(!dist)return;const a=$(p+'s'),b=$(p+'d'),w=$(p+'dw');if(!a||!b||a.value)return;
  if(dist==='STATE'){a.value='state';return}
  if(!DISTRICTS.includes(dist))return;
  a.value='district';b.value=dist;if(w)w.style.display='block'
}
function locGet(p,opt){                                                   // '' when something required is missing
  const lv=$(p+'s').value,ds=lv==='district'?$(p+'d').value:'',fc=$(p+'f').value.trim();
  if(!opt)return lv&&fc&&(lv!=='district'||ds)?[fc,ds,STATE].filter(Boolean).join(', '):'';
  return [fc,ds,(lv==='state'||ds)?STATE:''].filter(Boolean).join(', ')
}
const secOf=g=>{const m=EXC.gm&&EXC.gm[g],v=m?Math.round(+m.secs):0;return v>=5&&v<=600?v:CFG.SECONDS};   // seconds per question of a group: set by the Super admin, else CFG.SECONDS
const rvOk=g=>{const m=EXC.gm&&EXC.gm[g];return !!(m&&m.rv===true)};                // answer review for participants: only where the Super admin has allowed it for that test
const modeOf=g=>{const m=EXC.gm&&EXC.gm[g];if(m&&okMode(m.mode))return{mode:m.mode,set:String(m.set||'')};return g==='ky'?{mode:EXC.mode,set:EXC.set}:{mode:'random',set:''}};
const qSize=k=>BANK[k]?BANK[k].mcq.length+BANK[k].fib.length:NQ;
function nqText(g){                                                   // "30", "40" or "30–40" - how many questions the test will have
  g=g||'ky';const ks=setsOf(g),m=modeOf(g);
  if(m.mode==='pool')return String(NQ);
  if(m.mode==='set'&&ks.includes(m.set))return String(qSize(m.set));
  const z=[...new Set(ks.map(qSize))].sort((a,b)=>a-b);return z.length>1?z[0]+'–'+z[z.length-1]:String(z[0]||NQ);
}
const okMode=m=>m==='random'||m==='set'||m==='pool';
function setExam(c){if(c&&okMode(c.mode)){EXC={mode:c.mode,set:String(c.set||''),ver:String(c.ver||''),groups:(c.groups&&typeof c.groups==='object')?c.groups:{},gm:(c.gm&&typeof c.gm==='object')?c.gm:{},dt:(c.dt&&typeof c.dt==='object')?c.dt:{}};try{localStorage.setItem(EK,JSON.stringify(EXC))}catch(e){}}}
try{setExam(JSON.parse(localStorage.getItem(EK)))}catch(e){}
async function syncExam(){
  if(!CFG.SUBMIT_URL||!navigator.onLine)return;
  try{const j=await(await fetch(CFG.SUBMIT_URL+'?action=config',{cache:'no-store'})).json();if(j&&j.ok)setExam(j)}catch(e){}
}
let SYNCT=0;
function freshSync(ms){                                    // newest paper choice + questions; skipped when synced in the last minute; never waits longer than ms
  if(!navigator.onLine||Date.now()-SYNCT<60000)return Promise.resolve();
  return Promise.race([Promise.all([syncExam(),syncBank()]).then(()=>{SYNCT=Date.now()}).catch(()=>{}),new Promise(r=>setTimeout(r,ms||1500))]);
}
const exLabel=c=>c.mode==='set'?'Set '+c.set+' for everyone':c.mode==='pool'?'a mixed paper from all sets':'a random set for each person';
/*QHELP-START*/
const NQ=30,NQ_MIN=1,NQ_MAX=250;                            // a set can have any number of questions from NQ_MIN to NQ_MAX (any MCQ / fill-in mix); a mixed paper has NQ
function chkSets(s){
  if(!s||typeof s!=='object')return 'No question sets found in the file.';
  const ks=Object.keys(s);if(!ks.length||ks.length>100)return 'Use 1 to 100 sets.';
  for(const k of ks){const v=s[k];
    if(!k.trim()||k.length>12)return 'Set names must be 1–12 characters.';
    if(!v||!Array.isArray(v.mcq)||!Array.isArray(v.fib))return 'Set '+k+' is not valid.';
    const tot=v.mcq.length+v.fib.length;
    if(tot<NQ_MIN||tot>NQ_MAX)return 'Set '+k+' has '+tot+' questions ('+v.mcq.length+' MCQ + '+v.fib.length+' fill-in-the-blank) — a set can have '+NQ_MIN+' to '+NQ_MAX+' questions.';
    for(const m of v.mcq)if(!m||!String(m.q||'').trim()||!Array.isArray(m.o)||m.o.length!==4||m.o.some(x=>!String(x).trim())||!(m.a>=0&&m.a<=3&&m.a%1===0))return 'Set '+k+' has an incomplete MCQ.';
    for(const f of v.fib)if(!f||!String(f.q||'').trim()||!String(f.a==null?'':f.a).trim())return 'Set '+k+' has an incomplete fill-in-the-blank.';
  }
  return '';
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
addEventListener('online',()=>{syncBank();syncExam()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncBank();syncExam()}});

/* ---------- exam engine (unchanged behaviour) ---------- */
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function dtSet(g,f){const ds=f?locParse(f).ds:'',a=ds&&EXC.dt&&EXC.dt[ds]&&EXC.dt[ds][g];return a&&BANK[a]&&BANK[a].mcq.length?a:''}      // topic fixed by the Super admin for this district and test
function makePaper(g,f){
  g=g||'ky';let ks=setsOf(g).filter(k=>BANK[k]);if(!ks.length)ks=Object.keys(BANK);const as=dtSet(g,f);if(as&&!ks.includes(as))ks=[...ks,as];const m=as?{mode:'set',set:as}:modeOf(g);let id,mcq,fib;
  if(m.mode==='pool'){id='Mixed';const pm=shuffle(ks.flatMap(k=>BANK[k].mcq)),pf=shuffle(ks.flatMap(k=>BANK[k].fib)),nf=Math.min(5,pf.length),nm=Math.min(NQ-nf,pm.length);mcq=pm.slice(0,nm);fib=pf.slice(0,Math.min(pf.length,NQ-nm))}
  else{id=(m.mode==='set'&&ks.includes(m.set))?m.set:ks[Math.floor(Math.random()*ks.length)];mcq=shuffle([...BANK[id].mcq]);fib=shuffle([...BANK[id].fib])}
  return{id,g,items:[...mcq.map(m=>({t:'m',q:m.q,o:shuffle(m.o.map((x,i)=>({x,ok:i===m.a})))})),...fib.map(f=>({t:'f',q:f.q,a:f.a,alt:f.alt||[]}))]};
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
function run(){view();shown=-1;clearInterval(timer);tick();timer=setInterval(tick,250);if(typeof gateWatch==='function')gateWatch()}   // gateWatch: a host-controlled test keeps asking the host (Close test / +minutes)
function tick(){
  const n=S.p.items.length,now=Date.now();
  if(S.end&&now>=S.end){toast(t('gtEnded'));finish();return}                      // the host's time limit is over: submit what is answered
  while(S.i<n&&now>=S.dl){S.i++;S.dl+=(S.sec||CFG.SECONDS)*1000}
  if(S.i>=n){finish();return}
  if(shown!==S.i){save();draw()}
  const rem=Math.max(0,S.dl-now),r=$('ring');if(!r)return;
  r.querySelector('.fg').style.strokeDashoffset=276.46*(1-rem/((S.sec||CFG.SECONDS)*1000));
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
  const nx=$('nx');if(nx)nx.onclick=()=>{S.i++;S.dl=Date.now()+(S.sec||CFG.SECONDS)*1000;tick()};
}
function finish(){
  clearInterval(timer);const its=S.p.items;let m=0,f=0;
  its.forEach((it,i)=>{const a=S.a[i];if(it.t==='m'){if(a!==undefined&&it.o[a].ok)m++}else if(fibOk(it,a))f++});
  S.stage='done';S.res={m,f,total:m+f,max:its.length,end:new Date().toLocaleString('en-IN')};save();
  if(CFG.SUBMIT_URL){
    const ob=outbox();
    if(!ob.some(p=>p.id===S.t0)){ob.push({id:S.t0,name:S.n,designation:S.d,facility:S.f,set:S.p.id,g:S.p.g,mcq:m,fib:f,total:m+f,max:its.length,submitted:S.res.end,rev:reviewRows().map(r=>[String(r.q).slice(0,300),String(r.ans).slice(0,160),String(r.cor).slice(0,160),r.st==='ok'?'o':r.st==='bad'?'x':'-'])});setOb(ob)}
    flush();
  }
  result();
}
/* ---------- score card: PNG (summary + answer grid) and PDF (summary + full answer review) ---------- */
const isPass=(tot,max)=>tot*100>=CFG.PASS_PCT*max;
const qCounts=()=>{const m=S.p.items.filter(i=>i.t==='m').length;return{m,f:S.p.items.length-m}};   // how many MCQ / fill-in questions this paper had
const FF='system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Oriya","Noto Sans Devanagari",sans-serif';
const CW=1080,CH=1527;                                   // A4 proportion
const C_OK='#1b8a5a',C_BAD='#c0392b',C_NA='#9aa5a3',C_PRI='#0e5a52',C_INK='#12302e',C_MUTE='#5b706d';
function reviewRows(){
  return S.p.items.map((it,i)=>{const a=S.a[i];
    if(it.t==='m'){const has=a!==undefined&&it.o[a];return{n:i+1,q:it.q,st:!has?'na':it.o[a].ok?'ok':'bad',ans:has?it.o[a].x:'',cor:it.o.find(o=>o.ok).x}}
    const v=String(a==null?'':a).trim();return{n:i+1,q:it.q,st:!v?'na':fibOk(it,a)?'ok':'bad',ans:v,cor:it.a}});
}
function wrapTxt(x,text,max){
  const out=[];let ln='';
  for(const w of String(text).split(/\s+/).filter(Boolean)){
    const tst=ln?ln+' '+w:w;
    if(x.measureText(tst).width<=max){ln=tst;continue}
    if(ln){out.push(ln);ln=''}
    if(x.measureText(w).width<=max){ln=w;continue}
    for(const ch of w){if(x.measureText(ln+ch).width>max){out.push(ln);ln=ch}else ln+=ch}
  }
  if(ln)out.push(ln);return out.length?out:[''];
}
function fitText(x,text,max,size,weight,fam){            // shrink a single line until it fits
  let z=size;do{x.font=weight+' '+z+'px '+fam;z-=2}while(x.measureText(text).width>max&&z>16);return text;
}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function newPage(){const c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,CW,CH);x.textBaseline='alphabetic';return[c,x]}
function cardSummary(){
  const r=S.res,rows=reviewRows(),pct=r.max?r.total/r.max*100:0,pass=isPass(r.total,r.max);
  const[c,x]=newPage();x.textAlign='center';
  x.fillStyle=C_PRI;x.fillRect(0,0,CW,230);x.fillStyle='#ff9933';x.fillRect(0,230,CW,8);
  x.fillStyle='#fff';x.font='700 70px Georgia,serif';x.fillText('KANQI',CW/2,102);
  x.fillStyle='#cfe9e5';x.font='500 30px '+FF;x.fillText(gName(S.p&&(S.p.g==='ot'||S.p.g==='nq')?S.p.g:'ky')+'  ·  Score Card',CW/2,160);
  x.fillStyle='#ff9933';x.fillRect(CW/2-60,184,120,5);
  x.fillStyle=C_INK;fitText(x,S.n,CW-140,54,'700',FF);x.fillText(S.n,CW/2,320);
  x.fillStyle=C_MUTE;fitText(x,S.d,CW-140,30,'500',FF);x.fillText(S.d,CW/2,366);
  fitText(x,S.f,CW-140,30,'500',FF);x.fillText(S.f,CW/2,408);
  x.font='500 26px '+FF;x.fillText('Set '+S.p.id+'   ·   '+r.end,CW/2,452);
  // score panel
  x.fillStyle='#f3f8f6';rr(x,70,490,CW-140,420,28);x.fill();
  x.fillStyle=C_INK;x.font='700 190px Georgia,serif';
  const a=String(r.total),b=' / '+r.max;x.textAlign='left';
  const wa=x.measureText(a).width;x.font='500 70px Georgia,serif';const wb=x.measureText(b).width;
  const sx=(CW-wa-wb)/2;x.font='700 190px Georgia,serif';x.fillText(a,sx,690);
  x.fillStyle=C_MUTE;x.font='500 70px Georgia,serif';x.fillText(b,sx+wa,690);
  x.textAlign='center';x.font='600 36px '+FF;x.fillText((Math.round(pct*10)/10).toFixed(1)+'%',CW/2,748);
  x.fillStyle=pass?C_OK:C_BAD;rr(x,CW/2-210,780,420,86,43);x.fill();
  x.fillStyle='#fff';x.font='700 44px '+FF;x.fillText(pass?'PASSED':'NOT PASSED',CW/2,840);
  x.fillStyle=C_MUTE;x.font='500 26px '+FF;x.fillText(`Pass mark: ${Math.ceil(CFG.PASS_PCT*r.max/100)} / ${r.max} (${CFG.PASS_PCT}%)`,CW/2,897);
  // breakdown
  const qc=qCounts(),bx=[['MCQ',r.m+' / '+qc.m],['Fill in the blanks',r.f+' / '+qc.f]].filter((v,i)=>i===0?qc.m>0:qc.f>0);
  bx.forEach((v,i)=>{
    const w=(CW-140-(bx.length-1)*20)/bx.length,X=70+i*(w+20);x.fillStyle='#fff';rr(x,X,945,w,110,20);x.fill();
    x.strokeStyle='#cfdcd8';x.lineWidth=2;x.stroke();
    x.fillStyle=C_MUTE;x.font='500 25px '+FF;x.fillText(v[0],X+w/2,988);
    x.fillStyle=C_INK;x.font='700 40px Georgia,serif';x.fillText(v[1],X+w/2,1036);
  });
  // answer grid
  let per=10,d=78,g=14,gy=1150;const big=rows.length<=30;      // up to 30 questions: the classic 3-row grid; more: choose the layout that gives the biggest circles
  if(!big){g=8;gy=1135;let bd=0;for(let pp=10;pp<=34;pp++){const nr=Math.ceil(rows.length/pp),dd=Math.min(78,Math.floor((906+g)/pp)-g,Math.floor(288/nr)-g);if(dd>bd){bd=dd;per=pp}}d=Math.max(bd,12)}
  const cols=Math.min(per,rows.length),gx=(CW-(cols*d+(cols-1)*g))/2;
  x.fillStyle=C_INK;x.font='700 30px '+FF;x.fillText('Answer review',CW/2,big?1115:1108);
  rows.forEach((q,i)=>{
    const cx=gx+(i%per)*(d+g)+d/2,cy=gy+Math.floor(i/per)*(d+g)+d/2;
    x.fillStyle=q.st==='ok'?C_OK:q.st==='bad'?C_BAD:C_NA;x.beginPath();x.arc(cx,cy,d/2,0,Math.PI*2);x.fill();
    x.fillStyle='#fff';x.font='700 '+(big?30:Math.round(d*0.42))+'px '+FF;x.fillText(String(q.n),cx,cy+(big?11:Math.round(d*0.15)));
  });
  const lg=[['Correct',C_OK],['Wrong',C_BAD],['Not answered',C_NA]],lw=[190,170,240];let lx=(CW-lw.reduce((p,q)=>p+q,0))/2;
  x.textAlign='left';lg.forEach((l,i)=>{x.fillStyle=l[1];x.beginPath();x.arc(lx+14,1448,14,0,Math.PI*2);x.fill();
    x.fillStyle=C_MUTE;x.font='500 26px '+FF;x.fillText(l[0],lx+38,1458);lx+=lw[i]});
  x.textAlign='center';x.fillStyle=C_MUTE;x.font='500 22px '+FF;x.fillText('Generated by KANQI  ·  '+(qc.m?'Q1–'+qc.m+' MCQ':'')+(qc.m&&qc.f?', ':'')+(qc.f?'Q'+(qc.m+1)+'–'+(qc.m+qc.f)+' fill in the blanks':''),CW/2,1500);
  return c;
}
function cardReviewPages(){
  const r=S.res,rows=reviewRows(),pages=[],M=60,TXT=CW-M*2-80,TOP=170,LIM=CH-90;
  const probe=document.createElement('canvas').getContext('2d');
  const lay=q=>{
    probe.font='600 27px '+FF;const ql=wrapTxt(probe,q.q.replace(/_{3,}/g,'_____'),TXT);
    probe.font='500 25px '+FF;
    const al=wrapTxt(probe,'Your answer: '+(q.ans||'Not answered'),TXT),cl=q.st==='ok'?[]:wrapTxt(probe,'Correct answer: '+q.cor,TXT);
    return{q,ql,al,cl,h:ql.length*37+(al.length+cl.length)*34+44};
  };
  let cur=[],y=TOP;
  rows.map(lay).forEach(L=>{if(y+L.h>LIM&&cur.length){pages.push(cur);cur=[];y=TOP}cur.push(L);y+=L.h});
  if(cur.length)pages.push(cur);
  return pages.map((items,pi)=>{
    const[c,x]=newPage();
    x.fillStyle=C_PRI;x.fillRect(0,0,CW,120);x.fillStyle='#ff9933';x.fillRect(0,120,CW,6);
    x.fillStyle='#fff';x.textAlign='left';x.font='700 40px Georgia,serif';x.fillText('KANQI  ·  Answer review',M,76);
    x.textAlign='right';x.font='500 26px '+FF;x.fillStyle='#cfe9e5';x.fillText(`${r.total} / ${r.max}`,CW-M,76);
    x.textAlign='left';x.fillStyle=C_MUTE;x.font='500 26px '+FF;x.fillText(S.n+'  ·  Set '+S.p.id,M,152);
    let Y=TOP+10;
    items.forEach(L=>{
      const col=L.q.st==='ok'?C_OK:L.q.st==='bad'?C_BAD:C_NA;
      x.fillStyle=col;x.beginPath();x.arc(M+26,Y+14,26,0,Math.PI*2);x.fill();
      x.fillStyle='#fff';x.textAlign='center';x.font='700 24px '+FF;x.fillText(String(L.q.n),M+26,Y+23);
      x.textAlign='left';let ty=Y+14;
      x.fillStyle=C_INK;x.font='600 27px '+FF;L.ql.forEach(l=>{x.fillText(l,M+80,ty+9);ty+=37});
      x.font='500 25px '+FF;x.fillStyle=col;L.al.forEach(l=>{x.fillText(l,M+80,ty+9);ty+=34});
      x.fillStyle=C_OK;L.cl.forEach(l=>{x.fillText(l,M+80,ty+9);ty+=34});
      Y+=L.h;x.strokeStyle='#e3ebe8';x.lineWidth=2;x.beginPath();x.moveTo(M,Y-16);x.lineTo(CW-M,Y-16);x.stroke();
    });
    x.textAlign='center';x.fillStyle=C_MUTE;x.font='500 22px '+FF;x.fillText(`Page ${pi+2} of ${pages.length+1}`,CW/2,CH-36);
    return c;
  });
}
function makePdf(jpgs,w,h){                               // tiny PDF writer: one JPEG per A4 page
  const enc=new TextEncoder(),parts=[],offs=[];let len=0;
  const add=d=>{const b=typeof d==='string'?enc.encode(d):d;parts.push(b);len+=b.length};
  const obj=(id,body,stream)=>{offs[id]=len;add(id+' 0 obj\n'+body);if(stream!==undefined){add('\nstream\n');add(stream);add('\nendstream')}add('\nendobj\n')};
  const n=jpgs.length,N=3+3*n;add('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Count '+n+' /Kids ['+jpgs.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');
  jpgs.forEach((j,i)=>{const p=3+3*i,cs='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(p+2)+' 0 R >> >> /Contents '+(p+1)+' 0 R >>');
    obj(p+1,'<< /Length '+cs.length+' >>',cs);
    obj(p+2,'<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>',j)});
  const xr=len;add('xref\n0 '+N+'\n0000000000 65535 f \n');
  for(let i=1;i<N;i++)add(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  add('trailer\n<< /Size '+N+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}
const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));
const cardName=ext=>'KANQI-ScoreCard-'+(String(S.n).replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'result')+'.'+ext;
function saveFile(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
async function cardPng(){return new File([await toBlob(cardSummary(),'image/png')],cardName('png'),{type:'image/png'})}
async function cardPdf(){
  const pages=[cardSummary(),...cardReviewPages()],jp=[];
  for(const c of pages)jp.push(new Uint8Array(await(await toBlob(c,'image/jpeg',0.9)).arrayBuffer()));
  return new File([makePdf(jp,CW,CH)],cardName('pdf'),{type:'application/pdf'});
}
async function cardAct(btn,fn){
  const old=btn.textContent;btn.disabled=true;btn.textContent=t('cardBusy');
  try{await fn()}catch(e){if(!(e&&e.name==='AbortError'))toast('Could not create the score card.')}
  btn.disabled=false;btn.textContent=old;
}
/* ---------- full answer review (participant: from the result screen; admin: from the results table) ---------- */
const RVI='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 10M3.5 18l1.5 1.5L7.5 16"/></svg>';
let RV={rows:[],sub:'',back:null,backTxt:'',wide:false,f:'all'};
function reviewScreen(){
  cur=reviewScreen;view();if(RV.wide)app.style.maxWidth='820px';
  const R=RV.rows,c={ok:0,bad:0,na:0};R.forEach(r=>c[r.st]++);
  const fl=[['all',t('fAll'),R.length],['ok',t('fOk'),c.ok],['bad',t('fBad'),c.bad],['na',t('fNa'),c.na]];
  app.innerHTML=`<h1>${t('revH')}</h1><p class="sub">${esc(RV.sub)}</p>
  <div class="rvf">${fl.map(f=>`<button type="button" data-f="${f[0]}" class="${RV.f===f[0]?'on':''}">${f[1]} · ${f[2]}</button>`).join('')}</div>
  <div class="rvl" id="rvl"></div>
  <button class="btn ghost" id="rvback">${esc(RV.backTxt)}</button>`;
  const draw=()=>{
    $('rvl').innerHTML=R.filter(r=>RV.f==='all'||r.st===RV.f).map(r=>`<div class="rvi"><div class="rvn ${r.st}">${r.n}</div><div class="rvb">
      <div class="rvq">${esc(r.q)}</div>
      <div class="rva ${r.st}">${t('yAns')}: ${esc(r.ans||t('noAns'))}</div>
      ${r.st==='ok'?'':`<div class="rvc">${t('cAns')}: ${esc(r.cor)}</div>`}</div></div>`).join('')||'<p class="note">–</p>';
  };
  app.querySelectorAll('.rvf button').forEach(b=>b.onclick=()=>{RV.f=b.dataset.f;app.querySelectorAll('.rvf button').forEach(x=>x.classList.toggle('on',x===b));draw()});
  $('rvback').onclick=RV.back;draw();scrollTo(0,0);
}
function rvBtn(gf,go,gate){                                       // paints the participant "Answer review" button only if the Super admin allowed it for this test; re-checks the setting once online
  const paint=()=>{const w=$('rvw');if(!w)return;let g='';try{g=gf()}catch(e){}w.innerHTML=g&&(rvOk(g)||(gate&&typeof RVG!=='undefined'&&RVG))?`<button class="btn" id="rvb">${RVI}${t('rev')}</button>`:'';const b=$('rvb');if(b)b.onclick=go};
  paint();syncExam().then(paint).catch(()=>{});
  if(gate&&typeof rvWatch==='function')rvWatch(gf,paint);                      // host-controlled test: the host can switch the review on after closing
}
function result(){
  cur=result;view();const r=S.res;
  scopeClear();                                                                // test finished: this phone is free to open another module
  app.innerHTML=`<h1>${t('done')}</h1><p class="sub">${t('thanks',esc(S.n))}</p>
  <div class="card"><div class="score">${r.total}<small style="font-size:28px;color:var(--mute)"> / ${r.max}</small></div>
  <div class="pcs">${f1(r.max?r.total/r.max*100:0)}%</div><span class="pf ${isPass(r.total,r.max)?'ok':'no'}">${t(isPass(r.total,r.max)?'pass':'fail')}</span>
  <p class="note" style="text-align:center;margin:8px 0 0">${t('pm',Math.ceil(CFG.PASS_PCT*r.max/100),r.max,CFG.PASS_PCT)}</p>
  <dl class="slip"><dt>${t('cName')}</dt><dd>${esc(S.n)}</dd><dt>${t('cDes')}</dt><dd>${esc(S.d)}</dd><dt>${t('cFac')}</dt><dd>${esc(S.f)}</dd><dt>${t('cSet')}</dt><dd>${esc(S.p.id)}</dd>${qCounts().m?`<dt>${t('cMcq')}</dt><dd>${r.m} / ${qCounts().m}</dd>`:''}${qCounts().f?`<dt>${t('cFib')}</dt><dd>${r.f} / ${qCounts().f}</dd>`:''}<dt>${t('cSub')}</dt><dd>${esc(r.end)}</dd></dl>
  <div class="sync" id="sync"></div></div>
  <div id="rvw"></div>
  <button class="btn ghost" id="rs">${t('newP')}</button>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  paintSync();
  rvBtn(()=>S&&S.p&&S.p.g,()=>{RV={rows:reviewRows(),sub:S.n+'  ·  '+r.total+' / '+r.max,back:result,backTxt:t('bkRes'),wide:false,f:'all'};reviewScreen()},true);
  const clear=()=>{try{localStorage.removeItem(K)}catch(e){}S=null};
  const b=$('rs');b.onclick=()=>{if(b.dataset.s){const g0=S&&S.p&&S.p.g;clear();landing(g0)}else{b.dataset.s=1;b.textContent=t('clr')}};
  $('hm').onclick=()=>{if(outbox().length&&S&&outbox().some(p=>p.id===S.t0)){toast(t('willSend'));}clear();home()};
}

/* ---------- admin: PIN, results table, facility averages, CSV (open with #admin, or tap the version on the cover 5 times) ---------- */
const EYE='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';
const AP='kq_admin_pin';let ALLR=[],SHOWDUP=false,AD=[],ROLE='',ROLE_OLD=false,AG='',AGD='';       // ROLE: 'super' = full control, 'admin' = view only
const num=x=>Number(x)||0,adPass=r=>isPass(num(r.total),num(r.max)||30),pct=r=>num(r.total)/(num(r.max)||30)*100,f1=x=>(Math.round(x*10)/10).toFixed(1);
const fdate=s=>{const d=new Date(s);return isNaN(d)?String(s):d.toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})};
function adminLock(msg){
  cur=admin;view();app.style.maxWidth='980px';
  app.innerHTML=`<h1>Admin</h1><p class="sub">Enter your Admin PIN (view results of your own test) or Super admin PIN (full control).</p>
  <div class="card"><label for="ap">PIN</label><div class="pinrow"><input id="ap" type="password" autocomplete="off" autocapitalize="off"><button type="button" class="ibtn" id="apv" aria-pressed="false" aria-label="Show PIN" title="Show PIN">${EYE}</button></div>
  <p class="err" id="ae">${esc(msg||'')}</p><button class="btn" id="ago">View results</button></div>
  <button class="btn ghost" id="ahm">${t('toHome')}</button>`;
  const go=()=>{const v=$('ap').value.trim();if(!v){$('ae').textContent='Enter the PIN.';return}adminLoad(v)};
  $('apv').onclick=()=>{const i=$('ap'),show=i.type==='password';i.type=show?'text':'password';
    $('apv').innerHTML=show?EYEOFF:EYE;$('apv').setAttribute('aria-pressed',show);
    const l=show?'Hide PIN':'Show PIN';$('apv').setAttribute('aria-label',l);$('apv').title=l;i.focus()};
  $('ago').onclick=go;$('ap').onkeydown=e=>{if(e.key==='Enter')go()};$('ahm').onclick=leaveAdmin;
}
function leaveAdmin(){ROLE='';try{sessionStorage.removeItem(AP)}catch(e){}if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()}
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
    scopeClear();ALLR=j.rows||[];AD=SHOWDUP?ALLR:ALLR.filter(r=>!r.dup);ROLE=j.role==='super'?'super':'admin';ROLE_OLD=!j.role;AG=j.g||'';AGD=j.district||'';adminView();
  }catch(e){adminLock('Could not reach the results server. Check the internet and the script deployment.')}
}
let ADOPEN={fac:false,all:false,grp:false,dt:false};                                   // Super admin: these two sections start minimized; the choice is kept while the page is open
function adminView(){
  const SU=ROLE==='super';
  const dop=k=>(AGD||ADOPEN[k])?' open':'';          // minimized for the Super admin and the state admins; a district admin sees them open
  const n=AD.length,avg=n?AD.reduce((s,r)=>s+num(r.total),0)/n:0,mx=n?Math.max(...AD.map(r=>num(r.total))):0,mn=n?Math.min(...AD.map(r=>num(r.total))):0;
  const grp={};
  AD.forEach(r=>{const raw=String(r.facility||'').trim()||'(blank)',k=raw.toLowerCase().replace(/\s+/g,' ');(grp[k]=grp[k]||{name:raw,n:0,sum:0,p:0,ps:0});const g=grp[k];g.n++;if(adPass(r))g.ps++;g.sum+=num(r.total);g.p+=pct(r)});
  const fac=Object.values(grp).sort((a,b)=>b.p/b.n-a.p/a.n);
  app.innerHTML=`<h1>Results</h1><p class="sub">${n} attempt${n===1?'':'s'} recorded · <b>${SU?'Super admin':'Admin (view only)'+(AG?' · '+esc(gName(AG)):'')+(AGD?' · District: '+esc(AGD):'')}</b></p>${ROLE_OLD?'<p class="note" style="text-align:left">The results script is an old version. Paste the new Kayakalp_Results_Code.gs into Apps Script and deploy a New version to switch on Admin / Super admin levels.</p>':''}
  <div class="stats"><div><b>${n}</b><span>Attempts</span></div><div><b>${n?f1(avg):'–'}</b><span>Average score</span></div><div><b>${n?mx:'–'}</b><span>Highest</span></div><div><b>${n?mn:'–'}</b><span>Lowest</span></div><div><b>${n?Math.round(AD.filter(adPass).length/n*100)+'%':'–'}</b><span>Pass rate (${CFG.PASS_PCT}%)</span></div></div>
  <details id="dfac"${dop('fac')}><summary class="dsum">Facility-wise average</summary>
  <div class="tw"><table class="tbl"><thead><tr><th>Facility / District</th><th>Attempts</th><th>Avg score</th><th>Avg %</th><th>Passed</th></tr></thead><tbody>
  ${fac.map(g=>`<tr><td>${esc(g.name)}</td><td>${g.n}</td><td>${f1(g.sum/g.n)}</td><td>${f1(g.p/g.n)}%</td><td>${g.ps} / ${g.n}</td></tr>`).join('')||'<tr><td colspan="5">No data yet</td></tr>'}</tbody></table></div>
  </details>
  <details id="dall"${dop('all')}><summary class="dsum">All results</summary>
  <div class="atools"><input id="aq" type="text" placeholder="Search name, facility, designation…" autocomplete="off">
  <select id="as" aria-label="Sort"><option value="new">Newest first</option><option value="hi">Highest score</option><option value="lo">Lowest score</option><option value="nm">Name A–Z</option></select>
  <select id="aset" aria-label="Set"><option value="">All sets</option>${[...new Set(AD.map(r=>String(r.set||'')))].sort().map(x=>`<option value="${esc(x)}">Set ${esc(x)}</option>`).join('')}</select>
  ${AGD?'':`<select id="ads" aria-label="District"><option value="">All districts</option>${[...new Set(AD.map(r=>locDist(r.facility)).filter(Boolean))].sort().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select>`}
  <select id="adt" aria-label="Date"><option value="">All dates</option>${[...new Set(AD.map(r=>dayOf(r.received)))].map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div>
  <div class="tw"><table class="tbl"><thead><tr><th>#</th><th>Name</th><th>Designation</th><th>Facility</th><th>District</th><th>Set</th><th>MCQ</th><th>Fill</th><th>Total</th><th>Result</th><th>Received</th><th>Answers</th></tr></thead><tbody id="ab"></tbody></table></div>
  <p class="note" id="ac"></p>
  ${ALLR.some(r=>r.dup)?`<label class="note" style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 10px"><input type="checkbox" id="adup" ${SHOWDUP?'checked':''} style="margin-top:3px"><span>Show repeat attempts (${ALLR.filter(r=>r.dup).length}): the same name and facility sent a second attempt of the same test on the same day. Only the first attempt counts in the numbers above.</span></label>`:''}
  <div class="row2"><button class="btn" id="adx">Download Excel (.xlsx)</button><button class="btn ghost" id="adl">Download CSV</button></div>
  </details>
  <h2 style="font-size:20px;margin:22px 0 8px">Answer keys</h2>
  <div class="card"><p class="note" style="margin-top:0">All questions of every set with the correct answers, set by set, for discussion after the test.</p>
  <button class="btn" id="akb">View answer keys (all sets)</button></div>
  ${SU?`<h2 style="font-size:20px;margin:22px 0 8px">Training groups &amp; exam sets</h2>
  <div class="card"><p class="note" id="esrc" style="margin-top:0;text-align:left;white-space:pre-line"></p>
  <details id="dgrp"${ADOPEN.grp?' open':''}><summary class="dsum" style="font-size:17px;margin:6px 0 8px">Which group does each question set appear under?</summary>
  <div class="tw"><table class="tbl"><thead id="gth"></thead><tbody id="gtb"></tbody></table></div></details>
  <div id="gmodes"></div>
  <details id="ddt"${ADOPEN.dt?' open':''}><summary class="dsum" style="font-size:17px;margin:14px 0 8px">District topics</summary><p class="note" style="text-align:left;margin-top:0">Fix the topic (set) a district gets in a test. Phones of that district take exactly this set, and its host can only start this set. “As per group setting” leaves the group's normal choice.</p>
  <div class="tw"><div id="dtopics"></div></div></details>
  <button class="btn" id="esv" disabled>Apply to all phones</button>
  <p class="err" id="ee" style="white-space:pre-line"></p><p class="note" id="em"></p></div>
  <h2 style="font-size:20px;margin:22px 0 8px">Live session (like Slido)</h2>
  <div class="card" id="lvbox"></div>
  <h2 style="font-size:20px;margin:22px 0 8px">Question sets <small style=font-weight:400;font-size:12px;opacity:.7> · app update 64</small></h2>
  <div class="card">
    <p class="note" id="qsrc"></p>
    <p class="note"><b>Upload any file</b> — Excel, CSV, Word, PDF, text, HTML or JSON. A set can have <b>any number of questions (1 to 100)</b>, in any mix of multiple-choice and fill-in-the-blank. The app finds the questions, options and answers by itself and shows a preview before anything is published.</p>
    <details class="qhelp"><summary>How to lay out the file</summary>
      <p class="note"><b>Word / PDF / text</b> — number each question; options start with A) B) C) D); a question with no options is a fill-in-the-blank:</p>
      <pre class="qex">Set E
1. Biomedical waste bins should be:
A) Open   B) Covered with lids   C) Broken   D) Unmarked
Answer: B
2. Waste is stored for not more than ____ hours.
Answer: 48 | forty eight</pre>
      <p class="note">An "Answer Key" list at the end (1-B 2-C …) or a * before the correct option also works. Word's automatic numbering is understood. In a Word file the correct option can also be marked by <b>red text, highlighting or bold</b> (only that option in each question).</p>
      <p class="note"><b>Excel / CSV</b> — one question per row, with columns like Question, A, B, C, D, Answer (add a Set column for several sets; leave A–D empty for a fill-in-the-blank). The CSV template below shows the layout.</p>
    </details>
    <label class="note" for="qsn" style="display:block;margin-top:10px">Set name (used when the file does not say which set it is)</label>
    <input type="text" id="qsn" maxlength="12" autocomplete="off" style="width:100%;margin:4px 0 8px">
    <label class="note" for="qsp" style="display:block;margin-top:6px"><b>Split into sets (optional)</b> — questions per set: one number such as <b>30</b>, or sizes such as <b>30, 40, 20</b>. The sets are named from the Set name above (G, H, I …). Leave empty to keep the file as it is.</label>
    <input type="text" id="qsp" inputmode="numeric" autocomplete="off" placeholder="e.g. 30  or  30, 40, 20" style="width:100%;margin:4px 0 8px">
    <label class="note" style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 10px"><input type="checkbox" id="qshuf" style="margin-top:3px"><span>Mix the questions randomly before splitting (otherwise they are split in the order of the file).</span></label>
    <label class="note" style="display:flex;gap:8px;align-items:flex-start;margin:4px 0 10px"><input type="checkbox" id="qkeep" checked style="margin-top:3px"><span>Keep my other sets (only add or replace the sets in this file). Untick to replace everything.</span></label>
    <input type="file" id="qf" hidden>
    <button class="btn ghost" id="qdl">Download current sets (CSV template)</button>
    <button class="btn ghost" id="qch">Choose file to upload…</button>
    <p class="err" id="qe" style="white-space:pre-line"></p><p class="note" id="qm"></p>
    <div id="qpv"></div>
    <button class="btn" id="qup" hidden>Publish to all phones</button>
    <button class="btn ghost" id="qrs" hidden>Go back to built-in questions</button>
  </div>`:''}
  <button class="btn ghost" id="arf">Refresh</button>
  <button class="btn ghost" id="aout">Lock &amp; exit admin</button>`;
  const draw=()=>{
    const q=$('aq').value.trim().toLowerCase(),s=$('as').value;
    const fs=$('aset').value,fd=$('adt').value,fx=$('ads')?$('ads').value:'';
    let l=AD.filter(r=>(!q||[r.name,r.facility,r.designation,r.set].join(' ').toLowerCase().includes(q))&&(!fs||String(r.set||'')===fs)&&(!fd||dayOf(r.received)===fd)&&(!fx||locDist(r.facility)===fx));
    l=[...l].sort(s==='hi'?(a,b)=>num(b.total)-num(a.total):s==='lo'?(a,b)=>num(a.total)-num(b.total):s==='nm'?(a,b)=>String(a.name).localeCompare(String(b.name)):(a,b)=>new Date(b.received)-new Date(a.received));
    $('ab').innerHTML=l.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td><td>${esc(r.designation)}</td><td>${esc(locParse(r.facility).fac||r.facility)}</td><td><b>${esc(locDist(r.facility))}</b></td><td>${esc(r.set)}</td><td>${esc(r.mcq)}</td><td>${esc(r.fib)}</td><td><b>${esc(r.total)}</b>/${esc(r.max)}</td><td style="font-weight:700;color:var(--${adPass(r)?'ok':'bad'})">${adPass(r)?'Pass':'Fail'}${r.dup?' <small>(repeat)</small>':''}</td><td>${esc(fdate(r.received))}</td><td>${r.id?`<button type="button" class="rvbtn" data-rv="${esc(r.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 10M3.5 18l1.5 1.5L7.5 16"/></svg>Review</button>`:'–'}</td></tr>`).join('')||'<tr><td colspan="12">No matching results</td></tr>';
    AV=l;$('ac').textContent=l.length+' shown (the downloads below contain exactly these rows)';
  };
  if($('ddt'))$('ddt').ontoggle=()=>{ADOPEN.dt=$('ddt').open};if($('dgrp'))$('dgrp').ontoggle=()=>{ADOPEN.grp=$('dgrp').open};$('dfac').ontoggle=()=>{ADOPEN.fac=$('dfac').open};$('dall').ontoggle=()=>{ADOPEN.all=$('dall').open};
  $('aq').oninput=draw;$('as').onchange=draw;$('aset').onchange=draw;$('adt').onchange=draw;if($('ads'))$('ads').onchange=draw;draw();
  $('ab').onclick=e=>{const b=e.target.closest('[data-rv]');if(b)adminReview(b.dataset.rv,b)};
  $('akb').onclick=()=>{KEYS=null;keyScreen();loadKeys().then(()=>{if(cur===keyScreen)keyScreen(KS)})};   // opens at once, then swaps in the keys the Super admin published
  if(SU){adminExam();adminQ();adminLive()}
  if($('adup'))$('adup').onchange=e=>{SHOWDUP=e.target.checked;AD=SHOWDUP?ALLR:ALLR.filter(r=>!r.dup);adminView()};
  $('adl').onclick=csv;$('adx').onclick=xlsx;$('arf').onclick=()=>adminLoad(sessionStorage.getItem(AP));$('aout').onclick=leaveAdmin;
}

let qRepaint=null;let examRepaint=null;                                     // lets the question-set card refresh the Exam set buttons
function adminExam(){
  const vs=v=>{v=Math.round(+v);return v>=5&&v<=600?v:0};
  const mk=m=>({mode:m.mode,set:m.set||'',secs:vs(m.secs),rv:!!m.rv});
  const dtMap=f=>{const o={};Object.keys(EXC.dt||{}).forEach(dn=>{const e={};Object.keys(EXC.dt[dn]).forEach(g=>{const v=f(EXC.dt[dn][g]);if(v)e[g]=v});if(Object.keys(e).length)o[dn]=e});return o};
  const cleanDt=(dt,gr)=>{const o={};DISTRICTS.forEach(dn=>{const e={};['ky','ot','nq'].forEach(g=>{const st=dt&&dt[dn]&&dt[dn][g];if(st&&gr[st]===g)e[g]=st});if(Object.keys(e).length)o[dn]=e});return o};
  const norm=()=>({dt:cleanDt(EXC.dt,Object.fromEntries(Object.keys(BANK).map(k=>[k,grpOf(k)]))),groups:Object.fromEntries(Object.keys(BANK).map(k=>[k,grpOf(k)])),gm:Object.fromEntries(GROUPS.map(G=>[G.id,mk(Object.assign({},modeOf(G.id),{secs:(EXC.gm&&EXC.gm[G.id]||{}).secs,rv:rvOk(G.id)}))]))});
  const canon=o=>JSON.stringify(Object.keys(o.groups||{}).sort().map(k=>[k,o.groups[k]]))+JSON.stringify(GROUPS.map(G=>mk((o.gm||{})[G.id]||{mode:'random'})))+JSON.stringify(cleanDt(o.dt,o.groups||{}));
  let dr=norm();
  const ee=m=>{$('ee').textContent=m||'';$('em').textContent=''},em=m=>{$('em').textContent=m||'';$('ee').textContent=''};
  const fix=()=>{
    Object.keys(BANK).forEach(k=>{if(!dr.groups[k])dr.groups[k]='ky'});Object.keys(dr.groups).forEach(k=>{if(!BANK[k])delete dr.groups[k]});
    GROUPS.forEach(G=>{const g=G.id;const ks=Object.keys(dr.groups).filter(k=>dr.groups[k]===g),m=dr.gm[g];if(m.mode==='set'&&!ks.includes(m.set))dr.gm[g]={mode:'random',set:'',secs:m.secs||0,rv:!!m.rv}});
  };
  const optsFor=(g,ks)=>[{k:'random',m:'random',s:'',l:'Random',d:'Each person gets a random one of '+ks.length+' set'+(ks.length>1?'s':'')+' ('+ks.map(esc).join(', ')+'), so neighbours see different questions.'},
    ...ks.map(k=>({k:'set:'+k,m:'set',s:k,l:'Set '+esc(k),d:'Everyone gets Set '+esc(k)+' ('+BANK[k].mcq.length+' MCQ + '+BANK[k].fib.length+' fill in the blank). Questions and options are still shuffled for each person.'})),
    {k:'pool',m:'pool',s:'',l:'Mixed',d:'Each person gets a mixed paper: 30 questions picked at random from the sets in this group.'}];
  const key=m=>m.mode==='set'?'set:'+m.set:m.mode;
  const paint=()=>{
    fix();
    $('esrc').textContent='Now:\n'+GROUPS.map(G=>{const ks=setsOf(G.id),m=modeOf(G.id);
      return '• '+G.n+' — '+(ks.length?(m.mode==='set'&&ks.includes(m.set)?'Set '+m.set+' for everyone':m.mode==='pool'?'a mixed paper':'a random set')+' (sets '+ks.join(', ')+')':'no sets, the tab shows “Soon”')}).join('\n');
    const GC=[...GROUPS.map(G=>[G.id,G.n]),['none','Not used']];                       // one column per group, like the District topics table
    $('gth').innerHTML=`<tr><th>Set</th><th>Questions</th>${GC.map(([v,l])=>`<th style="text-align:center">${esc(l)}</th>`).join('')}<th>Rename / Delete</th></tr>`;
    $('gtb').innerHTML=Object.keys(BANK).map(k=>`<tr><td>Set ${esc(k)}</td><td>${qSize(k)}</td>${GC.map(([v,l])=>`<td style="text-align:center"><input type="radio" class="grad" name="gr_${esc(k)}" value="${v}" data-set="${esc(k)}" aria-label="Set ${esc(k)}: ${esc(l)}"${dr.groups[k]===v?' checked':''}></td>`).join('')}<td>${rnCell(k)}</td></tr>`).join('');
    $('gtb').querySelectorAll('input.grad').forEach(r=>r.onchange=()=>{if(r.checked){dr.groups[r.dataset.set]=r.value;ee('');paint()}});
    $('gtb').querySelectorAll('.rnb').forEach(b=>b.onclick=()=>{ren=b.dataset.set;ee('');paint();const i=$('gtb').querySelector('.rnin');if(i){i.focus();i.select()}});
    $('gtb').querySelectorAll('.rdl').forEach(b=>b.onclick=()=>doDelete(b.dataset.set));
    $('gtb').querySelectorAll('.rns').forEach(b=>b.onclick=()=>doRename(b.dataset.set,$('gtb').querySelector('.rnin').value));
    $('gtb').querySelectorAll('.rnc').forEach(b=>b.onclick=()=>{ren=null;ee('');paint()});
    const ri=$('gtb').querySelector('.rnin');if(ri)ri.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doRename(ren,ri.value)}else if(e.key==='Escape'){ren=null;paint()}};
    $('gmodes').innerHTML=GROUPS.map(G=>{
      const ks=Object.keys(dr.groups).filter(k=>dr.groups[k]===G.id);
      if(!ks.length)return `<h3 class="gh">${G.n}</h3><p class="note" style="text-align:left;margin-top:0">No sets assigned. This tab shows “Soon” on phones.</p>`;
      const o=optsFor(G.id,ks),cu=o.find(x=>x.k===key(dr.gm[G.id]));
      return `<h3 class="gh">${G.n}</h3><div class="rvf" data-g="${G.id}">${o.map(x=>`<button type="button" data-k="${esc(x.k)}" class="${cu&&x.k===cu.k?'on':''}">${x.l}</button>`).join('')}</div><p class="note" style="text-align:left">${cu?cu.d:''}</p><label class="note" style="display:block;text-align:left;margin:0 0 10px">Seconds per question (5–600; empty = ${CFG.SECONDS}) <input type="text" inputmode="numeric" class="secin" data-g="${G.id}" value="${dr.gm[G.id].secs||''}" maxlength="3" style="width:5em"></label><label class="note" style="display:block;text-align:left;margin:0 0 10px"><input type="checkbox" class="rvck" data-g="${G.id}"${dr.gm[G.id].rv?' checked':''}> Let participants view their <b>answer review</b> after the test (their answers and the correct answers). Off = they see only their score.</label>`}).join('');
    $('gmodes').querySelectorAll('.secin').forEach(i=>i.oninput=()=>{const raw=i.value.trim(),v=vs(raw);dr.gm[i.dataset.g].secs=v;ee(raw&&!v?'Seconds per question must be a whole number from 5 to 600.':'');$('esv').disabled=canon(dr)===canon(norm())});
    $('gmodes').querySelectorAll('.rvck').forEach(c=>c.onchange=()=>{dr.gm[c.dataset.g].rv=c.checked;ee('');$('esv').disabled=canon(dr)===canon(norm())});
    $('gmodes').querySelectorAll('.rvf').forEach(r=>r.querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const g=r.dataset.g,x=optsFor(g,Object.keys(dr.groups).filter(k=>dr.groups[k]===g)).find(y=>y.k===b.dataset.k);dr.gm[g]={mode:x.m,set:x.s,secs:dr.gm[g].secs||0,rv:!!dr.gm[g].rv};ee('');paint()}));
    $('dtopics').innerHTML=`<table class="tbl"><thead><tr><th>District</th>${GROUPS.map(G=>`<th>${esc(G.n)}</th>`).join('')}</tr></thead><tbody>${DISTRICTS.map(dn=>`<tr><td>${dn}</td>${GROUPS.map(G=>{const ks=Object.keys(dr.groups).filter(k=>dr.groups[k]===G.id).sort(),cu=(dr.dt&&dr.dt[dn]&&dr.dt[dn][G.id])||'';return `<td><select class="dts" data-d="${dn}" data-g="${G.id}"><option value="">As per group setting</option>${ks.map(k=>`<option value="${esc(k)}"${k===cu?' selected':''}>Set ${esc(k)}</option>`).join('')}</select></td>`}).join('')}</tr>`).join('')}</tbody></table>`;
    $('dtopics').querySelectorAll('.dts').forEach(x=>x.onchange=()=>{dr.dt=dr.dt||{};const e=dr.dt[x.dataset.d]=dr.dt[x.dataset.d]||{};if(x.value)e[x.dataset.g]=x.value;else delete e[x.dataset.g];if(!Object.keys(e).length)delete dr.dt[x.dataset.d];ee('');$('esv').disabled=canon(dr)===canon(norm())});
    $('esv').disabled=canon(dr)===canon(norm());
  };
  let ren=null,busyR=false;
  const rnCell=k=>ren===k?`<input type="text" class="rnin" maxlength="12" autocomplete="off" value="${esc(k)}" aria-label="New name for Set ${esc(k)}" style="width:7.5em"> <button type="button" class="rvbtn rns" data-set="${esc(k)}">Save</button> <button type="button" class="rvbtn rnc">Cancel</button>`
    :`<button type="button" class="rvbtn rnb" data-set="${esc(k)}">Rename</button> <button type="button" class="rvbtn rdl" data-set="${esc(k)}" style="color:var(--bad)">Delete</button>`;
  const post2=body=>fetch(CFG.SUBMIT_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({pin:sessionStorage.getItem(AP)||''},body))}).then(r=>r.json());
  const doRename=async(old,nw)=>{                      // renames a set everywhere: questions, group and exam-set choice
    if(busyR)return;nw=String(nw||'').trim();
    if(!nw||nw.length>12){ee('Set names must be 1–12 characters.');return}
    if(nw===old){ren=null;ee('');paint();return}
    if(Object.keys(BANK).some(k=>k.toLowerCase()===nw.toLowerCase())){ee('There is already a set named “'+nw+'”. Choose another name.');return}
    if(!$('esv').disabled){ee('You have group changes that are not applied yet. Click “Apply to all phones” first (or reload this page), then rename.');return}
    if(!navigator.onLine){ee('You are offline. Connect to the internet to rename.');return}
    if(!confirm('Rename Set '+old+' to Set '+nw+' on all phones?\n\nResults already collected keep the old set name.'))return;
    busyR=true;em('Renaming…');
    const nb={};Object.keys(BANK).forEach(k=>{nb[k===old?nw:k]=BANK[k]});
    const cfg=norm(),g={},gm={};
    Object.keys(cfg.groups).forEach(k=>{g[k===old?nw:k]=cfg.groups[k]});
    GROUPS.forEach(G=>{const x=G.id,m=cfg.gm[x];gm[x]={mode:m.mode,set:m.mode==='set'&&m.set===old?nw:m.set,secs:m.secs||0,rv:!!m.rv}});
    let j;
    try{j=await post2({action:'saveQuestions',sets:nb})}
    catch(e){try{const q=await(await fetch(CFG.SUBMIT_URL+'?action=questions',{cache:'no-store'})).json();
        if(q&&q.sets&&String(q.version)!==BANKV&&Object.keys(q.sets).join()===Object.keys(nb).join())j={ok:true,version:q.version}}catch(e2){}
      if(!j)j={ok:false,error:'Could not reach the server. Check the internet and try again.'}}
    if(!j.ok){busyR=false;ee(j.error||'Could not rename.');return}
    applyBank(nb,j.version);
    let c;try{c=await post2({action:'saveConfig',mode:gm.ky.mode,set:gm.ky.set,groups:g,gm,dt:dtMap(s=>s===old?nw:s)})}catch(e){c=null}
    busyR=false;ren=null;
    if(c&&c.ok&&c.groups){setExam(c);dr=norm();paint();if(qRepaint)qRepaint();em('Renamed ✓ Set '+old+' is now Set '+nw+'. Its group and exam-set choice moved with it. Phones pick this up the next time they are online. Tests already in progress are not affected.')}
    else{dr=norm();paint();if(qRepaint)qRepaint();ee('Set '+old+' was renamed to '+nw+', but its group and exam-set choice could not be updated. Check the group of Set '+nw+' above, then click “Apply to all phones”.')}
  };
  const doDelete=async old=>{                          // removes a set everywhere: questions, group and exam-set choice
    if(busyR)return;
    if(Object.keys(BANK).length<=1){ee('Set '+old+' is the only set, so it cannot be deleted. To remove all published sets, use “Go back to built-in questions” in Question sets.');return}
    if(!$('esv').disabled){ee('You have group changes that are not applied yet. Click “Apply to all phones” first (or reload this page), then delete.');return}
    if(!navigator.onLine){ee('You are offline. Connect to the internet to delete.');return}
    if(!confirm('Delete Set '+old+' ('+qSize(old)+' questions) for all phones?\n\nThis cannot be undone from the app. Results already collected are kept. Tip: download the current sets (CSV) first if you may need these questions again.'))return;
    busyR=true;em('Deleting…');
    const nb={};Object.keys(BANK).forEach(k=>{if(k!==old)nb[k]=BANK[k]});
    const cfg=norm(),g={},gm={};
    Object.keys(cfg.groups).forEach(k=>{if(k!==old)g[k]=cfg.groups[k]});
    GROUPS.forEach(G=>{const x=G.id,m=cfg.gm[x];gm[x]=m.mode==='set'&&m.set===old?{mode:'random',set:'',secs:m.secs||0,rv:!!m.rv}:{mode:m.mode,set:m.set,secs:m.secs||0,rv:!!m.rv}});
    let j;
    try{j=await post2({action:'saveQuestions',sets:nb})}
    catch(e){try{const q=await(await fetch(CFG.SUBMIT_URL+'?action=questions',{cache:'no-store'})).json();
        if(q&&q.sets&&String(q.version)!==BANKV&&Object.keys(q.sets).join()===Object.keys(nb).join())j={ok:true,version:q.version}}catch(e2){}
      if(!j)j={ok:false,error:'Could not reach the server. Check the internet and try again.'}}
    if(!j.ok){busyR=false;ee(j.error||'Could not delete.');return}
    applyBank(nb,j.version);
    let c;try{c=await post2({action:'saveConfig',mode:gm.ky.mode,set:gm.ky.set,groups:g,gm,dt:dtMap(s=>s===old?'':s)})}catch(e){c=null}
    busyR=false;ren=null;
    if(c&&c.ok&&c.groups){setExam(c);dr=norm();paint();if(qRepaint)qRepaint();em('Deleted ✓ Set '+old+' is gone. '+(GROUPS.some(G=>cfg.gm[G.id].set===old)?'A group that used only this set now gives a random set. ':'')+'Phones pick this up the next time they are online. Tests already in progress are not affected.')}
    else{dr=norm();paint();if(qRepaint)qRepaint();ee('Set '+old+' was deleted, but the group settings could not be saved. Check the groups above, then click “Apply to all phones”.')}
  };
  examRepaint=()=>{if($('gmodes'))paint()};
  paint();syncExam().then(()=>{if($('gmodes')){dr=norm();paint()}});
  $('esv').onclick=async()=>{
    if(!navigator.onLine){ee('You are offline. Connect to the internet to apply.');return}
    const b=$('esv');b.disabled=true;em('Applying…');
    try{const g=await(await fetch(CFG.SUBMIT_URL+'?action=config',{cache:'no-store'})).json();if(!g||!g.ok)throw 0}
    catch(e){ee('The results script has not been updated yet. Paste the new Kayakalp_Results_Code.gs into Apps Script and deploy a New version first.');b.disabled=false;return}
    let j;
    try{j=await fetch(CFG.SUBMIT_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'saveConfig',pin:sessionStorage.getItem(AP)||'',mode:dr.gm.ky.mode,set:dr.gm.ky.set,groups:dr.groups,gm:dr.gm,dt:cleanDt(dr.dt,dr.groups)})}).then(r=>r.json())}
    catch(e){
      try{const g=await(await fetch(CFG.SUBMIT_URL+'?action=config',{cache:'no-store'})).json();if(g&&g.ok&&g.groups&&canon(g)===canon(dr))j=g}catch(e2){}
      if(!j)j={ok:false,error:'Could not reach the server. Check the internet and try again.'};
    }
    if(!j.ok){ee(j.error||'Could not apply.');b.disabled=false;return}
    if(!j.groups){ee('The script is an older version and did not save the groups. Paste the new Kayakalp_Results_Code.gs into Apps Script and deploy a New version.');b.disabled=false;return}
    setExam(j);dr=norm();paint();em('Applied ✓ — phones use this the next time they open the app or a person starts a test while online. Tests already in progress are not affected.');
  };
}
function loadImporter(){                                  // the file reader is only downloaded when an admin uploads questions
  if(window.QImport)return Promise.resolve(window.QImport);
  return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='import.js';sc.charset='utf-8';
    sc.onload=()=>res(window.QImport);sc.onerror=()=>rej(new Error('Could not load the file reader. Check the internet connection and try again.'));document.head.appendChild(sc)});
}
/* ---------- admin: split the questions of one file into several sets ---------- */
function parseSplit(txt,total){          // "30" -> sets of 30 (last one smaller); "30, 40, 20" or "30-40-20" -> these sizes in order
  const p=String(txt).split(/[^0-9]+/).filter(Boolean).map(Number);
  if(!p.length||p.some(n=>n<1))return{err:'Type how many questions each set should have: one number such as 30, or sizes such as 30, 40, 20.'};
  if(p.length===1){const o=[];for(let r=total;r>0;r-=p[0])o.push(Math.min(p[0],r));return{sizes:o}}
  const sum=p.reduce((a,b)=>a+b,0);
  if(sum!==total)return{err:'The sizes add up to '+sum+' but the file has '+total+' questions. Make them add up to '+total+'.'};
  return{sizes:p};
}
function splitNames(base,n){             // G -> G, H, I ... ; a longer name -> NAME-1, NAME-2 ...
  base=String(base||'').trim()||'A';const o=[];
  if(/^[A-Za-z]$/.test(base)&&base.toUpperCase().charCodeAt(0)+n-1<=90){const c=base.toUpperCase().charCodeAt(0);for(let i=0;i<n;i++)o.push(String.fromCharCode(c+i))}
  else for(let i=0;i<n;i++)o.push(base.slice(0,8)+'-'+(i+1));
  return o;
}
function splitBank(raw,sizes,names,shuf){
  const it=[];Object.keys(raw).forEach(k=>{raw[k].mcq.forEach(x=>it.push(['mcq',x]));raw[k].fib.forEach(x=>it.push(['fib',x]))});
  if(shuf)for(let i=it.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[it[i],it[j]]=[it[j],it[i]]}
  const out={};let p=0;
  sizes.forEach((n,i)=>{const c=it.slice(p,p+n);p+=n;out[names[i]]={mcq:c.filter(x=>x[0]==='mcq').map(x=>x[1]),fib:c.filter(x=>x[0]==='fib').map(x=>x[1])}});
  return out;
}
/* ---- end split helpers ---- */
function adminQ(){
  let pend=null;
  const qe=m=>{$('qe').textContent=m||'';$('qm').textContent=''},qm=m=>{$('qm').textContent=m||'';$('qe').textContent=''};
  const paint=()=>{
    const ks=Object.keys(BANK);
    $('qsrc').textContent=(BANKV&&BANKV!=='0'?'In use: sets published '+fdate(Number(BANKV)):'In use: built-in questions')+' — '+ks.length+' set'+(ks.length===1?'':'s')+' ('+ks.join(', ')+').';
    $('qrs').hidden=!BANKV||BANKV==='0';
  };
  const post=body=>fetch(CFG.SUBMIT_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({pin:sessionStorage.getItem(AP)||''},body))}).then(r=>r.json());
  paint();qRepaint=paint;
  $('qdl').onclick=()=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bankCSV(BANK)],{type:'text/csv;charset=utf-8'}));
    a.download='KANQI-questions-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  };
  const nextFree=()=>{for(const c of 'ABCDEFGHIJKL')if(!BANK[c])return c;return 'A'};
  $('qsn').value=nextFree();
  $('qch').onclick=()=>$('qf').click();
  let raw=null,rinfo=null,rname='';
  const show=()=>{                                // builds the sets to publish: the file as it is, or split as asked
    if(!raw)return;pend=null;$('qup').hidden=true;
    const total=Object.keys(raw).reduce((a,k)=>a+raw[k].mcq.length+raw[k].fib.length,0),txt=$('qsp').value.trim();
    let sets=raw,note='';
    if(txt){
      const r=parseSplit(txt,total);if(r.err){$('qpv').innerHTML='';qe(r.err);return}
      sets=splitBank(raw,r.sizes,splitNames($('qsn').value,r.sizes.length),$('qshuf').checked);
      note=total+' questions split into '+r.sizes.length+' set'+(r.sizes.length===1?'':'s')+' ('+r.sizes.join(' + ')+')'+($('qshuf').checked?', mixed randomly':', in file order')+'. ';
    }
    const bad=chkSets(sets);if(bad){$('qpv').innerHTML='';qe(bad);return}
    pend=sets;
    $('qpv').innerHTML='<div class="tw"><table class="tbl"><thead><tr><th>Set</th><th>MCQ</th><th>Fill blanks</th><th>Total</th><th>What happens</th><th>First question</th></tr></thead><tbody>'+
      Object.keys(pend).map(k=>`<tr><td>${esc(k)}</td><td>${pend[k].mcq.length}</td><td>${pend[k].fib.length}</td><td>${pend[k].mcq.length+pend[k].fib.length}</td><td>${BANK[k]?'Replaces current Set '+esc(k):'New set'}</td><td>${esc(((pend[k].mcq[0]||pend[k].fib[0]).q||'').slice(0,60))}</td></tr>`).join('')+'</tbody></table></div>';
    qm('Read as '+rname.split('.').pop().toUpperCase()+' ('+rinfo.format+'): '+rinfo.found+' questions found, all valid. '+note+'Check the preview, then publish. Phones pick it up the next time they are online. Exams already in progress are not affected.');
    $('qup').hidden=false;
  };
  $('qsp').oninput=show;$('qshuf').onchange=show;$('qsn').oninput=()=>{if(raw&&$('qsp').value.trim())show()};
  $('qf').onchange=async()=>{
    const f=$('qf').files[0];$('qf').value='';if(!f)return;
    pend=null;raw=null;$('qup').hidden=true;$('qpv').innerHTML='';qe('');qm('Reading '+f.name+'…');
    let R;
    try{R=await(await loadImporter()).read(f,{defaultSet:$('qsn').value.trim()||nextFree()})}
    catch(e){qe(e&&e.message?e.message:'Could not read this file.');return}
    const bad=R.errs.length?R.errs.slice(0,8).join('\n')+(R.errs.length>8?'\n…and '+(R.errs.length-8)+' more problems':''):'';
    const bad2=bad||chkSets(R.sets);
    if(bad2){
      const sum=Object.keys(R.sets).map(k=>'Set '+k+': '+(R.sets[k].mcq.length+R.sets[k].fib.length)+' questions found').join('\n');
      qe('Read as '+R.info.format+' — not published yet, please fix:\n'+bad2+(bad&&sum?'\n\n'+sum:''));return;
    }
    raw=R.sets;rinfo=R.info;rname=f.name;show();
  };
  $('qup').onclick=async()=>{
    if(!pend)return;if(!navigator.onLine){qe('You are offline. Connect to the internet to publish.');return}
    const fin=$('qkeep').checked?Object.assign({},BANK,pend):pend,bad=chkSets(fin);
    if(bad){qe(bad);return}
    $('qup').disabled=true;qm('Publishing…');let j;
    try{j=await post({action:'saveQuestions',sets:fin})}
    catch(e){                                   // reply unreadable: check whether the server actually took it
      try{const g=await(await fetch(CFG.SUBMIT_URL+'?action=questions',{cache:'no-store'})).json();
        if(g&&g.sets&&String(g.version)!==BANKV&&Object.keys(g.sets).join()===Object.keys(fin).join())j={ok:true,version:g.version}}catch(e2){}
      if(!j)j={ok:false,error:'Could not reach the server. Check the internet and that the script is deployed as a new version.'};
    }
    $('qup').disabled=false;
    if(!j.ok){qe(j.error||'Could not publish.');return}
    applyBank(fin,j.version);pend=null;raw=null;$('qsp').value='';$('qup').hidden=true;$('qpv').innerHTML='';paint();$('qsn').value=nextFree();if(examRepaint)examRepaint();   // new set shows up in "Exam set" at once
    qm('Published ✓ — all phones will use these sets. (You can now choose which set people get, above.)');
  };
  $('qrs').onclick=async()=>{
    if(!navigator.onLine){qe('You are offline.');return}
    if(!confirm('Go back to the questions built into the app for all phones?'))return;
    qm('Working…');
    try{const j=await post({action:'resetQuestions'});if(!j.ok){qe(j.error||'Could not reset.');return}}
    catch(e){qe('Could not reach the server.');return}
    resetBank();paint();if(examRepaint)examRepaint();qm('Done — phones will use the built-in questions.');
  };
}
async function adminReview(id,btn){
  const row=AD.find(x=>String(x.id)===String(id))||{};
  if(!navigator.onLine){toast('You are offline.');return}
  const old=btn.innerHTML;btn.disabled=true;btn.textContent='Loading…';
  try{
    const j=await(await fetch(CFG.SUBMIT_URL+'?action=review&id='+encodeURIComponent(id)+'&pin='+encodeURIComponent(sessionStorage.getItem(AP)||''),{cache:'no-store'})).json();
    if(!j.ok){toast(j.error||'No review stored for this attempt.');btn.disabled=false;btn.innerHTML=old;return}
    const ok=adPass(row);
    RV={rows:j.rev.map((x,i)=>({n:i+1,q:x[0],ans:x[1],cor:x[2],st:x[3]==='o'?'ok':x[3]==='x'?'bad':'na'})),
      sub:[row.name,row.designation,row.facility,'Set '+row.set,row.total+' / '+row.max+(ok?' · Pass':' · Fail')].filter(Boolean).join('  ·  '),
      back:()=>{cur=admin;view();app.style.maxWidth='980px';adminView()},backTxt:'Back to results',wide:true,f:'all'};
    reviewScreen();
  }catch(e){toast('Could not reach the server.');btn.disabled=false;btn.innerHTML=old}
}
let KS='',KEYS=null;
/* Answer keys are fetched from the script with the admin's PIN, so Admin / District admins always see what the Super admin published (not a stale copy on this phone). */
async function loadKeys(){
  KEYS=null;
  if(!CFG.SUBMIT_URL||!navigator.onLine){KEYS={err:'You are offline, so these answer keys may not be the latest the Super admin published.'};return}
  try{
    const j=await(await fetch(CFG.SUBMIT_URL+'?action=answerkeys&pin='+encodeURIComponent(sessionStorage.getItem(AP)||''),{cache:'no-store'})).json();
    KEYS=j&&j.ok?{sets:j.sets,groups:j.groups||{},g:j.g||'',ver:j.version||'',dist:j.district||'',dt:j.dt||{},gm:j.gm||{}}:{err:(j&&j.error)||'Could not load the answer keys.'};
  }catch(e){KEYS={err:'Could not load the latest answer keys. Paste the new Kayakalp_Results_Code.gs into Apps Script and deploy a New version. Showing the copy saved on this phone.'}}
}
function keySrc(){
  if(KEYS&&!KEYS.err){
    const gOf=k=>{const v=KEYS.groups[k];return v==='ot'||v==='nq'||v==='none'||v==='ky'?v:(DEFAULT_GRP[k]||'ky')};
    const bank=KEYS.sets||D;
    let allow=null;
    if(!KEYS.sets&&KEYS.dist){                                    // built-in sets: a district sees only its District topic set(s)
      allow={};['ky','ot','nq'].forEach(g=>{const f=KEYS.dt[g];if(f&&bank[f]&&gOf(f)===g)allow[f]=1});
    }
    const ks=Object.keys(bank).filter(k=>{const g=gOf(k);return(g!=='none'||ROLE==='super')&&(!KEYS.g||g===KEYS.g)&&(!allow||allow[k])});
    return{bank,ks,note:KEYS.sets?'Set by the Super admin'+(KEYS.ver&&KEYS.ver!=='0'?' · published '+fdate(Number(KEYS.ver)):''):'Built-in questions (the Super admin has not published any sets yet)',warn:false};
  }
  const fb=AGD?Object.values((EXC.dt&&EXC.dt[AGD])||{}).filter(k=>BANK[k]):AG?setsOf(AG):Object.keys(BANK);   // a district only ever sees its own District topic set(s)
  return{bank:BANK,ks:fb,note:KEYS?KEYS.err:'Checking for the latest answer keys…',warn:!!KEYS};
}
function keyScreen(set,ov){                                                  // ov = the host's version (own sets, own title and Back button)
  cur=keyScreen;view();app.style.maxWidth='820px';
  const SRC=ov?ov.src:keySrc(),ks=SRC.ks,L='ABCD';KS=ks.includes(set)?set:ks.includes(KS)?KS:ks[0];
  const B=SRC.bank[KS]||{mcq:[],fib:[]},nm=B.mcq.length;
  app.innerHTML=`<h1>${esc(ov&&ov.title||'Answer key')}</h1><p class="sub">Correct answers for discussion · ${ks.length} set${ks.length===1?'':'s'}</p>
  ${SRC.note?`<p class="${SRC.warn?'err':'note'}" style="text-align:left;margin-top:0">${esc(SRC.note)}</p>`:''}
  ${ks.length||!KEYS||ov?'':`<p class="note" style="text-align:left">${KEYS&&!KEYS.err&&KEYS.dist?'The Super admin has not assigned a District topic (set) to '+esc(KEYS.dist)+' yet, so there is no answer key to show.':'No answer keys are available for your view yet.'}</p>`}
  <div class="rvf noprint" id="kt">${ks.map(k=>`<button type="button" data-k="${esc(k)}" class="${k===KS?'on':''}">Set ${esc(k)}</button>`).join('')}</div>
  ${nm?`<h2 class="kh">Set ${esc(KS)} · ${nm} multiple-choice</h2>
  <div class="rvl">${B.mcq.map((m,i)=>`<div class="rvi"><div class="rvn na">${i+1}</div><div class="rvb"><div class="rvq">${esc(m.q)}</div>
    <ul class="kopts">${m.o.map((o,j)=>`<li class="${j===m.a?'ko':''}"><b>${L[j]}</b>${esc(o)}${j===m.a?' ✓':''}</li>`).join('')}</ul></div></div>`).join('')}</div>`:''}
  ${B.fib.length?`<h2 class="kh">Set ${esc(KS)} · ${B.fib.length} fill in the blank</h2>
  <div class="rvl">${B.fib.map((f,i)=>`<div class="rvi"><div class="rvn na">${nm+i+1}</div><div class="rvb"><div class="rvq">${esc(f.q)}</div>
    <div class="rva ok">Answer: <b>${esc(f.a)}</b></div>${f.alt&&f.alt.length?`<div class="kalt">Also accepted: ${f.alt.map(esc).join(', ')}</div>`:''}</div></div>`).join('')}</div>`:''}
  <button class="btn ghost noprint" id="kpr">Print / save as PDF</button>
  <button class="btn ghost noprint" id="kbk">${esc(ov?ov.backTxt:'Back to results')}</button>`;
  app.querySelectorAll('#kt button').forEach(b=>b.onclick=()=>keyScreen(b.dataset.k,ov));
  $('kpr').onclick=()=>{try{print()}catch(e){toast('Printing is not available here.')}};
  $('kbk').onclick=()=>{if(ov){ov.back();return}cur=admin;view();app.style.maxWidth='980px';adminView()};
}
let AV=[];                                                                  // the rows currently shown in the admin table
const dayOf=s=>{const d=new Date(s);return isNaN(d)?String(s):d.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})};
const XH=['Received','Name','Designation','Facility / District','District','Set','MCQ score','Fill blanks score','Total','Out of','Percent','Result','Submitted (participant device)','Repeat attempt'];
const xrows=()=>(AV.length||!AD.length?AV:AD).map(r=>[fdate(r.received),r.name,r.designation,r.facility,locDist(r.facility),r.set,num(r.mcq),num(r.fib),num(r.total),num(r.max),Math.round(pct(r)*10)/10,adPass(r)?'Pass':'Fail',r.submitted,r.dup?'Yes':'']);
const xstamp=()=>new Date().toISOString().slice(0,10);
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
function csv(){
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const txt='\ufeff'+[XH,...xrows()].map(r=>r.map(q).join(',')).join('\r\n');
  dl(new Blob([txt],{type:'text/csv;charset=utf-8'}),'KANQI-results-'+xstamp()+'.csv');
}
/* a real Excel file (.xlsx) written by hand: a small zip (stored, no compression) of the XML parts */
function xlsx(){
  const enc=new TextEncoder(),X=v=>String(v==null?'':v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
  const col=i=>String.fromCharCode(65+i),data=[XH,...xrows()];
  const rowsXml=data.map((r,ri)=>`<row r="${ri+1}">`+r.map((v,ci)=>{
    const ref=col(ci)+(ri+1);
    return typeof v==='number'&&isFinite(v)?`<c r="${ref}"><v>${v}</v></c>`:`<c r="${ref}"${ri===0?' s="1"':''} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`}).join('')+'</row>').join('');
  const W=[20,26,22,30,6,11,16,8,8,9,9,26,14];
  const files={
   '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
   '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
   'xl/workbook.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Results" sheetId="1" r:id="rId1"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
   'xl/styles.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
   'xl/worksheets/sheet1.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')+'</cols><sheetData>'+rowsXml+'</sheetData></worksheet>'};
  const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
  const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
  const parts=[],cen=[];let off=0;
  const u16=n=>[n&255,(n>>8)&255],u32=n=>[n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255];
  for(const nm in files){
    const nb=enc.encode(nm),b=enc.encode(files[nm]),c=crc(b);
    const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(b.length),...u32(b.length),...u16(nb.length),...u16(0)]);
    parts.push(lh,nb,b);
    cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(b.length),...u32(b.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=lh.length+nb.length+b.length;
  }
  const cl=cen.reduce((a,x)=>a+x.length,0),n=Object.keys(files).length;
  const end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(n),...u16(n),...u32(cl),...u32(off),0,0]);
  dl(new Blob([...parts,...cen,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'KANQI-results-'+xstamp()+'.xlsx');
}
const joinHash=()=>{const m=/^#join(?:=(\d{4}|(?:ky|ot|nq)(?:\.[a-z]+)?))?$/.exec(location.hash);return m?(m[1]||''):null};
const hostHash=()=>{const m=/^#host(?:=(ky|ot|nq))?$/.exec(location.hash);return m?(m[1]||''):null};
const testHash=()=>{const m=/^#test=(ky|ot|nq)(?:\.([a-z]+))?$/.exec(location.hash);if(m)DCH=m[2]||'';return m?m[1]:''};                // permanent QR of a normal test
const viaTest=g=>{if(!scopeBlock(g))scopeSet(g);openTest(g)};                                  // the module's own QR registers this phone for it
addEventListener('hashchange',()=>{if(location.hash==='#admin')admin();else if(hostHash()!==null)hostLogin(hostHash());else if(joinHash()!==null)liveEntry(joinHash());else if(testHash())viaTest(testHash())});

/* ---------- start ---------- */
applyLang();flush();syncBank();syncExam();
if(location.hash==='#admin')admin();
else if(hostHash()!==null)hostLogin(hostHash());
else if(joinHash()!==null)liveEntry(joinHash());
else if(LVS)liveRun();
else if(S&&S.stage==='exam')run();                                   // an exam in progress always resumes first
else if(testHash())viaTest(testHash());
else if(S&&S.stage==='done')result();
else{let seen=false;try{seen=sessionStorage.getItem('kq_seen')}catch(e){}seen?home():cover()}
