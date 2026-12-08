/* PersonaIQ v17: scroll-lit paragraphs, 3D card tilt-in, title depth */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;if(reduce)return;
  var paras=[],cards=[];
  function wrapWords(el){
    var ws=[];
    (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();c.nodeValue.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return;}var s=document.createElement('span');s.className='pqs';s.textContent=w;ws.push(s);f.appendChild(s);});c.parentNode.replaceChild(f,c);}
      else if(c.nodeType===1&&!/^(SCRIPT|STYLE|BR|svg|IMG|BUTTON)$/i.test(c.tagName))walk(c);});})(el);
    return ws;
  }
  function scan(){
    document.querySelectorAll('#page-home .pq-head p').forEach(function(el){if(el.dataset.pqs)return;if(el.textContent.trim().length<20)return;el.dataset.pqs='1';paras.push({el:el,w:wrapWords(el)});});
    document.querySelectorAll('#page-home section:not(:first-of-type) :is(.pq-card,.pq-pcard,.pq-visual,.pq-mock,.pq-vs-c)').forEach(function(el){if(!el.dataset.pq3){el.dataset.pq3='1';cards.push(el);}});
    document.querySelectorAll('#page-home section:not(:first-of-type)').forEach(function(s){s.classList.add('pq-persp');});
  }
  var t=0;
  function tick(){
    t=0;var H=innerHeight;
    paras.forEach(function(p){var r=p.el.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)return;
      var pr=Math.max(0,Math.min(1,(H*.92-r.top)/(H*.5)));var n=p.w.length;
      p.w.forEach(function(w,i){var lit=Math.max(0,Math.min(1,pr*(n+4)-i));w.style.opacity=(.16+.84*lit).toFixed(2);});});
    cards.forEach(function(c){var r=c.getBoundingClientRect();if(r.bottom<0||r.top>H)return;
      var pr=Math.max(0,Math.min(1,(r.top-H*.5)/(H*.5)));c.style.rotate=pr>0.01?'1 0 0 '+(pr*16).toFixed(1)+'deg':'';});
  }
  function req(){if(!t)t=requestAnimationFrame(tick);}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
  /* title depth: h1 tilts slightly with the mouse */
  function depth(){
    var h=document.querySelector('#page-home > section:first-of-type h1');if(!h||matchMedia('(pointer:coarse)').matches)return;
    var q=0,x=0,y=0;addEventListener('mousemove',function(e){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;if(!q)q=requestAnimationFrame(function(){q=0;h.style.setProperty('--tx',(x*-14).toFixed(1)+'px');h.style.setProperty('--ty',(y*-8).toFixed(1)+'px');h.style.setProperty('--rx',(y*-5).toFixed(1)+'deg');h.style.setProperty('--ry',(x*7).toFixed(1)+'deg');});},{passive:true});
    h.classList.add('pq-depth');
  }
  function init(){scan();depth();req();setTimeout(function(){scan();req();},1500);setTimeout(function(){scan();req();},4000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
