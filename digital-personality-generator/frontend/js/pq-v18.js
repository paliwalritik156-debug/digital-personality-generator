/* PersonaIQ v18: intro, section tint, planet builder, twin demo, circle-wipe transitions */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s){return document.querySelector(s);}
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){}return null;}
  /* ---- intro ---- */
  function intro(){
    if(reduce||ss('pq_intro'))return;ss('pq_intro','1');
    var o=document.createElement('div');o.id='pq-intro';o.innerHTML='<div class="pq-in-ring"></div><div class="pq-in-ring r2"></div><div class="pq-in-core"></div><div class="pq-in-t">PersonaIQ</div>';
    document.body.appendChild(o);function bye(){o.classList.add('out');setTimeout(function(){o.remove();},700);}
    o.onclick=bye;setTimeout(bye,1700);
  }
  /* ---- section tint ---- */
  function tint(){
    if($('#pq-tint'))return;var t=document.createElement('div');t.id='pq-tint';t.setAttribute('aria-hidden','true');document.body.insertBefore(t,document.body.firstChild.nextSibling||null);
    var C=['139,107,255','34,211,238','255,111,181','245,158,11','52,211,153'];
    function setup(){var secs=[].slice.call(document.querySelectorAll('#page-home > section'));if(secs.length<2)return false;
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=secs.indexOf(e.target);t.style.setProperty('--tc',C[i%C.length]);}});},{threshold:.35});
      secs.forEach(function(s){io.observe(s);});return true;}
    var n=0,iv=setInterval(function(){if(setup()||++n>20)clearInterval(iv);},500);
  }
  /* ---- planet drawing ---- */
  function draw(c,o){
    var x=c.getContext('2d'),W=c.width,cx=W/2,cy=W/2,R=W*.285;x.clearRect(0,0,W,W);
    var g=x.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);g.addColorStop(0,'#fff');g.addColorStop(.25,o.col);g.addColorStop(1,'#0b0820');
    function ring(back){x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.28);x.beginPath();x.arc(0,0,R*1.72,back?Math.PI:0,back?2*Math.PI:Math.PI);x.lineWidth=R*.2;x.strokeStyle=o.col+(back?'99':'dd');x.stroke();x.restore();}
    if(o.ring)ring(true);
    x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill();
    x.save();x.beginPath();x.arc(cx,cy,R,0,6.283);x.clip();for(var b=0;b<o.bands;b++){x.fillStyle='rgba(255,255,255,'+(b%2?.13:.06)+')';x.fillRect(cx-R,cy-R+(b+.5)*(2*R/o.bands)-R*.07,2*R,R*.14);}x.restore();
    if(o.ring)ring(false);
    for(var m=0;m<o.moons;m++){var a=m*2.2+.6;x.fillStyle='#e9e6ff';x.beginPath();x.arc(cx+Math.cos(a)*R*1.55,cy+Math.sin(a)*R*1.15,R*(.09+m*.02),0,6.283);x.fill();}
    x.fillStyle='#fff';for(var q=0;q<o.sp;q++){var u=(q*97%360)*Math.PI/180,rr=R*(1.1+(q*37%60)/60*.9);var px=cx+Math.cos(u)*rr,py=cy+Math.sin(u)*rr*.85;x.globalAlpha=.35+(q%3)*.25;x.fillRect(px-1,py-R*.07,2,R*.14);x.fillRect(px-R*.07,py-1,R*.14,2);}
    x.globalAlpha=1;
  }
  function builder(){
    var anchor=$('#pq-vs')||$('#pq-play');if(!anchor||$('#pq-pb'))return false;
    var w=document.createElement('section');w.id='pq-pb';
    w.innerHTML='<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">Build yours</span><h2>Design your own <span class="pq-grad">planet</span></h2><p>Mix a ring, moons, bands and sparkle. Your real planet is built from your test result.</p></div><div class="pq-pb-g"><canvas width="420" height="420" role="img" aria-label="Your designed planet"></canvas><div class="pq-pb-c"><div class="pq-pb-sw" role="group" aria-label="Colour"></div><label>Bands <input type="range" min="0" max="7" value="4" data-k="bands"></label><label>Moons <input type="range" min="0" max="3" value="1" data-k="moons"></label><label>Sparkle <input type="range" min="0" max="40" value="20" data-k="sp"></label><label class="chk"><input type="checkbox" data-k="ring" checked> Ring</label><button type="button" class="pq-pb-dl">Save as image</button></div></div></div>';
    anchor.parentNode.insertBefore(w,anchor.nextSibling);
    var c=w.querySelector('canvas'),o={col:'#8B6BFF',bands:4,moons:1,sp:20,ring:true},cols=['#8B6BFF','#22D3EE','#FF6FB5','#F59E0B','#34D399'],sw=w.querySelector('.pq-pb-sw');
    cols.forEach(function(k,i){var b=document.createElement('button');b.type='button';b.style.background=k;b.setAttribute('aria-label','Colour '+(i+1));if(!i)b.classList.add('on');b.onclick=function(){o.col=k;sw.querySelectorAll('button').forEach(function(z){z.classList.remove('on');});b.classList.add('on');draw(c,o);};sw.appendChild(b);});
    w.querySelectorAll('input').forEach(function(i){i.oninput=function(){var k=i.dataset.k;o[k]=i.type==='checkbox'?i.checked:+i.value;draw(c,o);};});
    w.querySelector('.pq-pb-dl').onclick=function(){var t=document.createElement('canvas');t.width=t.height=840;var x=t.getContext('2d');x.fillStyle='#0b0820';x.fillRect(0,0,840,840);var tmp=document.createElement('canvas');tmp.width=tmp.height=840;draw(tmp,o);x.drawImage(tmp,0,0);x.fillStyle='rgba(255,255,255,.7)';x.font='600 26px sans-serif';x.textAlign='center';x.fillText('My PersonaIQ planet',420,800);t.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-planet.png';a.click();});};
    draw(c,o);return true;
  }
  /* ---- twin demo ---- */
  var TW=[['me','Why do I overthink at night?'],['ai','Your example profile shows high Openness and a mid Neuroticism score. Quiet hours leave your mind room to wander, so ideas and worries both get louder.'],['me','What helps?'],['ai','Try a 5 minute brain dump before bed. Write it down, then close the notebook. It works well for curious minds.']];
  function twin(){
    var anchor=$('#pq-pb');if(!anchor||$('#pq-tw'))return false;
    var w=document.createElement('section');w.id='pq-tw';
    w.innerHTML='<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">AI twin</span><h2>Talk to a twin that <span class="pq-grad">knows you</span></h2><p>An example chat. After your test you can ask your own twin anything.</p></div><div class="pq-tw-box" aria-live="polite"></div></div>';
    anchor.parentNode.insertBefore(w,anchor.nextSibling);var box=w.querySelector('.pq-tw-box'),started=false;
    function play(){if(started)return;started=true;var i=0;(function next(){if(i>=TW.length){setTimeout(function(){box.innerHTML='';started=false;if(vis)play();},5000);return;}var m=TW[i++],d=document.createElement('div');d.className='pq-tw-m '+m[0];box.appendChild(d);var k=0;
      (function type(){d.textContent=m[1].slice(0,++k);if(k<m[1].length)setTimeout(type,m[0]==='ai'?16:28);else setTimeout(next,700);})();})();}
    var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)play();},{threshold:.4}).observe(box);
    if(reduce){box.innerHTML=TW.map(function(m){return '<div class="pq-tw-m '+m[0]+'">'+m[1]+'</div>';}).join('');}
    return true;
  }
  /* ---- circle wipe ---- */
  function wipe(){
    if(reduce||typeof window.showPage!=='function'||window.__pqWipe)return;window.__pqWipe=1;var orig=window.showPage,cur=null;
    window.showPage=function(id){
      var r=orig.apply(this,arguments);
      try{if(cur!==null&&id!==cur){var o=document.createElement('div');o.className='pq-wipe';document.body.appendChild(o);requestAnimationFrame(function(){o.classList.add('go');});setTimeout(function(){o.remove();},700);}cur=id;}catch(e){}
      return r;};
  }
  function init(){tint();wipe();var n=0,iv=setInterval(function(){var a=builder(),b=twin();if((a||$('#pq-pb'))&&(b||$('#pq-tw'))||++n>40)clearInterval(iv);},400);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
