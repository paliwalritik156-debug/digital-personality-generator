/* PersonaIQ v6: result reveal, level/XP, mini 3D profile, Cmd+K palette, skeleton + celebrations. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EM = {Visionary:'🔮',Guardian:'🛡️',Diplomat:'🤝',Architect:'🏛️',Explorer:'🧭',Commander:'⚡',Empath:'💖',Analyst:'🔬',Mediator:'🌿',Maverick:'🎭',Individual:'✨'};
  var COL = [0x8B5CF6,0x06B6D4,0xEC4899,0xF59E0B,0x34D399];
  var TRN = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
  function confetti(){try{if(!reduce&&window.launchConfetti)launchConfetti();}catch(e){}}
  function sc(r,k){var s=r&&r.scores&&r.scores[k];if(s&&typeof s==='object')s=s.score!=null?s.score:s.value;return Math.max(0,Math.min(100,+s||0));}
  function tname(r){return String(r.personalityType||'Individual').replace(/^The\s+/i,'');}
  function emoji(n){for(var k in EM)if(n.indexOf(k)>-1)return EM[k];return '✨';}

  /* ---- 1. result reveal ---- */
  function reveal(){
    var r=window.RC; try{if(!r&&typeof RC!=='undefined')r=RC;}catch(e){}
    if(!r||!r.personalityType||reduce)return;
    var key='pq_rv_'+(r.sessionId||r.personalityType); if(ls(key))return; ls(key,'1');
    var n=tname(r), ov=el('div','pq-reveal'); ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','Your personality type'); ov.tabIndex=-1;
    var a=el('div','pq-rv-k','YOU ARE'), b=el('div','pq-rv-em',emoji(n)), c=el('div','pq-rv-n','The '+n), d=el('div','pq-rv-s','Tap anywhere to see your full result');
    ov.appendChild(a);ov.appendChild(b);ov.appendChild(c);ov.appendChild(d);
    document.body.appendChild(ov); ov.focus();
    requestAnimationFrame(function(){ov.classList.add('on');}); setTimeout(confetti,500);
    var done=false; function close(){if(done)return;done=true;ov.classList.remove('on');setTimeout(function(){ov.remove();},500);}
    ov.addEventListener('click',close); ov.addEventListener('keydown',function(e){if(e.key==='Escape'||e.key==='Enter')close();});
    setTimeout(close,3800);
  }
  var _pri=window.playResultIntro;
  if(typeof _pri==='function'&&!_pri.__v6){window.playResultIntro=function(){var x=_pri.apply(this,arguments);setTimeout(reveal,250);return x;};window.playResultIntro.__v6=1;}

  /* ---- 7. level / XP (derived from tests + streak; nothing stored on the server) ---- */
  function xpCard(h){
    var host=document.getElementById('pq-id'); if(!host)return;
    var old=document.getElementById('pq-xp'); if(old)old.remove();
    var streak=0,best=0; try{streak=(US&&US.currentStreak)||0;best=(US&&US.longestStreak)||0;}catch(e){}
    var xp=h.length*100+Math.max(streak,best)*25, lvl=Math.floor(Math.sqrt(xp/60))+1, lo=60*Math.pow(lvl-1,2), hi=60*Math.pow(lvl,2), pct=Math.round((xp-lo)/(hi-lo)*100);
    var card=el('section','pq-xp'); card.id='pq-xp';
    var badge=el('div','pq-xp-lv'); badge.appendChild(el('small','','LEVEL')); badge.appendChild(el('b','',String(lvl)));
    var mid=el('div','pq-xp-mid'); var top=el('div','pq-xp-top'); top.appendChild(el('b','','Personality explorer')); top.appendChild(el('span','',xp+' XP · '+(hi-xp)+' to level '+(lvl+1)));
    var bar=el('div','pq-xp-bar'); bar.setAttribute('role','progressbar'); bar.setAttribute('aria-valuenow',String(pct)); bar.setAttribute('aria-valuemin','0'); bar.setAttribute('aria-valuemax','100'); var f=el('i'); f.style.width=pct+'%'; bar.appendChild(f);
    mid.appendChild(top);mid.appendChild(bar);mid.appendChild(el('p','','Each test is worth 100 XP and each streak day 25 XP.'));
    var fl=el('div','pq-xp-fire'); fl.appendChild(el('span','','🔥')); fl.appendChild(el('b','',String(streak))); fl.appendChild(el('small','',streak===1?'day streak':'day streak'));
    card.appendChild(badge);card.appendChild(mid);card.appendChild(fl);
    host.parentNode.insertBefore(card,host.nextSibling);
    var last=+(ls('pq_lvl')||0); if(last&&lvl>last){confetti();if(window.toast)toast('Level up! You are now level '+lvl+' 🎉');} ls('pq_lvl',String(lvl));
  }

  /* ---- 6. mini 3D profile in the identity card ---- */
  function mini3d(h){
    var slot=document.querySelector('#pq-id .pq-id-radar'); if(!slot||!h[0]||!window.THREE||slot.querySelector('.pq-mini3d'))return;
    var svg=slot.querySelector('svg'); var wrap=el('div','pq-mini3d'); wrap.style.display='none';
    var cv=document.createElement('canvas'); cv.setAttribute('aria-hidden','true'); wrap.appendChild(cv); slot.appendChild(wrap);
    var tg=el('button','pq-tg3','View in 3D'); tg.type='button'; tg.setAttribute('aria-pressed','false'); slot.appendChild(tg);
    var R=null,on=false,raf=0,boot=false,drawFn=null;
    function frame(now){ raf=0; if(!on||!document.body.contains(wrap))return; if(drawFn)drawFn(now); raf=requestAnimationFrame(frame); }
    function build(){
      boot=true; try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){tg.remove();if(svg)svg.style.display='';wrap.remove();on=false;return;}
      R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
      var s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,100);cam.position.z=11;
      var N=2600,pos=new Float32Array(N*3),col=new Float32Array(N*3),sc5=TRN.map(function(k){return sc(h[0],k)/100;});
      var dirs=TRN.map(function(_,i){var a=-Math.PI/2+i*Math.PI*2/5;return new THREE.Vector3(Math.cos(a),Math.sin(a),(i%2?.35:-.35)).normalize();});
      for(var i=0;i<N;i++){var y=1-i/(N-1)*2,rr=Math.sqrt(1-y*y),th=Math.PI*(1+Math.sqrt(5))*i,v=new THREE.Vector3(Math.cos(th)*rr,y,Math.sin(th)*rr),rad=2.3,best=0,bd=-2;
        dirs.forEach(function(d,k){var dt=v.dot(d);rad+=3.1*sc5[k]*Math.pow(Math.max(0,dt),3);if(dt>bd){bd=dt;best=k;}});
        pos[i*3]=v.x*rad;pos[i*3+1]=v.y*rad;pos[i*3+2]=v.z*rad;var c=new THREE.Color(COL[best]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
      var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
      var pts=new THREE.Points(g,new THREE.PointsMaterial({size:.09,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));s.add(pts);
      var mx=0;wrap.addEventListener('mousemove',function(e){var b=wrap.getBoundingClientRect();mx=((e.clientX-b.left)/b.width-.5)*1.2;},{passive:true});
      function size(){var w=wrap.clientWidth||240,hh=wrap.clientHeight||240;R.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix();}
      addEventListener('resize',size);
      var t0=performance.now();
      drawFn=function(now){ var t=(now-t0)/1000; pts.rotation.y=t*.35+mx; pts.rotation.x=Math.sin(t*.4)*.2; R.render(s,cam); };
      size();
    }
    tg.onclick=function(){
      on=!on; tg.setAttribute('aria-pressed',String(on)); tg.textContent=on?'View radar':'View in 3D';
      if(svg)svg.style.display=on?'none':''; wrap.style.display=on?'block':'none';
      if(on){ if(!boot)build(); if(on&&!raf)raf=requestAnimationFrame(frame); }
    };
  }

  /* ---- 10. skeleton while the dashboard loads ---- */
  function skeleton(){
    if(!document.querySelector('.overview-stats')||document.getElementById('pq-id')||document.getElementById('pq-skel'))return;
    var s=el('div','pq-skel'); s.id='pq-skel'; s.setAttribute('aria-hidden','true'); s.innerHTML='<i></i><i></i><i></i>';
    var h=document.querySelector('.overview-stats'); h.parentNode.insertBefore(s,h.nextSibling);
    var n=0,iv=setInterval(function(){ if(document.getElementById('pq-id')||++n>40){clearInterval(iv);s.remove();} },200);
  }

  /* ---- 9. Cmd/Ctrl+K palette ---- */
  function nav(tab){ return function(){ var it=document.querySelector('.nav-item[onclick*="\''+tab+'\'"]'); if(it&&window.switchTab)switchTab(tab,it); }; }
  function loggedIn(){ try{return !!TK;}catch(e){return false;} }
  function items(){
    var a=[];
    if(loggedIn()){
      a.push(['⬡','Overview',nav('overview')],['🧠','AI Insights',nav('insights')],['📈','History',nav('history')],['👤','Profile',nav('profile')],['💞','Compatibility',nav('compatibility')]);
      a.push(['⚡','Take a new assessment',function(){loadQuiz();}]);
      a.push(['🤖','Open Chat Twin',function(){if(window.openChat)openChat();}]);
      a.push(['📱','Create story poster',function(){if(window.pqPoster){try{if(window.__pqHistP)window.__pqHistP.then(function(h){if(h[0]){window.RC=Object.assign({},h[0],{dominantTrait:(h[0].dominantTraits||[])[0]});pqPoster(true);}});}catch(e){}}}]);
    } else {
      a.push(['⚡','Start free analysis',function(){if(window.handleStart)handleStart();}],['🏠','Go to home',function(){if(window.showPage)showPage('page-home');}]);
    }
    a.push(['🌗','Toggle light / dark theme',function(){if(window.toggleDarkLight)toggleDarkLight();}]);
    if(loggedIn())a.push(['🚪','Log out',function(){if(window.doLogout)doLogout();}]);
    return a;
  }
  var pal=null;
  function openPal(){
    if(pal){closePal();return;}
    var prev=document.activeElement, all=items(), sel=0, shown=all;
    pal=el('div','pq-pal'); var box=el('div','pq-pal-box'); box.setAttribute('role','dialog'); box.setAttribute('aria-label','Command palette');
    var inp=el('input'); inp.type='text'; inp.placeholder='Type a command…'; inp.setAttribute('aria-label','Search commands'); inp.autocomplete='off';
    var list=el('div','pq-pal-list'); list.setAttribute('role','listbox'); box.appendChild(inp); box.appendChild(list); box.appendChild(el('div','pq-pal-f','↑ ↓ to move · Enter to run · Esc to close')); pal.appendChild(box); document.body.appendChild(pal);
    function draw(){ list.innerHTML=''; shown.forEach(function(it,i){ var r=el('button','pq-pal-it'+(i===sel?' on':'')); r.type='button'; r.setAttribute('role','option'); r.setAttribute('aria-selected',String(i===sel)); r.appendChild(el('span','',it[0])); r.appendChild(el('b','',it[1])); r.onclick=function(){run(it);}; r.onmouseenter=function(){sel=i;draw();}; list.appendChild(r); }); if(!shown.length)list.appendChild(el('div','pq-pal-e','No matching command')); }
    function run(it){ closePal(); setTimeout(it[2],60); }
    inp.addEventListener('input',function(){ var q=inp.value.trim().toLowerCase(); shown=all.filter(function(it){return it[1].toLowerCase().indexOf(q)>-1;}); sel=0; draw(); });
    inp.addEventListener('keydown',function(e){ if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(shown.length-1,sel+1);draw();} else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw();} else if(e.key==='Enter'&&shown[sel]){e.preventDefault();run(shown[sel]);} });
    pal.addEventListener('mousedown',function(e){ if(e.target===pal)closePal(); });
    pal._prev=prev; draw(); inp.focus();
  }
  function closePal(){ if(!pal)return; var p=pal._prev; pal.remove(); pal=null; try{p&&p.focus&&p.focus();}catch(e){} }
  document.addEventListener('keydown',function(e){ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();} else if(e.key==='Escape'&&pal){closePal();} });
  function hint(){
    if(document.getElementById('pq-kbd')||matchMedia('(hover: none)').matches)return;
    var b=el('button','pq-kbd',/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K'); b.id='pq-kbd'; b.type='button'; b.setAttribute('aria-label','Open command palette'); b.onclick=openPal; document.body.appendChild(b);
  }

  /* ---- boot: watch the dashboard ---- */
  function tick(){
    skeleton();
    if(document.getElementById('pq-id')&&!document.getElementById('pq-xp')&&window.__pqHistP){ window.__pqHistP.then(function(h){ xpCard(h); mini3d(h); }); }
    else if(document.getElementById('pq-id')&&document.getElementById('pq-id').querySelector('.pq-id-radar')&&!document.querySelector('.pq-mini3d')&&window.__pqHistP){ window.__pqHistP.then(mini3d); }
  }
  function boot(){ hint(); setInterval(tick,700); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
