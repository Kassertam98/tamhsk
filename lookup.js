/* 5.171 Tra từ ở mọi app (xem lookup.html). Chữ được chọn nằm sau #q= trong địa chỉ trang. */
(function(){
'use strict';
const T={none:'Không có chữ Hán trong đoạn đã chọn.',notFound:'Không tìm thấy trong từ điển. Mở app để tra kỹ hơn.',listen:'Nghe',save:'Lưu',saved:'Đã lưu',open:'Mở app',
  savedT:zh=>`Đã lưu ${zh} · ôn lại ngày mai`,saveErr:'Chưa lưu được, thử lại nhé',noVoice:'Máy chưa có giọng đọc tiếng Trung',single:'Chữ đơn',more:'Các từ trong đoạn đã chọn',hsk:n=>'HSK '+(n>=7?'7–9':n)};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---- cầu nối với app ---- */
const ios=()=>!!(window.webkit&&webkit.messageHandlers&&webkit.messageHandlers.lookup);
function call(m,a){try{if(window.Lookup){if(m==='close')return Lookup.close();if(m==='save')return Lookup.save(a);if(m==='open')return Lookup.openApp(a);if(m==='speak')return Lookup.speak(a);}
  if(ios()){webkit.messageHandlers.lookup.postMessage({m,a:String(a||'')});return true;}}catch(e){}return false;}
/* ---- từ điển ---- */
const BY=new Map(),HV=new Map();let MAXLEN=1;
try{DICT_RAW.split('\n').forEach((ln,i)=>{const p=ln.split('\t');if(p.length<3)return;const e={zh:p[0],py:p[1],vi:p[2],hsk:+p[3]||0,i};
  const a=BY.get(e.zh);if(a)a.push(e);else BY.set(e.zh,[e]);const n=[...e.zh].length;if(n>MAXLEN&&n<=8)MAXLEN=n;});}catch(e){}
try{HV_RAW.split('|').forEach(x=>{const c=[...x];if(c.length>1)HV.set(c[0],c.slice(1).join(''));});}catch(e){}
const isHan=c=>/\p{Script=Han}/u.test(c);
const hvOf=zh=>[...zh].map(c=>HV.get(c)||'').filter(Boolean).join(' ');
/* tách từ tham lam: từ dài nhất có trong từ điển */
function seg(s){const ch=[...s],out=[];let i=0;while(i<ch.length){if(!isHan(ch[i])){i++;continue;}let hit=1;
  for(let n=Math.min(MAXLEN,ch.length-i);n>1;n--){if(BY.has(ch.slice(i,i+n).join(''))){hit=n;break;}}out.push(ch.slice(i,i+hit).join(''));i+=hit;}
  return out;}
/* nghĩa: gộp các âm đọc, bỏ trùng; tối đa 4 dòng */
function senses(es){const out=[];es.forEach(e=>e.vi.split(/;\s*/).forEach(v=>{v=v.trim();if(v&&!out.includes(v)&&out.length<6)out.push(v);}));return out;}
let Q='',WORDS=[],CUR='';
function draw(){const b=$('#body');
  if(!WORDS.length){b.innerHTML=`<p class="muted">${Q?T.notFound:T.none}</p>${Q?`<div class="acts"><button class="ab pri" id="op">${T.open}</button></div>`:''}`;const o=$('#op');if(o)o.onclick=()=>call('open',JSON.stringify({a:'dict'}));return;}
  const zh=CUR,es=BY.get(zh)||[],e0=es[0]||{zh,py:'',vi:'',hsk:0},hv=hvOf(zh),sn=senses(es),pys=[...new Set(es.map(e=>e.py))].slice(0,3).join(' · ');
  const chars=[...zh].length>1?[...zh].map(c=>{const x=(BY.get(c)||[])[0];return x?`<b>${esc(c)}</b> ${esc(x.vi.split(/;\s*/)[0].slice(0,24))}`:'';}).filter(Boolean).join(' · '):'';
  b.innerHTML=`<div class="wd"><span class="zh" id="zh">${esc(zh)}</span><span class="py">${esc(pys||e0.py)}</span>${e0.hsk?`<span class="tag">${T.hsk(e0.hsk)}</span>`:''}</div>
    ${hv?`<div class="hv">${esc(hv)}</div>`:''}
    <div class="mean">${sn.length>1?`<ol>${sn.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>`:esc(sn[0]||'')||`<span class="muted">${T.notFound}</span>`}</div>
    ${chars?`<div class="other">${T.single}: ${chars}</div>`:''}
    ${WORDS.length>1?`<div class="other">${T.more}<div class="chips">${WORDS.map(w=>`<button type="button" class="chip${w===zh?' on':''}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`:''}
    <div class="acts"><button type="button" class="ab" id="sp"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z M16.5 8.5a5 5 0 0 1 0 7"/></svg>${T.listen}</button>
      <button type="button" class="ab pri" id="sv"${sn.length?'':' disabled'}><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg>${T.save}</button>
      <button type="button" class="ab" id="op"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>${T.open}</button></div>`;
  b.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{CUR=x.dataset.w;draw();});
  $('#sp').onclick=()=>{if(!call('speak',zh)&&!ios())toast(T.noVoice);};
  $('#sv').onclick=()=>{const ok=call('save',JSON.stringify({zh,py:e0.py,vi:sn.slice(0,2).join('; '),lv:e0.hsk||0}));
    if(ok===false&&!ios()){toast(T.saveErr);return;}const s=$('#sv');s.disabled=true;s.lastChild.textContent=T.saved;toast(T.savedT(zh));};
  $('#op').onclick=()=>call('open',JSON.stringify({a:'word',zh}));}
let tt=0;function toast(s){const t=$('#toast');t.textContent=s;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true;},2600);}
function start(q){Q=String(q||'').trim().slice(0,200);WORDS=[...new Set(seg(Q))].slice(0,12);
  /* chọn đúng một từ có trong từ điển: hiện từ đó; chọn cả câu: hiện từ đầu tiên có nghĩa */
  CUR=BY.has(Q)?Q:(WORDS.find(w=>BY.has(w))||WORDS[0]||'');if(BY.has(Q)&&!WORDS.includes(Q))WORDS.unshift(Q);if(WORDS.length===1&&WORDS[0]===CUR)WORDS=[CUR];draw();}
function fromHash(){let q='';try{const m=location.hash.match(/[#&]q=([^&]*)/);q=m?decodeURIComponent(m[1].replace(/\+/g,' ')):'';}catch(e){}start(q);}
window.lookupStart=start;
window.addEventListener('hashchange',fromHash);
$('#x').onclick=()=>call('close');$('#dim').onclick=()=>call('close');
document.addEventListener('keydown',e=>{if(e.key==='Escape')call('close');});
fromHash();
})();
