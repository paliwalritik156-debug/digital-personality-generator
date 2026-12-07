/* PersonaIQ 3D layer: hero "digital soul" object + tilt/glare on cards. Purely additive, safe to remove. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Hero 3D: particle cloud that morphs  25 answers -> soul sphere -> radar ---------- */
  function initOrb(){
    if(!window.THREE) return;
    var hero = document.querySelector('#page-home section');
    if(!hero || document.getElementById('pq-orb')) return;
    var cv = document.createElement('canvas'); cv.id = 'pq-orb';
    cv.setAttribute('aria-hidden','true');
    hero.insertBefore(cv, hero.firstChild);
    var r;
    try{ r = new THREE.WebGLRenderer({canvas:cv, alpha:true, antialias:true}); }catch(e){ cv.remove(); return; }
    var small = innerWidth < 760;
    r.setPixelRatio(Math.min(devicePixelRatio||1, small ? 1.5 : 1.75));
    r.setClearColor(0x000000, 0);
    var s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400); cam.position.z = small ? 25 : 22;
    var root = new THREE.Group(); s.add(root);
    function rnd(a,b){ return a + Math.random()*(b-a); }
    function tex(inner){ var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0, inner); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0,0,128,128); return new THREE.CanvasTexture(c); }

    // soft glow behind everything (fake bloom)
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({map:tex('rgba(124,92,252,0.55)'), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true, opacity:0.9}));
    glow.scale.set(30,30,1); glow.position.z = -4; root.add(glow);

    // iridescent glass core (shows when the cloud forms the sphere)
    var coreMat = new THREE.ShaderMaterial({
      uniforms:{uTime:{value:0}, uBoost:{value:0}},
      vertexShader:'varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float uTime; uniform float uBoost;\n'+
        'void main(){ vec3 p = position + normal * (sin(position.x*1.7+uTime*1.1) + sin(position.y*2.1+uTime*0.9) + sin(position.z*1.9+uTime*1.3)) * (0.08 + uBoost*0.12);\n'+
        ' vec4 mv = modelViewMatrix * vec4(p,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vP = p; gl_Position = projectionMatrix * mv; }',
      fragmentShader:'uniform float uTime; uniform float uBoost; varying vec3 vN; varying vec3 vV; varying vec3 vP;\n'+
        'void main(){ float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.0); float t = uTime*0.35 + vP.x*0.15 + vP.y*0.1;\n'+
        ' vec3 a = vec3(0.13,0.83,0.93), b = vec3(0.55,0.36,0.99), c = vec3(1.0,0.44,0.71); vec3 rim = mix(mix(a,b,0.5+0.5*sin(t)), c, 0.5+0.5*sin(t*0.7+2.0));\n'+
        ' float stripe = 0.5 + 0.5*sin(vP.y*3.0 + uTime*1.4); vec3 body = vec3(0.04,0.03,0.12) + b*0.12*stripe; gl_FragColor = vec4(body + rim*(f*1.6 + 0.14) + rim*uBoost*0.4, 1.0); }'
    });
    var core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.7, 4), coreMat); root.add(core);
    var wire = new THREE.Mesh(new THREE.IcosahedronGeometry(3.15, 1), new THREE.MeshBasicMaterial({color:0x22D3EE, wireframe:true, transparent:true, opacity:0.28})); root.add(wire);

    // morphing particle cloud
    var MN = small ? 2600 : 6500;
    var sGrid = new Float32Array(MN*3), sSph = new Float32Array(MN*3), sRad = new Float32Array(MN*3);
    var i, k;
    for(i=0;i<MN;i++){
      var c = i % 25, col = c % 5, row = (c/5)|0, cx = (col-2)*3.0, cy = (2-row)*3.0, x, y;
      if(Math.random() < 0.55){ var e = (Math.random()*4)|0, u = rnd(-1.05,1.05); x = e<2 ? u : (e===2?-1.05:1.05); y = e<2 ? (e===0?1.05:-1.05) : u; }
      else { x = rnd(-0.55,0.55); y = rnd(-0.55,0.55); }
      sGrid[i*3] = cx + x; sGrid[i*3+1] = cy + y; sGrid[i*3+2] = rnd(-0.15,0.15);
      var yy = 1 - (i/(MN-1))*2, rr = Math.sqrt(1-yy*yy), th = Math.PI*(1+Math.sqrt(5))*i, R = 6.4 + (Math.random()<0.16 ? rnd(-1.3,1.3) : rnd(-0.1,0.1));
      sSph[i*3] = Math.cos(th)*rr*R; sSph[i*3+1] = yy*R; sSph[i*3+2] = Math.sin(th)*rr*R;
    }
    function buildRadar(vals){
      var V = vals.map(function(v){ return Math.max(0.12, v) * 6.6; });
      function pt(j, rad){ var a = -Math.PI/2 + (j%5)*Math.PI*2/5; return [Math.cos(a)*rad, Math.sin(a)*rad]; }
      for(var q=0;q<MN;q++){
        var m = Math.random(), x2, y2, j, f;
        if(m < 0.22){ j = (Math.random()*5)|0; f = Math.random(); var A = pt(j, 6.6), B = pt(j+1, 6.6); x2 = A[0]+(B[0]-A[0])*f; y2 = A[1]+(B[1]-A[1])*f; }
        else if(m < 0.34){ var lv = Math.random()<0.5 ? 0.66 : 0.33; j = (Math.random()*5)|0; f = Math.random(); var A2 = pt(j, 6.6*lv), B2 = pt(j+1, 6.6*lv); x2 = A2[0]+(B2[0]-A2[0])*f; y2 = A2[1]+(B2[1]-A2[1])*f; }
        else if(m < 0.46){ j = (Math.random()*5)|0; f = Math.random(); var E = pt(j, 6.6); x2 = E[0]*f; y2 = E[1]*f; }
        else { j = (Math.random()*5)|0; var P1 = pt(j, V[j]), P2 = pt(j+1, V[(j+1)%5]), a1 = Math.random(), b1 = Math.random(); if(a1+b1>1){ a1 = 1-a1; b1 = 1-b1; } x2 = P1[0]*a1 + P2[0]*b1; y2 = P1[1]*a1 + P2[1]*b1; }
        sRad[q*3] = x2; sRad[q*3+1] = y2; sRad[q*3+2] = rnd(-0.2,0.2);
      }
    }
    buildRadar([0.86,0.64,0.72,0.58,0.31]);
    var rr4 = new Float32Array(MN*4); for(i=0;i<rr4.length;i++) rr4[i] = Math.random();
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(sGrid,3));
    geo.setAttribute('aB', new THREE.BufferAttribute(sSph,3));
    var radAttr = new THREE.BufferAttribute(sRad,3); geo.setAttribute('aC', radAttr);
    geo.setAttribute('aR', new THREE.BufferAttribute(rr4,4));
    var mat = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
      uniforms:{uPhase:{value:0}, uTime:{value:0}, uMouse:{value:new THREE.Vector2(99,99)}, uBoost:{value:0}, uKick:{value:0}, uTone:{value:1}, uAlphaK:{value:1}, uPx:{value:r.getPixelRatio()}},
      vertexShader:'attribute vec3 aB; attribute vec3 aC; attribute vec4 aR; uniform float uPhase, uTime, uBoost, uKick, uPx, uTone, uAlphaK; uniform vec2 uMouse; varying vec3 vCol; varying float vA;\n'+
        'vec3 pick(float i, vec3 a, vec3 b, vec3 c){ return i < 0.5 ? a : (i < 1.5 ? b : c); }\n'+
        'void main(){ float ph = mod(uPhase, 3.0); float i0 = floor(ph); float f = fract(ph); float i1 = mod(i0 + 1.0, 3.0); float e = f*f*(3.0-2.0*f);\n'+
        ' vec3 p0 = pick(i0, position, aB, aC), p1 = pick(i1, position, aB, aC); vec3 p = mix(p0, p1, clamp(e*1.25 - aR.x*0.25, 0.0, 1.0)); float burst = sin(e*3.14159);\n'+
        ' p += (aR.xyz - 0.5) * (9.0*burst + 12.0*uKick); p += normalize(p + 0.0001) * uKick * 3.0 * aR.y;\n'+
        ' p.xz += vec2(cos(uTime*0.6 + aR.w*6.28), sin(uTime*0.5 + aR.w*6.28)) * 0.07; p.y += sin(uTime*1.2 + aR.w*20.0) * 0.07;\n'+
        ' vec2 d = p.xy - uMouse; float dl = length(d); p.xy += normalize(d + 0.0001) * smoothstep(3.6, 0.0, dl) * 2.4; p.z += smoothstep(3.6, 0.0, dl) * 1.4;\n'+
        ' vec3 cG = vec3(0.45,0.88,1.0), cS = vec3(0.62,0.45,1.0), cR = vec3(1.0,0.50,0.75); vec3 c0 = pick(i0, cG, cS, cR), c1 = pick(i1, cG, cS, cR);\n'+
        ' vCol = mix(c0, c1, e) + vec3(0.0,0.25,0.3) * smoothstep(0.55, 1.0, aR.x) * 0.5; vA = 0.6 + 0.4*aR.y + uBoost*0.3;\n'+
        ' vec4 mv = modelViewMatrix * vec4(p,1.0); gl_PointSize = (0.8 + aR.z*1.1 + burst*0.8 + uBoost*0.6) * uPx * (22.0 / -mv.z) * 2.3; gl_Position = projectionMatrix * mv; }',
      fragmentShader:'varying vec3 vCol; varying float vA; uniform float uTone, uAlphaK; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q); if(d > 0.5) discard; float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vCol * uTone * (0.6 + a), min(1.0, a * vA * uAlphaK)); }'
    });
    var cloud = new THREE.Points(geo, mat); cloud.frustumCulled = false; root.add(cloud);

    // spiral galaxy dust
    var dotTex = tex('rgba(255,255,255,1)'), GC = small ? 700 : 1500, gp = new Float32Array(GC*3), gc = new Float32Array(GC*3);
    var cA = new THREE.Color(0x22D3EE), cB = new THREE.Color(0x8B6BFF), cC = new THREE.Color(0xFF6FB5);
    for(i=0;i<GC;i++){ var arm = i%3, rd = 8 + Math.pow(Math.random(),0.7)*11, ang = rd*0.5 + arm*(Math.PI*2/3) + (Math.random()-0.5)*0.5; gp[i*3] = Math.cos(ang)*rd; gp[i*3+1] = (Math.random()-0.5)*(1.4+rd*0.12); gp[i*3+2] = Math.sin(ang)*rd; var cl = (arm===0?cA:arm===1?cB:cC).clone().lerp(cB, Math.random()*0.4); gc[i*3]=cl.r; gc[i*3+1]=cl.g; gc[i*3+2]=cl.b; }
    var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp,3)); gg.setAttribute('color', new THREE.BufferAttribute(gc,3));
    var galaxy = new THREE.Points(gg, new THREE.PointsMaterial({size:0.4, map:dotTex, vertexColors:true, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending, depthWrite:false}));
    galaxy.rotation.x = 0.9; galaxy.rotation.z = -0.25; root.add(galaxy);

    // five trait orbs (O C E A N) orbit outside the cloud and react to quick-test answers
    var cols = [0x8B5CF6, 0x06B6D4, 0xEC4899, 0xF59E0B, 0x34D399];
    var orbs = cols.map(function(c, i){
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 20), new THREE.MeshBasicMaterial({color:c}));
      var halo = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 20), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.2})); m.add(halo); root.add(m);
      return {m:m, lv:0, boost:0, a:i/5*Math.PI*2, rad:7.0 + (i%3)*0.5, tilt:0.5+i*0.35, sp:0.22+i*0.05};
    });

    // phase machine: 0 = 25 answers, 1 = soul sphere, 2 = radar
    var lightNow = false, ph = 0, startPh = 0, moving = false, holdT = 0, hold = false, holdTarget = 0, kick = 0, lastTab = -1;
    function setTab(n){ if(n === lastTab) return; lastTab = n; var tabs = document.querySelectorAll('.pq-tabs span'); tabs.forEach(function(t, i){ t.classList.toggle('on', i === n); }); }
    function goShape(n, pin){ var cur = ((ph % 3) + 3) % 3; holdTarget = ph + ((n - cur + 3) % 3); hold = !!pin; if(!pin){ moving = false; } kick = Math.max(kick, 0.25); }
    var tabs0 = document.querySelectorAll('.pq-tabs span');
    tabs0.forEach(function(t, i){ t.tabIndex = 0; t.setAttribute('role','button'); var shape = [0,1,2][i]; function go(){ goShape(shape, true); setTab(i); } t.addEventListener('click', go); t.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } }); });
    setTab(0);
    window.pqOrb = {
      levels:function(a){
        var any = false; orbs.forEach(function(ob,i){ if(a && a[i] != null){ ob.lv = a[i]; if(a[i] > 0) any = true; } });
        if(any){ var v = orbs.map(function(o){ return 0.15 + o.lv*0.85; }); buildRadar(v); radAttr.needsUpdate = true; goShape(2, true); setTab(2); }
        else { hold = false; setTab(0); }
      },
      pulse:function(i){ if(orbs[i]) orbs[i].boost = 1; kick = Math.max(kick, 0.3); },
      color:function(i){ if(cols[i] != null) wire.material.color.setHex(cols[i]); }
    };

    function size(){ var w = cv.clientWidth || 600, h = cv.clientHeight || 600; r.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix(); }
    size(); addEventListener('resize', size);
    var mx=0, my=0, tx=0, ty=0, mxw=99, myw=99, t0=performance.now(), last=t0, vis=true, running=false;
    addEventListener('mousemove', function(e){
      mx=(e.clientX/innerWidth-0.5); my=(e.clientY/innerHeight-0.5);
      var b = cv.getBoundingClientRect(); if(b.width){ var nx = (e.clientX-b.left)/b.width*2-1, ny = -((e.clientY-b.top)/b.height*2-1), vh = 2*cam.position.z*Math.tan(25*Math.PI/180); mxw = nx*vh*cam.aspect/2; myw = ny*vh/2; }
    }, {passive:true});
    hero.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('a,button,input,.pq-bubble,.pq-tabs,.pq-chip,nav')) return; var b = cv.getBoundingClientRect(); if(e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return; hold = false; moving = true; holdT = 0; startPh = Math.round(ph); kick = 1; });

    function frame(now){
      if(!vis){ running=false; return; }
      var t = (now - t0)/1000, dt = Math.min((now - last)/1000, 0.1); last = now;
      tx += (mx*0.9 - tx)*0.05; ty += (my*0.6 - ty)*0.05;
      if(hold){ ph += (holdTarget - ph)*Math.min(1, dt*2.6); if(Math.abs(holdTarget - ph) < 0.004) ph = holdTarget; }
      else if(moving){ ph += dt/1.8; }
      else { holdT += dt; if(holdT > 3.4){ moving = true; holdT = 0; startPh = Math.round(ph); } }
      if(moving && !hold){ if(ph >= startPh + 1){ ph = startPh + 1; moving = false; holdT = 0; var sh = ((Math.round(ph)%3)+3)%3; setTab(sh===0?0:sh===1?1:2); } }
      if(ph > 3000) ph -= 3000;
      kick *= 0.94;
      var L = document.body.classList.contains('light-mode');
      if(L !== lightNow){ lightNow = L; var bl = L ? THREE.NormalBlending : THREE.AdditiveBlending; mat.blending = bl; galaxy.material.blending = bl; glow.material.blending = bl; mat.uniforms.uTone.value = L ? 0.5 : 1; mat.uniforms.uAlphaK.value = L ? 2.2 : 1; galaxy.material.color.setHex(L ? 0x6D28D9 : 0xffffff); galaxy.material.opacity = L ? 0.6 : 0.85; glow.visible = !L; glow.material.needsUpdate = true; mat.needsUpdate = true; galaxy.material.needsUpdate = true; }
      var c3 = ((ph % 3) + 3) % 3, i0 = Math.floor(c3), f = c3 - i0, e = f*f*(3-2*f), w1 = i0===1 ? 1-e : ((i0+1)%3===1 ? e : 0), w2 = i0===2 ? 1-e : ((i0+1)%3===2 ? e : 0), flat = 1 - 0.9*Math.max(w2, (i0===0 ? 1-e : ((i0+1)%3===0 ? e : 0)));
      mat.uniforms.uPhase.value = ph; mat.uniforms.uTime.value = t; mat.uniforms.uKick.value = kick; mat.uniforms.uMouse.value.set(mxw - 0, myw);
      var boost = 0; orbs.forEach(function(o){ o.boost *= 0.93; if(o.boost > boost) boost = o.boost; }); mat.uniforms.uBoost.value = boost; coreMat.uniforms.uBoost.value = boost;
      coreMat.uniforms.uTime.value = t; core.scale.setScalar(Math.max(0.001, w1)); wire.scale.setScalar(Math.max(0.001, w1)); core.rotation.y = t*0.25; wire.rotation.y = -t*0.18; wire.rotation.x = t*0.1;
      root.rotation.y = (Math.sin(t*0.25)*0.25 + tx*0.8)*flat; root.rotation.x = (Math.sin(t*0.3)*0.07 + ty*0.5)*flat; root.position.y = 1.0; galaxy.rotation.y = t*0.05;
      glow.material.opacity = (lightNow ? 0.22 : 0.7) + 0.12*Math.sin(t*1.2) + boost*0.15;
      orbs.forEach(function(o){ o.m.scale.setScalar(1 + o.lv*0.9 + o.boost*0.9); var a=o.a+t*o.sp; o.m.position.set(Math.cos(a)*o.rad, Math.sin(a)*Math.sin(o.tilt)*o.rad*0.55, Math.sin(a)*Math.cos(o.tilt)*o.rad*0.6); });
      r.render(s, cam);
      if(!reduce) requestAnimationFrame(frame); else running=false;
    }
    function start(){ if(!running){ running=true; requestAnimationFrame(frame); } }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ vis = es[0].isIntersecting && !document.hidden; if(vis) start(); }, {threshold:0.01}).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){ vis = !document.hidden; if(vis){ last = performance.now(); start(); } });
    start();
  }

  /* ---------- 2. 3D tilt + glare on cards ---------- */
  var SEL = '.ov-stat, .qa-card, .compat-card, .hist-card, .feat-card, .bento-card, #page-home section > div > div > div[style*="border-radius:2"]';
  function bindTilt(root){
    if(reduce || matchMedia('(hover: none)').matches) return;
    (root || document).querySelectorAll(SEL).forEach(function(el){
      if(el.__pq) return;
      var bb = el.getBoundingClientRect();
      if(bb.width && (bb.width < 140 || bb.width > 620 || bb.height > 460)) return;   // skip tiny pills and huge layout boxes
      el.__pq = 1; el.classList.add('pq-tilt');
      el.addEventListener('mousemove', function(e){
        var b = el.getBoundingClientRect(), px = (e.clientX-b.left)/b.width, py = (e.clientY-b.top)/b.height;
        el.style.setProperty('--rx', ((0.5-py)*9).toFixed(2)+'deg');
        el.style.setProperty('--ry', ((px-0.5)*11).toFixed(2)+'deg');
        el.style.setProperty('--gx', (px*100).toFixed(1)+'%'); el.style.setProperty('--gy', (py*100).toFixed(1)+'%');
      });
      el.addEventListener('mouseleave', function(){ el.style.setProperty('--rx','0deg'); el.style.setProperty('--ry','0deg'); });
    });
  }

  function boot(){ initOrb(); bindTilt(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 1200); });
  else setTimeout(boot, 1200);
  // dashboard and results render later: rescan lazily
  var rescanT; new MutationObserver(function(){ clearTimeout(rescanT); rescanT = setTimeout(function(){ bindTilt(); }, 400); }).observe(document.body, {childList:true, subtree:true});
})();
