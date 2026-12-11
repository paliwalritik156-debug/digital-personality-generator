/* PersonaIQ v9: page-wide 3D particle space that moves with scroll, and "Piq" the auth robot. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function $(id){return document.getElementById(id);}

  /* ================= page-wide space: 9 big glass spheres drifting behind the page + a little faint dust ================= */
  function space(){
    var home=$('page-home'); if(!home||document.querySelector('body > canvas.pq-space')||!window.THREE)return;
    var cv=document.createElement('canvas');cv.className='pq-space';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
    var R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){cv.remove();return;}
    var small=innerWidth<760;R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.25:1.75));
    var s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,200);cam.position.z=21.5;
    function glowTex(){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
    var gt=glowTex();
    // faint dust (kept sparse on purpose)
    var DN=small?120:260,dp=new Float32Array(DN*3);for(var i=0;i<DN;i++){dp[i*3]=(Math.random()-.5)*60;dp[i*3+1]=(Math.random()-.5)*36;dp[i*3+2]=-Math.random()*30;}
    var dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
    var dm=new THREE.PointsMaterial({size:.22,map:gt,color:0xcfd8ff,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending});s.add(new THREE.Points(dg,dm));
    // 9 big glass spheres
    var COLS=[0xFF6FB5,0xF5C842,0x22D3EE,0xF59E0B,0x8B6BFF,0x34D399,0x60A5FA,0x22D3EE,0xA78BFA];
    var SPEC=[[-13,5,-9,2.6],[15,6,-12,3.2],[-7,-6,-6,1.7],[14,-4,-8,2.2],[2,9,-16,3.0],[-16,-2,-14,2.8],[6,-9,-11,2.0],[-3,1,-20,3.4],[17,1,-18,2.4]].map(function(a){return [a[0],a[1],a[2],a[3]*.58]});
    var TT={visionary:0x8B6BFF,guardian:0x60A5FA,diplomat:0xFF6FB5,architect:0x22D3EE,explorer:0x34D399,commander:0xF59E0B,empath:0xFF6FB5,analyst:0x22D3EE,mediator:0x34D399,maverick:0xF59E0B};
    try{var ty2=(localStorage.getItem('pq_type')||'').toLowerCase();for(var tk in TT){if(ty2.indexOf(tk)>-1){COLS=COLS.map(function(c,i){var cc=new THREE.Color(c).lerp(new THREE.Color(TT[tk]),i%3===0?.65:.25);return cc.getHex();});break;}}}catch(e){}
    var LAB={0:['Extraversion','How much energy you get from people'],1:['Agreeableness','How warm and cooperative you are'],2:['Conscientiousness','How organised and reliable you are'],4:['Openness','How curious and imaginative you are'],5:['Neuroticism','How strongly you feel stress and worry']};
    var PV='varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);vP=position;gl_Position=projectionMatrix*mv;}';
    var PF='uniform vec3 uC;uniform float uT;uniform float uL;uniform float uB;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vec3 n=normalize(vN);vec3 L=normalize(vec3(-0.5,0.6,0.7));float d=max(dot(n,L),0.0);float w=sin(vP.y*6.0+sin(vP.x*3.0+vP.z*2.0+uT*0.15)*0.9);float b=0.5+0.5*w;vec3 base=mix(uC*0.55,mix(uC,vec3(1.0),0.45),b*uB+(1.0-uB)*0.35);float f=pow(1.0-max(dot(n,normalize(vV)),0.0),2.5);vec3 col=base*(0.28+0.85*d)+uC*f*1.1+vec3(1.0)*pow(d,24.0)*0.25;if(uL>0.5){col=base*(0.5+0.6*d)*0.9+uC*f*0.3;}gl_FragColor=vec4(col,1.0);}';
    var RF='uniform vec3 uC;uniform float uT;uniform float uL;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){float r=length(vP.xy);float t=clamp((r-1.45)/0.9,0.0,1.0);float st=0.55+0.45*sin(t*38.0)*sin(t*11.0+1.0);vec3 col=mix(uC,vec3(1.0),0.4)*(0.7+0.5*st);float a=(1.0-abs(t-0.5)*1.6)*0.8*st;if(uL>0.5){col*=0.6;a=min(1.0,a*1.1);}gl_FragColor=vec4(col,clamp(a,0.0,0.9));}';
    var GV='uniform float uT;uniform float uS;uniform float uL;attribute float aS;attribute float aP;varying float vT;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);float tw=pow(0.5+0.5*sin(uT*2.2+aP),6.0);vT=tw;gl_PointSize=min(aS*(0.5+3.0*tw)*uS/-mv.z,40.0);gl_Position=projectionMatrix*mv;}';
    var GF='uniform vec3 uC;uniform float uL;varying float vT;void main(){vec2 c=gl_PointCoord-0.5;float core=smoothstep(0.5,0.0,length(c));float cr=smoothstep(0.5,0.0,abs(c.x)*7.0+abs(c.y)*0.9)+smoothstep(0.5,0.0,abs(c.y)*7.0+abs(c.x)*0.9);float a=(core*0.5+cr*(0.35+vT))*(0.25+vT);vec3 col=mix(uC,vec3(1.0),0.7);if(uL>0.5){col=uC*0.5;a*=1.2;}gl_FragColor=vec4(col,clamp(a,0.0,1.0));}';
    var GU={uS:{value:1200}};
    var KINDS=[{ring:1,band:.4,moons:0},{ring:0,band:1,moons:0},{ring:0,band:.3,moons:1},{ring:1,band:.7,moons:0},{ring:0,band:1,moons:0},{ring:0,band:.2,moons:1},{ring:1,band:.6,moons:0},{ring:0,band:.9,moons:0},{ring:0,band:.4,moons:2}];
    function rnd(a){return Math.sin(a*127.1)*43758.5453%1;}
    var spheres=SPEC.map(function(sp,i){
      var K=KINDS[i],col=new THREE.Color(COLS[i]);
      var U={uC:{value:col},uT:{value:0},uL:{value:0},uB:{value:K.band},uS:GU.uS};
      var pm=new THREE.ShaderMaterial({uniforms:U,vertexShader:PV,fragmentShader:PF});
      var G=new THREE.Group();G.add(new THREE.Mesh(new THREE.SphereGeometry(1,48,32),pm));
      if(K.ring){var rm=new THREE.ShaderMaterial({uniforms:U,vertexShader:PV,fragmentShader:RF,transparent:true,depthWrite:false,side:THREE.DoubleSide});var rg=new THREE.Mesh(new THREE.RingGeometry(1.45,2.35,96,1),rm);rg.rotation.x=1.25;rg.rotation.y=.25;G.add(rg);}
      for(var m=0;m<K.moons;m++){var mm=new THREE.Mesh(new THREE.SphereGeometry(.22,20,14),new THREE.ShaderMaterial({uniforms:U,vertexShader:PV,fragmentShader:PF}));var ang=m*2.4+i;mm.position.set(Math.cos(ang)*1.9,Math.sin(ang*1.3)*.5,Math.sin(ang)*1.9);G.add(mm);}
      var N=70,pos=new Float32Array(N*3),aS=new Float32Array(N),aP=new Float32Array(N);
      for(var q=0;q<N;q++){var u=rnd(i*100+q*1.7+1)*Math.PI*2,v=Math.acos(2*Math.abs(rnd(i*57+q*3.3+2))-1),rr=1.5+Math.abs(rnd(i*31+q*5.1+3))*1.6;pos[q*3]=rr*Math.sin(v)*Math.cos(u);pos[q*3+1]=rr*Math.cos(v)*.8;pos[q*3+2]=rr*Math.sin(v)*Math.sin(u);aS[q]=.05+Math.abs(rnd(q*9.1+i))*.1;aP[q]=Math.abs(rnd(q*2.7+i*5))*40;}
      var gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('aS',new THREE.BufferAttribute(aS,1));gg.setAttribute('aP',new THREE.BufferAttribute(aP,1));
      G.add(new THREE.Points(gg,new THREE.ShaderMaterial({uniforms:U,vertexShader:GV,fragmentShader:GF,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
      G.scale.setScalar(sp[3]*1.0);G.position.set(sp[0],sp[1],sp[2]);
      var gl=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,color:COLS[i],transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(sp[3]*4.2,sp[3]*4.2,1);gl.position.copy(G.position);gl.position.z-=.8;
      s.add(gl);s.add(G);
      return {m:G,mat:pm,g:gl,x:sp[0],y:sp[1],z:sp[2],r:sp[3],k:.55+(i%5)*.22,ph:i*1.3};
    });
    function size(){var w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();GU.uS.value=h/(2*Math.tan(cam.fov*Math.PI/360));}
    size();addEventListener('resize',size);
    var prog=0,pp=0,vel=0,lastY=scrollY,mx=0,my=0,tmx=0,tmy=0,vis=true,raf=0,t0=performance.now(),lightNow=null;
    function measure(){var max=Math.max(1,document.documentElement.scrollHeight-innerHeight);prog=Math.min(1,Math.max(0,scrollY/max));}
    addEventListener('scroll',measure,{passive:true});measure();
    if(fine)addEventListener('mousemove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
    function frame(now){
      raf=0;if(!vis)return;var t=(now-t0)/1000;
      var y=scrollY;vel+=(Math.min(1,Math.abs(y-lastY)/50)-vel)*.1;lastY=y;
      pp+=(prog-pp)*.07;mx+=(tmx-mx)*.04;my+=(tmy-my)*.04;
      var L=document.body.classList.contains('light-mode');
      if(L!==lightNow){lightNow=L;dm.color.setHex(L?0x7C3AED:0xcfd8ff);dm.blending=L?THREE.NormalBlending:THREE.AdditiveBlending;dm.opacity=L?.5:.55;dm.needsUpdate=true;spheres.forEach(function(o){o.mat.uniforms.uL.value=L?1:0;o.g.visible=!L;});}
      var span=24; // wrap range in world units
      if(!reduce)for(var ia=0;ia<spheres.length;ia++){var A=spheres[ia];if(!A.m.visible)continue;for(var ib=ia+1;ib<spheres.length;ib++){var B=spheres[ib];if(!B.m.visible)continue;if(Math.abs(A.z-B.z)>5)continue;
        var cx=B.m.position.x-A.m.position.x,cy=B.m.position.y-A.m.position.y,cd=Math.hypot(cx,cy)||.01,lim=(A.r+B.r)*1.05;
        if(cd<lim&&((Math.abs(A.ox||0)+Math.abs(A.oy||0))>.4||(Math.abs(B.ox||0)+Math.abs(B.oy||0))>.4||drag===A||drag===B)){var nx=cx/cd,ny=cy/cd,f=(lim-cd)*.05;A.vx=(A.vx||0)-nx*f;A.vy=(A.vy||0)-ny*f;B.vx=(B.vx||0)+nx*f;B.vy=(B.vy||0)+ny*f;A.spin=(A.spin||0)+.01;B.spin=(B.spin||0)-.01;}}}
      spheres.forEach(function(o){
        var yy=o.y+pp*60*o.k*(o.z<-13?.6:1)+Math.sin(t*.4+o.ph)*.5; // scrolling moves each sphere at its own speed (parallax)
        yy=((yy+span/2+o.r)%(span+o.r*2)+(span+o.r*2))%(span+o.r*2)-span/2-o.r; // wrap so it re-enters from the other side
        var xx=o.x+Math.cos(t*.3+o.ph)*.7+mx*(-3-o.k*2);
        var dz=cam.position.z-o.z,hh=dz*Math.tan(cam.fov*Math.PI/360),mwx=tmx*2*hh*cam.aspect,mwy=-tmy*2*hh,ddx=xx-mwx,ddy=yy-mwy,dd=Math.hypot(ddx,ddy)||1,rad=o.r*1.8+1.5;
        var tpx=0,tpy=0;if(fine&&dd<rad){var f2=(1-dd/rad)*1.6;tpx=ddx/dd*f2;tpy=ddy/dd*f2;}
        o.px=(o.px||0)+(tpx-(o.px||0))*.08;o.py=(o.py||0)+(tpy-(o.py||0))*.08;xx+=o.px;yy+=o.py;
        if(drag===o&&dmoved){var nox=mwx-xx,noy=mwy-yy;o.vx=nox-(o.ox||0);o.vy=noy-(o.oy||0);o.ox=nox;o.oy=noy;}
        else{o.vx=((o.vx||0)-(o.ox||0)*.014)*.93;o.vy=((o.vy||0)-(o.oy||0)*.014)*.93;o.ox=(o.ox||0)+o.vx;o.oy=(o.oy||0)+o.vy;}
        xx+=o.ox;yy+=o.oy;o.spin=(o.spin||0)*.97;
        o.m.position.set(xx,yy+my*1.5,o.z);o.g.position.set(xx,yy+my*1.5,o.z-.5);
        o.rot=(o.rot||0)+(o.spin||0);o.m.rotation.y=t*.15*o.k+pp*6+o.rot;o.m.rotation.x=Math.sin(t*.3+o.ph)*.25;o.mat.uniforms.uT.value=t;
        var sc=1+vel*.08,vp=1;
        if(o.popT){var ag=(now-o.popT)/1000;if(ag<.3){sc*=1+ag*2.4;vp=1-ag/.3;}else if(ag<2.6){vp=0;}else if(ag<3.5){vp=(ag-2.6)/.9;sc*=.4+.6*vp;}else{o.popT=0;}}
        o.m.visible=vp>.01&&!o.low;o.g.visible=o.m.visible&&!L;o.g.material.opacity=.3*vp;o.hv=(o.hv||0)+(((hovO===o||drag===o)?1:0)-(o.hv||0))*.12;o.m.scale.setScalar(o.r*1.0*sc*(1+.12*o.hv));
      });
      cam.rotation.y=-mx*.08;cam.rotation.x=my*.05;
      if(!reduce){cam.position.z=21.5-4.5*(.5-.5*Math.cos(pp*Math.PI*6));cam.fov=30+vel*6;cam.updateProjectionMatrix();GU.uS.value=innerHeight/(2*Math.tan(cam.fov*Math.PI/360));}
      R.render(s,cam);
      if(!reduce)raf=requestAnimationFrame(frame);
    }
    var lowP=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(!fine&&(navigator.hardwareConcurrency||8)<=4);
    if(lowP)spheres.forEach(function(o,i){if(i>=5)o.low=true;});
    var FACTS=['Your personality is not fixed. Small habits can shift your scores over time.','Introverts are not shy by default. They just recharge alone.','High Openness often shows up as curiosity about odd ideas.','Big Five traits are the most widely studied model in personality research.','Most people are somewhere in the middle on most traits.','Conscientiousness is linked to planning and follow-through.'];
    var fi=0,v3=new THREE.Vector3();
    var tag=document.createElement('div');tag.className='pq-ptag';tag.setAttribute('aria-hidden','true');document.body.appendChild(tag);var hovO=null;
    if(fine){var ht=0;addEventListener('mousemove',function(e){if(!vis){tag.classList.remove('on');return;}if(ht||drag)return;ht=requestAnimationFrame(function(){ht=0;
      var ok=!e.target.closest||!e.target.closest('button,a,input,select,textarea,label,[role=button],.pq-stage,.pq-tabs,nav,header');var o=ok?hit(e):null;hovO=o;
      if(o&&LAB[spheres.indexOf(o)]){var l=LAB[spheres.indexOf(o)];tag.innerHTML='<b>'+l[0]+'</b><span>'+l[1]+'</span>';tag.style.transform='translate('+Math.min(e.clientX+16,innerWidth-260)+'px,'+Math.min(e.clientY+16,innerHeight-90)+'px)';tag.classList.add('on');}else tag.classList.remove('on');
      document.body.classList.toggle('pq-grab',!!o);});},{passive:true});}
    var drag=null,dsx=0,dsy=0,dmoved=false;
    function hit(e){var best=null,bd=1e9;
      spheres.forEach(function(o){if(o.low||o.popT||!o.m.visible)return;v3.copy(o.m.position).project(cam);var px=(v3.x+1)/2*innerWidth,py=(1-v3.y)/2*innerHeight;var dist=cam.position.z-o.m.position.z;var rr=o.r/(dist*Math.tan(cam.fov*Math.PI/360))*innerHeight/2;var d=Math.hypot(e.clientX-px,e.clientY-py);if(d<rr*1.1&&d<bd){bd=d;best=o;}});
      return best;}
    function pop(o){o.popT=performance.now();var f=FACTS[fi++%FACTS.length];if(typeof window.toast==='function')window.toast('\ud83d\udca5 '+f);if(reduce)frame(performance.now());}
    document.addEventListener('pointerdown',function(e){
      if(!vis||e.button>0||e.target.closest('button,a,input,select,textarea,label,[role=button],.pq-stage,.pq-tabs,nav,header'))return;
      var b=hit(e);if(!b)return;drag=b;dsx=e.clientX;dsy=e.clientY;dmoved=false;tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;
      if(e.pointerType==='mouse'){document.body.style.userSelect='none';document.body.style.cursor='grabbing';}
    });
    addEventListener('pointermove',function(e){if(!drag)return;if(e.pointerType!=='mouse')return;tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;if(Math.hypot(e.clientX-dsx,e.clientY-dsy)>6)dmoved=true;},{passive:true});
    function release(ok){if(!drag)return;var o=drag;drag=null;document.body.style.userSelect='';document.body.style.cursor='';if(ok&&!dmoved)pop(o);else if(dmoved){o.spin=(o.vx||0)*2.5;if(typeof window.toast==='function'&&!window.__pqFlung){window.__pqFlung=1;window.toast('Nice throw! Click an object to pop it.');}}}
    addEventListener('pointerup',function(){release(true);});
    addEventListener('pointercancel',function(){release(false);});
    var WISH=['Make a wish: may your next big idea find you.','Shooting star! Tell a friend your type today.','Wish granted: you are more than one trait.','A star for you. Go take the 25 question test.'];var wi=0;
    function shoot(){if(!vis||reduce||document.hidden)return;var e=document.createElement('button');e.type='button';e.className='pq-shoot';e.setAttribute('aria-label','Shooting star, make a wish');
      var y=60+Math.random()*innerHeight*.5,x0=innerWidth*(.3+Math.random()*.6);e.style.cssText='left:'+x0+'px;top:'+y+'px';e.onclick=function(){e.remove();if(typeof window.toast==='function')window.toast('\u2728 '+WISH[wi++%WISH.length]);};
      document.body.appendChild(e);setTimeout(function(){e.remove();},2400);}
    if(!reduce)setInterval(shoot,11000);setTimeout(shoot,4000);
    function go(){if(!raf)raf=requestAnimationFrame(frame);}
    function check(){vis=!document.hidden&&!document.body.classList.contains('pq-lite')&&!home.classList.contains('hidden')&&home.offsetParent!==null;cv.style.display=vis?'':'none';if(!vis)tag.classList.remove('on');if(vis)go();}
    document.addEventListener('visibilitychange',check);
    new MutationObserver(check).observe(home,{attributes:true,attributeFilter:['class','style']});
    new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});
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
