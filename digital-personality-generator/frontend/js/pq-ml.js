/* PersonaIQ: MindLearn-style landing + dashboard pieces. Additive; safe to remove together with css/pq-ml.css. */
(function(){
  function greet(){ var h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
  function icon(){ var h = new Date().getHours(); return h < 5 || h >= 19 ? '🌙' : h < 12 ? '🌅' : '🌤'; }

  function hero(){
    var s = document.querySelector('#page-home > section'); if(!s || s.dataset.pqml) return; s.dataset.pqml = 1;
    var badge = [].slice.call(s.children).find(function(c){ return c.tagName === 'DIV' && /NEXT-GEN|PERSONALITY/i.test(c.textContent) && c.style && c.style.display.indexOf('inline-flex') > -1; });
    var g = document.createElement('div'); g.className = 'pq-greet'; g.textContent = icon() + ' ' + greet();
    if(badge) s.insertBefore(g, badge); else s.insertBefore(g, s.firstChild);
    [].slice.call(s.children).forEach(function(c){ if(c.tagName === 'DIV' && /DEEP QUESTIONS/i.test(c.textContent) && c.children.length >= 3) c.classList.add('pq-stats'); });
    var st = document.createElement('div'); st.className = 'pq-stage'; st.setAttribute('aria-hidden', 'true');
    st.innerHTML = '<div class="pq-ring"></div>' +
      '<div class="pq-tabs"><span>🧠 Your answers</span><span>🎯 Your type</span><span>📊 Your radar</span></div>' +
      '<div class="pq-chip" style="left:2%;top:24%">🦁 Spirit animal</div>' +
      '<div class="pq-chip" style="right:4%;top:19%"><b>86%</b> Openness</div>' +
      '<div class="pq-chip" style="left:-2%;top:56%">🎬 Movie match</div>' +
      '<div class="pq-chip" style="right:-1%;top:48%">💞 Compatibility</div>' +
      '<div class="pq-bubble"><span class="you">SAMPLE</span><div class="t">What is my personality type?</div><div class="d">You turn big ideas into systems that work. Strongest trait: Conscientiousness, 88%.</div><span class="tag">🏛️ The Architect</span></div>';
    s.appendChild(st);
    // marquee under the hero
    if(!document.querySelector('.pq-marquee')){
      var items = ['Big Five test','Radar chart','Your personality type','AI Twin chat','Spirit animal','Movie character match','Celebrity match','Compatibility with friends','Career roadmap','Colour palette','Wallpaper maker','Roast mode','Story poster','Delete anytime'];
      var chips = items.concat(items).map(function(t){ return '<span class="pq-mq-chip">' + t + '</span>'; }).join('');
      var m = document.createElement('div'); m.className = 'pq-marquee'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = '<div class="pq-mq-track">' + chips + '</div>';
      s.parentNode.insertBefore(m, s.nextSibling);
    }
  }

  function navLinks(){
    var logo = document.querySelector('.logo'); if(!logo || document.querySelector('.pq-nav-links')) return;
    var nav = logo.parentNode, secs = document.querySelectorAll('#page-home > section');
    var map = [['How it works', 1], ['Features', 3], ['Pricing', 5], ['FAQ', 6], ['Contact', 7]];
    var box = document.createElement('div'); box.className = 'pq-nav-links'; box.setAttribute('role', 'navigation'); box.setAttribute('aria-label', 'Sections');
    map.forEach(function(p){
      var sec = secs[p[1]]; if(!sec) return; sec.style.scrollMarginTop = '84px';
      var a = document.createElement('a'); a.textContent = p[0]; a.tabIndex = 0; a.setAttribute('role', 'link');
      function go(e){ if(e) e.preventDefault(); if(!document.getElementById('page-home') || document.getElementById('page-home').classList.contains('hidden')){ if(window.showPage) showPage('page-home'); } sec.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); }
      a.addEventListener('click', go); a.addEventListener('keydown', function(e){ if(e.key === 'Enter') go(e); });
      box.appendChild(a);
    });
    nav.appendChild(box);
  }

  /* ---- dashboard hero ---- */
  function userName(){
    var n = ''; try{ if(typeof US !== 'undefined' && US && US.name) n = US.name; }catch(e){}
    if(!n){ var d = document.getElementById('dn'); if(d) n = d.textContent; }
    n = String(n || '').trim(); if(!n || n === '—' || n === '-') return ''; return n.split(/\s+/)[0];
  }
  function clickSide(re){ var el = [].slice.call(document.querySelectorAll('#sidebar [onclick], .sidebar [onclick]')).find(function(e){ return re.test(e.textContent); }); if(el){ el.click(); return true; } return false; }
  function dash(){
    var o = document.getElementById('tab-overview'); if(!o) return;
    var box = document.getElementById('pq-dhero');
    if(!box){
      var old = o.firstElementChild; if(old && !old.classList.contains('pq-dhero')) old.classList.add('pq-old-head');
      box = document.createElement('div'); box.id = 'pq-dhero'; box.className = 'pq-dhero';
      box.innerHTML = '<div><div class="pq-kicker" id="pq-date"></div><h2 id="pq-dh"></h2><p>Your personality hub. Start a new assessment, or go back to your latest results.</p>' +
        '<div class="pq-dbtns"><button type="button" class="pq-dbtn" id="pq-d-new">Start new assessment</button><button type="button" class="pq-dbtn ghost" id="pq-d-chat">🤖 Chat with your Twin</button></div></div><div class="pq-sphere" aria-hidden="true"></div>';
      o.insertBefore(box, o.firstChild);
      document.getElementById('pq-d-new').onclick = function(){ if(!clickSide(/New Assessment/i) && window.loadQuiz) loadQuiz(); };
      document.getElementById('pq-d-chat').onclick = function(){ clickSide(/Chat Twin|Twin/i); };
    }
    var nm = userName();
    document.getElementById('pq-dh').innerHTML = greet() + (nm ? ', <em></em>.' : '.');
    var em = box.querySelector('h2 em'); if(em) em.textContent = nm;
    document.getElementById('pq-date').textContent = new Date().toLocaleDateString('en-US', {weekday:'long', month:'short', day:'numeric'}).toUpperCase();
  }

  function boot(){ hero(); navLinks(); dash(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 700); }); else setTimeout(boot, 700);
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ var nm = userName(), h = document.getElementById('pq-dh'); if(!h){ dash(); } else { var em = h.querySelector('em'); if((em ? em.textContent : '') !== nm) dash(); } }, 500); }).observe(document.body, {childList:true, subtree:true, characterData:true});
})();
