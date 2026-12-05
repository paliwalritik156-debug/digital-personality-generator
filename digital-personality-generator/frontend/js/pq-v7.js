/* PersonaIQ v7: design polish, tilt cards, quiz orb, result 3D cloud, smarter auth. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var COL = [0x8B5CF6,0x06B6D4,0xEC4899,0xF59E0B,0x34D399];
  var TRN = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function sc(r,k){var s=r&&r.scores&&r.scores[k];if(s&&typeof s==='object')s=s.score!=null?s.score:s.value;return Math.max(0,Math.min(100,+s||0));}

  /* ---- 1. page transitions ---- */
  var _sp=window.showPage;
  if(typeof _sp==='function'&&!_sp.__v7){
    window.showPage=function(n){var r=_sp.apply(this,arguments);try{var p=document.getElementById(n);if(p&&!reduce){p.classList.remove('pq-pg-in');void p.offsetWidth;p.classList.add('pq-pg-in');setTimeout(function(){p.classList.remove('pq-pg-in');},700);}}catch(e){}return r;};
    window.showPage.__v7=1;
    for(var k in _sp){try{window.showPage[k]=_sp[k];}catch(e){}}
  }

  /* ---- 2. tilt + sheen on cards ---- */
  var TILT='.qcard,.acard,.pq-type,.pq-id,.pq-xp';
  if(fine&&!reduce){
    var cur=null,raf=0,ev=null;
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest(TILT);
      if(cur&&cur!==c){cur.style.removeProperty('--rx');cur.style.removeProperty('--ry');cur.classList.remove('pq-tilt');}
      cur=c; if(!c)return; ev=e;
      if(!raf)raf=requestAnimationFrame(function(){raf=0;if(!cur||!ev)return;var b=cur.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height;
        if(!cur.querySelector(':scope > .pq-sheen'))cur.appendChild(el('i','pq-sheen'));
        cur.classList.add('pq-tilt');cur.style.setProperty('--rx',((0.5-y)*6).toFixed(2)+'deg');cur.style.setProperty('--ry',((x-0.5)*8).toFixed(2)+'deg');cur.style.setProperty('--gx',(x*100).toFixed(1)+'%');cur.style.setProperty('--gy',(y*100).toFixed(1)+'%');});
    },{passive:true});
    document.addEventListener('pointerleave',function(){if(cur){cur.classList.remove('pq-tilt');cur.style.removeProperty('--rx');cur.style.removeProperty('--ry');}},true);
  }

  /* ---- generic particle orb (quiz + auth) ---- */
  function orb(parent,opt){
    if(!window.THREE||!parent||parent.querySelector(':scope > canvas.pq-bgorb'))return null;
    var cv=document.createElement('canvas');cv.className='pq-bgorb'+(opt.fixed?' fixed':'');cv.setAttribute('aria-hidden','true');parent.insertBefore(cv,parent.firstChild);
    var R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){cv.remove();return null;}
    var small=innerWidth<760;R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    var s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,100);cam.position.z=13;
    var N=small?1200:2600,pos=new Float32Array(N*3);
    for(var i=0;i<N;i++){var y=1-i/(N-1)*2,rr=Math.sqrt(1-y*y),th=Math.PI*(1+Math.sqrt(5))*i,rad=4+(Math.random()<.2?Math.random()*1.6-.5:0);pos[i*3]=Math.cos(th)*rr*rad;pos[i*3+1]=y*rad;pos[i*3+2]=Math.sin(th)*rr*rad;}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    var m=new THREE.PointsMaterial({size:.085,color:opt.color||0x8B5CF6,transparent:true,opacity:opt.fixed?.6:.9,depthWrite:false,blending:THREE.AdditiveBlending});
    var pts=new THREE.Points(g,m);s.add(pts);
    var target=new THREE.Color(opt.color||0x8B5CF6),prog=opt.prog||.5,pp=prog,pulse=0,vis=false,raf=0,t0=performance.now(),mx=0;
    function size(){var w=cv.clientWidth||400,h=cv.clientHeight||400;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
    size();addEventListener('resize',size);
    if(fine)addEventListener('mousemove',function(e){mx=e.clientX/innerWidth-.5;},{passive:true});
    function frame(now){raf=0;if(!vis)return;var t=(now-t0)/1000;pp+=(prog-pp)*.05;pulse*=.92;
      m.color.lerp(target,.06);var sc=1+pp*.35+pulse*.25;pts.scale.setScalar(sc);pts.rotation.y=t*(.12+pp*.25)+mx*.6;pts.rotation.x=Math.sin(t*.3)*.15;
      g.setDrawRange(0,Math.round(N*(.3+.7*pp)));m.size=(opt.fixed?.05:.07)+pulse*.04+pp*.02;R.render(s,cam);if(!reduce)raf=requestAnimationFrame(frame);}
    function go(){if(!raf)raf=requestAnimationFrame(frame);}
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting&&!document.hidden;if(vis)go();}).observe(cv);
    document.addEventListener('visibilitychange',function(){vis=!document.hidden&&cv.offsetParent!==null;if(vis)go();});
    return {set:function(p,hex){prog=p;if(hex!=null)target.setHex(hex);go();},pulse:function(){pulse=1;go();}};
  }

  /* ---- 5. quiz page ---- */
  var qo=null;
  function quizOrb(){
    if(!qo){var pg=document.getElementById('pq');qo=orb(pg,{fixed:true,color:0x8B5CF6,prog:.1});}
    return qo;
  }
  function traitHex(){try{var q=QS[CQ],c=TC[q.trait];return parseInt(String(c).replace('#',''),16);}catch(e){return 0x8B5CF6;}}
  function quizProg(){try{return (CQ+1)/QS.length;}catch(e){return .2;}}
  var _rq=window.renderQ;
  if(typeof _rq==='function'&&!_rq.__v7){window.renderQ=function(){var x=_rq.apply(this,arguments);var o=quizOrb();if(o)o.set(quizProg(),traitHex());return x;};window.renderQ.__v7=1;}
  var _pa=window.pickA;
  if(typeof _pa==='function'&&!_pa.__v7){window.pickA=function(){var x=_pa.apply(this,arguments);if(qo)qo.pulse();return x;};window.pickA.__v7=1;}

  /* ---- 6. result page: 3D cloud of the real scores ---- */
  function resultCloud(){
    var r=window.RC;try{if(!r&&typeof RC!=='undefined')r=RC;}catch(e){}
    var rh=document.querySelector('#pr .rh');if(!rh||!r||!r.scores||!window.THREE)return;
    var old=rh.querySelector('.pq-rcloud');if(old)old.remove();
    var box=el('div','pq-rcloud');box.setAttribute('aria-hidden','true');var cv=document.createElement('canvas');box.appendChild(cv);rh.insertBefore(box,rh.firstChild);
    var R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){box.remove();return;}
    R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
    var s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,100);cam.position.z=11;
    var N=2800,pos=new Float32Array(N*3),col=new Float32Array(N*3),v5=TRN.map(function(k){return sc(r,k)/100;});
    var dirs=TRN.map(function(_,i){var a=-Math.PI/2+i*Math.PI*2/5;return new THREE.Vector3(Math.cos(a),Math.sin(a),(i%2?.35:-.35)).normalize();});
    for(var i=0;i<N;i++){var y=1-i/(N-1)*2,rr=Math.sqrt(1-y*y),th=Math.PI*(1+Math.sqrt(5))*i,v=new THREE.Vector3(Math.cos(th)*rr,y,Math.sin(th)*rr),rad=2.3,best=0,bd=-2;
      dirs.forEach(function(d,k){var dt=v.dot(d);rad+=3.1*v5[k]*Math.pow(Math.max(0,dt),3);if(dt>bd){bd=dt;best=k;}});
      pos[i*3]=v.x*rad;pos[i*3+1]=v.y*rad;pos[i*3+2]=v.z*rad;var c=new THREE.Color(COL[best]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
    var pts=new THREE.Points(g,new THREE.PointsMaterial({size:.09,vertexColors:true,transparent:true,opacity:.95,depthWrite:false}));s.add(pts);
    function size(){var w=cv.clientWidth||260,h=cv.clientHeight||260;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
    size();var vis=true,raf=0,t0=performance.now();
    function frame(now){raf=0;if(!document.body.contains(box))return;if(box.offsetParent!==null&&vis){var t=(now-t0)/1000;pts.rotation.y=t*.3;pts.rotation.x=Math.sin(t*.4)*.2;R.render(s,cam);}if(!reduce||!raf)raf=reduce?0:requestAnimationFrame(frame);}
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;}).observe(box);
    raf=requestAnimationFrame(frame);
  }
  var _pri=window.playResultIntro;
  if(typeof _pri==='function'&&!_pri.__v7){window.playResultIntro=function(){var x=_pri.apply(this,arguments);setTimeout(resultCloud,300);return x;};window.playResultIntro.__v7=1;}

  /* ---- 8. auth page ---- */
  function auth(){
    var al=document.querySelector('#pa .al');
    if(al&&!al.querySelector('canvas.pq-bgorb')){var ao=orb(al,{color:0x8B5CF6,prog:.7});if(ao){['le','lp','rn','re','rp'].forEach(function(id){var i=document.getElementById(id);if(i)i.addEventListener('input',function(){ao.pulse();});});}}
    ['lp','rp'].forEach(function(id){
      var inp=document.getElementById(id);if(!inp||inp.dataset.pq)return;inp.dataset.pq=1;
      var host=inp.parentNode,wrap=el('span','pq-inwrap');host.insertBefore(wrap,inp);wrap.appendChild(inp);inp.style.paddingRight='64px';
      var b=el('button','pq-eye','Show');b.type='button';b.setAttribute('aria-label','Show password');
      b.onclick=function(){var show=inp.type==='password';inp.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-label',show?'Hide password':'Show password');};
      wrap.appendChild(b);
      if(id==='rp'){
        var meter=el('div','pq-pw');meter.innerHTML='<div class="pq-pw-bar"><i></i><i></i><i></i><i></i></div><span class="pq-pw-t" aria-live="polite"></span>';host.appendChild(meter);
        inp.addEventListener('input',function(){
          var v=inp.value,sc=0;if(v.length>=6)sc++;if(v.length>=10)sc++;if(/[A-Z]/.test(v)&&/[a-z]/.test(v))sc++;if(/\d/.test(v)&&/[^A-Za-z0-9]/.test(v))sc++;if(!v)sc=0;
          var bars=meter.querySelectorAll('.pq-pw-bar i');bars.forEach(function(x,i){x.className=i<sc?'s'+sc:'';});
          meter.querySelector('.pq-pw-t').textContent=!v?'':(v.length<6?'Too short (minimum 6 characters)':['','Okay','Good','Strong','Very strong'][sc]||'Okay');
        });
      }
    });
  }
  var tries=0;(function w(){auth();if(++tries<20)setTimeout(w,1000);})();
  document.addEventListener('DOMContentLoaded',auth);
})();
