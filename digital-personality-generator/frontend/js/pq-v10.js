/* PersonaIQ v10: slider playground, product demo, kinetic headline + reveals, recap, accent themes. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function $(id){return document.getElementById(id);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'];

  /* ---------- types (same rules as the scoring engine, first match wins) ---------- */
  var TYPES=[
    ['🔮','Visionary','You see what could be, and bring people along.',function(v){return v[0]>=70&&v[2]>=60;}],
    ['🛡️','Guardian','Steady, loyal and the one people rely on.',function(v){return v[1]>=70&&v[3]>=65;}],
    ['🤝','Diplomat','You make every room feel easier to be in.',function(v){return v[3]>=70&&v[2]>=60;}],
    ['🏛️','Architect','You turn big ideas into systems that work.',function(v){return v[1]>=70&&v[0]>=65;}],
    ['🧭','Explorer','Curious first, careful second.',function(v){return v[0]>=75&&v[1]<55;}],
    ['⚡','Commander','Energy, drive and a plan to match.',function(v){return v[2]>=75&&v[1]>=65;}],
    ['💖','Empath','You feel deeply and care even more.',function(v){return v[3]>=75&&v[4]>=55;}],
    ['🔬','Analyst','Quiet focus. Sharp thinking.',function(v){return v[1]>=75&&v[2]<45;}],
    ['🌿','Mediator','Calm, fair and hard to rattle.',function(v){return v[3]>=65&&v[4]<45;}],
    ['🎭','Maverick','You question the rules and write your own.',function(v){return v[0]>=70&&v[3]<45;}]
  ];
  function typeOf(v){for(var i=0;i<TYPES.length;i++)if(TYPES[i][3](v))return TYPES[i];return ['✨','Individual','A mix that is entirely your own.',null];}

  /* ---------- 1. slider playground ---------- */
  function playground(){
    if($('pq-play'))return;var anchor=$('pq-story')||$('pq-prev');if(!anchor)return;
    var sec=el('section','pq-play');sec.id='pq-play';
    var vals=[70,55,60,50,40];
    sec.innerHTML='<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">Try it</span><h2>Move the sliders. <span class="pq-grad">Meet your type.</span></h2><p>This is how the five traits decide a personality type. Drag and watch it change.</p></div>'+
      '<div class="pq-play-grid"><div class="pq-sl"></div><div class="pq-pcard"><div class="pq-pem" aria-hidden="true"></div><h3 class="pq-pname" aria-live="polite"></h3><p class="pq-pdesc"></p><div class="pq-prad"></div><small>For fun only. The real test uses 25 questions.</small></div></div></div>';
    anchor.parentNode.insertBefore(sec,anchor);
    var box=sec.querySelector('.pq-sl'),rad=sec.querySelector('.pq-prad'),em=sec.querySelector('.pq-pem'),nm=sec.querySelector('.pq-pname'),ds=sec.querySelector('.pq-pdesc');
    var cols=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'],outs=[];
    TN.forEach(function(n,i){var row=el('label','pq-slr');var top=el('div','pq-slt');top.appendChild(el('span','',n));var o=el('b','',String(vals[i]));outs.push(o);top.appendChild(o);var r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.value=vals[i];r.setAttribute('aria-label',n);r.style.setProperty('--c',cols[i]);r.style.setProperty('--p',vals[i]+'%');
      r.addEventListener('input',function(){vals[i]=+r.value;o.textContent=r.value;r.style.setProperty('--p',r.value+'%');draw();});row.appendChild(top);row.appendChild(r);box.appendChild(row);});
    var last='';
    function draw(){var t=typeOf(vals);rad.innerHTML=window.pqRadar?pqRadar(vals,'Radar chart of the slider values'):'';var key=t[1];if(key!==last){last=key;em.textContent=t[0];nm.textContent='The '+t[1];ds.textContent=t[2];em.classList.remove('pop');void em.offsetWidth;em.classList.add('pop');if(window.pqOrb)try{pqOrb.pulse(2);}catch(e){}}}
    draw();
  }

  /* ---------- 2. auto-play product demo ---------- */
  function demo(){
    if($('pq-demo'))return;var anchor=$('pq-types');if(!anchor)return;
    var sec=el('section','pq-demo');sec.id='pq-demo';
    sec.innerHTML='<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">See it in action</span><h2>Your dashboard, <span class="pq-grad">after one test</span></h2><p>A looping preview with sample data. Nothing here is a real user.</p></div>'+
      '<div class="pq-mock" aria-hidden="true"><div class="pq-mock-bar"><i></i><i></i><i></i><span>personaiq / dashboard</span></div>'+
      '<div class="pq-mock-body"><div class="pq-mock-side"><b>⬡</b><b>🧠</b><b>📈</b><b>👤</b></div>'+
      '<div class="pq-mock-main"><div class="pq-mock-hi"></div><div class="pq-mock-id"><div class="pq-mock-l"><small>YOUR LATEST TYPE</small><h4>🧭 The Explorer</h4>'+
      ['Openness|88','Conscientiousness|52','Extraversion|71','Agreeableness|64','Neuroticism|33'].map(function(x,i){var p=x.split('|');return '<div class="mrow"><span>'+p[0]+'</span><i><u data-w="'+p[1]+'"></u></i><b>'+p[1]+'</b></div>';}).join('')+
      '<button class="pq-mock-btn" tabindex="-1">View full result</button></div><div class="pq-mock-r"></div></div>'+
      '<div class="pq-mock-ins"><span>🧬 Digital twin ready</span><span>🎬 Life trailer ready</span><span>🔥 3 day streak</span></div></div></div><div class="pq-cur"></div></div></div>';
    anchor.parentNode.insertBefore(sec,anchor);
    var mock=sec.querySelector('.pq-mock'),hi=sec.querySelector('.pq-mock-hi'),rr=sec.querySelector('.pq-mock-r');
    rr.innerHTML=window.pqRadar?pqRadar([88,52,71,64,33],'Sample radar'):'';
    var timers=[],playing=false;
    function later(f,ms){timers.push(setTimeout(f,ms));}
    function run(){
      if(!playing)return;mock.classList.remove('go','click','ins');hi.textContent='';
      sec.querySelectorAll('.pq-mock-l u').forEach(function(u){u.style.width='0';});
      var msg='Good evening, Sample User 👋',k=0;
      later(function(){mock.classList.add('go');sec.querySelectorAll('.pq-mock-l u').forEach(function(u){u.style.width=u.dataset.w+'%';});},500);
      (function ty(){if(!playing)return;hi.textContent=msg.slice(0,k++);if(k<=msg.length)timers.push(setTimeout(ty,45));})();
      later(function(){mock.classList.add('ins');},2600);
      later(function(){mock.classList.add('click');},4200);
      later(function(){mock.classList.remove('click');},4900);
      later(run,7800);
    }
    function stop(){playing=false;timers.forEach(clearTimeout);timers=[];}
    if(reduce){mock.classList.add('go','ins');sec.querySelectorAll('.pq-mock-l u').forEach(function(u){u.style.width=u.dataset.w+'%';});hi.textContent='Good evening, Sample User 👋';return;}
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){if(es[0].isIntersecting){if(!playing){playing=true;run();}}else stop();},{threshold:.35}).observe(mock);
  }

  /* ---------- 3. kinetic headline + section reveals ---------- */
  function kinetic(){
    var h1=document.querySelector('#page-home > section h1');if(!h1||h1.dataset.kin||reduce)return;h1.dataset.kin=1;h1.classList.add('pq-kin');
  }
  function reveals(){
    if(reduce||!('IntersectionObserver' in window))return;
    var secs=document.querySelectorAll('#page-home > section:not(:first-of-type):not(.pq-rvl)');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08});
    secs.forEach(function(s){if(s.getBoundingClientRect().top<innerHeight*.9){return;}s.classList.add('pq-rvl');io.observe(s);});
    setTimeout(function(){document.querySelectorAll('.pq-rvl:not(.in)').forEach(function(s){var r=s.getBoundingClientRect();if(r.top<innerHeight)s.classList.add('in');});},3000);
  }

  /* ---------- 6. accent themes (dark mode) ---------- */
  var THEMES={violet:'Violet',ocean:'Ocean',sunset:'Sunset',mint:'Mint'};
  function applyTheme(t){if(!THEMES[t])t='violet';if(t==='violet')document.documentElement.removeAttribute('data-pq-theme');else document.documentElement.setAttribute('data-pq-theme',t);ls('pq_theme',t);document.querySelectorAll('.pq-th button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.t===t));});}
  applyTheme(ls('pq_theme')||'violet');
  function themePicker(){
    var host=$('pq-xp');if(!host||host.querySelector('.pq-th'))return;
    var w=el('div','pq-th');w.setAttribute('role','group');w.setAttribute('aria-label','Accent colour');
    Object.keys(THEMES).forEach(function(k){var b=el('button','pq-th-'+k);b.type='button';b.dataset.t=k;b.title=THEMES[k];b.setAttribute('aria-label',THEMES[k]+' accent');b.setAttribute('aria-pressed',String((ls('pq_theme')||'violet')===k));b.onclick=function(){applyTheme(k);};w.appendChild(b);});
    var mid=host.querySelector('.pq-xp-mid');(mid||host).appendChild(w);
  }

  /* ---------- 5. Wrapped-style recap ---------- */
  function recapSlides(h){
    var s=[],n=h.length,first=h[n-1],lastR=h[0];
    function sc(r,k){var x=r&&r.scores&&r.scores[k];if(x&&typeof x==='object')x=x.score!=null?x.score:x.value;return Math.max(0,Math.min(100,Math.round(+x||0)));}
    function tn(r){return String(r.personalityType||'Individual').replace(/^The\s+/i,'');}
    s.push(['YOUR RECAP','You took '+n+(n===1?' test':' tests')+' with PersonaIQ','Here is what your answers say about you.']);
    var avg=TRN.map(function(k){return h.reduce(function(a,r){return a+sc(r,k);},0)/n;}),top=avg.indexOf(Math.max.apply(null,avg));
    s.push(['YOUR STRONGEST TRAIT',TN[top]+' · '+Math.round(avg[top]),n>1?'Averaged across all your results.':'From your latest result.']);
    s.push(['YOUR TYPE','The '+tn(lastR),'Your latest result.']);
    if(n>1){var d=TRN.map(function(k){return sc(lastR,k)-sc(first,k);}),bi=0;d.forEach(function(x,i){if(Math.abs(x)>Math.abs(d[bi]))bi=i;});
      s.push(['WHAT CHANGED',d[bi]===0?'You are remarkably consistent':TN[bi]+(d[bi]>0?' rose by ':' dropped by ')+Math.abs(d[bi])+' points','Compared with your first test.']);
      if(tn(first)!==tn(lastR))s.push(['YOUR TYPE MOVED','The '+tn(first)+' → The '+tn(lastR),'People change. That is normal.']);}
    var streak=0;try{streak=(US&&(US.longestStreak||US.currentStreak))||0;}catch(e){}
    if(streak)s.push(['YOUR STREAK',streak+(streak===1?' day':' days'),'Longest streak so far.']);
    s.push(['THAT IS A WRAP','Keep exploring','Take the test again in a few weeks and watch your traits move.']);
    return s;
  }
  function recap(h){
    if(!h||!h.length)return;var slides=recapSlides(h),idx=0,timer=0,done=false;
    var ov=el('div','pq-stories');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Your recap');
    var x=el('button','pq-st-x','✕');x.type='button';x.setAttribute('aria-label','Close recap');
    var prog=el('div','pq-st-prog');slides.forEach(function(){var i=el('i');i.appendChild(el('u'));prog.appendChild(i);});
    var body=el('div','pq-st-body'),l=el('button','pq-st-tap l'),r=el('button','pq-st-tap r');l.type=r.type='button';l.setAttribute('aria-label','Previous');r.setAttribute('aria-label','Next');
    ov.appendChild(x);ov.appendChild(prog);ov.appendChild(body);ov.appendChild(l);ov.appendChild(r);document.body.appendChild(ov);document.body.style.overflow='hidden';
    function shut(){if(done)return;done=true;clearTimeout(timer);ov.remove();document.body.style.overflow='';document.removeEventListener('keydown',key);}
    function key(e){if(e.key==='Escape')shut();if(e.key==='ArrowRight')go(idx+1);if(e.key==='ArrowLeft')go(idx-1);}
    document.addEventListener('keydown',key);x.onclick=shut;l.onclick=function(){go(idx-1);};r.onclick=function(){go(idx+1);};
    function go(i){if(done)return;clearTimeout(timer);if(i<0)i=0;if(i>=slides.length){shut();return;}idx=i;var s=slides[i];body.innerHTML='';body.appendChild(el('span','k',s[0]));body.appendChild(el('h3','',s[1]));body.appendChild(el('p','',s[2]));
      prog.querySelectorAll('i').forEach(function(b,k){b.className=k<i?'done':(k===i?'cur':'');var u=b.firstChild;u.style.animation='none';if(k===i){void u.offsetWidth;u.style.animation=reduce?'none':'pqst 5s linear forwards';}});
      if(!reduce)timer=setTimeout(function(){go(i+1);},5000);if(i===slides.length-1&&window.launchConfetti&&!reduce)try{launchConfetti();}catch(e){}}
    go(0);
  }
  function recapBtn(){
    var act=document.querySelector('#pq-id .pq-id-act');if(!act||act.querySelector('.pq-recap'))return;
    var b=el('button','pq-btn pq-recap','✨ Recap');b.type='button';b.onclick=function(){(window.__pqHistP||Promise.resolve([])).then(recap);};act.appendChild(b);
  }
  // palette entries for themes
  document.addEventListener('keydown',function(){},true);

  function boot(){kinetic();playground();demo();if($('pq-demo')&&!window.__pqRv){window.__pqRv=1;reveals();}themePicker();recapBtn();}
  var n=0;(function w(){boot();if(++n<40)setTimeout(w,1000);})();
  document.addEventListener('DOMContentLoaded',boot);
})();
