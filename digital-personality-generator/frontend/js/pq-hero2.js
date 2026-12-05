/* PersonaIQ hero v2: live quick test, reactive 3D orb, glow, scroll story, compare demo, type gallery. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TR = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var NAMES = ['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'];
  var Q = [
    'I enjoy trying new ideas and unusual experiences.',
    'I plan ahead and finish what I start.',
    'I feel energised when I am around other people.',
    'I go out of my way to help others.',
    'I often feel stressed or worry a lot.'
  ];
  var LINE = ['You lean towards new ideas and curiosity.','You lean towards planning and follow-through.','You lean towards energy from other people.','You lean towards warmth and cooperation.','You tend to feel things strongly and worry more than most.'];
  function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }

  /* ---------- 1+2. live quick test inside the hero (desktop), drives the 3D orb ---------- */
  var RULES=[['🔮','Visionary',function(v){return v[0]>=70&&v[2]>=60;}],['🛡️','Guardian',function(v){return v[1]>=70&&v[3]>=65;}],['🤝','Diplomat',function(v){return v[3]>=70&&v[2]>=60;}],['🏛️','Architect',function(v){return v[1]>=70&&v[0]>=65;}],['🧭','Explorer',function(v){return v[0]>=75&&v[1]<55;}],['⚡','Commander',function(v){return v[2]>=75&&v[1]>=65;}],['💖','Empath',function(v){return v[3]>=75&&v[4]>=55;}],['🔬','Analyst',function(v){return v[1]>=75&&v[2]<45;}],['🌿','Mediator',function(v){return v[3]>=65&&v[4]<45;}],['🎭','Maverick',function(v){return v[0]>=70&&v[3]<45;}]];
  function typeOf(v){for(var i=0;i<RULES.length;i++)if(RULES[i][2](v))return RULES[i][0]+' The '+RULES[i][1];return '✨ The Individual';}
  function live(){
    var stage = document.querySelector('.pq-stage'), bubble = stage && stage.querySelector('.pq-bubble');
    if(!bubble || bubble.dataset.live) return; bubble.dataset.live = 1;
    stage.removeAttribute('aria-hidden');
    var sample = bubble.innerHTML, ans = [];
    bubble.classList.add('pq-live');
    function renderSample(){
      ans = []; if(window.pqOrb) pqOrb.levels([0,0,0,0,0]);
      bubble.innerHTML = sample + '<button type="button" class="pq-try">Try a 30-second quick read ▸</button>';
      bubble.querySelector('.pq-try').onclick = function(){ ask(0); };
    }
    function ask(i){
      var dots = [1,2,3,4,5].map(function(v){ return '<button type="button" data-v="' + v + '" aria-label="' + v + ' out of 5">' + v + '</button>'; }).join('');
      bubble.innerHTML = '<div class="pq-lq-top"><span class="you">QUESTION ' + (i + 1) + ' / 5</span><span class="pq-lq-bar"><i style="width:' + (i / 5 * 100) + '%"></i></span></div>' +
        '<div class="t">' + Q[i] + '</div><div class="pq-lq-scale"><small>Not me</small>' + dots + '<small>Very me</small></div>';
      bubble.querySelectorAll('.pq-lq-scale button').forEach(function(b){
        b.onclick = function(){
          var v = +b.dataset.v; ans[i] = v; b.classList.add('on');
          if(window.pqOrb){ pqOrb.levels(ans.map(function(x){ return x == null ? 0 : (x - 1) / 4; }).concat([0,0,0,0,0]).slice(0, 5)); pqOrb.pulse(i); pqOrb.color(i); }
          setTimeout(function(){ i < 4 ? ask(i + 1) : done(); }, reduce ? 0 : 380);
        };
      });
    }
    function done(){
      var vals = ans.map(function(v){ return Math.round((v - 1) / 4 * 100); }), top = 0; vals.forEach(function(v, k){ if(v > vals[top]) top = k; });
      bubble.innerHTML = '<span class="you">YOUR QUICK READ</span><div class="t">' + typeOf(vals) + '</div><div class="d" style="margin-bottom:2px">Strongest trait: ' + NAMES[top] + '</div><div class="d">' + LINE[top] + '</div>' +
        (window.pqRadar ? '<div style="max-width:210px;margin:6px auto 0">' + pqRadar(vals, 'Your quick read radar chart') + '</div>' : '') +
        '<div class="d" style="font-size:.7rem;margin-top:4px">This type is a rough guess from only 5 answers. The full test is far more reliable.</div>' +
        '<div class="pq-lq-actions"><button type="button" class="pq-try go">Take the full test →</button><button type="button" class="pq-try ghost">Retry</button></div>';
      bubble.querySelector('.go').onclick = function(){ if(window.handleStart) handleStart(); };
      bubble.querySelector('.ghost').onclick = renderSample;
    }
    renderSample();
  }

  /* ---------- 5. mouse glow + parallax ---------- */
  function glow(){
    var hero = document.querySelector('#page-home > section'); if(!hero || hero.dataset.glow) return; hero.dataset.glow = 1;
    if(reduce || matchMedia('(hover: none)').matches) return;
    var g = el('div', 'pq-glow'); g.setAttribute('aria-hidden', 'true'); hero.insertBefore(g, hero.firstChild);
    var raf = 0, nx = 0, ny = 0, mx = 50, my = 40;
    hero.addEventListener('mousemove', function(e){
      var b = hero.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 100; my = (e.clientY - b.top) / b.height * 100;
      nx = (e.clientX - b.left) / b.width - 0.5; ny = (e.clientY - b.top) / b.height - 0.5;
      if(!raf) raf = requestAnimationFrame(function(){ raf = 0; hero.style.setProperty('--mx', mx.toFixed(1) + '%'); hero.style.setProperty('--my', my.toFixed(1) + '%'); hero.style.setProperty('--px', nx.toFixed(3)); hero.style.setProperty('--py', ny.toFixed(3)); });
    }, {passive:true});
  }

  /* ---------- 3. scroll story ---------- */
  function story(){
    var prev = document.getElementById('pq-prev'); if(!prev || document.getElementById('pq-story')) return;
    var sec = el('section', 'pq-story'); sec.id = 'pq-story';
    sec.innerHTML = '<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">How it works</span><h2>From 25 answers to <span class="pq-grad">your personality profile</span></h2></div>' +
      '<div class="pq-story-grid"><div class="pq-steps">' +
      '<div class="pq-step" data-i="0"><span class="pq-kicker">STEP 1</span><h3>Answer 25 questions</h3><p>Tap a number from 1 to 5 for each statement. It takes about 5 minutes, and there are no wrong answers.</p></div>' +
      '<div class="pq-step" data-i="1"><span class="pq-kicker">STEP 2</span><h3>See your radar and your type</h3><p>Your answers become five Big Five trait scores. They also decide which of 10 personality types fits you best.</p></div>' +
      '<div class="pq-step" data-i="2"><span class="pq-kicker">STEP 3</span><h3>Get insights and share them</h3><p>Read AI-written insights, meet your spirit animal, compare with friends, and share your result as a story poster.</p></div>' +
      '</div><div class="pq-visual" aria-hidden="true">' +
      '<div class="pq-pane on" data-i="0"><div class="pq-qgrid">' + Array(25).join('.').split('.').map(function(_, k){ return '<i style="animation-delay:' + (k * 0.09).toFixed(2) + 's"></i>'; }).join('') + '</div><div class="pq-pane-cap">25 / 25</div></div>' +
      '<div class="pq-pane" data-i="1">' + (window.pqRadar ? pqRadar([88, 64, 72, 58, 31], 'Example radar') : '') + '<div class="pq-pane-cap">🏛️ The Architect</div></div>' +
      '<div class="pq-pane" data-i="2"><div class="pq-mini-poster"><small>MY PERSONALITY TYPE</small><div class="em">🧭</div><b>The Explorer</b><span>Curious first, careful second.</span><div class="bars"><i style="width:91%"></i><i style="width:70%"></i><i style="width:55%"></i><i style="width:48%"></i><i style="width:30%"></i></div></div><div class="pq-pane-cap">Story poster</div></div>' +
      '</div></div></div>';
    prev.parentNode.insertBefore(sec, prev.nextSibling);
    var panes = sec.querySelectorAll('.pq-pane'), steps = sec.querySelectorAll('.pq-step');
    function on(i){ panes.forEach(function(p){ p.classList.toggle('on', +p.dataset.i === i); }); steps.forEach(function(s){ s.classList.toggle('on', +s.dataset.i === i); }); }
    on(0);
    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) on(+e.target.dataset.i); }); }, {rootMargin:'-42% 0px -42% 0px'});
      steps.forEach(function(s){ io.observe(s); });
    }
  }

  /* ---------- 4. type gallery ---------- */
  var TYPES = [
    ['🔮','Visionary','You see what could be, and bring people along.','Openness 70+ and Extraversion 60+','#8B5CF6'],
    ['🛡️','Guardian','Steady, loyal and the one people rely on.','Conscientiousness 70+ and Agreeableness 65+','#06B6D4'],
    ['🤝','Diplomat','You make every room feel easier to be in.','Agreeableness 70+ and Extraversion 60+','#EC4899'],
    ['🏛️','Architect','You turn big ideas into systems that work.','Conscientiousness 70+ and Openness 65+','#6366F1'],
    ['🧭','Explorer','Curious first, careful second.','Openness 75+ and Conscientiousness under 55','#F59E0B'],
    ['⚡','Commander','Energy, drive and a plan to match.','Extraversion 75+ and Conscientiousness 65+','#EF4444'],
    ['💖','Empath','You feel deeply and care even more.','Agreeableness 75+ and Neuroticism 55+','#F472B6'],
    ['🔬','Analyst','Quiet focus. Sharp thinking.','Conscientiousness 75+ and Extraversion under 45','#0EA5E9'],
    ['🌿','Mediator','Calm, fair and hard to rattle.','Agreeableness 65+ and Neuroticism under 45','#34D399'],
    ['🎭','Maverick','You question the rules and write your own.','Openness 70+ and Agreeableness under 45','#A855F7']
  ];
  function gallery(){
    var anchor = document.getElementById('pq-story') || document.getElementById('pq-prev'); if(!anchor || document.getElementById('pq-types')) return;
    var sec = el('section', 'pq-types-sec'); sec.id = 'pq-types';
    sec.innerHTML = '<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">10 personality types</span><h2>Which one <span class="pq-grad">are you?</span></h2><p>Your type comes from your five trait scores. Each card shows what it takes to land on it.</p></div>' +
      '<div class="pq-gal-wrap"><button type="button" class="pq-gal-btn l" aria-label="Previous types">‹</button><div class="pq-gal" tabindex="0" aria-label="Personality types">' +
      TYPES.map(function(t){ return '<article class="pq-type" style="--c:' + t[4] + '"><div class="em">' + t[0] + '</div><h3>The ' + t[1] + '</h3><p>' + t[2] + '</p><small>' + t[3] + '</small></article>'; }).join('') +
      '</div><button type="button" class="pq-gal-btn r" aria-label="Next types">›</button></div>' +
      '<p class="pq-note" style="text-align:center">When more than one fits, the first card in this list wins. If none fit, you get "The Individual", a mix that is entirely your own.</p></div>';
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    var gal = sec.querySelector('.pq-gal');
    function by(d){ gal.scrollBy({left: d * 270, behavior: reduce ? 'auto' : 'smooth'}); }
    sec.querySelector('.l').onclick = function(){ by(-1); }; sec.querySelector('.r').onclick = function(){ by(1); };
    gal.addEventListener('keydown', function(e){ if(e.key === 'ArrowRight'){ e.preventDefault(); by(1); } if(e.key === 'ArrowLeft'){ e.preventDefault(); by(-1); } });
  }

  /* ---------- 6. compare demo ---------- */
  function compare(){
    var f = document.querySelector('#pq-prev .pq-friend'); if(!f || f.dataset.cmp) return; f.dataset.cmp = 1;
    function poly(v, c, o){ var pts = v.map(function(x, i){ var a = -Math.PI / 2 + i * 2 * Math.PI / 5, r = 80 * x / 100; return (100 + Math.cos(a) * r).toFixed(1) + ',' + (100 + Math.sin(a) * r).toFixed(1); }).join(' '); return '<polygon points="' + pts + '" fill="' + c + '" fill-opacity="' + o + '" stroke="' + c + '" stroke-width="2" stroke-linejoin="round"/>'; }
    var rings = [1, .66, .33].map(function(k){ return '<polygon points="' + [0,1,2,3,4].map(function(i){ var a = -Math.PI / 2 + i * 2 * Math.PI / 5; return (100 + Math.cos(a) * 80 * k).toFixed(1) + ',' + (100 + Math.sin(a) * 80 * k).toFixed(1); }).join(' ') + '" fill="none" stroke="rgba(139,92,246,.22)"/>'; }).join('');
    var box = el('div', 'pq-cmp', '<svg viewBox="0 0 200 200" role="img" aria-label="Two example profiles overlapping">' + rings + poly([86, 64, 72, 58, 31], '#8B5CF6', .3) + poly([60, 82, 48, 78, 44], '#06B6D4', .25) + '</svg><div class="pq-cmp-badge"><b>78%</b><span>example match</span></div><div class="pq-cmp-key"><i style="background:#8B5CF6"></i>You <i style="background:#06B6D4"></i>A friend</div>');
    f.insertBefore(box, f.firstChild);
  }

  function boot(){ live(); glow(); story(); gallery(); compare(); }
  function start(){ var tries = 0; (function wait(){ if(document.getElementById('pq-prev') && document.querySelector('.pq-stage') || ++tries > 30){ boot(); } else setTimeout(wait, 300); })(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
