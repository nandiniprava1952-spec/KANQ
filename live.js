/* KANQI live session (Slido-style): the host taps Next and everyone sees the same question together.
   Loaded before app.js. It uses app.js helpers (app, view, t, esc, $, toast, CFG, BANK, setsOf, grpOf, isPass, f1, RV, RVI,
   reviewScreen, home, adminLoad, AP) only when a function runs, never while loading. All names here start with lv / lh. */

Object.assign(L.en,{gtJoinT:'Join the test',gtJoinD:'Enter your details and tap Join. Your name will show on the host screen and the test opens on this screen by itself when the host starts it.',gtJoinBtn:'Join',gtInT:'You have joined',gtInD:'Please wait. The questions will appear on this screen by themselves as soon as the host starts the test. Keep this page open.',gtJoinNeed:'Please fill in your name, designation, state or district and facility name.',
lvJoinT:'Join live session',lvJoinD:'Enter the code shown by the host',lvBack:'Return to live session',lvCode:'Session code',lvBtn:'Join',lvLeave:'Leave session',
lvYouJoined:'You joined',lvWait:'You are in! Waiting for the host to start…',lvJoined:n=>`${n} joined`,lvLocked:'Answer saved. You can change it until the timer ends.',lvLocked0:'Answer saved. You can change it until the host closes the question.',lvNext:'Waiting for the next question…',
lvTimeUp:'Time is up',lvRight:'Correct!',lvWrong:'Not correct',lvNoAns:'You did not answer',lvBoard:'Leaderboard',lvPaused:'Paused by the host',lvRank:(r,n)=>`Your rank: ${r} of ${n}`,
lvNoSes:'No live session with this code.',lvEnd0:'This session has already finished.',lvEnded:'Session finished',lvScore:'Your score',lvLate:'Too late — the question is closed',
lvNoLive:'No live session is running for this test right now. Ask the host, or enter the code when it is shown.',lvNet:'No connection — try again',lvOffl:'Live sessions need an internet connection.',gtWaitT:'Waiting for the host',gtWaitD:'The test will open on this screen by itself as soon as the host starts it. Keep this page open.',gtClosedT:'This test is closed',gtClosedD:'The host has closed this test, so it is no longer accepting new attempts. Please ask the host.',gtNet:'No connection. This test is controlled by the host, so you need internet to start it.',gtOpen:m=>`Test is open — it closes in about ${m} min. Finish before then.`,gtShort:'The test is about to close, so it cannot be started now.',gtEnded:'Time is up — the host closed the test. Your answers were submitted.',gtWaitShort:'The host has not started the test yet. Please wait.',lvNeed:'Enter the 4-digit code and your name.',lvOpt:'(optional)',
lockedLiveD:'Locked — opens when your host starts a live session',lockedLiveT:'Joining is locked. It opens when your host starts a live session. Connect to the internet to check.',lockedD:'Locked — your host will open this test',lockedT:'This test is locked. Your host will open it. Connect to the internet to check.',gtLockT:'This test is locked',gtLockD:'Your host has not opened this test yet. This page opens it by itself as soon as the host does.'});
Object.assign(L.od,{gtJoinT:'ପରୀକ୍ଷାରେ ଯୋଗ ଦିଅନ୍ତୁ',gtJoinD:'ଆପଣଙ୍କ ବିବରଣୀ ଦିଅନ୍ତୁ ଏବଂ Join ଦାବନ୍ତୁ। ହୋଷ୍ଟ ସ୍କ୍ରିନ୍‌ରେ ଆପଣଙ୍କ ନାମ ଦେଖାଯିବ ଏବଂ ହୋଷ୍ଟ ଆରମ୍ଭ କଲେ ପରୀକ୍ଷା ଏହି ସ୍କ୍ରିନ୍‌ରେ ନିଜେ ଖୋଲିବ।',gtJoinBtn:'ଯୋଗ ଦିଅନ୍ତୁ',gtInT:'ଆପଣ ଯୋଗ ଦେଇଛନ୍ତି',gtInD:'ଦୟାକରି ଅପେକ୍ଷା କରନ୍ତୁ। ହୋଷ୍ଟ ପରୀକ୍ଷା ଆରମ୍ଭ କଲେ ପ୍ରଶ୍ନ ଏହି ସ୍କ୍ରିନ୍‌ରେ ନିଜେ ଦେଖାଯିବ। ଏହି ପୃଷ୍ଠା ଖୋଲା ରଖନ୍ତୁ।',gtJoinNeed:'ଦୟାକରି ନାମ, ପଦବୀ, ରାଜ୍ୟ କିମ୍ବା ଜିଲ୍ଲା ଓ ସୁବିଧାର ନାମ ଲେଖନ୍ତୁ।',
lvJoinT:'ଲାଇଭ୍ ସେସନ୍‌ରେ ଯୋଗ ଦିଅନ୍ତୁ',lvJoinD:'ହୋଷ୍ଟ ଦେଖାଇଥିବା କୋଡ୍ ଦିଅନ୍ତୁ',lvBack:'ଲାଇଭ୍ ସେସନ୍‌କୁ ଫେରନ୍ତୁ',lvCode:'ସେସନ୍ କୋଡ୍',lvBtn:'ଯୋଗ ଦିଅନ୍ତୁ',lvLeave:'ସେସନ୍ ଛାଡ଼ନ୍ତୁ',
lvYouJoined:'ଆପଣ ଯୋଗ ଦେଇଛନ୍ତି',lvWait:'ଆପଣ ଯୋଗ ଦେଇଛନ୍ତି! ହୋଷ୍ଟ ଆରମ୍ଭ କରିବା ପାଇଁ ଅପେକ୍ଷା…',lvJoined:n=>`${n} ଜଣ ଯୋଗ ଦେଇଛନ୍ତି`,lvLocked:'ଉତ୍ତର ସେଭ୍ ହେଲା। ଟାଇମର୍ ଶେଷ ନହେବା ପର୍ଯ୍ୟନ୍ତ ଆପଣ ଏହାକୁ ବଦଳାଇପାରିବେ।',lvLocked0:'ଉତ୍ତର ସେଭ୍ ହେଲା। ହୋଷ୍ଟ ପ୍ରଶ୍ନ ବନ୍ଦ କରିବା ପର୍ଯ୍ୟନ୍ତ ଆପଣ ଏହାକୁ ବଦଳାଇପାରିବେ।',lvNext:'ପରବର୍ତ୍ତୀ ପ୍ରଶ୍ନ ପାଇଁ ଅପେକ୍ଷା…',
lvTimeUp:'ସମୟ ସରିଲା',lvRight:'ସଠିକ୍!',lvWrong:'ଠିକ୍ ନୁହେଁ',lvNoAns:'ଆପଣ ଉତ୍ତର ଦେଇନାହାଁନ୍ତି',lvBoard:'ଲିଡର୍‌ବୋର୍ଡ',lvPaused:'ହୋଷ୍ଟ ବିରତି ଦେଇଛନ୍ତି',lvRank:(r,n)=>`ଆପଣଙ୍କ ସ୍ଥାନ: ${n} ମଧ୍ୟରୁ ${r}`,
lvNoSes:'ଏହି କୋଡ୍‌ର କୌଣସି ଲାଇଭ୍ ସେସନ୍ ନାହିଁ।',lvEnd0:'ଏହି ସେସନ୍ ପୂର୍ବରୁ ସମାପ୍ତ ହୋଇଛି।',lvEnded:'ସେସନ୍ ସମାପ୍ତ',lvScore:'ଆପଣଙ୍କ ସ୍କୋର',lvLate:'ବହୁତ ଡେରି — ପ୍ରଶ୍ନ ବନ୍ଦ ହୋଇଯାଇଛି',
lvNoLive:'ଏହି ପରୀକ୍ଷା ପାଇଁ ବର୍ତ୍ତମାନ କୌଣସି ଲାଇଭ୍ ସେସନ୍ ଚାଲିନାହିଁ। ହୋଷ୍ଟଙ୍କୁ ପଚାରନ୍ତୁ, କିମ୍ବା କୋଡ୍ ଦେଖାଇବା ପରେ ଦିଅନ୍ତୁ।',lvNet:'ସଂଯୋଗ ନାହିଁ — ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ',lvOffl:'ଲାଇଭ୍ ସେସନ୍ ପାଇଁ ଇଣ୍ଟରନେଟ୍ ଆବଶ୍ୟକ।',gtWaitT:'ହୋଷ୍ଟଙ୍କ ଆରମ୍ଭ ପାଇଁ ଅପେକ୍ଷା',gtWaitD:'ହୋଷ୍ଟ ଆରମ୍ଭ କରିବା ମାତ୍ରେ ପରୀକ୍ଷା ଏହି ସ୍କ୍ରିନ୍‌ରେ ନିଜେ ଖୋଲିଯିବ। ଏହି ପୃଷ୍ଠା ଖୋଲା ରଖନ୍ତୁ।',gtClosedT:'ଏହି ପରୀକ୍ଷା ବନ୍ଦ ହୋଇଛି',gtClosedD:'ହୋଷ୍ଟ ଏହି ପରୀକ୍ଷା ବନ୍ଦ କରିଛନ୍ତି, ତେଣୁ ନୂଆ ପ୍ରୟାସ ଗ୍ରହଣ ହେଉନାହିଁ। ଦୟାକରି ହୋଷ୍ଟଙ୍କୁ ପଚାରନ୍ତୁ।',gtNet:'ସଂଯୋଗ ନାହିଁ। ଏହି ପରୀକ୍ଷା ହୋଷ୍ଟ ନିୟନ୍ତ୍ରଣ କରୁଛନ୍ତି, ତେଣୁ ଆରମ୍ଭ କରିବାକୁ ଇଣ୍ଟରନେଟ୍ ଆବଶ୍ୟକ।',gtOpen:m=>`ପରୀକ୍ଷା ଖୋଲା ଅଛି — ପ୍ରାୟ ${m} ମିନିଟ୍ ମଧ୍ୟରେ ବନ୍ଦ ହେବ। ତା' ପୂର୍ବରୁ ଶେଷ କରନ୍ତୁ।`,gtShort:'ପରୀକ୍ଷା ଶୀଘ୍ର ବନ୍ଦ ହେବ, ତେଣୁ ବର୍ତ୍ତମାନ ଆରମ୍ଭ କରାଯାଇପାରିବ ନାହିଁ।',gtEnded:'ସମୟ ସରିଲା — ହୋଷ୍ଟ ପରୀକ୍ଷା ବନ୍ଦ କଲେ। ଆପଣଙ୍କ ଉତ୍ତର ଜମା ହେଲା।',gtWaitShort:'ହୋଷ୍ଟ ଏପର୍ଯ୍ୟନ୍ତ ପରୀକ୍ଷା ଆରମ୍ଭ କରିନାହାଁନ୍ତି। ଦୟାକରି ଅପେକ୍ଷା କରନ୍ତୁ।',lvNeed:'୪ ଅଙ୍କର କୋଡ୍ ଏବଂ ଆପଣଙ୍କ ନାମ ଦିଅନ୍ତୁ।',lvOpt:'(ଇଚ୍ଛାଧୀନ)',
lockedLiveD:'ବନ୍ଦ — ହୋଷ୍ଟ ଲାଇଭ୍ ସେସନ୍ ଆରମ୍ଭ କଲେ ଖୋଲିବ',lockedLiveT:'ଯୋଗଦାନ ବନ୍ଦ ଅଛି। ହୋଷ୍ଟ ଲାଇଭ୍ ସେସନ୍ ଆରମ୍ଭ କଲେ ଖୋଲିବ। ଯାଞ୍ଚ ପାଇଁ ଇଣ୍ଟରନେଟ୍ ଚାଲୁ ରଖନ୍ତୁ।',lockedD:'ବନ୍ଦ — ହୋଷ୍ଟ ଖୋଲିଲେ ଖୋଲିବ',lockedT:'ଏହି ପରୀକ୍ଷା ବନ୍ଦ ଅଛି। ହୋଷ୍ଟ ଏହାକୁ ଖୋଲିବେ। ଯାଞ୍ଚ ପାଇଁ ଇଣ୍ଟରନେଟ୍ ଚାଲୁ ରଖନ୍ତୁ।',gtLockT:'ଏହି ପରୀକ୍ଷା ବନ୍ଦ ଅଛି',gtLockD:'ହୋଷ୍ଟ ଏପର୍ଯ୍ୟନ୍ତ ଏହି ପରୀକ୍ଷା ଖୋଲିନାହାଁନ୍ତି। ହୋଷ୍ଟ ଖୋଲିବା ମାତ୍ରେ ଏହି ପୃଷ୍ଠା ନିଜେ ଖୋଲିଯିବ।'});
Object.assign(L.hi,{gtJoinT:'परीक्षा में शामिल हों',gtJoinD:'अपना विवरण भरें और Join दबाएँ। होस्ट की स्क्रीन पर आपका नाम दिखेगा और होस्ट के शुरू करते ही परीक्षा इसी स्क्रीन पर अपने आप खुल जाएगी।',gtJoinBtn:'शामिल हों',gtInT:'आप शामिल हो गए हैं',gtInD:'कृपया प्रतीक्षा करें। होस्ट के परीक्षा शुरू करते ही प्रश्न इसी स्क्रीन पर अपने आप आ जाएँगे। यह पेज खुला रखें।',gtJoinNeed:'कृपया नाम, पद, राज्य या जिला और सुविधा का नाम भरें।',
lvJoinT:'लाइव सत्र में शामिल हों',lvJoinD:'होस्ट द्वारा दिखाया गया कोड दर्ज करें',lvBack:'लाइव सत्र पर लौटें',lvCode:'सत्र कोड',lvBtn:'शामिल हों',lvLeave:'सत्र छोड़ें',
lvYouJoined:'आप जुड़ गए',lvWait:'आप जुड़ गए! होस्ट के शुरू करने की प्रतीक्षा…',lvJoined:n=>`${n} जुड़े`,lvLocked:'उत्तर सहेजा गया। टाइमर खत्म होने तक आप इसे बदल सकते हैं।',lvLocked0:'उत्तर सहेजा गया। होस्ट के प्रश्न बंद करने तक आप इसे बदल सकते हैं।',lvNext:'अगले प्रश्न की प्रतीक्षा…',
lvTimeUp:'समय समाप्त',lvRight:'सही!',lvWrong:'गलत',lvNoAns:'आपने उत्तर नहीं दिया',lvBoard:'लीडरबोर्ड',lvPaused:'होस्ट ने सत्र रोका है',lvRank:(r,n)=>`आपकी रैंक: ${n} में से ${r}`,
lvNoSes:'इस कोड का कोई लाइव सत्र नहीं है।',lvEnd0:'यह सत्र समाप्त हो चुका है।',lvEnded:'सत्र समाप्त',lvScore:'आपका स्कोर',lvLate:'बहुत देर हो गई — प्रश्न बंद है',
lvNoLive:'इस परीक्षा का कोई लाइव सत्र अभी नहीं चल रहा। होस्ट से पूछें, या कोड दिखने पर दर्ज करें।',lvNet:'कनेक्शन नहीं — फिर कोशिश करें',lvOffl:'लाइव सत्र के लिए इंटरनेट चाहिए।',gtWaitT:'होस्ट की प्रतीक्षा',gtWaitD:'होस्ट के शुरू करते ही परीक्षा इसी स्क्रीन पर अपने आप खुल जाएगी। यह पेज खुला रखें।',gtClosedT:'यह परीक्षा बंद है',gtClosedD:'होस्ट ने यह परीक्षा बंद कर दी है, इसलिए नए प्रयास स्वीकार नहीं हो रहे। कृपया होस्ट से पूछें।',gtNet:'कनेक्शन नहीं। यह परीक्षा होस्ट नियंत्रित करता है, इसलिए शुरू करने के लिए इंटरनेट चाहिए।',gtOpen:m=>`परीक्षा खुली है — लगभग ${m} मिनट में बंद होगी। उससे पहले पूरी करें।`,gtShort:'परीक्षा जल्दी बंद होने वाली है, इसलिए अभी शुरू नहीं की जा सकती।',gtEnded:'समय समाप्त — होस्ट ने परीक्षा बंद कर दी। आपके उत्तर जमा हो गए।',gtWaitShort:'होस्ट ने अभी परीक्षा शुरू नहीं की है। कृपया प्रतीक्षा करें।',lvNeed:'4 अंकों का कोड और अपना नाम दर्ज करें।',lvOpt:'(वैकल्पिक)',
lockedLiveD:'बंद — होस्ट के लाइव सत्र शुरू करने पर खुलेगा',lockedLiveT:'शामिल होना बंद है। होस्ट के लाइव सत्र शुरू करने पर खुलेगा। जाँचने के लिए इंटरनेट चालू रखें।',lockedD:'बंद — होस्ट के खोलने पर खुलेगा',lockedT:'यह परीक्षा बंद है। होस्ट इसे खोलेंगे। जाँचने के लिए इंटरनेट चालू रखें।',gtLockT:'यह परीक्षा बंद है',gtLockD:'होस्ट ने अभी यह परीक्षा नहीं खोली है। होस्ट के खोलते ही यह पेज अपने आप खुल जाएगा।'});

(function(){const s=document.createElement('style');s.textContent=`
.lvo{position:relative;display:flex;gap:12px;align-items:center;width:100%;text-align:left;margin-bottom:10px;padding:13px 14px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;overflow:hidden}
button.lvo{cursor:pointer}
.lvnames{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px 0 0;padding:0;list-style:none}.lvnames li{background:var(--sel);border-radius:999px;padding:5px 12px;font-size:15px}.lvnames small{opacity:.7;margin-left:6px}.lvdet{margin-top:12px;text-align:left}.lvdet .lvnames{justify-content:flex-start;max-height:150px;overflow-y:auto}
.lvo>i{position:absolute;left:0;top:0;bottom:0;background:var(--sel);z-index:0;transition:width .5s}
.lvo>*:not(i){position:relative;z-index:1}
.lvo span{flex:none;width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;font-weight:700;font-size:13px;background:var(--card)}
.lvo em{margin-left:auto;font-style:normal;font-weight:700;padding-left:8px;white-space:nowrap}
.lvo.on{border-color:var(--pri)}.lvo.on span{background:var(--pri);color:var(--onpri);border-color:var(--pri)}
.lvo.ok{border-color:var(--ok);border-width:2.5px}.lvo.ok span{background:var(--ok);color:#fff;border-color:var(--ok)}
.lvo.no{border-color:var(--bad)}.lvo.no span{background:var(--bad);color:#fff;border-color:var(--bad)}
.lvo:disabled{opacity:1}
.lvmsg{text-align:center;font:600 20px/1.3 var(--serif);margin:14px 0 4px}.lvmsg.ok{color:var(--ok)}.lvmsg.no{color:var(--bad)}.lvmsg.na{color:var(--mute)}
.lvwait{text-align:center;color:var(--mute);margin:18px 0 4px}
.lvb{list-style:none;margin:8px 0 0;padding:0}
.lvb li{display:flex;gap:10px;align-items:center;padding:9px 6px;border-bottom:1px solid var(--line)}
.lvb li b.r{flex:none;width:30px;height:30px;border-radius:50%;background:var(--sel);display:grid;place-items:center;font-size:14px}
.lvb li:first-child b.r{background:var(--sf);color:#12302e}
.lvb li span{flex:1;min-width:0;overflow-wrap:anywhere}.lvb li small{display:block;color:var(--mute);font-size:12px}
.lvb li em{font-style:normal;font-weight:700}.lvb li.me{background:var(--sel);border-radius:8px}
.lvcode{font:700 64px/1 var(--serif);letter-spacing:.14em;text-align:center;margin:6px 0;color:var(--pri)}
.lvh2{font-size:19px;margin:18px 0 4px}
.lvbig{font:600 28px/1.3 var(--serif);margin:8px 0 18px}
.lvck{display:flex;gap:10px;align-items:flex-start;margin:8px 0;font-size:15px;font-weight:400}
.lvck input{margin-top:4px;width:18px;height:18px;flex:none}
.lvlinks{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:10px;text-align:center}
.mod.lock{opacity:.7}.mod.soon{opacity:.6}.mod .lk{margin-left:auto;flex:none;width:22px;height:22px;color:var(--mute)}
.lvhost{display:grid;grid-template-columns:1fr;gap:16px}
@media(min-width:820px){.lvhost.two{grid-template-columns:3fr 2fr}}
`;document.head.appendChild(s)})();

const LVK='kq_live',lvE=encodeURIComponent;
let gtT=null,ntT=null,ntTick=null,LVS=null,lvT=null,lvTick=null,lvSt=null,lvOff=0,lvKey='',lvPend=null,lvBusy=false,lvTU=false,lvFailN=0;
try{LVS=JSON.parse(localStorage.getItem(LVK))}catch(e){}
const lvSave=()=>{try{LVS?localStorage.setItem(LVK,JSON.stringify(LVS)):localStorage.removeItem(LVK)}catch(e){}};
let DCH='';          // district channel (lower-case district name) of the link / host in use: sessions and tests are kept per district, so several districts can run the same test at once
const lvPost=b=>fetch(CFG.SUBMIT_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(DCH&&b.dc===undefined?Object.assign({dc:DCH},b):b)}).then(r=>r.json());
const lvGet=q=>fetch(CFG.SUBMIT_URL+'?'+q+(DCH&&!/(^|&)dc=/.test(q)?'&dc='+encodeURIComponent(DCH):''),{cache:'no-store'}).then(r=>r.json());
const lhCh=g=>g+(LHD?'.'+LHD.toLowerCase():'');                                     // link channel of a host: nq or nq.rayagada
const dnameOf=sl=>(typeof DISTRICTS!=='undefined'&&DISTRICTS.find(x=>x.toLowerCase()===sl))||'';
const lvRid=()=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return Array.from(a,x=>x.toString(36).padStart(2,'0')).join('')+Date.now().toString(36)};
const lvNow=()=>Date.now()+lvOff;
const lvPct=(a,b)=>b?Math.round(a/b*100):0;

/* stop every live loop; called by view() and cover() in app.js when the person leaves a live screen */
function liveStopAll(){clearTimeout(rvwT);rvwT=null;clearTimeout(lvT);clearInterval(lvTick);lvT=lvTick=null;clearTimeout(lhT);clearInterval(lhTick);lhT=lhTick=null;clearTimeout(gtT);gtT=null;clearTimeout(ntT);clearInterval(ntTick);ntT=ntTick=null;clearTimeout(hgT);hgT=null}

/* ---------- participant: join ---------- */
function liveJoin(code){
  cur=liveJoin;view();
  if(!CFG.SUBMIT_URL||!navigator.onLine){app.innerHTML=`<h1>${t('lvJoinT')}</h1><p class="sub">${t('lvOffl')}</p><button class="btn ghost" id="hm">${t('toHome')}</button>`;$('hm').onclick=home;return}
  const v=LVS||{};
  app.innerHTML=`<h1>${t('lvJoinT')}</h1><p class="sub">${t('lvJoinD')}</p>
  <div class="card"><label for="lc">${t('lvCode')}</label><input id="lc" type="text" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(code||'')}" style="font-size:26px;letter-spacing:.3em;text-align:center">
  <label for="n">${t('name')} *</label><input id="n" type="text" autocomplete="name" required value="${esc(v.n||'')}">
  <label for="d">${t('desig')} <small style="font-weight:400;color:var(--mute)">${t('lvOpt')}</small></label><input id="d" type="text" value="${esc(v.d||'')}">
  ${locHtml('lo',v.f,true)}
  <p class="err" id="e"></p><button class="btn" id="go">${t('lvBtn')}</button></div>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  $('hm').onclick=home;
  let lkc='';const lk=async()=>{const c=g('lc').replace(/\D/g,''),G=({1:'ky',2:'ot',3:'nq'})[c.charAt(0)];if(c.length!==4||!G||c===lkc)return;lkc=c;     // the session's hosting district fills the form
    try{const j=await lvGet('action=livefind&g='+G);if(j&&j.ok&&j.active&&j.code===c&&j.dist)locPreset('lo',j.dist)}catch(e){}};
  $('lc').oninput=lk;lk();if(DCH)locPreset('lo',dnameOf(DCH));
  $('go').onclick=async()=>{
    const c=g('lc').replace(/\D/g,''),n=g('n'),d=g('d'),f=locGet('lo',true);
    if(c.length!==4||n.replace(/\s/g,'').length<1){$('e').textContent=t('lvNeed');if(c.length===4)$('n').focus();return}
    const G=({1:'ky',2:'ot',3:'nq'})[c.charAt(0)]||'';
    if(G&&scopeBlock(G)){$('e').textContent=scopeMsg();return}
    $('go').disabled=true;$('e').textContent='';
    const pid=(LVS&&LVS.code===c&&LVS.pid)||lvRid();
    try{
      const j=await lvPost({action:'liveJoin',code:c,pid,name:n,designation:d,facility:f});
      if(!j.ok){$('e').textContent=j.error==='nosession'?t('lvNoSes'):j.error==='ended'?t('lvEnd0'):(j.error||t('lvNet'));$('go').disabled=false;return}
      scopeSet(G);LVS={code:c,pid,n,d,f};lvSave();liveRun();toast('✓ '+t('lvYouJoined'));     // confirmation at once, even when the session has already started
    }catch(e){$('e').textContent=t('lvNet');$('go').disabled=false}
  };
}
async function lvFindJoin(g){ const gg=String(g).split('.');g=gg[0];DCH=gg[1]||'';                          // permanent QR per test (#join=ky|ot|nq): find the session that is live now
  if(scopeBlock(g)){scopeScreen();return}scopeSet(g);
  cur=lvFindJoin;view();app.innerHTML='<p class="lvwait">…</p>';
  let code='',msg='';
  try{const j=await lvGet('action=livefind&g='+g);if(j.ok&&j.active)code=j.code;else msg=t('lvNoLive')}catch(e){msg=t('lvNet')}
  if(code&&LVS&&LVS.code===code){liveRun();return}
  liveJoin(code);if(msg&&$('e'))$('e').textContent=msg;
}
function liveEntry(code){
  if(/^(ky|ot|nq)(\.[a-z]+)?$/.test(code||'')){lvFindJoin(code);return}
  LVS&&(!code||code===LVS.code)?liveRun():liveJoin(code)}

/* ---------- participant: live loop ---------- */
function liveRun(){
  cur=liveRun;view();lvSt=null;lvKey='';lvPend=null;lvTU=false;lvFailN=0;
  app.innerHTML=`<p class="lvwait">…</p>`;
  lvPoll();
  lvTick=setInterval(lvTimer,250);
}
async function lvRejoin(){
  const j=await lvPost({action:'liveJoin',code:LVS.code,pid:LVS.pid,name:LVS.n,designation:LVS.d,facility:LVS.f});
  return j&&j.ok;
}
function lvLeave(){LVS=null;lvSave();lvSt=null;if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()}
let lvPeople=0;
const lvEvery=ph=>Math.max(ph==='open'?1500:1100,Math.min(3000,(lvPeople||1)*22));
async function lvPoll(){
  clearTimeout(lvT);if(!LVS||cur!==liveRun)return;
  let next=3000;
  try{
    const j=await lvGet('action=live&code='+lvE(LVS.code)+'&pid='+lvE(LVS.pid));
    lvFailN=0;
    if(!j.ok){toast(t('lvNoSes'));lvLeave();return}
    lvOff=j.now-Date.now();
    if(j.unjoined){await lvRejoin();lvT=setTimeout(lvPoll,400);return}
    if(j.phase==='ended'){lvSt=j;lvFinal();return}
    const key=[j.sid,j.ver,j.me&&j.me.a,j.phase==='lobby'?j.joined:0,lvPend?lvPend.ch:'-'].join('|');
    lvSt=j;
    if(key!==lvKey||cur!==liveRun){lvKey=key;if(lvPend&&(lvPend.qi!==j.qi||(j.me&&j.me.a===lvPend.ch)))lvPend=null;lvTU=false;lvDraw()}
    lvPeople=j.joined||j.total||lvPeople;
    next=lvEvery(j.phase);          /* fast for small groups, slower for big ones (Apps Script handles ~30 calls at once) */
  }catch(e){if(++lvFailN===3)toast(t('lvNet'));next=4000}
  lvT=setTimeout(lvPoll,next+Math.random()*400);
}
function lvOpts(st,mine,cor,counts,lock){
  const q=st.q;if(!q)return'';
  const tot=counts?counts.reduce((a,b)=>a+b,0):0;
  return q.o.map((x,k)=>{
    let c='';if(cor!=null&&cor>=0){c=k===cor?' ok':(k===mine?' no':'')}else if(k===mine)c=' on';
    const bar=counts?`<i style="width:${lvPct(counts[k],tot)}%"></i>`:'';
    const em=counts?`<em>${counts[k]}</em>`:'';
    return `<${lock?'div':'button'} class="lvo${c}" data-k="${k}">${bar}<span>${'ABCD'[k]}</span><div>${esc(x)}</div>${em}</${lock?'div':'button'}>`;
  }).join('');
}
function lvBoard(rows,me){
  return `<h2 class="lvh2">${t('lvBoard')}</h2><ol class="lvb">${rows.map(r=>`<li class="${me&&me.rank===r[3]&&LVS&&r[0]===LVS.n?'me':''}"><b class="r">${r[3]}</b><span>${esc(r[0])}<small>${esc(r[1]||'')}</small></span><em>${r[2]}</em></li>`).join('')}</ol>`;
}
const lvAt=st=>st.paused?st.pausedAt:lvNow();           // the clock stands still while paused
const lvTimeUp=st=>st.secs>0&&lvAt(st)>st.openedAt+st.secs*1000;
function lvDraw(){
  const st=lvSt;if(!st||cur!==liveRun)return;
  const n=st.n,q=esc(st.q?st.q.q:'').replace(/_{3,}/g,'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
  const mine=lvPend&&lvPend.qi===st.qi?lvPend.ch:(st.me&&st.me.a>=0?st.me.a:-1);
  const top=st.qi>=0?`<div class="top"><div class="bar"><i style="width:${(st.qi+(st.phase==='closed'?1:0))/n*100}%"></i></div><div class="meta">${t('of',st.qi+1,n)}</div></div>`:'';
  const leave='';
  let body='';
  if(st.phase==='lobby'){
    body=`<h1>${esc(t('lvJoinT'))}</h1><div class="card"><p class="lvmsg ok" style="font-size:26px;margin-top:4px">✓ ${t('lvYouJoined')}</p><div class="lvcode">${esc(LVS.code)}</div><p class="lvwait">${t('lvWait')}</p><p class="note">${esc(LVS.n)} · ${t('lvJoined',st.joined||1)}</p></div>${leave}`;
  }else if(st.phase==='open'){
    const up=lvTimeUp(st),lock=up||st.paused;
    body=`${top}${st.paused?`<div class="card"><p class="lvmsg na">${t('lvPaused')}</p></div>`:''}<div class="card">${st.secs>0?`<div class="ring" id="ring"><svg width="96" height="96" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><b></b></div>`:''}
    <div class="q">${q}</div>${lvOpts(st,mine,null,null,false)}
    ${st.paused?'':up?`<p class="lvwait">${t('lvTimeUp')}</p>`:mine>=0?`<p class="lvwait">${t(st.secs>0?'lvLocked':'lvLocked0')}</p>`:''}</div>${leave}`;
    app.innerHTML=body;
    app.querySelectorAll('.lvo').forEach(b=>{if(lock){b.disabled=true}else b.onclick=()=>lvAnswer(+b.dataset.k)});
    lvTimer();return;
  }else if(st.phase==='closed'){
    const o=st.opts,cor=o.c?st.cor:null;
    let msg='';
    if(o.c){msg=mine<0?`<div class="lvmsg na">${t('lvNoAns')}</div>`:mine===st.cor?`<div class="lvmsg ok">${t('lvRight')}</div>`:`<div class="lvmsg no">${t('lvWrong')}</div>`}
    body=`${top}<div class="card"><div class="q">${q}</div>${lvOpts(st,mine,cor,o.k?st.counts:null,true)}${msg}
    <p class="lvwait">${t(st.paused?'lvPaused':'lvNext')}</p></div>${leave}`;
  }
  app.innerHTML=body;
}
function lvAskLeave(){const b=$('lvl');if(b.dataset.s){lvLeave()}else{b.dataset.s=1;b.textContent=t('lvLeave')+' ?'}}
let lvQ=null;
async function lvAnswer(k){
  const st=lvSt;if(!st||st.phase!=='open'||st.paused)return;
  if(lvBusy){lvQ=k;lvPend={qi:st.qi,ch:k};lvDraw();return}
  if(lvPend&&lvPend.qi===st.qi&&lvPend.ch===k&&st.me&&st.me.a===k)return;
  lvBusy=true;lvPend={qi:st.qi,ch:k};lvDraw();
  try{
    const j=await lvPost({action:'liveAnswer',code:LVS.code,pid:LVS.pid,qi:st.qi,choice:k});
    if(!j.ok){lvPend=null;lvQ=null;if(j.error==='join'){await lvRejoin()}else toast(t(j.error==='paused'?'lvPaused':'lvLate'))}
  }catch(e){lvPend=null;lvQ=null;toast(t('lvNet'))}
  lvBusy=false;lvKey='';lvDraw();
  if(lvQ!=null){const q=lvQ;lvQ=null;if(lvSt&&lvSt.phase==='open')lvAnswer(q)}
}
function lvTimer(){
  const st=lvSt;if(!st||st.phase!=='open'||!st.secs)return;
  const rem=Math.max(0,st.openedAt+st.secs*1000-lvAt(st)),r=$('ring');
  if(r){r.querySelector('.fg').style.strokeDashoffset=276.46*(1-rem/(st.secs*1000));r.querySelector('b').textContent=Math.ceil(rem/1000);r.classList.toggle('low',rem<=8000)}
  if(rem<=0&&!lvTU&&!st.paused){lvTU=true;if(cur===liveRun){lvDraw();clearTimeout(lvT);lvT=setTimeout(lvPoll,1700+Math.random()*900)}}
}
function lvFinal(){
  cur=lvFinal;view();const st=lvSt,f=st.fin,pass=isPass(f.score,f.n);
  scopeClear();                                                                // session over: this phone is free to open another module
  app.innerHTML=`<h1>${t('lvEnded')}</h1><p class="sub">${t('thanks',esc(LVS?LVS.n:''))}</p>
  <div class="card"><div class="pcs">${t('lvScore')}</div><div class="score">${f.score}<small style="font-size:28px;color:var(--mute)"> / ${f.n}</small></div>
  <div class="pcs">${f1(f.n?f.score/f.n*100:0)}%</div><span class="pf ${pass?'ok':'no'}">${t(pass?'pass':'fail')}</span>
  <p class="note" style="text-align:center;margin:8px 0 0">${t('pm',Math.ceil(CFG.PASS_PCT*f.n/100),f.n,CFG.PASS_PCT)}</p>
  </div>
  <div id="rvw"></div>
  <button class="btn ghost" id="hm">${t('toHome')}</button>`;
  rvBtn(()=>grpOf(st.set),()=>{RV={rows:f.rev.map((r,i)=>({n:i+1,q:r[0],ans:r[1],cor:r[2],st:r[3]==='o'?'ok':r[3]==='x'?'bad':'na'})),
    sub:(LVS?LVS.n:'')+'  ·  '+f.score+' / '+f.n,back:lvFinal,backTxt:t('bkRes'),wide:false,f:'all'};reviewScreen()});
  $('hm').onclick=()=>{LVS=null;lvSave();home()};
}

/* ====================== HOST ======================
   Each test (Kayakalp / Other Training / NQAS OSCE) has its own live host PIN, so the Super admin need not be involved.
   lhMode 'host' = signed in with a host PIN (#host or #host=ky|ot|nq); 'admin' = Super admin running it from the Admin page. */
let lhT=null,lhTick=null,lhTU=false,lhSt=null,lhKey='',lhBusy=false,lhG='ky',lhP='',lhMode='admin',LHD='';
const lhPin=()=>lhP||(()=>{try{return sessionStorage.getItem(AP)||''}catch(e){return''}})();
const lhPost=b=>lvPost(Object.assign({pin:lhPin(),g:lhG},b));
const lhGet=g=>lvGet('action=livehost&g='+g+'&pin='+lvE(lhPin()));
const lhOpts=o=>[o.c&&'correct answer after each question',o.k&&'how many chose each option',].filter(Boolean);
const lhBase=()=>location.origin+location.pathname;
const DLI='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>';   // download icon (arrow into a tray)
function qrDownload(u,fn){                                                          // save the QR code of a link as a PNG image (white border, 10 px per module)
  try{const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount(),m=4,px=10,sz=(n+2*m)*px,c=document.createElement('canvas');c.width=c.height=sz;
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,sz,sz);x.fillStyle='#000';
    for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*px,(r+m)*px,px,px);
    c.toBlob(b=>{if(!b){toast('Could not create the image');return}const a=document.createElement('a'),url=URL.createObjectURL(b);a.href=url;a.download=fn+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)},'image/png')}
  catch(e){toast('Could not create the image')}
}
function lhQr(u,px){let v='';try{const q=qrcode(0,'M');q.addData(u);q.make();v=q.createSvgTag(4,0)}catch(e){}return `<div class="lvq" style="background:#fff;padding:6px;border-radius:8px;width:max-content;margin:6px auto"><div style="width:${px||130}px;height:${px||130}px">${v.replace('<svg','<svg style="width:100%;height:100%"')}</div></div>`}
function hostBadge(){DCH=LHD?LHD.toLowerCase():'';                                                       // top right, before Online/Offline: the district (or State) this host works for
  const h=$('hdist');if(!h)return;h.textContent='📍 '+(LHD||'Odisha · State');h.style.display='inline-flex'
}
function lhBack(){lhMode==='host'?hostHome(lhG):adminLoad(lhPin())}

/* sign in with a host PIN */
function hostLogin(g,msg){
  cur=hostLogin;view();
  let st=null;try{st=JSON.parse(sessionStorage.getItem('kq_host'))}catch(e){}
  if(st&&st.pin&&!msg&&(!g||st.g===g||st.role==='super')){lhP=st.pin;LHD=st.district||'';lhMode='host';hostHome(g||st.g);return}
  const nm=g?gName(g):'';
  app.innerHTML=`<h1>Test host${nm?' — '+esc(nm):''}</h1><p class="sub">Enter your host PIN to start and close this test: the normal test (QR) and live sessions.</p>
  <div class="card"><label for="hp">Host PIN</label><div class="pinrow"><input id="hp" type="password" autocomplete="off" autocapitalize="off"><button type="button" class="ibtn" id="hpv" aria-label="Show PIN">${EYE}</button></div>
  <p class="err" id="he">${esc(msg||'')}</p><button class="btn" id="hgo">Continue</button></div><button class="btn ghost" id="hhm">${t('toHome')}</button>`;
  $('hhm').onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()};
  $('hpv').onclick=()=>{const i=$('hp'),sh=i.type==='password';i.type=sh?'text':'password';$('hpv').innerHTML=sh?EYEOFF:EYE;i.focus()};
  const go=async()=>{
    const pin=$('hp').value.trim();if(!pin){$('he').textContent='Enter the PIN.';return}
    $('hgo').disabled=true;$('he').textContent='';
    try{
      const j=await lvGet('action=hostlogin&pin='+lvE(pin));
      if(!j.ok){$('he').textContent=j.error||'Wrong PIN.';$('hgo').disabled=false;return}
      scopeClear();let G=j.g;
      if(j.role==='super'){
        if(!g){try{sessionStorage.setItem(AP,pin)}catch(e){}admin();return}
        G=g;
      }else if(g&&j.g!==g){$('he').textContent='This PIN hosts '+j.name+', not '+gName(g)+'.';$('hgo').disabled=false;return}
      try{sessionStorage.setItem('kq_host',JSON.stringify({pin,g:G,role:j.role,district:j.district||''}))}catch(e){}
      lhP=pin;LHD=j.district||'';lhMode='host';hostHome(G);
    }catch(e){$('he').textContent='Could not reach the server. Check the internet.';$('hgo').disabled=false}
  };
  $('hgo').onclick=go;$('hp').onkeydown=e=>{if(e.key==='Enter')go()};
}
async function hostHome(g){
  cur=hostHome;view();hostBadge();app.style.maxWidth='980px';lhMode='host';lhG=g;
  app.innerHTML=`<h1>Test host</h1><p class="sub"><b>${esc(gName(g))}</b></p>
  <h2 class="lvh2">Normal test — you start and close it (everyone works on their own phone)</h2><div class="card" id="ntbox"><p class="note">Loading…</p></div>
  <h2 class="lvh2">Live session — you control the questions</h2><div class="card" id="lvbox"><p class="note">Loading…</p></div>
  <h2 class="lvh2">Participants' QR (always joins the live session of this test)</h2>
  <div class="card" style="text-align:center">${lhQr(lhBase()+'#join='+lhCh(g),170)}<p class="link">${esc(lhBase()+'#join='+lhCh(g))}</p>
  <p class="note">Print or show this QR once. Whenever a session of this test is running, scanning it opens the join form with the code already filled in. Each session also shows its own 4-digit code and QR.</p></div>
  <button class="btn ghost" id="hout">Sign out</button>`;
  $('hout').onclick=()=>{lhP='';LHD='';DCH='';try{sessionStorage.removeItem('kq_host')}catch(e){}if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()};
  await Promise.all([syncBank(),syncExam()]);                      // newest questions and group assignments
  if(cur===hostHome){ntStart($('ntbox'),g);lhForm($('lvbox'),g)}
}

/* the form: choose the set, what participants see, a time limit, Start. only = one test (host) or null (Super admin: all tests) */
async function lhForm(box,only){
  if(!box)return;
  const dsa=G=>{const a=LHD&&EXC.dt&&EXC.dt[LHD]&&EXC.dt[LHD][G];return a&&BANK[a]&&BANK[a].mcq.length?a:''};      // topic fixed by the Super admin for this district
  const gl=GROUPS.filter(G=>!only||G.id===only).map(G=>({g:G.id,n:G.n,lock:!!dsa(G.id),ks:dsa(G.id)?[dsa(G.id)]:setsOf(G.id).filter(k=>BANK[k]&&BANK[k].mcq.length)}));
  const withSets=gl.filter(x=>x.ks.length);
  const mcq=k=>BANK[k].mcq.length,fib=k=>BANK[k].fib.length;
  box.innerHTML=`<div id="lvrun"></div>
  <p class="note" style="margin-top:0;text-align:left">Run a test as a <b>live session</b>, like Slido: you show a code, people join on their phones (a name is required), and everyone sees the same question together — the next one appears automatically when the timer ends, or when you tap Next. Results are saved to the Results tab when you finish.</p>
  ${withSets.length?`<label for="lvset">Test${gl.some(x=>x.lock)?' <small style="font-weight:400;color:var(--mute)">· topic fixed by the Super admin for '+esc(LHD)+'</small>':''}</label><select id="lvset" class="gsel">${withSets.map(x=>`<optgroup label="${esc(x.n)}">${x.ks.map(k=>`<option value="${esc(k)}">Set ${esc(k)} · ${mcq(k)} MCQ${fib(k)?` (${fib(k)} fill-in question${fib(k)>1?'s':''} skipped)`:''}</option>`).join('')}</optgroup>`).join('')}</select>`
    :`<p class="err">${only?'No set with multiple-choice questions is assigned to this test yet. Ask the Super admin to add one (Admin → Training groups &amp; exam sets).':'No set with multiple-choice questions is assigned to a group yet.'}</p>`}
  <div id="lvrng"></div>
  <p class="note" style="text-align:left;margin:16px 0 2px"><b>Timer &amp; moving on</b></p>
  <label for="lvs">Time limit per question, in seconds (0 = no limit; you tap Next yourself)</label>
  <input id="lvs" type="text" inputmode="numeric" value="30" style="max-width:140px">
  <label class="lvck"><input type="checkbox" id="lva" checked><span><b>Auto-advance:</b> when the timer ends, the next question appears by itself (needs a time limit)</span></label>
  <label for="lvg" id="lvgl">Seconds to show the answer / results before the next question (0 = go straight on)</label>
  <input id="lvg" type="text" inputmode="numeric" value="3" style="max-width:140px">
  <p class="note" style="text-align:left;margin:16px 0 2px"><b>What should participants see during the live session?</b></p>
  <label class="lvck"><input type="checkbox" id="lvc" checked><span>Correct answer after each question</span></label>
  <label class="lvck"><input type="checkbox" id="lvk" checked><span>How many chose each option</span></label>
  <label class="lvck"><input type="checkbox" id="lvf"><span>Hide correct answer and option counts (final score only)</span></label>
  <p class="note" style="text-align:left;margin:6px 0 0">The <b>leaderboard (top 5 with names)</b> is for the host only: it appears on this host screen after the <b>last question</b> is finished. Participants never see a leaderboard or rank; they get their own final score and answer review at the end.</p>
  <p class="err" id="lve"></p>
  <button class="btn" id="lvgo" ${withSets.length?'':'disabled'}>Start live session</button>`;
  const rng=()=>{                                       // question range: 1-10 / 11-20 / 21-30 ... chosen by the host
    const k=$('lvset')?$('lvset').value:'',n=BANK[k]?mcq(k):0,box=$('lvrng');if(!box)return;
    if(!n){box.innerHTML='';return}
    const chips=[];for(let i=1;i<=n;i+=10)chips.push([i,Math.min(i+9,n)]);
    box.innerHTML=`<p class="note" style="text-align:left;margin:14px 0 2px"><b>Which questions? </b>(this set has ${n})</p>
    <div class="row2" style="align-items:end"><div><label for="lvfrom">From question</label><input id="lvfrom" type="text" inputmode="numeric" value="1"></div>
    <div><label for="lvto">To question</label><input id="lvto" type="text" inputmode="numeric" value="${n}"></div></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0">${chips.length>1?chips.map(c=>`<button type="button" class="rvbtn" data-a="${c[0]}" data-b="${c[1]}">${c[0]}–${c[1]}</button>`).join('')+`<button type="button" class="rvbtn" data-a="1" data-b="${n}">All ${n}</button>`:''}</div>
    <p class="note" style="text-align:left;margin:8px 0 0" id="lvcnt"></p>`;
    const upd=()=>{const a=parseInt($('lvfrom').value,10),b=parseInt($('lvto').value,10),ok=a>=1&&b>=a&&b<=n;$('lvcnt').textContent=ok?`${b-a+1} question${b-a+1>1?'s':''} will be used: ${a} to ${b}.`:`Enter numbers from 1 to ${n} (From must not be more than To).`;$('lvcnt').style.color=ok?'':'var(--bad)'};
    box.querySelectorAll('[data-a]').forEach(x=>x.onclick=()=>{$('lvfrom').value=x.dataset.a;$('lvto').value=x.dataset.b;upd()});
    $('lvfrom').oninput=$('lvto').oninput=upd;upd();
  };
  if($('lvset')){$('lvset').onchange=rng;rng()}
  const autoUi=()=>{const on=$('lva').checked;$('lvg').disabled=!on;$('lvgl').style.opacity=on?1:.5};
  $('lva').onchange=autoUi;autoUi();
  const cks=['lvc','lvk'];
  $('lvf').onchange=()=>{if($('lvf').checked)cks.forEach(i=>$(i).checked=false)};
  cks.forEach(i=>$(i).onchange=()=>{if($(i).checked)$('lvf').checked=false});
  $('lvgo').onclick=async()=>{
    const k=$('lvset').value,b=$('lvgo');if(!BANK[k])return;
    const g=grpOf(k),secs=Math.max(0,Math.min(600,parseInt($('lvs').value,10)||0)),all=BANK[k].mcq,N=all.length;
    const fa=parseInt($('lvfrom').value,10),fb=parseInt($('lvto').value,10),auto=$('lva').checked,gap=Math.max(0,Math.min(30,parseInt($('lvg').value,10)||0));
    if(!(fa>=1&&fb>=fa&&fb<=N)){$('lve').textContent=`Choose the questions: From and To must be between 1 and ${N}.`;return}
    if(auto&&secs<1){$('lve').textContent='Auto-advance needs a time limit: enter the seconds per question (or untick Auto-advance).';return}
    const label=(fa===1&&fb===N)?k:`${k} ${fa}-${fb}`;
    b.disabled=true;$('lve').textContent='';
    try{
      lhG=g;
      const j=await lhPost({action:'liveStart',set:label,secs,auto,gap,opts:{c:$('lvc').checked,k:$('lvk').checked,b:false},
        qs:all.slice(fa-1,fb).map(m=>({q:m.q,o:m.o,a:m.a}))});
      if(!j.ok){$('lve').textContent=j.error||'Could not start the session.';b.disabled=false;return}
      liveHost(g);
    }catch(e){$('lve').textContent='Could not reach the server. Check the internet and that the latest Kayakalp_Results_Code.gs is deployed as a New version.';b.disabled=false}
  };
  try{                                                // sessions that are already running (e.g. the page was reloaded)
    const gs=gl.map(x=>x.g),res=await Promise.all(gs.map(g=>lhGet(g).catch(()=>null)));
    if(only&&res[0]&&res[0].ok===false&&lhMode==='host'){try{sessionStorage.removeItem('kq_host')}catch(e){}lhP='';hostLogin(only,res[0].error);return}
    const rows=res.map((j,i)=>j&&j.ok&&j.active?`<div class="sharebox" style="margin-bottom:12px"><b>${j.phase!=='ended'?'Live session running':'Last live session finished'}</b> · ${esc(gName(gs[i]))} · Set ${esc(j.set)} · code <b>${esc(j.code)}</b> · ${j.joined} joined
      <button class="btn ghost lvres" data-g="${gs[i]}" style="margin-top:10px">${j.phase!=='ended'?'Resume as host':'View final screen'}</button></div>`:'').join('');
    if($('lvrun')){$('lvrun').innerHTML=rows;$('lvrun').querySelectorAll('.lvres').forEach(b=>b.onclick=()=>liveHost(b.dataset.g))}
  }catch(e){}
}

/* Super admin card: the form for all tests + host links and QR codes */
function adminLive(){
  const box=$('lvbox');if(!box)return;lhMode='admin';lhP='';LHD='';DCH='';
  lhForm(box,null);
  const base=lhBase();
  box.insertAdjacentHTML('beforeend',`<h3 class="gh">Separate hosts (the Super admin does not need to be involved)</h3>
  <p class="note" style="text-align:left;margin-top:0">Each test has its own <b>live host PIN</b> (set in the script as <code>HOST_PIN_KY</code>, <code>HOST_PIN_OT</code>, <code>HOST_PIN_NQ</code>). A host signs in with the <b>host link / QR</b>, can <b>start and close the normal test</b> of that test (with a time limit) and run its live sessions — nothing else (no results, no settings) — and several tests can run at the same time. The <b>participant QR</b> stays the same for every session of a test: people scan it, and it joins whatever is live.</p>
  <div class="lvlinks">${GROUPS.map(G=>`<div class="sharebox"><b>${esc(G.n)}</b>
    <div class="row2" style="align-items:start"><div><p class="note" style="margin:8px 0 0">Host sign-in</p>${lhQr(base+'#host='+G.id,120)}<div class="qact"><button class="rvbtn" data-copy="${esc(base+'#host='+G.id)}">Copy link</button><button class="rvbtn" data-dl="${esc(base+'#host='+G.id)}" data-fn="KANQ-${G.id}-host-signin" title="Download QR image" aria-label="Download QR image">${DLI}</button></div></div>
    <div><p class="note" style="margin:8px 0 0">Live: participants join</p>${lhQr(base+'#join='+G.id,120)}<div class="qact"><button class="rvbtn" data-copy="${esc(base+'#join='+G.id)}">Copy link</button><button class="rvbtn" data-dl="${esc(base+'#join='+G.id)}" data-fn="KANQ-${G.id}-live-join" title="Download QR image" aria-label="Download QR image">${DLI}</button></div></div></div>
    <div style="margin-top:10px"><p class="note" style="margin:8px 0 0">Normal test: participants scan to start (the host opens it)</p>${lhQr(base+'#test='+G.id,120)}<div class="qact"><button class="rvbtn" data-copy="${esc(base+'#test='+G.id)}">Copy link</button><button class="rvbtn" data-dl="${esc(base+'#test='+G.id)}" data-fn="KANQ-${G.id}-normal-test" title="Download QR image" aria-label="Download QR image">${DLI}</button></div></div></div>`).join('')}</div>`);
  box.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copyLink(b.dataset.copy));
  box.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>qrDownload(b.dataset.dl,b.dataset.fn));
}

/* ---- the live host screen ---- */
function liveHost(g){
  if(g)lhG=g;
  cur=liveHost;view();if(lhMode==='host')hostBadge();app.style.maxWidth='980px';lhSt=null;lhKey='';lhBusy=false;lhTU=false;
  app.innerHTML='<p class="sub">Loading live session…</p>';
  lhLoop();lhTick=setInterval(lhTimer,250);
}
async function lhLoop(){
  clearTimeout(lhT);if(cur!==liveHost)return;
  try{
    const j=await lhGet(lhG);
    if(!j.ok){app.innerHTML=`<h1>Live session</h1><p class="err">${esc(j.error||'Could not load.')}</p><button class="btn ghost" id="lhx">Back</button>`;$('lhx').onclick=lhBack;return}
    lvOff=j.now-Date.now();lhSt=j;
    const key=JSON.stringify([j.sid,j.ver,j.joined,j.names,j.answered,j.counts,j.active,j.done,j.board]);
    if(key!==lhKey){lhKey=key;lhTU=false;lhDraw()}
  }catch(e){}
  lhT=setTimeout(lhLoop,2000);
}
function lhTimer(){
  const s=lhSt;if(!s||s.phase!=='open'||!s.secs)return;
  const rem=Math.max(0,s.openedAt+s.secs*1000-lvAt(s)),r=$('ring');
  if(r){r.querySelector('.fg').style.strokeDashoffset=276.46*(1-rem/(s.secs*1000));r.querySelector('b').textContent=Math.ceil(rem/1000);r.classList.toggle('low',rem<=8000)}
  if(rem<=0&&!lhTU&&!s.paused){lhTU=true;clearTimeout(lhT);lhT=setTimeout(lhLoop,1800)}     // timer ended: look again soon, the server moves on by itself
}
async function lhCtl(op,btn,qi){
  if(lhBusy)return;lhBusy=true;if(btn)btn.disabled=true;
  try{const j=await lhPost(qi==null?{action:'liveCtl',op}:{action:'liveCtl',op,qi});if(!j.ok)toast(j.error||'Failed')}catch(e){toast('No connection — try again')}
  lhBusy=false;lhKey='';lhLoop();
}
const lhNames=s=>(s.names&&s.names.length)?`<ul class="lvnames">${s.names.map(x=>`<li>${esc(x[0])}${x[1]?`<small>${esc(locLabel(x[1]))}</small>`:''}</li>`).join('')}</ul>`:'';
function lhDraw(){
  const s=lhSt;if(!s||cur!==liveHost)return;
  const back=lhMode==='host'?'Back':'Back to Admin';
  if(!s.active){app.innerHTML=`<h1>Live session</h1><p class="sub">No live session is running.</p><button class="btn ghost" id="lhx">${back}</button>`;$('lhx').onclick=lhBack;return}
  const o=s.opts,last=s.qi===s.n-1,hasRev=o.c||o.k||s.auto;
  const joinUrl=lhBase()+'#join='+s.code;
  const head=`<h1>Live · ${esc(gName(lhG))}</h1><p class="sub">Set ${esc(s.set)} · <b>${s.joined}</b> joined · ${s.n} questions${s.secs?` · ${s.secs} s each`:''} · participants see: ${esc(lhOpts(o).join(', ')||'only the final score')}${s.auto?' · <b>auto-advance on</b>':''}</p>`;
  const exit=`<button class="btn ghost" id="lhx">${back}</button>`;
  let main='';
  if(s.phase==='lobby'){
    let svg='';try{const q=qrcode(0,'M');q.addData(joinUrl);q.make();svg=q.createSvgTag(4,0)}catch(e){}
    main=`<div class="card" style="text-align:center"><p class="note" style="margin-top:0">Scan the QR, or open the KANQI app → <b>Join live session</b> and enter</p><div class="lvcode">${esc(s.code)}</div>
    ${svg?`<div id="qr">${svg}</div>`:''}<p class="link">${esc(joinUrl)}</p><p class="note"><b>${s.joined}</b> joined so far — people can keep joining until you start.</p>${lhNames(s)}</div>
    <button class="btn" id="lhn">Start — show question 1</button><button class="btn ghost" id="lhd">Cancel session</button>`;
  }else if(s.phase==='open'||s.phase==='closed'){
    const closed=s.phase==='closed',q=esc(s.q.q).replace(/_{3,}/g,'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
    const showK=o.k&&s.counts;
    const optsHtml=lvOpts({q:s.q},-1,closed&&o.c?s.cor:null,showK?s.counts:null,true);
    const btn=!closed?(hasRev?'Close question &amp; show results':(last?'Finish session':'Next question')):(last?'Finish &amp; show final scores':(s.auto?'Next question now':'Next question'));
    const showB=!!(s.done&&s.board&&s.board.length);
    const autoNote=s.paused?'Paused — tap Resume to continue.':s.auto?(closed?(last?'Last question done — tap Finish to save the results.':`Next question opens automatically${s.gap?' after '+s.gap+' s':''}.`):'When the timer ends the question closes and the next one opens by itself.'):'';
    main=`<div class="lvhost${showB?' two':''}"><div class="card">
      <div class="top"><div class="bar"><i style="width:${(s.qi+(closed?1:0))/s.n*100}%"></i></div><div class="meta">${t('of',s.qi+1,s.n)}</div></div>
      ${!closed&&s.secs?`<div class="ring" id="ring"><svg width="96" height="96" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><b></b></div>`:''}
      <div class="lvbig">${q}</div>${optsHtml}
      <p class="note">${closed?'Question closed':'Answered'}: <b>${s.answered||0}</b> of ${s.joined}${autoNote?' · '+autoNote:''}</p>${s.names&&s.names.length?`<div class="lvdet"><b>Participants (${s.names.length})</b>${lhNames(s)}</div>`:''}</div>
      ${showB?`<div class="card">${lvBoard(s.board,null)}</div>`:''}</div>
    <button class="btn" id="lhn" data-op="${!closed&&hasRev?'close':'next'}" data-qi="${s.qi}">${btn}</button>
    ${s.paused?'<button class="btn" id="lhl" data-op="resume">Resume</button>':(!closed||(s.auto&&!last))?'<button class="btn ghost" id="lhl" data-op="pause">Pause</button>':'<p class="note">All questions are done. The top-5 leaderboard (visible only on this screen) is shown above; tap Finish to save the results.</p>'}
    <div class="row2"><button class="btn ghost" id="lhe">End now &amp; save results</button><button class="btn ghost" id="lhd">End, don't save</button></div>`;
  }else{
    main=`${s.board&&s.board.length?`<div class="card">${lvBoard(s.board,null)}</div>`:''}<div class="card"><p class="lvmsg ok">Session finished</p><p class="note" style="text-align:center">${s.total} participant${s.total===1?'':'s'} · results are saved in the <b>Results</b> tab (Set “Live ${esc(s.set)}”) and appear under <b>All results</b> in Admin.</p></div>`;
  }
  app.innerHTML=head+main+exit;
  const n=$('lhn');if(n)n.onclick=()=>lhCtl(n.dataset.op||'next',n,n.dataset.qi==null?null:+n.dataset.qi);
  const lb=$('lhl');if(lb)lb.onclick=()=>lhCtl(lb.dataset.op,lb);
  const arm=(id,op,msg)=>{const b=$(id);if(!b)return;const lab=b.innerHTML;b.onclick=()=>{if(b.dataset.s){lhCtl(op,b)}else{b.dataset.s=1;b.textContent=msg;setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.innerHTML=lab}},4000)}}};
  arm('lhe','end','Tap again to end & save');
  arm('lhd','discard','Tap again — nothing will be saved');
  $('lhx').onclick=lhBack;
  lhTimer();
}


/* ====================== NORMAL TEST WITH A HOST GATE ======================
   The host of a test starts and closes the normal (self-paced) test. Participants who scan #test=ky|ot|nq (or tap the test on the home
   screen) see "Waiting for the host" until it is started, then the usual start form; their paper is capped at the host's end time.
   No gate (host control off) = the test works as before. A phone that has seen a gate and is offline cannot start (it cannot ask the host). */
const GK='kq_gate_';
const gtCached=g=>{try{return !!localStorage.getItem(GK+g)}catch(e){return false}};
/* participant, result screen of a host-controlled test: while the person looks at the score, ask the host's gate every 6 s whether the host has turned the
   answer review on (only possible after the test is closed). The review itself is on this phone already. */
let RVG=false,rvwT=null;
function rvWatch(gf,paint){
  clearTimeout(rvwT);RVG=false;
  const loop=async()=>{
    if(!$('rvw'))return;                                              // left the result screen
    try{const j=await gateFetch(gf());const on=!!(j.gate&&j.state==='closed'&&j.rv);if(on!==RVG){RVG=on;paint()}}catch(e){}
    rvwT=setTimeout(loop,6000);
  };
  loop();
}
async function gateFetch(g,pid){
  const j=await Promise.race([lvGet('action=testgate&g='+g+(pid?'&pid='+lvE(pid):'')),new Promise((_,r)=>setTimeout(()=>r(new Error('slow')),5000))]);
  if(!j||!j.ok)throw new Error('bad');
  GTD[g]=j.dist||'';
  try{j.gate?localStorage.setItem(GK+g,'1'):localStorage.removeItem(GK+g)}catch(e){}
  j.end=j.gate&&j.state==='open'?j.closesAt-(j.now-Date.now()):0;          // the host's end time on this phone's clock
  return j;
}
/* While a host-controlled test is running, the phone keeps asking the host's gate (every 5 s), so "Close test" ends the paper at once
   (answers so far are submitted) and "+5 minutes" gives the extra time. The end time saved at the start (S.end) is only the fallback
   for a phone that is offline. */
let gwT=null,gwBusy=false;
async function gwPoll(){
  if(gwBusy)return;
  if(!S||S.stage!=='exam'||!S.end){clearInterval(gwT);gwT=null;return}
  if(!navigator.onLine)return;
  gwBusy=true;let j;
  try{j=await gateFetch((S.p&&S.p.g)||LG)}catch(e){gwBusy=false;return}
  gwBusy=false;
  if(!S||S.stage!=='exam'||!S.end)return;
  if(!j.gate&&j.free){S.end=0;save();clearInterval(gwT);gwT=null;return}  // host opened the test for everybody: no time limit any more
  S.end=j.state==='open'?j.end:Date.now();save();                            // open: the host's current end time (also after +minutes); closed / waiting room: stop now
  if(S.end<=Date.now())tick();                                               // tick() shows "the host closed the test" and submits what is answered
}
function gateWatch(){
  clearInterval(gwT);gwT=null;
  if(!S||S.stage!=='exam'||!S.end||!CFG.SUBMIT_URL)return;
  gwT=setInterval(gwPoll,5000);gwPoll();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&gwT)gwPoll()});
addEventListener('online',()=>{if(gwT)gwPoll()});
/* ---- home screen: modules are LOCKED for participants until the host opens the test (waiting room, Start, or Open for everyone) ---- */
let HG=null,hgT=null,hgBusy=false,hgStale=false;
const hgOk=g=>!CFG.SUBMIT_URL||!!(HG&&Date.now()-HG.t<120000&&HG.u[g]);
const hgLive=()=>!CFG.SUBMIT_URL||!!LVS||!!(HG&&Date.now()-HG.t<120000&&HG.lv);        // Join live session: open while any host has a live session waiting or running (or you are already in one)
function hmLive(){if(!hgLive()){toast(t('lockedLiveT'));hgRefresh();return}liveEntry()}
const gOpen=j=>!!(j&&(j.free||(j.gate&&(j.state==='wait'||j.state==='open'))));
function hmTap(g){
  if(scopeBlock(g)){toast(scopeMsg());return}
  if(!setsOf(g).length){toast(t('closedT'));return}
  if(!hgOk(g)){toast(t('lockedT'));hgRefresh();return}
  openTest(g);
}
async function hgRefresh(){
  clearTimeout(hgT);hgT=null;
  if(hgBusy||!CFG.SUBMIT_URL||cur!==home)return;
  hgBusy=true;let okk=false;
  try{
    const j=await Promise.race([lvGet('action=testgates'),new Promise((_,r)=>setTimeout(()=>r(new Error('slow')),6000))]);
    if(j&&j.ok){
      const u={};['ky','ot','nq'].forEach(g=>u[g]=gOpen(j.gates&&j.gates[g]));
      const lv=!!(j.live&&(j.live.ky||j.live.ot||j.live.nq));
      okk=true;hgStale=false;const was=JSON.stringify(HG&&[HG.u,HG.lv]);HG={t:Date.now(),u,lv};
      if(cur===home&&was!==JSON.stringify([u,lv])){hgBusy=false;home();return}          // a padlock opened or closed: redraw the cards
    }
  }catch(e){}
  hgBusy=false;
  if(!okk&&cur===home&&HG&&!hgStale&&Date.now()-HG.t>=120000){hgStale=true;home();return}   // cannot reach the host for 2 minutes: show the padlocks
  if(cur===home)hgT=setTimeout(hgRefresh,7000+Math.random()*2000);
}
async function gateStart(g){                                               // called when the person taps Start examination; null = blocked
  if(!CFG.SUBMIT_URL)return{end:0};
  const el=$('e');let j;
  try{j=await gateFetch(g)}catch(e){if(el)el.textContent=t('gtNet');return null}      // cannot ask the host: stay locked
  if(!j.gate){if(j.free)return{end:0};if(el)el.textContent=t('gtLockD');return null}
  if(j.state==='wait'){if(el)el.textContent=t('gtWaitShort');return null}
  if(j.state!=='open'){if(el)el.textContent=t('gtClosedT');return null}
  if(j.end-Date.now()<5000){if(el)el.textContent=t('gtShort');return null}
  return{end:j.end};
}
async function openTest(g){
  if(scopeBlock(g)){scopeScreen();return}
  cur=openTest;view();delete app.dataset.gt;app.innerHTML='<p class="lvwait">…</p>';
  if(setsOf(g).length)freshSync();else await freshSync(2000);                                 // questions already on the phone: open at once, refresh in the background
  if(cur!==openTest)return;
  if(!setsOf(g).length){home();toast(t('closedT'));return}
  gateStep(g);
}
async function gateStep(g){
  clearTimeout(gtT);if(cur!==openTest)return;
  if(!CFG.SUBMIT_URL){landing(g);return}
  let j;
  const reg0=treg(g);
  try{j=await gateFetch(g,reg0&&reg0.pid)}catch(e){gateScreen(g,'net');gtT=setTimeout(()=>gateStep(g),4000);return}   // cannot ask the host: stay locked
  if(cur!==openTest)return;
  if(!j.gate){if(j.free){landing(g);return}gateScreen(g,'lock');gtT=setTimeout(()=>gateStep(g),5000);return}
  if(j.state==='open'&&j.end-Date.now()>5000){
    const r=treg(g);
    if(r&&r.wid&&r.wid===j.from){treg(g,null);gtAuto(g,r,j);return}            // joined the waiting room: straight to the questions
  }
  if(j.state==='open'&&j.end-Date.now()>5000){
    const pre=$('gn')?{n:$('gn').value,d:$('gd').value,f:$('gf').value}:null;
    landing(g);if(pre){['n','d','f'].forEach(k=>{if($(k)&&pre[k])$(k).value=pre[k]})}
    const rem=Math.max(1,Math.round((j.end-Date.now())/60000)),s=app.querySelector('.sub');
    if(s)s.insertAdjacentHTML('afterend',`<p class="note" style="text-align:left">${t('gtOpen',rem)}</p>`);return}
  if(j.state==='wait'){
    const r=treg(g);
    if(r&&r.wid===j.id&&j.me===false){gtPre=r;gtNote='The host removed you from the list. Please check your details and tap Join again.';treg(g,null);delete app.dataset.gt;gateScreen(g,'form');gtT=setTimeout(()=>gateStep(g),3000);return}
    if(r&&r.wid===j.id){gateScreen(g,'in',r);gtT=setTimeout(()=>gateStep(g),3000);return}   // already joined: waiting for the host's Start
    gateScreen(g,'form');gtT=setTimeout(()=>gateStep(g),3000);return           // not joined yet: details form (the page keeps what is typed)
  }
  gateScreen(g,'closed');
  gtT=setTimeout(()=>gateStep(g),8000);
}
/* waiting room: the person's details, remembered on this phone until the test opens */
const TRK='kq_treg';let gtPre=null,gtNote='';
function treg(g,v){
  try{
    if(v===undefined){const r=JSON.parse(localStorage.getItem(TRK));return r&&r.g===g?r:null}
    v?localStorage.setItem(TRK,JSON.stringify(Object.assign({g},v))):localStorage.removeItem(TRK);
  }catch(e){return null}
}
function gtAuto(g,r,j){                                                           // the host started: open the paper for a person who has already joined
  LG=g;scopeSet(g);
  const p=makePaper(g,r.f);S={stage:'exam',n:r.n,d:r.d,f:r.f,p,i:0,a:{},dl:Date.now()+secOf(g)*1000,sec:secOf(g),t0:Date.now(),end:j.end||0};save();run();
}
async function gtJoin(g){
  const n=($('gn').value||'').trim(),d=($('gd').value||'').trim(),f=locGet('gx'),e=$('ge');
  if(!n||!d||!f){e.textContent=t('gtJoinNeed');return}
  $('gj').disabled=true;e.textContent='';
  let pid='';try{pid=(treg(g)||{}).pid}catch(x){}pid=pid||lvRid();
  try{
    const j=await lvPost({action:'testJoin',g,pid,name:n,designation:d,facility:f});
    if(!j.ok){if(j.error==='notwait'){gateStep(g);return}e.textContent=j.error||t('lvNet');$('gj').disabled=false;return}
    treg(g,{wid:j.wid,pid,n,d,f});delete app.dataset.gt;gateStep(g);toast('✓ '+t('gtInT'));
  }catch(x){e.textContent=t('lvNet');$('gj').disabled=false}
}
let GTD={};
function gateScreen(g,kind,r){
  if(app.dataset.gt===kind)return;app.dataset.gt=kind;                       // draw once, keep polling quietly
  if(kind==='form'){
    app.innerHTML=`<h1>${t('gtJoinT')}</h1><p class="sub"><b>${esc(gName(g))}</b></p><p class="sub">${t('gtJoinD')}</p>
    <div class="card"><label for="gn">${t('name')}</label><input id="gn" type="text" autocomplete="name">
    <label for="gd">${t('desig')}</label><input id="gd" type="text">
    ${locHtml('gx',gtPre&&gtPre.f)}
    <p class="err" id="ge">${esc(gtNote)}</p><button class="btn" id="gj">${t('gtJoinBtn')}</button></div>
    <button class="btn ghost" id="gth">${t('toHome')}</button>`;
    if(gtPre){$('gn').value=gtPre.n||'';$('gd').value=gtPre.d||''}
    locPreset('gx',GTD[g]);if(DCH)locPreset('gx',dnameOf(DCH));gtNote='';$('gj').onclick=()=>gtJoin(g);
  }else if(kind==='in'){
    app.innerHTML=`<h1>${t('gtInT')}</h1><div class="card" style="text-align:center"><p style="font-size:44px;margin:4px 0">✅</p>
    <p class="sub" style="margin:0 0 4px"><b>${esc(r.n)}</b></p><p class="note" style="margin:0 0 8px">${esc(r.f)}</p><p class="sub" style="margin:0 0 6px"><b>${esc(gName(g))}</b></p><p class="lvwait">${t('gtInD')}</p></div>
    <div class="card"><ul class="rules" style="margin:0"><li>${t('r1',nqText(g))}</li><li>${t('r2',secOf(g))}</li><li>${t('r3')}</li><li>${t('r4')}</li></ul></div>
    <button class="btn ghost" id="gth">${t('toHome')}</button>`;
  }else{
    const T={closed:['gtClosedT','gtClosedD','🔒'],lock:['gtLockT','gtLockD','🔒'],net:[null,'gtNet','📡']}[kind];
    app.innerHTML=`<h1>${T[0]?t(T[0]):esc(gName(g))}</h1><div class="card" style="text-align:center"><p style="font-size:44px;margin:4px 0">${T[2]}</p>
    <p class="sub" style="margin:0 0 6px"><b>${esc(gName(g))}</b></p><p class="lvwait">${t(T[1])}</p></div>
    <button class="btn ghost" id="gth">${t('toHome')}</button>`;
  }
  $('gth').onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname+location.search);home()};
}

/* ---- host: the Normal test card ---- */
let ntS=null,ntOff=0,ntKey='',ntBusy=false;
function ntStart(box,g){
  if(!box)return;
  const url=lhBase()+'#test='+lhCh(g);ntS=null;ntKey='';ntBusy=false;nvS={set:'',idx:-1};
  box.innerHTML=`<div class="ntgrid" id="ntgrid"><div class="ntl"><div style="text-align:center">${lhQr(url,170)}<p class="link">${esc(url)}</p><div class="qact"><button class="rvbtn" id="ntc">Copy link</button><button class="rvbtn" id="ntd" title="Download QR image" aria-label="Download QR image">${DLI}</button></div></div><div id="ntst"><p class="note">Loading…</p></div></div><div class="ntr" id="ntqbox"></div></div>`;
  $('ntc').onclick=()=>copyLink(url);$('ntd').onclick=()=>qrDownload(url,'KANQ-'+g+'-normal-test');
  ntLoop(g);clearInterval(ntTick);ntTick=setInterval(ntClock,500);
}
let ntG='';
async function ntLoop(g){
  ntG=g;clearTimeout(ntT);if(cur!==hostHome)return;
  try{
    const j=await lvGet('action=testhost&g='+g+'&pin='+lvE(lhPin()));
    if(!j.ok){const b=$('ntst');if(b)b.innerHTML=`<p class="err">${esc(j.error||'Could not load.')}</p>`;ntKey='';ntT=setTimeout(()=>ntLoop(g),6000);return}
    ntOff=j.now-Date.now();ntS=j;
    const key=JSON.stringify([j.gate,j.free,j.state,j.rv,j.id,j.closesAt,j.submitted,j.results&&j.results.scores.length]);
    if(key!==ntKey||!$('ntst').children.length){ntKey=key;ntDraw(g)}
    ntNames()
  }catch(e){}
  ntT=setTimeout(()=>ntLoop(g),3000);
}
function ntNames(){                                   // who has joined the waiting room (updates on its own, never redraws the buttons)
  const s=ntS,b=$('ntnm');if(!s||!b)return;
  const n=s.joined||0,k=n+'|'+(s.names||[]).join('|');if(b.dataset.k===k)return;b.dataset.k=k;
  const kick=s.state==='wait';
  b.innerHTML=n?`<div class="lvdet"><b>Joined (${n})</b><ul class="lvnames">${s.names.map(x=>`<li>${esc(x[0])}${x[1]?`<small>${esc(locLabel(x[1]))}</small>`:''}${kick&&x[2]?`<button type="button" class="rvbtn" data-kick="${esc(x[2])}" style="margin-left:8px">Remove</button>`:''}</li>`).join('')}</ul></div>`:`<p class="note" style="text-align:center;margin:10px 0 0">${s.state==='wait'?'No one has joined yet.':''}</p>`;
}
document.addEventListener('click',async e=>{                  // host: remove one person from the waiting list
  const b=e.target.closest&&e.target.closest('[data-kick]');if(!b||!ntS)return;
  b.disabled=true;
  try{const j=await lvPost({action:'testCtl',pin:lhPin(),g:ntG,op:'kick',pid:b.dataset.kick});if(!j.ok)toast(j.error||'Failed')}catch(x){toast('No connection — try again')}
  const nb=$('ntnm');if(nb)nb.dataset.k='';ntLoop(ntG);
});
function ntClock(){
  ntvTick();
  const s=ntS,e=$('ntcd');if(!s||!e||s.state!=='open')return;
  const r=Math.max(0,Math.ceil((s.closesAt-(Date.now()+ntOff))/1000));
  e.textContent=String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0');
}
/* host: the participants' exam screen (timer ring, question, options A-D) to the right of the QR code while the test is open.
   It runs on the host's clock: question 1 when the test was opened, then the next one every CFG.SECONDS, in the set's original order.
   Participants start whenever they like and get their questions shuffled, so this is a sample of what they see, not a copy of one phone.
   It lives outside #ntst, so the console refreshing every few seconds does not disturb it. */
let nvS={set:'',idx:-1};
const ntvOn=()=>false;      // the host screen no longer shows the participants' questions for the normal test (QR, countdown and counts only)
const ntvItems=set=>{const B=BANK[set];return B?[...B.mcq.map(x=>({t:'m',q:x.q,o:x.o})),...B.fib.map(x=>({t:'f',q:x.q}))]:[]};
function ntvDraw(g){
  const box=$('ntqbox'),grid=$('ntgrid');if(!box)return;
  const on=ntvOn();if(grid)grid.classList.toggle('two',on);
  if(!on){box.innerHTML='';nvS.idx=-1;return}
  const ks=setsOf(g);
  if(!ks.length){box.innerHTML='<div class="ntvc"><p class="note">No question set is assigned to this test.</p></div>';return}
  const m=modeOf(g);if(!ks.includes(nvS.set))nvS.set=(m.mode==='set'&&ks.includes(m.set))?m.set:ks[0];
  if(!$('ntvb')){
    box.innerHTML=`<div class="ntvc">${ks.length>1?`<label class="note" for="ntqs" style="display:block;text-align:left;margin:0 0 4px">Set shown</label><select id="ntqs" class="gsel" style="margin-bottom:12px">${ks.map(k=>`<option value="${esc(k)}"${k===nvS.set?' selected':''}>Set ${esc(k)}</option>`).join('')}</select>`:''}<div id="ntvb"></div>
      <p class="note" style="text-align:left;margin:12px 0 0">Sample of the participants' screen: questions in order, ${CFG.SECONDS} seconds each, from the moment you opened the test. Participants start when they like and get a shuffled order.</p></div>`;
    const sel=$('ntqs');if(sel)sel.onchange=()=>{nvS.set=sel.value;nvS.idx=-1;ntvTick()};
  }
  ntvTick();
}
function ntvTick(){
  const b=$('ntvb');if(!b||!ntvOn())return;
  const its=ntvItems(nvS.set),n=its.length;if(!n)return;
  const ms=CFG.SECONDS*1000,el=Math.max(0,Date.now()+ntOff-ntS.openedAt),idx=Math.floor(el/ms);
  if(idx>=n){if(nvS.idx!==-2){nvS.idx=-2;b.innerHTML=`<p class="note" style="text-align:center">All ${n} questions have been shown (${CFG.SECONDS} seconds each).</p>`}return}
  if(nvS.idx!==idx){
    nvS.idx=idx;const it=its[idx],q=esc(it.q).replace(/_{3,}/g,'<span class="blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>');
    b.innerHTML=`<div class="top"><div class="bar"><i style="width:${idx/n*100}%"></i></div><div class="meta">${t('of',idx+1,n)}</div></div>
    <div class="ring" id="ntring"><svg width="96" height="96" viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="276.46" stroke-dashoffset="0"/></svg><b></b></div>
    <div class="q">${q}</div>${it.t==='m'?it.o.map((o,k)=>`<div class="opt"><span>${'ABCD'[k]}</span>${esc(o)}</div>`).join(''):`<div class="opt" style="color:var(--mute)">${t('ph')}</div>`}`;
  }
  const rem=ms-(el%ms),r=$('ntring');if(!r)return;
  r.querySelector('.fg').style.strokeDashoffset=276.46*(1-rem/ms);r.querySelector('b').textContent=Math.ceil(rem/1000);r.classList.toggle('low',rem<=8000);
}
/* host, test closed: the "Correct answers" page = the existing Answer key screen with this test's own sets (a district host sees its own District topic) */
async function ntKeys(g,btn){
  if(btn)btn.disabled=true;
  if(navigator.onLine)await Promise.race([syncBank(),new Promise(r=>setTimeout(r,2500))]);          // the questions as last published
  let ks=setsOf(g).filter(k=>BANK[k]);
  const m=modeOf(g);if(m.mode==='set'&&ks.includes(m.set))ks=[m.set];
  const dts=(LHD?[LHD]:Object.keys(EXC.dt||{})).map(d=>EXC.dt&&EXC.dt[d]&&EXC.dt[d][g]).filter(k=>k&&BANK[k]&&BANK[k].mcq.length);
  ks=LHD&&dts.length?[...new Set(dts)]:[...new Set([...ks,...dts])];
  const back=()=>lhMode==='host'?hostHome(g):lhBack();
  keyScreen(ks[0],{title:'Correct answers',backTxt:'Back to the host screen',back,
    src:{bank:BANK,ks,note:gName(g)+' · the questions of this test with their correct answers'+(ks.length>1?' · each person got one of these sets':''),warn:false}});
}
async function ntCtl(g,op,btn,mins,extra){
  if(ntBusy)return;ntBusy=true;if(btn)btn.disabled=true;
  try{const j=await lvPost(Object.assign({action:'testCtl',pin:lhPin(),g,op,mins},extra||{}));if(!j.ok)toast(j.error||'Failed');else if(op==='prepare'&&j.state!=='wait')toast('The waiting room could not be opened — the test is already '+(j.state||'running')+'.')}catch(e){toast('No connection — try again')}
  ntBusy=false;ntKey='';ntLoop(g);
}
/* host: results of a CLOSED normal test (top 10 with names, average, Passed / Not passed). Shown to the host only. */
function ntResults(s){
  const R=s.results;if(!R||!R.scores||!R.scores.length)return `<p class="note" style="text-align:center;margin:10px 0 0">No results have arrived yet.</p>`;
  const n=R.scores.length,pass=R.scores.filter(x=>isPass(x[0],x[1]||30)).length;
  const avg=R.scores.reduce((a,x)=>a+(x[1]?x[0]/x[1]*100:0),0)/n,avgS=R.scores.reduce((a,x)=>a+x[0],0)/n,mx=R.scores[0][1]||0;
  const row=r=>{const ps=isPass(r[2],r[3]||30);return `<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line,rgba(128,128,128,.25))"><b style="min-width:2em">${r[4]}</b><span style="flex:1;min-width:0;text-align:left;overflow-wrap:anywhere">${esc(r[0])}${r[1]?`<small style="display:block;opacity:.7">${esc(r[1])}</small>`:''}</span><span style="white-space:nowrap"><b>${r[2]}</b> / ${r[3]}</span><span style="background:var(${ps?'--ok':'--bad'});color:#fff;border-radius:999px;padding:1px 10px;font-weight:700">${ps?'✓':'✗'}</span></div>`};
  return `<div style="margin-top:14px;text-align:left"><h3 style="margin:0 0 8px;font-size:17px">Results (host only)</h3>
  <div style="display:flex;gap:8px;flex-wrap:wrap;text-align:center">
    <div class="card" style="flex:1;min-width:90px;margin:0;padding:10px"><div style="font-size:24px;font-weight:700">${n}</div><small>submitted</small></div>
    <div class="card" style="flex:1;min-width:90px;margin:0;padding:10px"><div style="font-size:24px;font-weight:700">${f1(avg)}%</div><small>average (${f1(avgS)} / ${mx})</small></div>
    <div class="card" style="flex:1;min-width:90px;margin:0;padding:10px"><div style="font-size:24px;font-weight:700;color:var(--ok,#1a7f45)">${pass}</div><small>Passed</small></div>
    <div class="card" style="flex:1;min-width:90px;margin:0;padding:10px"><div style="font-size:24px;font-weight:700;color:var(--bad,#c0392b)">${n-pass}</div><small>Not passed</small></div></div>
  <h3 style="margin:14px 0 2px;font-size:17px">Top ${Math.min(10,R.top.length)}</h3>${R.top.map(row).join('')}
  <p class="note" style="margin:8px 0 0">Late submissions from phones that were offline can still add to these numbers.</p></div>`;
}
function ntDraw(g){
  const s=ntS,box=$('ntst');if(!s||!box)return;
  const old=$('ntmin')?$('ntmin').value:null,mv=old||String(s.gate&&s.mins?s.mins:30);
  const minBox=`<label for="ntmin">Time limit for the whole test, in minutes</label><input id="ntmin" type="text" inputmode="numeric" value="${esc(mv)}" style="max-width:140px">
    <p class="note" style="text-align:left;margin:4px 0 10px">The test closes by itself when this time is over; answers not given stay blank. Each question still has its own ${secOf(g)}-second timer.</p>`;
  let h='';
  if(!s.gate&&s.free)h=`<p class="lvmsg ok">Open for everyone</p><p class="note" style="text-align:center">Participants can start the test any time, with no host time limit.</p>${minBox}<button class="btn" id="nts">Start test now (with time limit)</button><button class="btn ghost" id="ntl">Lock the test</button>`;
  else if(!s.gate)h=`<p class="lvmsg na">🔒 Locked for participants</p><p class="note" style="text-align:center">The test shows a padlock on the home screen and the QR waits. Open a waiting room, start the test now, or open it for everyone.</p>${minBox}<button class="btn" id="nts">Start test now</button><button class="btn ghost" id="ntw">Open waiting room first</button><button class="btn ghost" id="ntr">Open for everyone (no time limit)</button>`;
  else if(s.state==='wait')h=`<p class="lvmsg na">Waiting room is open</p><p class="note" style="text-align:center">People who scan the QR fill in their details and tap Join; their names appear below. When you tap Start, their questions open by themselves.</p>${minBox}<button class="btn" id="nts">Start test now</button><button class="btn ghost" id="ntr">Open for everyone (no time limit)</button><button class="btn ghost" id="ntl">Lock the test</button><div id="ntnm"></div>`;
  else if(s.state==='open')h=`<p class="lvmsg ok">Test is open</p><div class="lvbig" id="ntcd" style="text-align:center">--:--</div><p class="note" style="text-align:center">Closes automatically · <b>${s.submitted||0}</b> submitted so far</p><div class="row2"><button class="btn ghost" id="nte">+5 minutes</button><button class="btn ghost" id="ntx">Close test now</button></div><div id="ntnm"></div>`;
  else h=`<p class="lvmsg no">Test is closed</p><p class="note" style="text-align:center"><b>${s.submitted||0}</b> submitted. People who scan now see “This test is closed”.</p>${ntResults(s)}${minBox}<button class="btn" id="ntw">Open waiting room (people join first)</button><button class="btn ghost" id="nts">Start again now</button><button class="btn ghost" id="ntr">Open for everyone (no time limit)</button>
    <button class="btn ghost" id="ntrv">${s.rv?'✓ Answer review is ON for participants — tap to turn off':'Answer review'}</button>
    <p class="note" style="text-align:center;margin:4px 0 0">${s.rv?'Participants who took this test can now see which answers were right or wrong, and the correct answers.':'Lets participants see which of their answers were right or wrong, and the correct answers. Only after the test is closed.'}</p>
    <button class="btn ghost" id="ntky">Correct answers (answer key)</button>
    <p class="note" style="text-align:center;margin:4px 0 0">The questions of this test with their correct answers, for you to discuss. Only you see this page.</p>`;
  box.innerHTML=h;
  ntvDraw(g);
  const mins=()=>{const m=parseInt($('ntmin').value,10);if(!(m>=1&&m<=600)){toast('Enter minutes from 1 to 600');return 0}return m};
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=()=>f(b)};
  const arm=(id,op,msg)=>on(id,b=>{if(b.dataset.s){ntCtl(g,op,b)}else{const lab=b.innerHTML;b.dataset.s=1;b.textContent=msg;setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.innerHTML=lab}},4000)}});
  on('nts',b=>{const m=mins();if(m)ntCtl(g,'start',b,m)});
  on('ntw',b=>{const m=mins();if(m)ntCtl(g,'prepare',b,m)});
  on('nte',b=>ntCtl(g,'extend',b,5));
  arm('ntx','close','Tap again to close the test');
  arm('ntr','release','Tap again — anyone can then start the test');
  arm('ntl','lock','Tap again to lock the test');
  on('ntky',b=>ntKeys(g,b));
  on('ntrv',b=>{                                              // turning it ON reveals the answers, so it takes two taps; OFF is one tap
    if(s.rv){ntCtl(g,'review',b,0,{on:false});return}
    if(b.dataset.s){ntCtl(g,'review',b,0,{on:true});return}
    const lab=b.innerHTML;b.dataset.s=1;b.textContent='Tap again to show the answer review to participants';
    setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.innerHTML=lab}},4000);
  });
  ntClock();
}
