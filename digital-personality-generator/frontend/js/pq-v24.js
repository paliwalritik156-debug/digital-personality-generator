/* PersonaIQ v24 (v34): hero extras (greeting, time-of-day sky, name preview planet, magnetic buttons, cursor trail, archetype marquee)
   and dashboard extras (Today card with XP/rank/streak/mini planet, mood heatmap, count-up stats). All data stays in the browser. */
(function(){
  var TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'],COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function jl(k,d){try{var x=JSON.parse(ls(k)||'null');return x==null?d:x;}catch(e){return d;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function vis(id){var e=$(id);return e&&!e.classList.contains('hidden');}
  function hash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function rng(seed){var a=seed>>>0||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
  function dom(s){var m=0;for(var i=1;i<5;i++)if(s[i]>s[m])m=i;return m;}
  function dkey(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function me(){return window.pqV21&&pqV21.R?pqV21.R():null;}
  function fine(){try{return matchMedia('(pointer:fine)').matches;}catch(e){return false;}}
  function reduced(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}}
  function lite(){return document.body.classList.contains('pq-lite');}
  /* ======================================================= planet drawing (2D, cheap) */
  function drawPlanet(cv,col,t,o){
    var x=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2,r=Math.min(W,H)*.28;x.clearRect(0,0,W,H);
    var gl=x.createRadialGradient(cx,cy,r*.6,cx,cy,r*2);gl.addColorStop(0,col+'55');gl.addColorStop(1,'transparent');x.fillStyle=gl;x.fillRect(0,0,W,H);
    function ring(back){if(!o.ring)return;x.save();x.translate(cx,cy);x.rotate(-.32);x.scale(1,.3);x.beginPath();x.arc(0,0,r*1.75,back?Math.PI:0,back?Math.PI*2:Math.PI);x.strokeStyle='rgba(34,211,238,.75)';x.lineWidth=r*.12;x.stroke();x.restore();}
    function moons(back){for(var i=0;i<o.moons;i++){var a=t*(.7-i*.1)+i*2.1,mx=cx+Math.cos(a)*r*(1.7+i*.35),my=cy+Math.sin(a)*r*(.55+i*.1),front=Math.sin(a)>0;if(front===!back){x.fillStyle='#e6e3f5';x.beginPath();x.arc(mx,my,r*(.1+i*.02),0,6.283);x.fill();}}}
    ring(true);moons(true);
    x.save();x.beginPath();x.arc(cx,cy,r,0,6.283);x.clip();var g=x.createRadialGradient(cx-r*.4,cy-r*.4,r*.1,cx,cy,r*1.1);g.addColorStop(0,'#ffffff');g.addColorStop(.3,col);g.addColorStop(1,'#120a30');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);
    x.globalAlpha=.22;x.fillStyle='#fff';for(var b=0;b<5;b++){var by=cy-r+((b*.42+t*.02)%2)*r;x.fillRect(cx-r,by,r*2,r*.09);}x.globalAlpha=1;
    var sh=x.createLinearGradient(cx-r,cy,cx+r,cy);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,10,.55)');x.fillStyle=sh;x.fillRect(cx-r,cy-r,r*2,r*2);x.restore();
    ring(false);moons(false);
  }
  /* ======================================================= HERO */
  var NAMES=['The Lighthouse Keeper','The Wandering Inventor','The Quiet Strategist','The Bold Captain','The Gentle Healer','The Night Poet','The Restless Explorer','The Steady Builder','The Spark Maker','The Storm Rider','The Wise Mentor','The Free Spirit Artist'];
  var VIBE=['The Dreamer','The Builder','The Spark','The Healer','The Storm Rider'];
  function greet(){
    var h=document.querySelector('#page-home h1');if(!h||$('pq-greet'))return;
    var hr=new Date().getHours(),g=hr<5?'Up late?':hr<12?'Good morning':hr<17?'Good afternoon':hr<21?'Good evening':'Good night',sub=hr<5?'Even night owls have a type.':hr<12?'A fresh day to meet yourself.':hr<17?'Take three minutes for yourself.':hr<21?'A good time to look inward.':'A quiet time to reflect.';
    var p=document.createElement('div');p.id='pq-greet';p.setAttribute('aria-live','polite');h.parentNode.insertBefore(p,h);
    var full=g+'. '+sub,i=0;if(reduced()){p.textContent=full;return;}
    var ch='abcdefghijklmnopqrstuvwxyz',t0=performance.now();
    (function step(now){var k=Math.min(full.length,Math.floor((now-t0)/28)),out='';for(i=0;i<full.length;i++){out+=i<k?full[i]:(full[i]===' '?' ':ch[Math.floor(Math.random()*26)]);}p.textContent=out;if(k<full.length)requestAnimationFrame(step);else p.textContent=full;})(t0);
  }
  function tod(){
    var el=$('pq-tod');if(!el){el=document.createElement('div');el.id='pq-tod';document.body.appendChild(el);}
    var hr=new Date().getHours(),bgc=hr>=5&&hr<11?'radial-gradient(90% 60% at 80% 0%,rgba(251,146,60,.22),transparent 70%)':hr>=11&&hr<17?'radial-gradient(90% 60% at 50% 0%,rgba(34,211,238,.16),transparent 70%)':hr>=17&&hr<21?'radial-gradient(90% 60% at 20% 0%,rgba(236,72,153,.22),transparent 70%)':'radial-gradient(90% 60% at 50% 0%,rgba(59,52,160,.35),transparent 70%)';
    el.style.background=bgc;el.style.display=vis('page-home')?'block':'none';
  }
  function demo(){
    var btn=$('hero-cta-btn');if(!btn||$('pq-hd'))return;var row=btn.parentNode;if(!row||!row.parentNode)return;
    var w=document.createElement('section');w.id='pq-hd';w.setAttribute('aria-label','Name preview');
    w.innerHTML='<label for="pq-hd-i">✨ Type your name for a quick preview</label><div class="pq-hd-r"><input id="pq-hd-i" type="text" maxlength="24" autocomplete="off" placeholder="Your name"><canvas id="pq-hd-c" width="220" height="220" aria-hidden="true"></canvas></div><div id="pq-hd-o" aria-live="polite"></div>';
    row.parentNode.insertBefore(w,row.nextSibling);
    var inp=$('pq-hd-i'),cv=$('pq-hd-c'),out=$('pq-hd-o'),st={col:COL[0],ring:false,moons:1},raf=0,nm='';
    function upd(){nm=inp.value.trim();if(!nm){out.innerHTML='<p class="pq-hd-n">Just for fun. The real test takes about 3 minutes.</p>';st={col:COL[0],ring:false,moons:1};return;}
      var R=rng(hash(nm.toLowerCase())),s=[0,1,2,3,4].map(function(){return 25+Math.round(R()*70);}),d=dom(s);st={col:COL[d],ring:s[2]>=60,moons:Math.max(0,Math.min(4,Math.round(s[3]/25)))};
      out.innerHTML='<b>'+esc(nm)+'\'s preview planet: '+VIBE[d]+'</b><div class="pq-hd-b">'+s.map(function(v,i){return '<span><i style="width:'+v+'%;background:'+COL[i]+'"></i></span>';}).join('')+'</div><p class="pq-hd-n">Made from the letters of your name, just for fun. It is not your result. <a href="#" id="pq-hd-go">Take the real test →</a></p>';
      var go=$('pq-hd-go');if(go)go.onclick=function(e){e.preventDefault();try{handleStart();}catch(x){}};}
    inp.addEventListener('input',upd);upd();
    function loop(now){if(!$('pq-hd')){return;}if(vis('page-home')&&!document.hidden)drawPlanet(cv,st.col,now/1000,st);raf=requestAnimationFrame(loop);}
    if(reduced()||lite()){drawPlanet(cv,st.col,0,st);inp.addEventListener('input',function(){drawPlanet(cv,st.col,0,st);});}else raf=requestAnimationFrame(loop);
  }
  function marquee(){
    var d=$('pq-hd');if(!d||$('pq-mq'))return;var m=document.createElement('div');m.id='pq-mq';m.setAttribute('aria-label','Story archetypes');var chips=NAMES.map(function(n,i){return '<span style="--c:'+COL[i%5]+'">'+esc(n)+'</span>';}).join('');
    m.innerHTML='<small>12 STORY ARCHETYPES TO DISCOVER</small><div class="pq-mq-w"><div class="pq-mq-t">'+chips+chips+'</div></div>';d.parentNode.insertBefore(m,d.nextSibling);
  }
  function magnet(){
    if(!fine()||reduced())return;var bs=[$('hero-cta-btn'),$('hero-signin-btn')].filter(Boolean);if(!bs.length||bs[0].__mg)return;
    bs.forEach(function(b){b.__mg=1;b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);b.style.translate=(dx*.18)+'px '+(dy*.3)+'px';});b.addEventListener('mouseleave',function(){b.style.translate='';});});
  }
  var trail=null;
  function trailInit(){
    if(trail||!fine()||reduced())return;var cv=document.createElement('canvas');cv.id='pq-trail';document.body.appendChild(cv);var x=cv.getContext('2d'),P=[],last=0,raf=0;
    function rs(){cv.width=innerWidth;cv.height=innerHeight;}rs();addEventListener('resize',rs);
    addEventListener('mousemove',function(e){if(!vis('page-home')||lite())return;P.push({x:e.clientX,y:e.clientY,l:1,c:COL[(hash(String(Math.floor(e.clientX/90)))+Math.floor(e.clientY/90))%5]});if(P.length>40)P.shift();last=performance.now();if(!raf)raf=requestAnimationFrame(frame);});
    function frame(now){x.clearRect(0,0,cv.width,cv.height);x.globalCompositeOperation='lighter';for(var i=P.length-1;i>=0;i--){var p=P[i];p.l-=.035;if(p.l<=0){P.splice(i,1);continue;}var g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,16*p.l+3);g.addColorStop(0,p.c+'cc');g.addColorStop(1,'transparent');x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,16*p.l+3,0,6.283);x.fill();}
      if(P.length)raf=requestAnimationFrame(frame);else{raf=0;x.clearRect(0,0,cv.width,cv.height);}}
    trail=cv;
  }
  /* ======================================================= DASHBOARD */
  var RANKS=[['Wanderer',0],['Seeker',100],['Explorer',250],['Navigator',500],['Architect',900],['Sage',1500],['Luminary',2400]];
  var QUOTES=['You are not behind. You are on your own route.','Small honest steps beat big perfect plans.','Noticing yourself is already a kind of progress.','Rest is part of the work.','Your story is still being written.','Be curious about yourself, not harsh.','One good day at a time is enough.','Feelings pass. What you learn from them stays.','Show up gently. Show up anyway.','You can change slowly and still change.','Kindness to yourself counts too.','Today only needs one small win.','Know your pattern, then choose differently.','You are more than one score.'];
  function stats(){
    var ci=jl('pq_ci',{}),days=Object.keys(ci).length,dcn=+jl('pq_dcn',0)||0,jr=jl('pq_jr',[]).length,tests=Math.max(jl('pq_hist',[]).length,me()?1:0);
    var xp=tests*50+days*10+dcn*15+jr*5,ri=0;for(var i=0;i<RANKS.length;i++)if(xp>=RANKS[i][1])ri=i;
    var cur=RANKS[ri],nx=RANKS[ri+1]||null,pc=nx?Math.round((xp-cur[1])/(nx[1]-cur[1])*100):100;
    var s=0,d=new Date();if(!ci[dkey(d)])d.setDate(d.getDate()-1);while(ci[dkey(d)]){s++;d.setDate(d.getDate()-1);}
    return {ci:ci,days:days,dcn:dcn,jr:jr,xp:xp,rank:cur[0],next:nx?nx[0]:null,need:nx?nx[1]-xp:0,pc:pc,streak:s};
  }
  var MOODS=['😞','🙁','😐','🙂','🤩'];
  function spark(cv,ci){
    var x=cv.getContext('2d'),W=cv.width,H=cv.height,v=[],d=new Date();d.setDate(d.getDate()-13);for(var i=0;i<14;i++){v.push(ci[dkey(d)]||0);d.setDate(d.getDate()+1);}
    x.clearRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.1)';x.beginPath();x.moveTo(0,H-6);x.lineTo(W,H-6);x.stroke();
    var pts=v.map(function(m,i){return m?[6+i*(W-12)/13,H-8-(m-1)/4*(H-16)]:null;}),started=false;
    x.beginPath();x.strokeStyle='#22d3ee';x.lineWidth=2;pts.forEach(function(p){if(!p){started=false;return;}if(!started){x.moveTo(p[0],p[1]);started=true;}else x.lineTo(p[0],p[1]);});x.stroke();
    pts.forEach(function(p){if(!p)return;x.fillStyle='#fff';x.beginPath();x.arc(p[0],p[1],2.6,0,6.283);x.fill();});
  }
  var todayRaf=0;
  function todayCard(){
    var host=document.querySelector('#tab-overview .overview-stats');if(!host||!host.parentNode||$('pq-today'))return;
    var w=document.createElement('section');w.id='pq-today';w.className='pq-x-card';host.parentNode.insertBefore(w,host);
    function render(){
      var o=me(),S=stats(),tk=dkey(),name=(typeof US!=='undefined'&&US&&US.name)?String(US.name).split(' ')[0]:'there',hr=new Date().getHours(),g=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
      var ch=(window.pqV23&&o)?pqV23.challenge(o):null,done=ls('pq_dc')===tk,q=QUOTES[hash(tk)%QUOTES.length];
      w.innerHTML='<div class="pq-td"><div class="pq-td-l"><small>TODAY</small><h3>'+g+', '+esc(name)+'</h3><div class="pq-ci" id="pq-td-m">'+MOODS.map(function(e,i){return '<button type="button" data-m="'+(i+1)+'" class="'+(S.ci[tk]===i+1?'on':'')+'" aria-label="Mood '+(i+1)+' of 5">'+e+'</button>';}).join('')+'</div>'+
        (ch?'<p class="pq-td-c"><b>🎯 '+(done?'Challenge done':'Challenge')+':</b> '+esc(ch.t)+'</p>':'')+'<p class="pq-td-q">“'+esc(q)+'”</p></div><div class="pq-td-r"><canvas id="pq-td-p" width="200" height="200" aria-label="Your planet grows with your streak" role="img"></canvas><div class="pq-td-s"><span><b>'+S.streak+'</b> day check-in streak</span><span><b>'+S.days+'</b> check-ins</span></div></div></div>'+
        '<div class="pq-xpb"><div class="pq-xpb-h"><b>'+S.rank+'</b><span>'+S.xp+' journey points'+(S.next?' · '+S.need+' to '+S.next:' · top rank')+'</span></div><div class="pq-xpb-b" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+S.pc+'"><i style="width:'+S.pc+'%"></i></div><small>Journey points come from tests, daily check-ins, challenges and journal entries.</small></div>'+
        '<div class="pq-sp"><small>Your mood, last 14 days</small><canvas id="pq-td-sp" width="560" height="70" aria-hidden="true"></canvas></div>';
      [].forEach.call(w.querySelectorAll('#pq-td-m button'),function(b){b.onclick=function(){var c=jl('pq_ci',{});c[tk]=+b.dataset.m;ls('pq_ci',JSON.stringify(c));window.dispatchEvent(new Event('pq-ci'));};});
      spark($('pq-td-sp'),S.ci);
      var cdays=S.days+S.dcn,d=o?dom(o.s):0,cvp=$('pq-td-p'),st={ring:cdays>=15,moons:Math.min(5,Math.floor(cdays/5))};
      cancelAnimationFrame(todayRaf);(function lp(now){var c=$('pq-td-p');if(!c)return;if(vis('pd')&&!document.hidden)drawPlanet(c,COL[d],now/1000,st);if(reduced()||lite()){drawPlanet(c,COL[d],0,st);return;}todayRaf=requestAnimationFrame(lp);})(performance.now());
    }
    window.addEventListener('pq-ci',function(){if($('pq-today'))render();});
    render();
  }
  function heat(){
    var t=$('pq-today');if(!t||$('pq-hm')||!t.parentNode)return;
    var w=document.createElement('section');w.id='pq-hm';w.className='pq-x-card';t.parentNode.insertBefore(w,t.nextSibling);
    function render(){
      var ci=jl('pq_ci',{}),weeks=17,end=new Date(),dow=(end.getDay()+6)%7,start=new Date(end.getFullYear(),end.getMonth(),end.getDate()-dow-(weeks-1)*7),cells='',n=0,sum=0,MC=['rgba(255,255,255,.07)','#4c4a7a','#6b6bb5','#a78bfa','#fcd34d','#fb923c'];
      for(var wk=0;wk<weeks;wk++){cells+='<div class="pq-hm-c">';for(var d=0;d<7;d++){var dt=new Date(start.getFullYear(),start.getMonth(),start.getDate()+wk*7+d),k=dkey(dt),m=ci[k]||0;if(dt>end){cells+='<i class="f"></i>';continue;}if(m){n++;sum+=m;}cells+='<i style="background:'+MC[m]+'" title="'+dt.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+(m?' · mood '+m+'/5':' · no check-in')+'"></i>';}cells+='</div>';}
      w.innerHTML='<h3>🗓️ Your mood calendar</h3><div class="pq-hm-g" role="img" aria-label="Mood calendar for the last '+weeks+' weeks. '+n+' check-ins.">'+cells+'</div><div class="pq-hm-l"><span>Rough</span>'+MC.slice(1).map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'<span>Great</span></div><p class="pq-x-s">'+(n?n+' check-ins, average mood '+(sum/n).toFixed(1)+' / 5.':'Check in each day and your calendar fills with colour.')+'</p>';
    }
    window.addEventListener('pq-ci',function(){if($('pq-hm'))render();});render();
  }
  var cu=false;
  function countUp(){
    var v=vis('pd');if(!v){cu=false;return;}if(cu||reduced())return;var els=[].slice.call(document.querySelectorAll('#tab-overview .ov-val'));if(!els.length)return;cu=true;
    els.forEach(function(e){var txt=e.textContent.trim();if(!/^\d{1,5}$/.test(txt))return;var to=+txt;if(!to)return;var t0=performance.now();(function f(now){var k=Math.min(1,(now-t0)/900);e.textContent=String(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f);else e.textContent=txt;})(t0);});
  }
  function tick(){
    if(vis('page-home')){greet();demo();marquee();magnet();trailInit();}tod();
    if(vis('pd')){todayCard();heat();}countUp();
  }
  function init(){setInterval(tick,1200);tick();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.pqV24={tick:tick};
})();
