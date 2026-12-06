/* PersonaIQ v9: page-wide 3D particle space that moves with scroll, and "Piq" the auth robot. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function $(id){return document.getElementById(id);}

  /* ================= page-wide scroll space ================= */
  function space(){
    var home=$('page-home'); if(!home||document.querySelector('body > canvas.pq-space')||!window.THREE)return;
    var cv=document.createElement('canvas');cv.className='pq-space';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
    var R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false});}catch(e){cv.remove();return;}
    var small=innerWidth<760;R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.25:1.5));
    var s=new THREE.Scene();s.fog=new THREE.FogExp2(0x05050c,0.012);
    var cam=new THREE.PerspectiveCamera(60,1,.1,400);cam.position.z=10;
    var N=small?1800:4200,L=150,pos=new Float32Array(N*3),col=new Float32Array(N*3),pal=[new THREE.Color(0x22D3EE),new THREE.Color(0x8B6BFF),new THREE.Color(0xFF6FB5),new THREE.Color(0xffffff)];
    for(var i=0;i<N;i++){
      var a=Math.random()*Math.PI*2,r=4+Math.pow(Math.random(),.6)*34,z=10-Math.random()*L;
      pos[i*3]=Math.cos(a)*r;pos[i*3+1]=Math.sin(a)*r*.7;pos[i*3+2]=z;
      var c=pal[(Math.random()*3.4)|0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
    }
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    function dot(){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
    var m=new THREE.PointsMaterial({size:.55,map:dot(),vertexColors:true,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
    var pts=new THREE.Points(g,m);s.add(pts);
    // a few big soft "planets" to give depth
    var orbs=[];[[-14,6,-30,0x6D28D9],[16,-8,-62,0x0891B2],[-10,-10,-95,0xDB2777]].forEach(function(o){var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dot(),color:o[3],transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(26,26,1);sp.position.set(o[0],o[1],o[2]);s.add(sp);orbs.push(sp);});
    function size(){var w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
    size();addEventListener('resize',size);
    var prog=0,pp=0,vel=0,lastY=scrollY,mx=0,my=0,tmx=0,tmy=0,vis=true,raf=0,t0=performance.now(),lightNow=false;
    function measure(){var max=Math.max(1,document.documentElement.scrollHeight-innerHeight);prog=Math.min(1,Math.max(0,scrollY/max));}
    addEventListener('scroll',measure,{passive:true});measure();
    if(fine)addEventListener('mousemove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
    function frame(now){
      raf=0;if(!vis)return;var t=(now-t0)/1000;
      var y=scrollY;vel+=(Math.min(1,Math.abs(y-lastY)/60)-vel)*.12;lastY=y;
      pp+=(prog-pp)*.06;mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
      var L2=document.body.classList.contains('light-mode');
      if(L2!==lightNow){lightNow=L2;m.blending=L2?THREE.NormalBlending:THREE.AdditiveBlending;m.opacity=L2?.75:.9;m.color.setHex(L2?0x4C1D95:0xffffff);s.fog.color.setHex(L2?0xFFF7ED:0x05050c);m.needsUpdate=true;orbs.forEach(function(o){o.material.opacity=L2?.12:.35;});}
      cam.position.z=10-pp*(L-30);cam.position.x=mx*5;cam.position.y=-my*3-pp*2;
      cam.rotation.z=pp*Math.PI*1.4+Math.sin(t*.12)*.05;cam.rotation.y=-mx*.25;cam.rotation.x=my*.15;
      m.size=.5+vel*.9;pts.rotation.z=t*.01;
      R.render(s,cam);
      if(!reduce)raf=requestAnimationFrame(frame);
    }
    function go(){if(!raf)raf=requestAnimationFrame(frame);}
    function check(){vis=!document.hidden&&!home.classList.contains('hidden')&&home.offsetParent!==null;cv.style.display=vis?'':'none';if(vis)go();}
    document.addEventListener('visibilitychange',check);
    new MutationObserver(check).observe(home,{attributes:true,attributeFilter:['class','style']});
    check();
  }

  /* ================= Piq the robot (login / signup) ================= */
  var MOODS=['idle','hide','happy','sad'];
  function robotSVG(){
    return '<svg class="piq piq-idle" viewBox="0 0 140 150" width="124" height="132" role="img" aria-label="Piq, the PersonaIQ assistant robot">'+
    '<defs><linearGradient id="piqg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#06B6D4"/></linearGradient>'+
    '<radialGradient id="piqt" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#67E8F9"/><stop offset="1" stop-color="#06B6D4" stop-opacity="0"/></radialGradient></defs>'+
    '<g class="piq-all">'+
    '<line x1="70" y1="10" x2="70" y2="26" stroke="url(#piqg)" stroke-width="4" stroke-linecap="round"/>'+
    '<circle class="piq-glow" cx="70" cy="9" r="11" fill="url(#piqt)"/><circle class="piq-tip" cx="70" cy="9" r="5" fill="#67E8F9"/>'+
    '<rect x="8" y="58" width="12" height="26" rx="6" fill="url(#piqg)" opacity=".8"/><rect x="120" y="58" width="12" height="26" rx="6" fill="url(#piqg)" opacity=".8"/>'+
    '<rect x="18" y="24" width="104" height="86" rx="34" fill="url(#piqg)"/>'+
    '<rect x="28" y="36" width="84" height="56" rx="24" fill="#0b0a1f"/>'+
    '<g class="piq-eyes">'+
      '<g class="piq-eye" data-x="52"><ellipse class="piq-sclera" cx="52" cy="62" rx="10" ry="12" fill="#e9fbff"/><circle class="piq-pupil" cx="52" cy="62" r="5.5" fill="#0b0a1f"/><circle class="piq-spark" cx="54" cy="59" r="1.8" fill="#fff"/></g>'+
      '<g class="piq-eye" data-x="88"><ellipse class="piq-sclera" cx="88" cy="62" rx="10" ry="12" fill="#e9fbff"/><circle class="piq-pupil" cx="88" cy="62" r="5.5" fill="#0b0a1f"/><circle class="piq-spark" cx="90" cy="59" r="1.8" fill="#fff"/></g>'+
    '</g>'+
    '<path class="piq-lid l" d="M41 62 q11 -12 22 0" fill="none" stroke="#67E8F9" stroke-width="4" stroke-linecap="round"/><path class="piq-lid r" d="M77 62 q11 -12 22 0" fill="none" stroke="#67E8F9" stroke-width="4" stroke-linecap="round"/>'+
    '<path class="piq-mouth m-idle" d="M60 80 q10 7 20 0" fill="none" stroke="#67E8F9" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path class="piq-mouth m-happy" d="M56 78 q14 16 28 0z" fill="#67E8F9"/>'+
    '<path class="piq-mouth m-sad" d="M60 84 q10 -8 20 0" fill="none" stroke="#67E8F9" stroke-width="3.5" stroke-linecap="round"/>'+
    '<path class="piq-mouth m-hide" d="M62 82 h16" fill="none" stroke="#67E8F9" stroke-width="3.5" stroke-linecap="round"/>'+
    '<circle class="piq-cheek" cx="38" cy="80" r="5" fill="#FF6FB5" opacity="0"/><circle class="piq-cheek" cx="102" cy="80" r="5" fill="#FF6FB5" opacity="0"/>'+
    '<rect x="44" y="112" width="52" height="22" rx="11" fill="url(#piqg)" opacity=".75"/>'+
    '<g class="piq-hands"><ellipse cx="48" cy="150" rx="15" ry="17" fill="#A78BFA" stroke="#0b0a1f" stroke-width="2.5"/><ellipse cx="92" cy="150" rx="15" ry="17" fill="#67E8F9" stroke="#0b0a1f" stroke-width="2.5"/></g>'+
    '</g></svg>';
  }
  var robot=null,moodT=0;
  function mood(m,ms){
    if(!robot)return;clearTimeout(moodT);
    MOODS.forEach(function(x){robot.classList.remove('piq-'+x);});robot.classList.add('piq-'+m);
    if(ms)moodT=setTimeout(function(){setMood(pwFocused?'hide':'idle');},ms);
  }
  var pwFocused=false;
  function setMood(m){mood(m,0);}
  function look(nx,ny){if(!robot)return;robot.style.setProperty('--lx',(nx*4.2).toFixed(2)+'px');robot.style.setProperty('--ly',(ny*3.6).toFixed(2)+'px');}
  function robotInit(){
    var card=document.querySelector('#pa .acard');if(!card||card.querySelector('.piq-wrap'))return;
    var wrap=el('div','piq-wrap');wrap.innerHTML=robotSVG();card.insertBefore(wrap,card.firstChild);robot=wrap.firstChild;
    // blink
    (function blink(){if(robot&&!reduce){robot.classList.add('piq-blink');setTimeout(function(){robot&&robot.classList.remove('piq-blink');},140);}setTimeout(blink,2400+Math.random()*3200);})();
    // eyes follow the cursor on the page
    if(fine&&!reduce)addEventListener('mousemove',function(e){if(!robot||robot.classList.contains('piq-hide'))return;var b=robot.getBoundingClientRect();var dx=(e.clientX-(b.left+b.width/2))/Math.max(220,innerWidth/2),dy=(e.clientY-(b.top+b.height/2))/Math.max(220,innerHeight/2);look(Math.max(-1,Math.min(1,dx)),Math.max(-1,Math.min(1,dy)));},{passive:true});
    // fields: look down-right while typing, cover eyes on password, cheer when email looks valid
    var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    ['le','rn','re','lp','rp','pq-code'].forEach(function(id){
      var i=$(id);if(!i||i.dataset.piq)return;i.dataset.piq=1;
      var isPw=(id==='lp'||id==='rp');
      i.addEventListener('focus',function(){pwFocused=false;if(isPw&&i.type==='password'){pwFocused=true;setMood('hide');}else{setMood('idle');look(0,.5);}});
      i.addEventListener('blur',function(){if(isPw){pwFocused=false;}setMood('idle');look(0,0);});
      i.addEventListener('input',function(){
        if(!(isPw&&i.type==='password')){look(Math.max(-1,Math.min(1,(i.value.length-8)/14)),.5);}
        if((id==='le'||id==='re')&&EMAIL.test(i.value.trim())&&!robot.classList.contains('piq-happy'))mood('happy',1300);
      });
    });
    // show/hide password peeks
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.pq-eye');if(!b)return;setTimeout(function(){var f=document.activeElement;var pw=b.parentNode.querySelector('input');if(pw){pwFocused=pw.type==='password';setMood(pwFocused?'hide':'idle');}},30);});
  }
  // sad on error messages, happy on success
  var _am=window.aMsg;if(typeof _am==='function'&&!_am.__v9){window.aMsg=function(m){var r=_am.apply(this,arguments);if(robot){mood('sad',1800);robot.classList.remove('piq-shake');void robot.getBoundingClientRect();robot.classList.add('piq-shake');}return r;};window.aMsg.__v9=1;}
  var _ss=window.saveS;if(typeof _ss==='function'&&!_ss.__v9){window.saveS=function(){var r=_ss.apply(this,arguments);if(robot)mood('happy',2500);return r;};window.saveS.__v9=1;}
  new MutationObserver(function(){var e=document.getElementById('pq-codeerr');if(e&&robot&&e.textContent&&e.style.display!=='none')mood('sad',1800);}).observe(document.body,{subtree:true,childList:true,characterData:true});

  function boot(){space();robotInit();}
  var n=0;(function w(){boot();if(++n<20)setTimeout(w,800);})();
  document.addEventListener('DOMContentLoaded',boot);
})();
