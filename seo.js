// Nút nghe đọc trên trang tĩnh: giọng Azure thu sẵn qua máy chủ (lưu vĩnh viễn trên R2); lỗi mạng thì dùng giọng máy của trình duyệt
(function(){
  var ok='speechSynthesis' in window,vs=[],api=(document.body.dataset.api||'').replace(/\/$/,''),au=null,cur=null;
  function pick(){try{vs=speechSynthesis.getVoices().filter(function(v){return /^zh(-|_)?(CN|Hans)?/i.test(v.lang);});}catch(e){}}
  if(ok){pick();try{speechSynthesis.onvoiceschanged=pick;}catch(e){}}
  function local(t){if(!ok){location.href='/#w-'+encodeURIComponent(t);return;}try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.85;if(vs[0])u.voice=vs[0];speechSynthesis.speak(u);}catch(e){}}
  document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-say]');if(!b)return;var t=b.dataset.say;
    if(!api)return local(t);try{if(au)au.pause();}catch(e){}if(cur)cur.classList.remove('on');
    au=new Audio(api+'/v1/tts?v=BV001_streaming&t='+encodeURIComponent(t.replace(/\s+/g,'')));cur=b;b.classList.add('on');
    au.onended=function(){b.classList.remove('on');};au.onerror=function(){b.classList.remove('on');local(t);};
    var p=au.play();if(p&&p.catch)p.catch(function(){b.classList.remove('on');local(t);});});
})();
// Ô nhập mã phòng Đấu trường trên trang tĩnh
(function(){var f=document.querySelector('form[data-room]');if(!f)return;f.addEventListener('submit',function(ev){ev.preventDefault();var c=(f.querySelector('input').value||'').replace(/\D/g,'');if(c.length!==6){f.querySelector('input').setCustomValidity('Mã phòng gồm 6 chữ số');f.querySelector('input').reportValidity();return;}location.href='/#dau-truong/'+c;});f.querySelector('input').addEventListener('input',function(){this.setCustomValidity('');});})();
// Cách viết: bấm "Xem thứ tự nét" → tải hanzi-writer (/lib) + dữ liệu nét (jsDelivr), vẽ từng nét trong ô mễ tự
(function(){var b=document.querySelector('[data-anim]');if(!b)return;var busy=false,ws=[];
  function load(cb){if(window.HanziWriter)return cb();var s=document.createElement('script');s.src='/lib/hanzi-writer.min.js';s.onload=cb;s.onerror=function(){b.textContent='Chưa tải được, thử lại';busy=false;};document.head.appendChild(s);}
  function data(c,ok,err){fetch('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'+encodeURIComponent(c)+'.json').then(function(r){return r.json();}).then(ok).catch(err);}
  b.addEventListener('click',function(){if(busy)return;busy=true;b.textContent='Đang vẽ…';
    load(function(){var cells=[].slice.call(document.querySelectorAll('.mz[data-hz]')),n=0,total=0;
      if(!ws.length)cells.forEach(function(el){el.querySelector('span').style.visibility='hidden';
        var w=window.HanziWriter.create(el,el.dataset.hz,{width:el.clientWidth,height:el.clientHeight,padding:6,showOutline:true,strokeColor:'#0d7a63',outlineColor:'#d9d2bf',radicalColor:'#e8640c',strokeAnimationSpeed:1.2,delayBetweenStrokes:180,charDataLoader:data,
          onLoadCharDataSuccess:function(d){total+=d.strokes.length;var sc=document.querySelector('.scount');if(sc)sc.textContent=total+' nét';}});ws.push(w);});
      (function next(){if(n>=ws.length){busy=false;b.textContent='▶ Xem lại';return;}ws[n].animateCharacter({onComplete:function(){n++;next();}});})();});});
})();
