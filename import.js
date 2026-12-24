/* KANQ - universal question-file reader (used only on the Admin page).
   Reads: Excel (.xlsx), CSV/TSV, Word (.docx), OpenDocument (.odt/.ods), PDF (text-based), HTML, text/Markdown, JSON.
   Output: { sets:{ A:{mcq:[{q,o[4],a}], fib:[{q,a,alt[]}]} }, errs:[...], info:{format,found} }
   A set may have 1-100 questions - checked by chkSets() in app.js. */
(function(root){
'use strict';
const NQ=30;
const PDFJS={lib:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',worker:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'};

/* ---------- small helpers ---------- */
const S=v=>String(v==null?'':v).replace(/\u00a0/g,' ').trim();
const clean=v=>S(v).replace(/[ \t]+/g,' ');
const u16=(d,o)=>d[o]|d[o+1]<<8, u32=(d,o)=>(d[o]|d[o+1]<<8|d[o+2]<<16|d[o+3]<<24)>>>0;
const utf8=b=>new TextDecoder('utf-8').decode(b);
const letters=n=>{let s='';while(n>0){n--;s=String.fromCharCode(97+n%26)+s;n=Math.floor(n/26)}return s};
const roman=n=>{const m=[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];let r='';for(const[v,s]of m)while(n>=v){r+=s;n-=v}return r};
const fmtNum=(n,f)=>f==='decimal'||f==='1'?String(n):f==='upperLetter'||f==='A'?letters(n).toUpperCase():f==='lowerLetter'||f==='a'?letters(n):f==='upperRoman'||f==='I'?roman(n).toUpperCase():f==='lowerRoman'||f==='i'?roman(n):f==='bullet'||f==='none'||f===''?'':String(n);

/* ---------- decode text files (UTF-8, UTF-16, or Excel's Windows-1252 CSV) ---------- */
function decodeText(d){
  if(d.length>1&&d[0]===0xFF&&d[1]===0xFE)return new TextDecoder('utf-16le').decode(d.subarray(2));
  if(d.length>1&&d[0]===0xFE&&d[1]===0xFF)return new TextDecoder('utf-16be').decode(d.subarray(2));
  let t=new TextDecoder('utf-8').decode(d);
  if(t.indexOf('\ufffd')>=0){try{t=new TextDecoder('windows-1252').decode(d)}catch(e){}}
  return t.replace(/^\ufeff/,'');
}

/* ---------- ZIP (xlsx / docx / odt / ods are zip files) ---------- */
async function inflateRaw(data){
  if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot open Excel/Word files. Save the file as CSV or text, or use a newer browser.');
  const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
function openZip(d){
  let e=d.length-22;while(e>=0&&u32(d,e)!==0x06054b50)e--;
  if(e<0)throw new Error('This file is damaged (not a valid Office file).');
  const n=u16(d,e+10),files={};let p=u32(d,e+16);
  for(let i=0;i<n&&u32(d,p)===0x02014b50;i++){
    const method=u16(d,p+10),csize=u32(d,p+20),nl=u16(d,p+28),xl=u16(d,p+30),cl=u16(d,p+32),lho=u32(d,p+42);
    files[utf8(d.subarray(p+46,p+46+nl))]={method,csize,lho};p+=46+nl+xl+cl;
  }
  return{
    has:n=>!!files[n], names:()=>Object.keys(files),
    async bytes(name){
      const f=files[name];if(!f)return null;
      const s=f.lho+30+u16(d,f.lho+26)+u16(d,f.lho+28),raw=d.subarray(s,s+f.csize);
      return f.method===0?raw:inflateRaw(raw);
    },
    async text(name){const b=await this.bytes(name);return b?utf8(b):null}
  };
}
const xml=s=>new DOMParser().parseFromString(s,'application/xml');
const kids=(el,name)=>Array.from(el.children).filter(c=>c.nodeName===name);
const attr=(el,a)=>el&&el.getAttribute(a);

/* ---------- Excel (.xlsx) -> [{name, rows}] ---------- */
async function readXlsx(z){
  const ss=[];
  if(z.has('xl/sharedStrings.xml'))for(const si of xml(await z.text('xl/sharedStrings.xml')).getElementsByTagName('si'))ss.push(Array.from(si.getElementsByTagName('t')).map(t=>t.textContent).join(''));
  const wb=xml(await z.text('xl/workbook.xml')),rels={};
  if(z.has('xl/_rels/workbook.xml.rels'))for(const r of xml(await z.text('xl/_rels/workbook.xml.rels')).getElementsByTagName('Relationship'))rels[r.getAttribute('Id')]=r.getAttribute('Target');
  const out=[];
  for(const sh of Array.from(wb.getElementsByTagName('sheet'))){
    if(attr(sh,'state')==='hidden')continue;
    let t=rels[attr(sh,'r:id')]||'';t=t.startsWith('/')?t.slice(1):'xl/'+t.replace(/^\.\//,'');
    if(!z.has(t))continue;
    const rows=[];
    for(const r of Array.from(xml(await z.text(t)).getElementsByTagName('row'))){
      const row=[];
      for(const c of Array.from(r.getElementsByTagName('c'))){
        const m=/^([A-Z]+)/.exec(attr(c,'r')||'');let col=row.length;
        if(m){col=0;for(const ch of m[1])col=col*26+ch.charCodeAt(0)-64;col--}
        const ty=attr(c,'t'),v=c.getElementsByTagName('v')[0];let val='';
        if(ty==='inlineStr')val=Array.from(c.getElementsByTagName('t')).map(x=>x.textContent).join('');
        else if(v)val=ty==='s'?(ss[+v.textContent]||''):ty==='b'?(v.textContent==='1'?'TRUE':'FALSE'):v.textContent;
        row[col]=val;
      }
      for(let i=0;i<row.length;i++)if(row[i]===undefined)row[i]='';
      if(row.some(x=>S(x)))rows.push(row);
    }
    if(rows.length)out.push({name:attr(sh,'name')||'',rows});
  }
  return out;
}

/* ---------- Word (.docx) -> {lines, tables} (keeps Word's automatic numbering: 1. 2. / A) B) ...) ---------- */
async function readDocx(z){
  const doc=xml(await z.text('word/document.xml'));
  const num={abs:{},map:{}},styleNum={},styleBase={},styleName={};
  if(z.has('word/numbering.xml')){
    const nx=xml(await z.text('word/numbering.xml'));
    for(const a of Array.from(nx.getElementsByTagName('w:abstractNum'))){
      const lv={};for(const l of Array.from(a.getElementsByTagName('w:lvl'))){
        const g=n=>{const e=l.getElementsByTagName(n)[0];return e?e.getAttribute('w:val'):null};
        lv[+l.getAttribute('w:ilvl')]={start:+(g('w:start')||1),fmt:g('w:numFmt')||'decimal',text:g('w:lvlText')||''};
      }
      num.abs[a.getAttribute('w:abstractNumId')]=lv;
    }
    for(const n of Array.from(nx.getElementsByTagName('w:num'))){
      const ab=n.getElementsByTagName('w:abstractNumId')[0];if(ab)num.map[n.getAttribute('w:numId')]=ab.getAttribute('w:val');
    }
  }
  if(z.has('word/styles.xml'))for(const s of Array.from(xml(await z.text('word/styles.xml')).getElementsByTagName('w:style'))){
    const id=s.getAttribute('w:styleId'),np=s.getElementsByTagName('w:numPr')[0],b=s.getElementsByTagName('w:basedOn')[0],nmE=s.getElementsByTagName('w:name')[0];
    if(nmE)styleName[id]=(nmE.getAttribute('w:val')||'').toLowerCase();
    if(np){const ni=np.getElementsByTagName('w:numId')[0],il=np.getElementsByTagName('w:ilvl')[0];
      if(ni)styleNum[id]={numId:ni.getAttribute('w:val'),ilvl:+(il?il.getAttribute('w:val'):0)}}
    if(b)styleBase[id]=b.getAttribute('w:val');
  }
  const counters={};
  const numOf=p=>{
    const ppr=kids(p,'w:pPr')[0];if(!ppr)return null;
    let np=null;const e=kids(ppr,'w:numPr')[0];
    if(e){const ni=e.getElementsByTagName('w:numId')[0],il=e.getElementsByTagName('w:ilvl')[0];np={numId:ni?ni.getAttribute('w:val'):'0',ilvl:+(il?il.getAttribute('w:val'):0)}}
    else{const ps=kids(ppr,'w:pStyle')[0];let id=ps&&ps.getAttribute('w:val'),hop=0;while(id&&!styleNum[id]&&hop++<4)id=styleBase[id];if(id&&styleNum[id])np=styleNum[id]}
    if(!np||np.numId==='0')return null;
    const lv=num.abs[num.map[np.numId]];if(!lv||!lv[np.ilvl])return null;
    const key=k=>np.numId+':'+k;
    counters[key(np.ilvl)]=(counters[key(np.ilvl)]===undefined?lv[np.ilvl].start-1:counters[key(np.ilvl)])+1;
    for(let k=np.ilvl+1;k<10;k++)delete counters[key(k)];
    return lv[np.ilvl].text.replace(/%(\d)/g,(_,d)=>{const L=+d-1,c=counters[key(L)]===undefined?(lv[L]?lv[L].start:1):counters[key(L)];return fmtNum(c,lv[L]?lv[L].fmt:'decimal')});
  };
  const ptext=p=>{
    let s='';
    for(const el of Array.from(p.getElementsByTagName('*'))){
      const n=el.nodeName;
      if(n==='w:t')s+=el.textContent;
      else if(n==='w:tab'&&el.parentNode.nodeName!=='w:tabs')s+='\t';
      else if(n==='w:br'||n==='w:cr')s+='\n';
    }
    return s;
  };
  const lines=[],tables=[],meta=[];                  // meta: formatting score of each option line (2 = coloured/highlighted, 1 = bold, 0 = plain, -1 = not an option)
  const OPT=/^\s*\(?[A-Da-d][.)\]:]\s+\S/;
  const emph=p=>{                                    // Word files often mark the correct option in red, highlighted or bold
    let tot=0,col=0,bold=0;
    for(const r of Array.from(p.getElementsByTagName('w:r'))){
      const t=Array.from(r.getElementsByTagName('w:t')).map(e=>e.textContent).join('').replace(/\s/g,'').length;if(!t)continue;tot+=t;
      const rp=kids(r,'w:rPr')[0];if(!rp)continue;
      const b=kids(rp,'w:b')[0],c=kids(rp,'w:color')[0],h=kids(rp,'w:highlight')[0],cv=(c&&c.getAttribute('w:val'))||'';
      const isB=b&&!/^(0|false|off)$/i.test(b.getAttribute('w:val')||''),isH=h&&h.getAttribute('w:val')!=='none';
      let isC=false;if(/^[0-9a-f]{6}$/i.test(cv)){const v=[0,2,4].map(i=>parseInt(cv.slice(i,i+2),16));isC=Math.max(...v)-Math.min(...v)>60}
      if(isC||isH)col+=t;else if(isB)bold+=t;
    }
    return !tot?0:col/tot>=.6?2:bold/tot>=.6?1:0;
  };
  const walk=el=>{
    for(const c of Array.from(el.children)){
      if(c.nodeName==='w:p'){const pre=numOf(c),t=ptext(c),pp=kids(c,'w:pPr')[0],ps=pp&&kids(pp,'w:pStyle')[0],sid=ps&&ps.getAttribute('w:val'),
        head=sid&&(/^(heading|title|subtitle)/.test(styleName[sid]||'')||/^(Heading|Title|Subtitle)/i.test(sid))?'\u0001':'';      // headings are marked so they are never mistaken for questions
        let es=null;t.split('\n').forEach((x,i)=>{const full=(i===0&&pre?pre+' ':'')+x;lines.push(head+full);
          if(!head&&OPT.test(full)){if(es===null)es=emph(c);meta.push(es)}else meta.push(-1)})}
      else if(c.nodeName==='w:tbl'){
        const rows=[];for(const tr of Array.from(c.getElementsByTagName('w:tr')))
          rows.push(kids(tr,'w:tc').map(tc=>Array.from(tc.getElementsByTagName('w:p')).map(ptext).join(' ').trim()));
        tables.push(rows);
      }else if(c.nodeName!=='w:pPr'&&c.nodeName!=='w:sectPr')walk(c);
    }
  };
  walk(doc.getElementsByTagName('w:body')[0]);
  let grp=[];                                        // per question: if exactly one option is formatted differently (red / highlight / bold) it is the correct one
  const fin=()=>{if(grp.length>=2){const sc=grp.map(i=>meta[i]),mx=Math.max(...sc),
      done=grp.some(i=>/[\u2713\u2714\u2611]\s*$/.test(lines[i])||/^\s*\(?[A-Da-d][.)\]:]\s*\*/.test(lines[i]));
    if(!done&&mx>0&&sc.filter(v=>v===mx).length===1)lines[grp[sc.indexOf(mx)]]+=' \u2713'}grp=[]};
  lines.forEach((l,i)=>{if(meta[i]>=0)grp.push(i);else if(l.replace(/[\s\u0001]/g,''))fin()});fin();
  return{lines,tables};
}

/* ---------- OpenDocument (.odt / .ods) -> {lines, tables} ---------- */
async function readOdf(z){
  const cx=xml(await z.text('content.xml')),styles={};
  const docs=[cx];if(z.has('styles.xml'))docs.push(xml(await z.text('styles.xml')));
  for(const dx of docs)for(const ls of Array.from(dx.getElementsByTagName('text:list-style'))){
    const lv={};for(const l of Array.from(ls.children)){
      const L=+l.getAttribute('text:level');
      lv[L]=l.nodeName==='text:list-level-style-number'?{fmt:l.getAttribute('style:num-format')||'1',pre:l.getAttribute('style:num-prefix')||'',suf:l.getAttribute('style:num-suffix')||'',start:+(l.getAttribute('text:start-value')||1)}:{fmt:''};
    }
    styles[ls.getAttribute('style:name')]=lv;
  }
  const ptext=el=>{
    let s='';
    for(const c of Array.from(el.childNodes)){
      if(c.nodeType===3)s+=c.nodeValue;
      else if(c.nodeName==='text:s')s+=' '.repeat(+(c.getAttribute('text:c')||1));
      else if(c.nodeName==='text:tab')s+='\t';
      else if(c.nodeName==='text:line-break')s+='\n';
      else if(c.nodeName!=='text:note'&&c.nodeName!=='office:annotation')s+=ptext(c);
    }
    return s;
  };
  const lines=[],tables=[];
  const doList=(list,depth,styleName,cnt)=>{
    const sn=list.getAttribute('text:style-name')||styleName,st=styles[sn]||{};
    let n=(st[depth]&&st[depth].start||1)-1;
    for(const it of Array.from(list.children)){
      n++;let first=true;
      for(const c of Array.from(it.children)){
        if(c.nodeName==='text:p'||c.nodeName==='text:h'){
          const l=st[depth],pre=l&&l.fmt?l.pre+fmtNum(n,l.fmt)+l.suf:'';
          ptext(c).split('\n').forEach((x,i)=>lines.push((first&&i===0&&pre?pre+' ':'')+x));first=false;
        }else if(c.nodeName==='text:list')doList(c,depth+1,sn,cnt);
      }
    }
  };
  const walk=el=>{
    for(const c of Array.from(el.children)){
      if(c.nodeName==='text:p'||c.nodeName==='text:h')ptext(c).split('\n').forEach(x=>lines.push((c.nodeName==='text:h'?'\u0001':'')+x));
      else if(c.nodeName==='text:list')doList(c,1,null);
      else if(c.nodeName==='table:table'){
        const rows=[];for(const tr of Array.from(c.getElementsByTagName('table:table-row'))){
          const row=[];for(const tc of Array.from(tr.children)){
            if(tc.nodeName!=='table:table-cell'&&tc.nodeName!=='table:covered-table-cell')continue;
            const rep=Math.min(+(tc.getAttribute('table:number-columns-repeated')||1),30),
              v=Array.from(tc.getElementsByTagName('text:p')).map(ptext).join(' ').trim();
            for(let i=0;i<rep;i++)row.push(v);
          }
          while(row.length&&!S(row[row.length-1]))row.pop();
          const rr=+(tr.getAttribute('table:number-rows-repeated')||1);
          if(row.length)for(let i=0;i<Math.min(rr,3);i++)rows.push(row);
        }
        tables.push({name:c.getAttribute('table:name')||'',rows});
      }else walk(c);
    }
  };
  walk(cx.getElementsByTagName('office:body')[0]);
  return{lines,tables};
}

/* ---------- HTML -> {lines, tables} ---------- */
function readHtml(text){
  const doc=new DOMParser().parseFromString(text,'text/html'),lines=[],tables=[];let cur='';
  const nl=()=>{lines.push(cur);cur=''};
  const BLOCK=/^(P|DIV|LI|H[1-6]|BR|TR|SECTION|ARTICLE|PRE|BLOCKQUOTE|UL|OL|DD|DT)$/;
  const walk=el=>{
    for(const c of Array.from(el.childNodes)){
      if(c.nodeType===3){cur+=c.nodeValue.replace(/\s+/g,' ');continue}
      if(c.nodeType!==1)continue;const tag=c.tagName;
      if(/^(SCRIPT|STYLE|HEAD)$/.test(tag))continue;
      if(tag==='TABLE'){nl();tables.push(Array.from(c.rows).map(r=>Array.from(r.cells).map(x=>S(x.textContent.replace(/\s+/g,' ')))));continue}
      if(tag==='OL'){nl();let n=+(c.getAttribute('start')||1);const ty=c.getAttribute('type')||'1';
        for(const li of Array.from(c.children)){if(li.tagName!=='LI')continue;nl();cur+=fmtNum(n++,ty)+'. ';walk(li);nl()}continue}
      if(/^H[1-6]$/.test(tag)){nl();cur='\u0001';walk(c);nl();continue}
      if(BLOCK.test(tag))nl();walk(c);if(BLOCK.test(tag))nl();
    }
  };
  walk(doc.body||doc.documentElement);nl();
  return{lines:lines.map(x=>x.trim()),tables};
}

/* ---------- PDF (text-based): pdf.js is loaded from the web only when a PDF is chosen ---------- */
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load the PDF reader. Check the internet connection, or upload Word / Excel / CSV instead.'));document.head.appendChild(s)})}
async function readPdf(buf){
  if(!root.pdfjsLib)await loadScript(root.QImportPdf?root.QImportPdf.lib:PDFJS.lib);
  const lib=root.pdfjsLib,w=root.QImportPdf?root.QImportPdf.worker:PDFJS.worker;
  if(!lib.GlobalWorkerOptions.workerSrc){
    try{const src=await(await fetch(w)).text();lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))}
    catch(e){throw new Error('Could not load the PDF reader. Check the internet connection, or upload Word / Excel / CSV instead.')}
  }
  const pdf=await lib.getDocument({data:new Uint8Array(buf)}).promise,lines=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await(await pdf.getPage(p)).getTextContent();
    const it=tc.items.filter(x=>S(x.str)).map(x=>({s:x.str,x:x.transform[4],y:x.transform[5],w:x.width||0,h:x.height||10}));
    it.sort((a,b)=>b.y-a.y||a.x-b.x);
    let row=[],ly=null;const flush=()=>{if(!row.length)return;row.sort((a,b)=>a.x-b.x);
      let s='',pe=null;for(const r of row){if(pe!==null&&r.x-pe>r.h*0.2&&!/^\s/.test(r.s)&&!/\s$/.test(s))s+=' ';s+=r.s;pe=r.x+r.w}
      lines.push(s.trim());row=[]};
    for(const r of it){if(ly!==null&&Math.abs(r.y-ly)>r.h*0.5){flush()}ly=r.y;row.push(r)}
    flush();lines.push('');
  }
  return{lines,tables:[]};
}

/* ---------- CSV / delimited text ---------- */
function parseDelimited(t,d){
  const rows=[];let r=[],c='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
    else if(ch==='"'&&c==='')q=true;
    else if(ch===d){r.push(c);c=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x.trim()!==''))rows.push(r);r=[]}
    else c+=ch}
  r.push(c);if(r.some(x=>x.trim()!==''))rows.push(r);return rows;
}
function looksTabular(t,d){                                   // most non-empty lines split into the same number (>=3) of columns
  const ls=t.split(/\r?\n/).filter(x=>x.trim()).slice(0,60);if(ls.length<3)return false;
  const cnt={};ls.forEach(l=>{const n=parseDelimited(l,d)[0];const k=n?n.length:0;cnt[k]=(cnt[k]||0)+1});
  let bk=0,bv=0;for(const k in cnt)if(cnt[k]>bv){bv=cnt[k];bk=+k}
  return bk>=3&&bv/ls.length>=0.7;
}
function guessDelimiter(t){
  const first=t.split(/\r?\n/).filter(x=>x.trim()).slice(0,5);
  let best=',',bs=0;for(const d of [',',';','\t','|']){const s=first.reduce((a,l)=>a+(l.split(d).length-1),0);if(s>bs){bs=s;best=d}}
  return best;
}

/* ---------- answers ---------- */
function resolveMcq(ans,o){                                   // -> option index 0..3, or -1
  const a=S(ans);if(!a)return -1;
  let m=/^\(?\s*([A-Da-d])\s*[).:\]]?\s*(?:$|[-\u2013:]\s)/.exec(a)||/^\(?\s*([A-Da-d])\s*[).:\]]\s*\S/.exec(a);
  if(m)return 'abcd'.indexOf(m[1].toLowerCase());
  m=/^\(?\s*([1-4])\s*[).:\]]?\s*$/.exec(a);if(m)return +m[1]-1;
  const n=x=>S(x).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),na=n(a);
  if(na){let i=o.findIndex(x=>n(x)===na);if(i>=0)return i;
    const hits=o.map((x,i)=>n(x).includes(na)||na.includes(n(x))?i:-1).filter(i=>i>=0);if(hits.length===1)return hits[0]}
  return -1;
}

/* ---------- free text: "1. Question  A) ..  B) ..  C) ..  D) ..  Answer: B"  ---------- */
const RE_SET=/^(?:question\s+)?(?:paper\s+)?set\s*[:\-\u2013\u2014]?\s*([A-Za-z0-9]{1,12})\s*(?:[:\-\u2013\u2014].{0,40})?$/i;
const RE_KEYHEAD=/^(?:answer\s*keys?|answers?|key|correct\s+answers?)\s*(?:\([^)]{0,60}\)|[:\-\u2013]?)\s*$/i;   // "Answer Key", "Answers:", "Answer Key (For Facilitator Use)"
const RE_Q=/^\s*(?:Q(?:uestion)?\s*\.?\s*)?(\d{1,3})\s*[.):\]\-\u2013]\s*(.*)$/i;
const RE_ANS=/^\s*(?:correct\s+(?:answer|option)|answer|ans|key|(?:\u0B38\u0B20\u0B3F\u0B15\u0B4D\s+)?\u0B09\u0B24\u0B4D\u0B24\u0B30|(?:\u0938\u0939\u0940\s+)?\u0909\u0924\u094D\u0924\u0930)\s*(?:[:\-\u2013=.)]|is\b)\s*(.+)$/i;
const RE_ALT=/^\s*(?:alt(?:ernat(?:e|ive)s?)?(?:\s+answers?)?|also\s+accept)\s*[:\-\u2013=]\s*(.+)$/i;
const MARK=/\s*(?:\u2713|\u2714|\u2611|\(\s*correct\s*\)|\[\s*correct\s*\])\s*$/i;
function inlineSplit(l,from=0){                                       // "text A) x B) y C) z D) w" -> {pre, opts}
  const re=/(^|\s)\(?([A-Da-d])[.)]\s+/g,pos=[];let m;
  while((m=re.exec(l))){pos.push({i:m.index+m[1].length,end:re.lastIndex,k:m[2].toLowerCase()})}
  for(let s=0;s<pos.length;s++){
    if(pos[s].k!=='abcd'[from])continue;
    const seq=[pos[s]];for(let j=s+1;j<pos.length&&from+seq.length<4;j++)if(pos[j].k==='abcd'[from+seq.length])seq.push(pos[j]);
    if(seq.length>=2){
      return{pre:l.slice(0,seq[0].i).trim(),opts:seq.map((p,k)=>l.slice(p.end,k+1<seq.length?seq[k+1].i:l.length).trim())};
    }
  }
  return null;
}
function parseText(lines,defSet){
  const recs=[],key={};let set=null,cur=null,inKey=false;
  const flush=()=>{if(cur){recs.push(cur);cur=null}};
  const addOpt=(txt)=>{let t=S(txt),mk=false;if(MARK.test(t)){t=t.replace(MARK,'');mk=true}if(/^\*\s*/.test(t)){t=t.replace(/^\*\s*/,'');mk=true}
    cur.o.push(t);if(mk)cur.marked=cur.o.length-1};
  const isLetter=v=>/^\(?[A-Da-d1-4]\)?[.)]?$/.test(S(v));
  for(let raw of lines){
    let l=S(raw);if(!l)continue;
    if(!/[\p{L}\p{N}]/u.test(l))continue;                    // a line of only punctuation (a stray "." or "---") is ignored
    if(l.charCodeAt(0)===1){                                   // a heading (Word / ODT / HTML style): never a question, but may name a set or start the answer key
      l=S(l.slice(1));const hm=RE_SET.exec(l);
      if(hm){flush();set=hm[1]}else{flush();if(RE_KEYHEAD.test(l))inKey=true}
      continue;
    }
    if(inKey){
      const re=/(\d{1,3})\s*[-.):=]\s*(.+?)(?=\s+\d{1,3}\s*[-.):=]|$)/g;let m,any=false;
      while((m=re.exec(l))){const kn=+m[1],kv=S(m[2]);if(isLetter(kv)||key[kn]===undefined)key[kn]=kv;any=true}   // a real answer letter is never overwritten by heading text
      if(any)continue;
    }
    let m=RE_SET.exec(l);
    if(m&&!RE_Q.test(l)){flush();inKey=false;set=m[1];continue}
    if(RE_KEYHEAD.test(l)){flush();inKey=true;continue}
    if(cur&&(m=RE_ANS.exec(l))){const parts=m[1].split(/\s*\|\s*/);cur.ans=S(parts[0]);if(parts.length>1)cur.alt.push(...parts.slice(1).map(S).filter(Boolean));continue}
    if(cur&&(m=RE_ALT.exec(l))){cur.alt.push(...m[1].split(/\s*[|;]\s*/).map(S).filter(Boolean));continue}
    // option on its own line?
    if(cur&&(m=/^\(?([A-Da-d])[.)\]:]\s*(.*)$/.exec(l))&&'abcd'.indexOf(m[1].toLowerCase())===cur.o.length){const il=inlineSplit(l,cur.o.length);if(il&&il.pre===''){il.opts.forEach(addOpt)}else addOpt(m[2]);continue}
    if(cur&&(m=/^\(([1-4])\)\s*(.*)$/.exec(l))&&+m[1]===cur.o.length+1){addOpt(m[2]);continue}
    if(cur&&cur.o.length>=1&&(m=/^([1-4])\)\s+(.*)$/.exec(l))&&+m[1]===cur.o.length+1){addOpt(m[2]);continue}
    // a numbered line that is not the next question and follows a complete MCQ is a stray heading: ignore it
    if(cur&&cur.o.length>=4&&(m=RE_Q.exec(l))&&+m[1]!==cur.n+1&&+m[1]!==1&&!(cur.ans||cur.marked>=0))continue;
    // new question
    if((m=RE_Q.exec(l))&&S(m[2]).length>0&&(!cur||+m[1]===cur.n+1||+m[1]===1||((cur.ans||cur.marked>=0)&&+m[1]>cur.n&&+m[1]<=cur.n+5))){
      if(cur&&cur.n===+m[1]&&!cur.o.length&&!cur.ans)cur=null;   // same number twice and the first had no options: it was a heading
      flush();cur={set:set||defSet,n:+m[1],q:'',o:[],ans:'',alt:[],marked:-1,loc:'Q'+m[1]};
      const body=m[2],il=inlineSplit(body);
      if(il){cur.q=il.pre;il.opts.forEach(addOpt)}else cur.q=S(body);
      continue;
    }
    if(cur){                                                    // continuation line
      const il=inlineSplit(l);
      if(il&&cur.o.length===0){cur.q=S(cur.q+' '+il.pre);il.opts.forEach(addOpt)}
      else if(cur.o.length>0&&!cur.ans)cur.o[cur.o.length-1]=S(cur.o[cur.o.length-1]+' '+l);
      else if(cur.o.length===0)cur.q=S(cur.q+' '+l);
    }
  }
  flush();
  recs.forEach(r=>{if(!r.ans&&r.marked<0&&key[r.n]!==undefined){const parts=key[r.n].split(/\s*\|\s*/);r.ans=S(parts[0]);r.alt.push(...parts.slice(1))}});
  return recs;
}

/* ---------- tables (Excel / CSV / Word tables) ---------- */
const HDR=[
  ['set',/^(set|paper|set\s*(name|no|id)|series)$/i],['type',/^(type|kind|q\.?\s*type|question\s*type)$/i],
  ['q',/^(q|question|questions|question\s*text|statement|ques)$/i],
  ['alt',/^(alt|alts|alternate|alternative|alt\.?\s*answers?|also\s*accept)\b/i],
  ['ans',/^(ans|answer|correct|correct\s*(answer|option)|key|right\s*answer)$/i],
  ['opt',/^(opt(ion)?s?\s*[1-4a-d]|choice\s*[1-4a-d]|[a-d])$/i]
];
function tableToRecs(rows,defSet){
  rows=rows.map(r=>r.map(S)).filter(r=>r.some(Boolean));if(!rows.length)return[];
  // header row = first of the top 3 rows with 2+ recognised column names
  let hi=-1,map=null;
  for(let i=0;i<Math.min(3,rows.length)&&hi<0;i++){
    const m={o:[]};let hits=0;
    rows[i].forEach((h,c)=>{const hh=h.replace(/[*:]/g,'').trim();for(const[k,re]of HDR)if(re.test(hh)){
      if(k==='opt'){const ch=/([1-4a-dA-D])$/.exec(hh)[1].toLowerCase(),ix='1234'.indexOf(ch)>=0?+ch-1:'abcd'.indexOf(ch);if(m.o[ix]===undefined)m.o[ix]=c}
      else if(m[k]===undefined)m[k]=c;hits++;break}});
    if(hits>=2&&(m.q!==undefined||m.o.length)){hi=i;map=m}
  }
  let body;
  if(map){body=rows.slice(hi+1)}
  else{                                                         // no header: guess the column layout
    const r0=rows[0];body=rows;map={o:[]};
    if(r0.length>=3&&/^(mcq|fib|fill|m|f)\b/i.test(r0[1])){map.set=0;map.type=1;map.q=2;map.o=[3,4,5,6];map.ans=7;map.alt=8}
    else if(r0.length>=3&&/^(mcq|fib|fill)\b/i.test(r0[0])){map.type=0;map.q=1;map.o=[2,3,4,5];map.ans=6;map.alt=7}
    else if(r0.length>=6&&/^\d{1,3}\.?$/.test(r0[0])){map.q=1;map.o=[2,3,4,5];map.ans=6;map.alt=7}
    else if(r0.length>=2){map.q=0;map.o=[1,2,3,4];map.ans=5;map.alt=6}
    else return[];
  }
  const recs=[];
  body.forEach((r,i)=>{
    const g=c=>c===undefined?'':S(r[c]),q=g(map.q);if(!q&&!map.o.some(c=>g(c)))return;
    const o=[0,1,2,3].map(k=>g(map.o[k])),nOpt=o.filter(Boolean).length,ty=g(map.type).toLowerCase();
    const rec={set:g(map.set)||defSet,n:i+1,q,o:nOpt?o:[],ans:g(map.ans),alt:g(map.alt)?g(map.alt).split(/\s*[|;]\s*/).filter(Boolean):[],marked:-1,loc:'Row '+(i+1+(hi>=0?hi+1:0))};
    if(ty&&/^(fib|fill|f|blank|text)/.test(ty))rec.o=[];
    recs.push(rec);
  });
  return recs;
}

/* ---------- JSON ---------- */
function jsonToRecs(j,defSet){
  if(j&&j.sets)j=j.sets;
  if(Array.isArray(j))return j.map((x,i)=>{
    const o=x.o||x.options||x.choices||[x.option1||x.a1||x.optA,x.option2||x.b1||x.optB,x.option3||x.c1||x.optC,x.option4||x.d1||x.optD];
    const ty=S(x.type||x.kind).toLowerCase(),oo=(Array.isArray(o)?o:[]).map(S).filter(Boolean);
    return{set:S(x.set||x.paper)||defSet,n:i+1,q:S(x.q||x.question||x.text),o:/^(fib|fill|f)/.test(ty)?[]:oo,ans:S(x.answer!==undefined?x.answer:x.ans!==undefined?x.ans:x.correct!==undefined?x.correct:x.a),
      alt:(Array.isArray(x.alt)?x.alt:S(x.alt).split(/\s*[|;]\s*/)).map(S).filter(Boolean),marked:-1,loc:'Item '+(i+1)};
  });
  return null;
}

/* ---------- records -> sets ---------- */
function normSet(n){n=S(n).replace(/^set[\s_\-:]*/i,'').trim();if(!n)return'';n=n.slice(0,12);return/^[a-z]$/i.test(n)?n.toUpperCase():n}
function buildSets(recs,defSet){
  const sets={},errs=[];
  recs.forEach(r=>{
    const sn=normSet(r.set)||normSet(defSet)||'A',lab=(sn?'Set '+sn+', ':'')+r.loc;
    if(!S(r.q)){errs.push(lab+': the question text is empty.');return}
    const T=sets[sn]=sets[sn]||{mcq:[],fib:[]};
    if(r.o&&r.o.length){
      const o=r.o.map(S);
      if(o.length!==4||o.some(x=>!x)){errs.push(lab+': a multiple-choice question needs exactly 4 options (found '+o.filter(Boolean).length+').');return}
      let a=r.marked>=0?r.marked:resolveMcq(r.ans,o);
      if(a<0){errs.push(lab+': '+(S(r.ans)?'the answer "'+S(r.ans).slice(0,30)+'" does not match option A\u2013D.':'no correct answer is given.'));return}
      T.mcq.push({q:clean(r.q),o:o.map(clean),a});
    }else{
      if(!S(r.ans)){errs.push(lab+': no answer is given (a question without options is treated as fill-in-the-blank).');return}
      T.fib.push({q:clean(r.q),a:clean(r.ans),alt:(r.alt||[]).map(clean).filter(Boolean)});
    }
  });
  return{sets,errs};
}

/* ---------- main entry ---------- */
/* An answer key laid out as a TABLE at the end of a Word/ODT file (cells like "1 – D", "2 – B") belongs to the numbered questions above it. */
function keyFromTables(recs,tables){
  if(!recs||!recs.length||recs.every(r=>r.ans||r.marked>=0))return recs;
  const key={};
  (tables||[]).forEach(t=>(t.rows||t).forEach(row=>row.forEach(c=>{const m=/^\s*(\d{1,3})\s*[-\u2010-\u2015.):=]\s*\(?([A-Da-d])\)?\s*$/.exec(S(c));if(m)key[+m[1]]=m[2].toUpperCase()})));
  if(!Object.keys(key).length)return recs;
  recs.forEach(r=>{if(!r.ans&&r.marked<0&&key[r.n]!==undefined)r.ans=key[r.n]});
  return recs;
}
async function read(file,opts){
  const defSet=S(opts&&opts.defaultSet)||'A',buf=await file.arrayBuffer(),d=new Uint8Array(buf),name=file.name||'';
  const cands=[];let format='text';
  const add=(recs,tag)=>{if(recs&&recs.length)cands.push({recs,tag})};
  const fromTables=(tables,multi)=>{const all=[];tables.forEach(t=>{const rows=t.rows||t,nm=S(t.name),
      useName=nm&&!/^(sheet|page|tab|table)[\s_-]*\d*$/i.test(nm)&&(multi||/^set[\s_:-]*\S{1,12}$/i.test(nm)),   // sheet "Set B" (or several named sheets) = set name
      ds=useName?normSet(nm):defSet;all.push(...tableToRecs(rows,ds))});return all};
  const sig=String.fromCharCode(...d.subarray(0,4));
  if(sig==='PK\u0003\u0004'){
    const z=openZip(d);
    if(z.has('xl/workbook.xml')){format='Excel';const sh=await readXlsx(z);
      const rows=sh.flatMap(s=>s.rows),oneCol=rows.every(r=>r.filter(S).length<=1);
      if(oneCol)add(parseText(rows.map(r=>S(r[0])),defSet));else add(fromTables(sh,sh.length>1))}
    else if(z.has('word/document.xml')){format='Word';const c=await readDocx(z);add(keyFromTables(parseText(c.lines,defSet),c.tables));add(fromTables(c.tables,false))}
    else if(z.has('content.xml')){const mt=S(await z.text('mimetype'));format=/spreadsheet/.test(mt)?'OpenDocument spreadsheet':'OpenDocument text';
      const c=await readOdf(z);add(keyFromTables(parseText(c.lines,defSet),c.tables));add(fromTables(c.tables,c.tables.length>1&&/spreadsheet/.test(mt)))}
    else throw new Error('This ZIP file is not an Excel, Word or OpenDocument file.');
  }else if(sig==='%PDF'){
    format='PDF';const c=await readPdf(buf);
    if(!c.lines.some(S))throw new Error('This PDF has no readable text (it is probably a scan or photo). Upload Word, Excel, CSV or a text-based PDF.');
    add(parseText(c.lines,defSet));
  }else if(d[0]===0xD0&&d[1]===0xCF&&d[2]===0x11&&d[3]===0xE0){
    throw new Error('This is an old Office file (.doc / .xls). Open it and use Save As \u2192 .docx or .xlsx (or CSV), then upload that.');
  }else if((d[0]===0xFF&&d[1]===0xD8)||sig==='\u0089PNG'||sig==='GIF8'||sig==='RIFF'){
    throw new Error('Pictures and scans cannot be read. Upload the questions as Word, Excel, CSV, text or a text-based PDF.');
  }else{
    let nul=0;for(let i=0;i<Math.min(d.length,4000);i++)if(d[i]===0)nul++;
    if(nul>0&&!(d[0]===0xFF&&d[1]===0xFE)&&!(d[0]===0xFE&&d[1]===0xFF))throw new Error('This file type is not supported. Use Excel, CSV, Word, PDF, text or JSON.');
    const txt=decodeText(d);
    if(/\.json$/i.test(name)||/^\s*[\[{]/.test(txt)){
      format='JSON';let j;try{j=JSON.parse(txt)}catch(e){throw new Error('This JSON file is not valid: '+e.message)}
      const r=jsonToRecs(j,defSet);
      if(r)add(r);else{const o=j.sets||j;return{sets:o,errs:[],info:{format,found:Object.keys(o).length}}}   // data.js layout: used as is
    }else if(/\.html?$/i.test(name)||/^\s*<(!doctype|html)/i.test(txt)){
      format='HTML';const c=readHtml(txt);add(parseText(c.lines,defSet));add(fromTables(c.tables,false));
    }else{
      format=/\.(csv|tsv)$/i.test(name)?'CSV':'text';
      const dl=guessDelimiter(txt),rows=parseDelimited(txt,dl);
      if(/\.(csv|tsv)$/i.test(name)||looksTabular(txt,dl))add(tableToRecs(rows,defSet));
      add(parseText(txt.split(/\r?\n/),defSet));
    }
  }
  if(!cands.length)throw new Error('No questions were found in this '+format+' file. Number each question (1. 2. 3. \u2026), put the options on lines starting A) B) C) D), and add a line like "Answer: B". Or use the CSV template.');
  let best=null;                                               // the reading that gives the most valid questions (then fewest problems)
  for(const c of cands){
    const b=buildSets(c.recs,defSet),valid=Object.keys(b.sets).reduce((a,k)=>a+b.sets[k].mcq.length+b.sets[k].fib.length,0);
    c.b=b;c.score=valid*1000-b.errs.length;if(!best||c.score>best.score)best=c;
  }
  return{sets:best.b.sets,errs:best.b.errs,info:{format,found:best.recs.length}};
}

const api={read,parseText,tableToRecs,buildSets,jsonToRecs,parseDelimited,guessDelimiter,resolveMcq,inlineSplit,NQ,
  setPdfSource:s=>{root.QImportPdf=s}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.QImport=api;
})(typeof window!=='undefined'?window:globalThis);
