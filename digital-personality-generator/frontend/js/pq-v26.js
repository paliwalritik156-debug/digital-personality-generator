/* PersonaIQ v36: tidy-up of duplicate cards, server wake/offline banner, smoother test flow, cinematic result reveal */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
  function reduced(){return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function lite(){return document.body.classList.contains('pq-lite');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function buzz(p){try{if(navigator.vibrate&&!reduced())navigator.vibrate(p);}catch(e){}}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}

  /* ---------- 1. Dashboard: merge things that were shown twice ---------- */
  function tidy(){
    var d=$('tab-overview');if(!d)return;
    d.classList.add('pq-tidy');
    // one rank line inside the existing level card instead of a second progress bar
    var h=d.querySelector('.pq-xpb-h'),x=$('pq-xp');
    if(h&&x){
      var rk=x.querySelector('.pq-rk'),mid=x.querySelector('.pq-xp-mid')||x;
      if(!rk){rk=document.createElement('div');rk.className='pq-rk';mid.insertBefore(rk,mid.firstChild);}
      var b=h.querySelector('b'),sp=h.querySelector('span');
      if(b&&sp){var t=b.textContent+' · '+sp.textContent;if(rk.dataset.t!==t){rk.dataset.t=t;rk.innerHTML='<b>'+esc(b.textContent)+'</b> <span>'+esc(sp.textContent)+'</span>';}}
    }
    var s=d.querySelector('#pq-sky .pq-x-s');
    if(s&&!s.dataset.m){s.dataset.m='1';s.textContent='Every mood you tap in the Today card adds a star here.';}
  }

  /* ---------- 2. Slow server / offline banner ---------- */
  var pend=0,slowT=null,bar=null;
  function banner(txt,kind,retry){
    if(!bar){bar=document.createElement('div');bar.id='pq-net';bar.setAttribute('role','status');bar.setAttribute('aria-live','polite');document.body.appendChild(bar);}
    bar.className='pq-net-'+kind;bar.innerHTML='<span class="pq-net-d"></span><span>'+esc(txt)+'</span>'+(retry?'<button type="button">Try again</button>':'');
    if(retry){bar.querySelector('button').onclick=function(){location.reload();};}
    bar.style.display='flex';
  }
  function hideBanner(){if(bar)bar.style.display='none';}
  function wrapFetch(){
    if(!window.fetch||window.__pqFetchWrapped)return;window.__pqFetchWrapped=1;
    var of=window.fetch;
    window.fetch=function(u,o){
      var url=typeof u==='string'?u:(u&&u.url)||'';
      if(url.indexOf('/api/')<0||(o&&o.keepalive))return of.apply(this,arguments);
      pend++;if(!slowT)slowT=setTimeout(function(){if(pend>0)banner('Waking the server up. The first request after a break can take up to a minute.','slow');},6000);
      function done(){pend=Math.max(0,pend-1);if(!pend){clearTimeout(slowT);slowT=null;if(bar&&bar.className==='pq-net-slow')hideBanner();}}
      return of.apply(this,arguments).then(function(r){done();return r;},function(err){done();if(navigator.onLine===false)banner('You are offline. Check your connection and try again.','off',true);else banner('Could not reach the server. Please try again in a moment.','off',true);throw err;});
    };
    window.addEventListener('online',function(){if(bar&&bar.className==='pq-net-off')hideBanner();});
  }

  /* ---------- 3. Test flow ---------- */
  var lastQ=-1,pp=null,ppx=null;
  function curQ(){try{return typeof CQ!=='undefined'?CQ:0;}catch(e){return 0;}}
  function trColor(t){try{return TC[t]||'#8B5CF6';}catch(e){return '#8B5CF6';}}
  function seeded(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
  function planetUI(){
    var svg=document.querySelector('#pq .pr-svg');if(!svg||pp)return;
    var wrap=document.createElement('span');wrap.className='pq-pp';svg.parentNode.insertBefore(wrap,svg);wrap.appendChild(svg);
    pp=document.createElement('canvas');pp.width=80;pp.height=80;pp.setAttribute('aria-hidden','true');wrap.appendChild(pp);ppx=pp.getContext('2d');
  }
  function drawPP(){
    if(!pp||!ppx||typeof QS==='undefined'||!QS||!QS.length)return;
    var c=ppx,W=80,R=29,n=QS.length,done=0,i;c.clearRect(0,0,W,W);
    for(i=0;i<n;i++)if(ANS&&ANS[QS[i]._id])done++;
    var f=done/n;
    c.save();c.translate(40,40);
    var g=c.createRadialGradient(-8,-10,4,0,0,R);g.addColorStop(0,'#2b2552');g.addColorStop(1,'#0c0a1c');
    c.beginPath();c.arc(0,0,R,0,7);c.fillStyle=g;c.fill();c.save();c.clip();
    var k=0;for(i=0;i<n;i++){if(!(ANS&&ANS[QS[i]._id]))continue;var a=seeded(i+1)*6.283,r=seeded(i+40)*R*.85,px=Math.cos(a)*r,py=Math.sin(a)*r,rad=6+seeded(i+9)*7;
      var gg=c.createRadialGradient(px,py,0,px,py,rad);var col=trColor(QS[i].trait);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.85;c.fillStyle=gg;c.beginPath();c.arc(px,py,rad,0,7);c.fill();k++;}
    c.globalAlpha=1;
    var sh=c.createRadialGradient(-12,-14,2,0,0,R*1.15);sh.addColorStop(0,'rgba(255,255,255,.28)');sh.addColorStop(.5,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=sh;c.fillRect(-R,-R,R*2,R*2);c.restore();
    c.lineWidth=2;c.strokeStyle='rgba(167,139,250,'+(0.25+f*0.6).toFixed(2)+')';c.beginPath();c.arc(0,0,R,0,7);c.stroke();
    if(f>=.8){c.strokeStyle='rgba(6,182,212,.75)';c.lineWidth=1.6;c.beginPath();c.ellipse(0,0,R+9,8,-.35,0,7);c.stroke();}
    c.restore();
    pp.style.filter='drop-shadow(0 0 '+Math.round(3+f*9)+'px rgba(139,92,246,'+(0.3+f*0.5).toFixed(2)+'))';
  }
  function afterRender(){
    var cq=curQ(),card=document.querySelector('#qc .qcard');
    planetUI();drawPP();
    if(!card)return;
    if(cq!==lastQ||cq===0&&lastQ<0){
      var cls=(cq>lastQ||cq===0)?'pq-qn':'pq-qp';card.classList.add(cls);
      var tp=document.querySelector('#qc .tp');if(tp)tp.classList.add('pq-tpin');
      if(pp&&!reduced()){pp.classList.remove('pq-pop');void pp.offsetWidth;pp.classList.add('pq-pop');}
    }else{
      var s=card.querySelector('.rb.sel');if(s&&!reduced()){s.classList.add('pq-pick');var rr=card.querySelector('.rr');if(rr){var rip=document.createElement('i');rip.className='pq-rip';s.appendChild(rip);setTimeout(function(){if(rip.parentNode)rip.parentNode.removeChild(rip);},700);}}
    }
    lastQ=cq;
  }
  function wrapTest(){
    if(typeof window.renderQ==='function'&&!window.renderQ.__pq){var o=window.renderQ;window.renderQ=function(){var r=o.apply(this,arguments);try{afterRender();}catch(e){}return r;};window.renderQ.__pq=1;}
    if(typeof window.pickA==='function'&&!window.pickA.__pq){var p=window.pickA;window.pickA=function(){buzz(12);return p.apply(this,arguments);};window.pickA.__pq=1;}
    if(typeof window.submitQ==='function'&&!window.submitQ.__pq){var s=window.submitQ;window.submitQ=function(){window.__pqFresh=true;buzz([20,40,20]);var pr=s.apply(this,arguments);Promise.resolve(pr).then(function(){window.__pqFresh=false;},function(){window.__pqFresh=false;});return pr;};window.submitQ.__pq=1;}
    if(typeof window.renderR==='function'&&!window.renderR.__pq){var rr=window.renderR;window.renderR=function(r){if(window.__pqFresh){window.__pqFresh=false;try{return reveal(r,rr);}catch(e){}}return rr.apply(this,arguments);};window.renderR.__pq=1;}
  }

  /* ---------- 4. Cinematic result reveal ---------- */
  var AC=null;
  function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}return AC;}
  function snd(){return ls('pq_uis')==='1';}
  function tone(f,t,v,type,when,slide){if(!snd())return;var a=ac();if(!a)return;var o=a.createOscillator(),g=a.createGain(),n=a.currentTime+(when||0);o.type=type||'sine';o.frequency.setValueAtTime(f,n);if(slide)o.frequency.exponentialRampToValueAtTime(slide,n+t);g.gain.setValueAtTime(0.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g);g.connect(a.destination);o.start(n);o.stop(n+t+.05);}
  function boom(){tone(90,1.4,.5,'sine',0,28);tone(180,.5,.18,'triangle',0,60);tone(523,1.8,.07,'sine',.05);tone(784,1.8,.05,'sine',.08);}
  function tick(i){tone(300+i*90,.16,.07,'triangle');}
  function whoosh(){tone(200,.9,.05,'sawtooth',0,1400);}

  function traitsOf(r){
    var T=(typeof TR!=='undefined'&&TR)||['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
    return T.map(function(t){var v=0;try{v=gs(r.scores||{},t);}catch(e){v=r.scores&&r.scores[t];if(v&&typeof v==='object')v=v.score;}
      var lab=(typeof TL!=='undefined'&&TL[t])||t;return{k:t,l:lab,v:Math.max(0,Math.min(100,Math.round(+v||0))),c:trColor(t)};});
  }
  function reveal(r,fallback){
    if($('pq-rev'))return;
    var tr=traitsOf(r),name=(typeof US!=='undefined'&&US&&US.name)?String(US.name).split(' ')[0]:'You';
    var type=String(r.personalityType||(typeof TL!=='undefined'&&TL[r.dominantTrait])||'Balanced').replace(/^The\s+/i,'The ');
    var short=reduced()||lite();
    var o=document.createElement('div');o.id='pq-rev';o.setAttribute('role','dialog');o.setAttribute('aria-label','Revealing your result');
    o.innerHTML='<canvas></canvas><button type="button" class="pq-rev-skip">Skip</button><button type="button" class="pq-rev-snd" aria-pressed="'+snd()+'">'+(snd()?'🔔 Sound on':'🔕 Sound off')+'</button>'+
      '<div class="pq-rev-in"><div class="pq-rev-k">Reading your answers<i>.</i><i>.</i><i>.</i></div><div class="pq-rev-bars">'+
      tr.map(function(t){return '<div class="pq-rb" style="--c:'+t.c+'"><span>'+esc(t.l)+'</span><div><i></i></div><b>0</b></div>';}).join('')+
      '</div><div class="pq-rev-y"></div><h2 class="pq-rev-t"></h2></div>';
    document.body.appendChild(o);document.body.classList.add('pq-rev-on');
    var cv=o.querySelector('canvas'),cx=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,P=[],raf,mode=0,t0=performance.now(),dead=false,i;
    for(i=0;i<(short?40:130);i++)P.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*1.2,a:Math.random()*6.28,c:tr[i%5].c,vx:0,vy:0});
    function loop(now){
      if(dead)return;cx.clearRect(0,0,W,H);var cx0=W/2,cy0=H/2;
      for(var j=0;j<P.length;j++){var p=P[j];
        if(mode===0){p.a+=.002*p.z;p.x+=Math.cos(p.a)*.25*p.z;p.y+=Math.sin(p.a)*.25*p.z;}
        else if(mode===1){var dx=cx0-p.x,dy=cy0-p.y;p.x+=dx*.012*p.z;p.y+=dy*.012*p.z;}
        else{p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy*=.985;}
        if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
        cx.globalAlpha=.55;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.z*1.6,0,7);cx.fill();}
      cx.globalAlpha=1;raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
    function burst(){mode=2;P.forEach(function(p){var a=Math.atan2(p.y-H/2,p.x-W/2),s=3+Math.random()*9*p.z;p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;});}
    var finished=false;
    function finish(){
      if(finished)return;finished=true;
      try{if(typeof doRenderR==='function'){doRenderR(r);}else{fallback.call(window,r);}}catch(e){}
      setTimeout(function(){o.classList.add('out');setTimeout(function(){dead=true;cancelAnimationFrame(raf);if(o.parentNode)o.parentNode.removeChild(o);document.body.classList.remove('pq-rev-on');},650);},120);
    }
    var skipped=false;
    o.querySelector('.pq-rev-skip').onclick=function(){skipped=true;finish();};
    o.querySelector('.pq-rev-snd').onclick=function(e){var on=!snd();ls('pq_uis',on?'1':'0');e.target.textContent=on?'🔔 Sound on':'🔕 Sound off';e.target.setAttribute('aria-pressed',String(on));if(on){ac();tick(2);}var b=$('pq-uis');if(b){b.textContent=on?'🔔':'🔕';}};
    var k=o.querySelector('.pq-rev-k'),bars=[].slice.call(o.querySelectorAll('.pq-rb')),y=o.querySelector('.pq-rev-y'),t=o.querySelector('.pq-rev-t'),bw=o.querySelector('.pq-rev-bars');
    (async function(){
      try{
        o.classList.add('in');await wait(short?200:900);if(skipped)return;
        for(i=0;i<bars.length&&!skipped;i++){
          var b=bars[i],fill=b.querySelector('i'),num=b.querySelector('b');b.classList.add('on');fill.style.width=tr[i].v+'%';tick(i);buzz(8);
          var s=performance.now(),dur=short?150:560;
          await new Promise(function(res){(function st(n){var q=Math.min(1,(n-s)/dur);num.textContent=Math.round(tr[i].v*(1-Math.pow(1-q,3)));if(q<1&&!dead)requestAnimationFrame(st);else res();})(s);});
          await wait(short?60:240);
        }
        if(skipped)return;await wait(short?200:600);
        mode=1;whoosh();k.classList.add('off');bw.classList.add('dim');await wait(short?300:1000);if(skipped)return;
        y.textContent=name+', you are';y.classList.add('on');await wait(short?400:1500);if(skipped)return;
        // one second of silence before the hit
        await wait(short?100:900);if(skipped)return;
        t.textContent=type;t.classList.add('on');boom();buzz([40,30,90]);burst();o.classList.add('hit');setTimeout(function(){o.classList.remove('hit');},900);
        await wait(short?700:2300);
      }catch(e){}
      finish();
    })();
  }

  /* ---------- boot ---------- */
  wrapFetch();
  function boot(){wrapTest();tidy();}
  boot();setInterval(boot,1500);
  window.pqV26={reveal:function(r){reveal(r,function(){});},tidy:tidy};
})();
