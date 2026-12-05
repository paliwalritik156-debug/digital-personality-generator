/* PersonaIQ 3D layer: hero "digital soul" object + tilt/glare on cards. Purely additive, safe to remove. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Hero 3D object ---------- */
  function initOrb(){
    if(!window.THREE) return;
    var hero = document.querySelector('#page-home section');
    if(!hero || document.getElementById('pq-orb')) return;
    var cv = document.createElement('canvas'); cv.id = 'pq-orb';
    cv.setAttribute('aria-hidden','true');
    hero.insertBefore(cv, hero.firstChild);
    var r;
    try{ r = new THREE.WebGLRenderer({canvas:cv, alpha:true, antialias:true}); }catch(e){ cv.remove(); return; }
    var small = innerWidth < 700;
    r.setPixelRatio(Math.min(devicePixelRatio||1, small ? 1.5 : 2));
    var s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100); cam.position.z = 9;
    var root = new THREE.Group(); s.add(root);

    var cols = [0x8B5CF6, 0x06B6D4, 0xEC4899, 0xF59E0B, 0x34D399]; // O C E A N
    function wire(geo, color, op){ return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color:color, wireframe:true, transparent:true, opacity:op})); }
    var core = wire(new THREE.IcosahedronGeometry(1.5, 1), 0x8B5CF6, 0.55); root.add(core);
    var shell = wire(new THREE.IcosahedronGeometry(2.3, 2), 0x06B6D4, 0.16); root.add(shell);
    var glow = new THREE.Mesh(new THREE.SphereGeometry(0.9, 32, 32), new THREE.MeshBasicMaterial({color:0xA78BFA, transparent:true, opacity:0.22})); root.add(glow);
    var rings = [];
    [[3.0,0.012,1.2,0.2,0x8B5CF6],[3.5,0.01,0.4,1.1,0x06B6D4],[4.0,0.008,1.9,0.7,0xEC4899]].forEach(function(c){
      var m = new THREE.Mesh(new THREE.TorusGeometry(c[0], c[1], 8, 160), new THREE.MeshBasicMaterial({color:c[4], transparent:true, opacity:0.5}));
      m.rotation.x = c[2]; m.rotation.y = c[3]; root.add(m); rings.push(m);
    });
    var orbs = cols.map(function(c, i){
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshBasicMaterial({color:c}));
      var halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 20), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.18}));
      m.add(halo); root.add(m); return {m:m, lv:0, boost:0, a:i/5*Math.PI*2, rad:3.0 + (i%3)*0.5, tilt:0.5+i*0.35, sp:0.25+i*0.05};
    });
    window.pqOrb = { levels:function(a){ orbs.forEach(function(ob,i){ if(a && a[i] != null) ob.lv = a[i]; }); }, pulse:function(i){ if(orbs[i]) orbs[i].boost = 1; }, color:function(i){ if(cols[i] != null) core.material.color.setHex(cols[i]); } };
    var N = 260, pos = new Float32Array(N*3);
    for(var i=0;i<N;i++){ var th=Math.random()*6.283, ph=Math.acos(2*Math.random()-1), rd=2.6+Math.random()*2.4; pos[i*3]=rd*Math.sin(ph)*Math.cos(th); pos[i*3+1]=rd*Math.sin(ph)*Math.sin(th); pos[i*3+2]=rd*Math.cos(ph); }
    var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos,3));
    var dust = new THREE.Points(pg, new THREE.PointsMaterial({color:0xC4B5FD, size:0.035, transparent:true, opacity:0.8})); root.add(dust);

    function size(){
      var w = cv.clientWidth || 600, h = cv.clientHeight || 600;
      r.setSize(w, h, false); cam.aspect = w/h; cam.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);
    var mx=0, my=0, tx=0, ty=0, t0=performance.now(), vis=true, running=false;
    addEventListener('mousemove', function(e){ mx=(e.clientX/innerWidth-0.5); my=(e.clientY/innerHeight-0.5); }, {passive:true});
    function frame(now){
      if(!vis){ running=false; return; }
      var t = (now - t0)/1000;
      tx += (mx*0.9 - tx)*0.05; ty += (my*0.6 - ty)*0.05;
      root.rotation.y = t*0.18 + tx; root.rotation.x = Math.sin(t*0.3)*0.12 + ty;
      core.rotation.y = -t*0.35; core.rotation.z = t*0.12; shell.rotation.y = t*0.1; shell.rotation.x = t*0.06;
      glow.scale.setScalar(1 + Math.sin(t*1.6)*0.07);
      rings.forEach(function(m,i){ m.rotation.z = t*(0.12+i*0.05); });
      orbs.forEach(function(o){ o.boost *= 0.93; o.m.scale.setScalar(1 + o.lv*1.1 + o.boost*0.9); var a=o.a+t*o.sp; o.m.position.set(Math.cos(a)*o.rad, Math.sin(a)*Math.sin(o.tilt)*o.rad*0.6, Math.sin(a)*Math.cos(o.tilt)*o.rad); });
      r.render(s, cam);
      if(!reduce) requestAnimationFrame(frame); else running=false;
    }
    function start(){ if(!running){ running=true; requestAnimationFrame(frame); } }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ vis = es[0].isIntersecting && !document.hidden; if(vis) start(); }, {threshold:0.01}).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){ vis = !document.hidden; if(vis) start(); });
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
