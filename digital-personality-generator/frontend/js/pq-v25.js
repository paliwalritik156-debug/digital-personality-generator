/* PersonaIQ v25 (v35): premium layer. custom cursor ring, smooth inertia scroll, aurora shader background,
   tilt/mouse parallax, gradient-border spotlight cards, bento dashboard, 3D coverflow archetypes,
   pinned scroll story, glass orb on the dashboard hero, optional UI sounds. Respects Lite mode and reduced motion. */
(function(){
  var COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function vis(id){var e=$(id);return e&&!e.classList.contains('hidden');}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function fine(){try{return matchMedia('(pointer:fine)').matches;}catch(e){return false;}}
  function reduced(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}}
  function lite(){return document.body.classList.contains('pq-lite');}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function sm(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);}
  /* ================= custom cursor ring ================= */
  function cursor(){
    if(!fine()||reduced()||$('pq-cur'))return;
    var r=document.createElement('div');r.id='pq-cur';var d=document.createElement('div');d.id='pq-cur-d';document.body.appendChild(r);document.body.appendChild(d);
    var x=-100,y=-100,rx=-100,ry=-100,on=false,raf=0;
    addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;d.style.transform='translate('+x+'px,'+y+'px)';if(!on){on=true;r.style.opacity=1;d.style.opacity=1;}var t=e.target&&e.target.closest?e.target.closest('a,button,[role=button],input,textarea,label,.pq-tilt,.pq-cf-c'):null;r.classList.toggle('h',!!t);if(!raf)raf=requestAnimationFrame(loop);},{passive:true});
    document.addEventListener('mouseleave',function(){r.style.opacity=0;d.style.opacity=0;on=false;});
    addEventListener('mousedown',function(){r.classList.add('d');});addEventListener('mouseup',function(){r.classList.remove('d');});
    function loop(){rx+=(x-rx)*.18;ry+=(y-ry)*.18;r.style.transform='translate('+rx+'px,'+ry+'px)';if(Math.abs(x-rx)>.3||Math.abs(y-ry)>.3)raf=requestAnimationFrame(loop);else raf=0;}
    document.documentElement.classList.add('pq-has-cur');
  }
  /* ================= smooth inertia scroll ================= */
  function smooth(){
    if(!fine()||reduced()||window.__pqSm)return;window.__pqSm=1;
    var target=0,cur=0,raf=0,own=false;
    function maxY(){return Math.max(0,document.documentElement.scrollHeight-innerHeight);}
    function scrollable(el){while(el&&el!==document.body&&el!==document.documentElement){var cs=getComputedStyle(el);if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&el.scrollHeight>el.clientHeight+1)return true;if(el.getAttribute&&(el.getAttribute('role')==='dialog'))return true;el=el.parentNode;}return false;}
    function locked(){return getComputedStyle(document.body).overflow==='hidden'||getComputedStyle(document.documentElement).overflow==='hidden';}
    function step(){cur+=(target-cur)*.11;if(Math.abs(target-cur)<.4)cur=target;own=true;window.scrollTo({top:cur,left:0,behavior:'instant'});if(cur!==target)raf=requestAnimationFrame(step);else{raf=0;setTimeout(function(){own=false;},60);}}
    addEventListener('wheel',function(e){if(lite()||e.ctrlKey||e.shiftKey||e.defaultPrevented||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(scrollable(e.target)||locked())return;
      if(!raf){cur=target=window.scrollY;}e.preventDefault();target=clamp(target+e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?innerHeight:1)*.9,0,maxY());if(!raf)raf=requestAnimationFrame(step);},{passive:false});
    addEventListener('scroll',function(){if(!own&&!raf){cur=target=window.scrollY;}},{passive:true});
    cur=target=window.scrollY;
  }
  /* ================= aurora shader background ================= */
  function aurora(){
    if($('pq-aur')||reduced())return;var cv=document.createElement('canvas');cv.id='pq-aur';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
    var gl=cv.getContext('webgl',{antialias:false,alpha:true,powerPreference:'low-power'});if(!gl){cv.remove();return;}
    var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
    fs='precision mediump float;uniform vec2 R;uniform float T;uniform vec2 M;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}void main(){vec2 uv=gl_FragCoord.xy/R;vec2 q=uv*vec2(R.x/R.y,1.)*1.6;float t=T*.05;float f=fbm(q+vec2(t,-t)+fbm(q*1.3-t+M*.3));float g=fbm(q*1.1+vec2(-t,t*.7)+f);vec3 c=mix(vec3(.18,.08,.45),vec3(.02,.55,.7),smoothstep(.25,.75,f));c=mix(c,vec3(.8,.15,.5),smoothstep(.45,.9,g)*.55);float band=smoothstep(.0,.55,uv.y)*smoothstep(1.,.35,uv.y);float a=pow(f*g*2.2,1.6)*band;gl_FragColor=vec4(c*a,a*.9);}';
    function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return;}
    gl.useProgram(pr);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    var uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T'),uM=gl.getUniformLocation(pr,'M'),mx=0,my=0,last=0,raf=0;
    function rs(){var s=.4;cv.width=Math.max(2,Math.round(innerWidth*s));cv.height=Math.max(2,Math.round(innerHeight*s));gl.viewport(0,0,cv.width,cv.height);}rs();addEventListener('resize',rs);
    addEventListener('mousemove',function(e){mx=e.clientX/innerWidth-.5;my=.5-e.clientY/innerHeight;},{passive:true});
    function frame(now){raf=requestAnimationFrame(frame);var show=!document.hidden&&!lite()&&(vis('page-home')||vis('pd'));cv.style.display=show?'block':'none';if(!show||now-last<42)return;last=now;gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,now/1000);gl.uniform2f(uM,mx,my);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    raf=requestAnimationFrame(frame);
  }
  /* ================= parallax (mouse + device tilt) ================= */
  function parallax(){
    if(window.__pqPx||reduced())return;window.__pqPx=1;var root=document.documentElement,tx=0,ty=0,cx=0,cy=0,raf=0;
    function set(x,y){tx=x;ty=y;if(!raf)raf=requestAnimationFrame(loop);}
    function loop(){cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;root.style.setProperty('--px',cx.toFixed(3));root.style.setProperty('--py',cy.toFixed(3));if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)raf=requestAnimationFrame(loop);else raf=0;}
    if(fine())addEventListener('mousemove',function(e){set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5);},{passive:true});
    function ori(e){if(e.gamma==null)return;set(clamp(e.gamma/35,-.5,.5),clamp((e.beta-45)/60,-.5,.5));}
    function enable(){addEventListener('deviceorientation',ori,true);}
    if(!fine()&&window.DeviceOrientationEvent){
      if(typeof DeviceOrientationEvent.requestPermission==='function'){addEventListener('touchend',function once(){removeEventListener('touchend',once);try{DeviceOrientationEvent.requestPermission().then(function(r){if(r==='granted')enable();}).catch(function(){});}catch(e){}},{passive:true});}else enable();
    }
  }
  /* ================= spotlight on cards ================= */
  function spot(){
    if(window.__pqSp||!fine())return;window.__pqSp=1;
    addEventListener('mousemove',function(e){var c=e.target&&e.target.closest?e.target.closest('.pq-x-card,#pq-hd,.pq-scr-card'):null;if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');},{passive:true});
  }
  /* ================= bento: nothing to do in JS (CSS grid) ================= */
  /* ================= UI sounds ================= */
  var AC=null,snd=ls('pq_uis')==='1';
  function ac(){if(!AC){var A=window.AudioContext||window.webkitAudioContext;if(A)AC=new A();}if(AC&&AC.state==='suspended')AC.resume();return AC;}
  function tick(f,v,d){if(!snd)return;var c=ac();if(!c)return;var t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02);}
  function swish(){if(!snd)return;var c=ac();if(!c)return;var t=c.currentTime,n=c.createBufferSource(),b=c.createBuffer(1,c.sampleRate*.4,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;var f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(3000,t+.3);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.38);n.connect(f);f.connect(g);g.connect(c.destination);n.start(t);}
  function sndBtn(){
    if($('pq-uis'))return;var b=document.createElement('button');b.type='button';b.id='pq-uis';b.textContent=snd?'🔔':'🔕';b.setAttribute('aria-pressed',String(snd));b.setAttribute('aria-label','Interface sounds');b.title='Soft interface sounds';
    b.onclick=function(){snd=!snd;ls('pq_uis',snd?'1':'0');b.textContent=snd?'🔔':'🔕';b.setAttribute('aria-pressed',String(snd));tick(880,.06,.12);};document.body.appendChild(b);
    document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('button,a,[role=button]')&&e.target.id!=='pq-uis')tick(1250,.035,.07);},true);
    if(typeof window.showPage==='function'&&!window.__pqSPw){window.__pqSPw=1;var o=window.showPage;window.showPage=function(){swish();return o.apply(this,arguments);};}
  }
  /* ================= coverflow ================= */
  var ARCH=[['The Lighthouse Keeper','Steady and watchful. You keep a light on for everyone else.'],['The Wandering Inventor','Ideas first, maps later. Your best work starts as a strange question.'],['The Quiet Strategist','You see five moves ahead and say only what is needed.'],['The Bold Captain','You walk to the front and people follow without being asked.'],['The Gentle Healer','You notice who is hurting and know how to sit with them.'],['The Night Poet','You feel everything twice, once living it and once writing it.'],['The Restless Explorer','Home is wherever the next unknown road begins.'],['The Steady Builder','You do the patient work that quietly holds everything up.'],['The Spark Maker','You walk in and the whole room wakes up.'],['The Storm Rider','Intensity is your engine. You turn pressure into motion.'],['The Wise Mentor','Calm, kind and clear. People leave your table braver than they came.'],['The Free Spirit Artist','Rules are suggestions. Colour, sound and feeling are your language.']];
  function coverflow(){
    var mq=$('pq-mq');if(!mq||$('pq-cf'))return;var w=document.createElement('section');w.id='pq-cf';w.setAttribute('aria-label','Story archetypes');
    w.innerHTML='<small>12 STORY ARCHETYPES TO DISCOVER</small><div class="pq-cf-s" tabindex="0" aria-roledescription="carousel">'+ARCH.map(function(a,i){return '<article class="pq-cf-c" style="--c:'+COL[i%5]+'" aria-label="'+esc(a[0])+'"><i>'+(i+1<10?'0':'')+(i+1)+'</i><h4>'+esc(a[0])+'</h4><p>'+esc(a[1])+'</p></article>';}).join('')+'</div><div class="pq-cf-n"><button type="button" aria-label="Previous">‹</button><button type="button" aria-label="Next">›</button></div>';
    mq.parentNode.insertBefore(w,mq);mq.style.display='none';
    var S=w.querySelector('.pq-cf-s'),cards=[].slice.call(S.children),pos=3,tgt=3,drag=false,sx=0,sp=0,auto=true,raf=0,last=performance.now();
    function layout(){var n=cards.length,cw=w.clientWidth||innerWidth,gap=cw<640?Math.max(120,cw*.27):190;cards.forEach(function(c,i){var o=i-pos;o=((o+n/2)%n+n)%n-n/2;var a=Math.abs(o);c.style.transform='translate3d('+(o*gap)+'px,'+(a*8)+'px,'+(-a*110)+'px) rotateY('+(-o*34)+'deg) scale('+(1-Math.min(a,3)*.06)+')';c.style.opacity=String(clamp(1-a*.22,.08,1));c.style.zIndex=String(100-Math.round(a*10));c.classList.toggle('on',a<.5);});}
    function loop(now){var dt=now-last;last=now;if(auto&&!drag&&!reduced()&&!lite()&&vis('page-home')&&!document.hidden){tgt+=dt*.00045;}pos+=(tgt-pos)*.1;layout();raf=requestAnimationFrame(loop);}
    S.addEventListener('pointerdown',function(e){drag=true;sx=e.clientX;sp=tgt;auto=false;try{S.setPointerCapture(e.pointerId);}catch(x){}});
    S.addEventListener('pointermove',function(e){if(drag)tgt=sp-(e.clientX-sx)/150;});
    S.addEventListener('pointerup',function(){drag=false;tgt=Math.round(tgt);setTimeout(function(){auto=true;},4000);});S.addEventListener('pointercancel',function(){drag=false;});
    var bs=w.querySelectorAll('.pq-cf-n button');bs[0].onclick=function(){tgt=Math.round(tgt)-1;auto=false;setTimeout(function(){auto=true;},4000);};bs[1].onclick=function(){tgt=Math.round(tgt)+1;auto=false;setTimeout(function(){auto=true;},4000);};
    S.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){tgt=Math.round(tgt)-1;auto=false;}if(e.key==='ArrowRight'){tgt=Math.round(tgt)+1;auto=false;}});
    raf=requestAnimationFrame(loop);
  }
  /* ================= pinned scroll story ================= */
  var SCN=[['01','25 honest questions','Answer at your own pace. There are no right answers, only honest ones.'],['02','Your five-trait radar','Openness, conscientiousness, extraversion, agreeableness and neuroticism, drawn as one shape that is only yours.'],['03','Your type, your planet','A personality type and a planet built from your scores. Spin it, share it, grow it.'],['04','Your life, as a trailer','A cinematic trailer with a voice, a score and a title. Save it as a video and send it to a friend.']];
  function story(){
    if($('pq-scr'))return;var hero=document.querySelector('#page-home section.pq-spot'),mq=hero&&hero.nextElementSibling;if(!hero||!hero.parentNode)return;
    var w=document.createElement('section');w.id='pq-scr';w.setAttribute('aria-label','How PersonaIQ works');
    w.innerHTML='<div class="pq-scr-s"><div class="pq-scr-t"><small id="pq-scr-n">01 / 04</small><h2 id="pq-scr-h"></h2><p id="pq-scr-p"></p><div class="pq-scr-d">'+SCN.map(function(s,i){return '<i data-i="'+i+'"></i>';}).join('')+'</div></div><canvas id="pq-scr-c" width="640" height="560" aria-hidden="true"></canvas></div><ol class="pq-scr-l">'+SCN.map(function(s){return '<li class="pq-scr-card"><small>'+s[0]+'</small><h3>'+s[1]+'</h3><p>'+s[2]+'</p></li>';}).join('')+'</ol>';
    hero.parentNode.insertBefore(w,mq||hero.nextSibling);
    var cv=$('pq-scr-c'),x=cv.getContext('2d'),H=$('pq-scr-h'),P=$('pq-scr-p'),N=$('pq-scr-n'),dots=w.querySelectorAll('.pq-scr-d i'),cur=-1,raf=0;
    var bub=[];for(var i=0;i<18;i++)bub.push({x:Math.random(),s:.4+Math.random()*.8,o:Math.random()});
    function radar(k,cx,cy,R,vals,fill,stroke){x.beginPath();vals.forEach(function(v,i){var an=-Math.PI/2+i*2*Math.PI/5,r=R*v/100*k;var px=cx+Math.cos(an)*r,py=cy+Math.sin(an)*r;i?x.lineTo(px,py):x.moveTo(px,py);});x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=3;x.stroke();}
    function scene(i,t,al,now){
      x.save();x.globalAlpha=al;var W=cv.width,Hh=cv.height,cx=W/2,cy=Hh/2;
      if(i===0){bub.forEach(function(b,j){var y=Hh-((now*.00004*b.s+b.o)%1)*(Hh+80)+40,bx=b.x*W+Math.sin(now*.001+j)*14;x.fillStyle='rgba(139,92,246,'+(.12+.1*b.s)+')';x.beginPath();x.arc(bx,y,16+b.s*14,0,6.283);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.font='700 '+(14+b.s*10)+'px system-ui';x.textAlign='center';x.fillText('?',bx,y+6);});
        var q=Math.max(1,Math.round(25*t));x.fillStyle='#fff';x.textAlign='center';x.font='800 150px Syne,system-ui,sans-serif';x.shadowColor='#8B5CF6';x.shadowBlur=40;x.fillText(String(q),cx,cy+40);x.shadowBlur=0;x.font='600 22px system-ui';x.fillStyle='rgba(255,255,255,.6)';x.fillText('of 25 answered',cx,cy+90);}
      if(i===1){var R=190;for(var g=1;g<=4;g++){x.beginPath();for(var k=0;k<5;k++){var an=-Math.PI/2+k*2*Math.PI/5;k?x.lineTo(cx+Math.cos(an)*R*g/4,cy+Math.sin(an)*R*g/4):x.moveTo(cx+Math.cos(an)*R*g/4,cy+Math.sin(an)*R*g/4);}x.closePath();x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1;x.stroke();}
        var e=1-Math.pow(1-clamp(t*1.6,0,1),3);radar(e,cx,cy,R,[82,64,45,72,35],'rgba(34,211,238,.25)','#22d3ee');var L=['O','C','E','A','N'];x.fillStyle='#fff';x.font='700 20px system-ui';x.textAlign='center';L.forEach(function(l,k){var an=-Math.PI/2+k*2*Math.PI/5;x.fillText(l,cx+Math.cos(an)*(R+30),cy+Math.sin(an)*(R+30)+7);});}
      if(i===2){var r=120,gl=x.createRadialGradient(cx,cy,r*.5,cx,cy,r*2.2);gl.addColorStop(0,'rgba(236,72,153,.4)');gl.addColorStop(1,'transparent');x.fillStyle=gl;x.fillRect(0,0,W,Hh);
        function ring(back){x.save();x.translate(cx,cy);x.rotate(-.3);x.scale(1,.28);x.beginPath();x.arc(0,0,r*1.8,back?Math.PI:0,back?Math.PI*2:Math.PI);x.strokeStyle='rgba(34,211,238,.8)';x.lineWidth=14;x.stroke();x.restore();}
        ring(true);x.save();x.beginPath();x.arc(cx,cy,r,0,6.283);x.clip();var pg=x.createRadialGradient(cx-40,cy-40,10,cx,cy,r*1.1);pg.addColorStop(0,'#fff');pg.addColorStop(.3,'#EC4899');pg.addColorStop(1,'#120a30');x.fillStyle=pg;x.fillRect(cx-r,cy-r,r*2,r*2);x.globalAlpha=al*.2;x.fillStyle='#fff';for(var b2=0;b2<5;b2++)x.fillRect(cx-r,cy-r+((b2*.45+now*.00002)%2)*r,r*2,10);x.restore();ring(false);
        for(var m=0;m<3;m++){var a2=now*.0008*(1-m*.2)+m*2.2;x.fillStyle='#e6e3f5';x.beginPath();x.arc(cx+Math.cos(a2)*r*(1.5+m*.3),cy+Math.sin(a2)*r*(.5+m*.1),9+m*2,0,6.283);x.fill();}
        x.globalAlpha=al*clamp(t*3,0,1);x.fillStyle='#fff';x.font='800 38px Syne,system-ui,sans-serif';x.textAlign='center';x.fillText('The Architect',cx,Hh-60);}
      if(i===3){x.fillStyle='#000';var bar=Hh*.16*clamp(t*4,0,1);x.fillRect(0,0,W,bar);x.fillRect(0,Hh-bar,W,bar);var gg=x.createRadialGradient(cx,cy,10,cx,cy,W*.6);gg.addColorStop(0,'rgba(139,92,246,.35)');gg.addColorStop(1,'transparent');x.fillStyle=gg;x.fillRect(0,0,W,Hh);
        var lines=['In a world full of personalities…','One stood apart.','THE ARCHITECT OF QUIET STORMS'],k2=Math.min(2,Math.floor(t*3.2));x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#8B5CF6';x.shadowBlur=24;x.font=(k2===2?'800 36px Syne,':'italic 500 30px Georgia,')+'system-ui,serif';var lt=(t*3.2)%1;x.globalAlpha=al*Math.min(1,lt*5)*(k2===2?1:Math.min(1,(1-lt)*8));x.fillText(lines[k2],cx,cy);x.shadowBlur=0;x.globalAlpha=al;x.fillStyle='rgba(255,255,255,.06)';for(var gr=0;gr<80;gr++)x.fillRect(Math.random()*W,Math.random()*Hh,2,2);}
      x.restore();
    }
    function prog(){var r=w.getBoundingClientRect(),total=r.height-innerHeight;return total>0?clamp(-r.top/total,0,1):0;}
    function frame(now){raf=requestAnimationFrame(frame);if(!vis('page-home')||document.hidden||w.classList.contains('pq-scr-static'))return;var r=w.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
      var p=prog(),f=p*SCN.length,i=Math.min(SCN.length-1,Math.floor(f)),t=f-i;if(p>=1){i=SCN.length-1;t=1;}
      if(i!==cur){cur=i;var s=SCN[i];N.textContent=s[0]+' / 0'+SCN.length;H.textContent=s[1];P.textContent=s[2];[].forEach.call(dots,function(d,k){d.classList.toggle('on',k===i);});}
      x.clearRect(0,0,cv.width,cv.height);var al=sm(0,.12,t)*(i===SCN.length-1?1:1-sm(.88,1,t));if(i===0&&p<.02)al=1;scene(i,t,clamp(al,0,1),now);}
    raf=requestAnimationFrame(frame);
    w.__sync=function(){w.classList.toggle('pq-scr-static',reduced()||lite());};w.__sync();
  }
  /* ================= glass orb on dashboard hero ================= */
  var ORB=null;
  function orb(){
    var hero=$('pq-dhero');if(!hero||hero.__orb||!window.THREE||reduced())return;var sp=hero.querySelector('.pq-sphere');if(!sp)return;hero.__orb=1;
    var cv=document.createElement('canvas');cv.className='pq-orb-c';cv.setAttribute('aria-hidden','true');sp.style.opacity='0';sp.parentNode.insertBefore(cv,sp);
    var T=THREE,ren;try{ren=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){cv.remove();sp.style.opacity='';return;}
    var sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,20);cam.position.z=4.4;
    var mat=new T.ShaderMaterial({transparent:true,uniforms:{t:{value:0},a:{value:new T.Color('#8B5CF6')},b:{value:new T.Color('#06B6D4')},c:{value:new T.Color('#EC4899')}},
      vertexShader:'varying vec3 vN;varying vec3 vP;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform float t;uniform vec3 a;uniform vec3 b;uniform vec3 c;varying vec3 vN;varying vec3 vP;varying vec3 vV;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){float fr=pow(1.-max(dot(vN,vV),0.),2.4);vec3 p=vP*1.6;float q=n(p+vec3(t*.25,t*.18,-t*.2))*.6+n(p*2.1-vec3(t*.3))*.4;vec3 core=mix(a,b,smoothstep(.25,.75,q));core=mix(core,c,smoothstep(.55,.95,n(p*1.4+vec3(0.,t*.3,t*.1))));vec3 col=core*(.45+.55*q)+vec3(.9,.95,1.)*fr*.9;float spec=pow(max(dot(reflect(-vV,vN),normalize(vec3(.5,.7,.6))),0.),40.);col+=vec3(1.)*spec*.9;gl_FragColor=vec4(col,.35+fr*.65+q*.2);}'});
    var m=new T.Mesh(new T.SphereGeometry(1,64,64),mat);sc.add(m);
    var rg=new T.Mesh(new T.TorusGeometry(1.45,.012,8,120),new T.MeshBasicMaterial({color:0x22d3ee,transparent:true,opacity:.6}));rg.rotation.x=1.25;rg.rotation.y=.35;sc.add(rg);
    var mx=0,my=0,raf=0;addEventListener('mousemove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;},{passive:true});
    function rs(){var r=cv.getBoundingClientRect(),s=Math.max(60,Math.round(r.width));ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(s,s,false);}rs();addEventListener('resize',rs);
    function loop(now){raf=requestAnimationFrame(loop);if(!vis('pd')||document.hidden||lite())return;mat.uniforms.t.value=now/1000;m.rotation.y=now/6000+mx*.8;m.rotation.x=my*.5;rg.rotation.z=now/5000;ren.render(sc,cam);}
    raf=requestAnimationFrame(loop);ORB=1;
  }
  /* ================= bento marker ================= */
  function bento(){var t=$('tab-overview');if(t&&!t.classList.contains('pq-bento'))t.classList.add('pq-bento');}
  function tickAll(){
    cursor();smooth();aurora();parallax();spot();sndBtn();
    if(vis('page-home')){coverflow();story();var s=$('pq-scr');if(s&&s.__sync)s.__sync();}
    if(vis('pd')){bento();orb();}
  }
  function init(){setInterval(tickAll,1400);tickAll();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.pqV25={tick:tickAll};
})();
