/* PersonaIQ v11: cursor comet trail, "type of the day", CTA shine, optional sound. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function $(id){return document.getElementById(id);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}

  /* ---- comet trail (2D canvas, desktop only, only while the home page is showing) ---- */
  function trail(){
    if(reduce||!fine||document.querySelector('canvas.pq-trail'))return;
    var cv=document.createElement('canvas');cv.className='pq-trail';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    var x=cv.getContext('2d'),pts=[],W=0,H=0,dpr=Math.min(devicePixelRatio||1,2),raf=0;
    function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);}size();addEventListener('resize',size);
    function homeOn(){var h=$('page-home');return h&&h.offsetParent!==null&&!h.classList.contains('hidden');}
    addEventListener('mousemove',function(e){if(!homeOn())return;pts.push({x:e.clientX,y:e.clientY,t:performance.now()});if(pts.length>40)pts.shift();if(!raf)raf=requestAnimationFrame(draw);},{passive:true});
    function draw(now){raf=0;x.clearRect(0,0,W,H);var live=0,L=document.body.classList.contains('light-mode');
      for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],age=(now-b.t)/650;if(age>=1)continue;live++;var al=(1-age)*(i/pts.length);
        x.strokeStyle=(L?'rgba(234,88,12,':'rgba(139,200,255,')+(al*.55).toFixed(3)+')';x.lineWidth=1+al*5;x.lineCap='round';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();}
      if(live)raf=requestAnimationFrame(draw);else pts.length=0;}
  }

  /* ---- type of the day ---- */
  var T=[['🔮','Visionary','You see what could be, and bring people along.'],['🛡️','Guardian','Steady, loyal and the one people rely on.'],['🤝','Diplomat','You make every room feel easier to be in.'],['🏛️','Architect','You turn big ideas into systems that work.'],['🧭','Explorer','Curious first, careful second.'],['⚡','Commander','Energy, drive and a plan to match.'],['💖','Empath','You feel deeply and care even more.'],['🔬','Analyst','Quiet focus. Sharp thinking.'],['🌿','Mediator','Calm, fair and hard to rattle.'],['🎭','Maverick','You question the rules and write your own.']];
  function today(){
    var hero=document.querySelector('#page-home > section:first-of-type');if(!hero||hero.querySelector('.pq-today'))return;
    var cta=Array.prototype.find.call(hero.querySelectorAll('button'),function(b){return !b.closest('.pq-stage');});if(!cta)return;
    var d=new Date(),day=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5),t=T[day%10];
    var b=el('button','pq-today');b.type='button';b.innerHTML='';
    b.appendChild(el('span','',t[0]));var tx=el('span');tx.appendChild(document.createTextNode("Today's type: "));tx.appendChild(el('b','','The '+t[1]));tx.appendChild(document.createTextNode(' '));tx.appendChild(el('small','','· '+t[2]));b.appendChild(tx);
    b.onclick=function(){var s=$('pq-types');if(!s)return;s.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});setTimeout(function(){var cards=s.querySelectorAll('.pq-type');var c=cards[day%10];if(c){c.classList.add('hl');var g=s.querySelector('.pq-gal');if(g)g.scrollTo({left:c.offsetLeft-20,behavior:'smooth'});setTimeout(function(){c.classList.remove('hl');},3400);}},reduce?0:700);};
    var row=cta.parentNode;row.parentNode.insertBefore(b,row.nextSibling);
    if(!cta.classList.contains('pq-shine'))cta.classList.add('pq-shine');
  }

  /* ---- sound (off by default; remembered) ---- */
  var ac=null,on=ls('pq_snd')==='1';
  function ctx(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}return ac;}
  function tone(f,d,type,v,delay){if(!on)return;var c=ctx();if(!c)return;if(c.state==='suspended')c.resume();var t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.05,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02);}
  function tick(i){tone(520+(i||0)*90,.12,'triangle',.05);}
  function chime(){[523,659,784,1046].forEach(function(f,i){tone(f,.5,'sine',.05,i*.09);});}
  function sound(){
    if(document.querySelector('.pq-snd'))return;
    var b=el('button','pq-snd',on?'🔊':'🔇');b.type='button';b.setAttribute('aria-label','Sound effects');b.setAttribute('aria-pressed',String(on));b.title='Sound effects';
    b.onclick=function(){on=!on;ls('pq_snd',on?'1':'0');b.textContent=on?'🔊':'🔇';b.setAttribute('aria-pressed',String(on));if(on)tick(2);};document.body.appendChild(b);
    // hook the orb pulse (quick read answers) and confetti (results, level ups)
    var tries=0;(function hook(){if(window.pqOrb&&!window.pqOrb.__snd){var p=window.pqOrb.pulse;window.pqOrb.pulse=function(i){tick(i);return p.apply(this,arguments);};window.pqOrb.__snd=1;}if(window.launchConfetti&&!window.launchConfetti.__snd){var lc=window.launchConfetti;window.launchConfetti=function(){chime();return lc.apply(this,arguments);};window.launchConfetti.__snd=1;}if(++tries<30)setTimeout(hook,1000);})();
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.rb,.pq-lq-scale button'))tick(1);},true);
  }

  function boot(){trail();today();sound();}
  var n=0;(function w(){boot();if(++n<30)setTimeout(w,1000);})();
  document.addEventListener('DOMContentLoaded',boot);
})();
