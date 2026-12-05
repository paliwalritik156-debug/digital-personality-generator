/* PersonaIQ landing extras + account deletion + share-as-image. Additive; removing this file leaves the site as before. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TR = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var NAMES = {openness:'Openness',conscientiousness:'Conscientiousness',extraversion:'Extraversion',agreeableness:'Agreeableness',neuroticism:'Neuroticism'};
  var SHORT = ['Openness','Conscientious','Extraversion','Agreeable','Neuroticism'];
  var COL = '#8B5CF6';

  function css(){
    if(document.getElementById('pq-home-css')) return;
    var s = document.createElement('style'); s.id = 'pq-home-css';
    s.textContent = [
      '.pq-typed{font-family:"Syne",sans-serif;font-size:clamp(1rem,2.2vw,1.25rem);font-weight:700;color:var(--tx2);margin:-0.6rem 0 1.6rem;min-height:1.6em}',
      '.pq-typed b{background:linear-gradient(135deg,#8B5CF6,#06B6D4);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
      '.pq-typed i{display:inline-block;width:2px;height:1em;background:#8B5CF6;margin-left:3px;vertical-align:-0.12em;animation:pqblink 1s steps(1) infinite}',
      '@keyframes pqblink{50%{opacity:0}}',
      '.pq-prev{position:relative;z-index:1;padding:5rem 1.5rem}',
      '.pq-wrap{max-width:1100px;margin:0 auto}',
      '.pq-head{text-align:center;margin-bottom:2.6rem}',
      '.pq-eyebrow{display:inline-block;font-size:.68rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:#A78BFA;background:rgba(139,92,246,.08);border:1px solid rgba(139,92,246,.2);border-radius:50px;padding:6px 16px;margin-bottom:1rem}',
      '.pq-head h2{font-family:"Syne",sans-serif;font-size:clamp(1.8rem,4vw,2.8rem);font-weight:800;letter-spacing:-.03em;color:var(--tx);line-height:1.1;margin:0 0 .8rem}',
      '.pq-head p{color:var(--tx2);max-width:560px;margin:0 auto;line-height:1.7}',
      '.pq-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.4rem;align-items:stretch}',
      '@media(max-width:820px){.pq-grid{grid-template-columns:1fr}}',
      '.pq-card{background:linear-gradient(135deg,rgba(139,92,246,.1),rgba(255,255,255,.03));border:1px solid rgba(139,92,246,.22);border-radius:24px;padding:1.6rem;backdrop-filter:blur(18px);position:relative}',
      '.pq-tag{position:absolute;top:14px;right:16px;font-size:.62rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--tx3)}',
      '.pq-card h3{font-family:"Syne",sans-serif;font-size:1.15rem;color:var(--tx);margin:0 0 .3rem}',
      '.pq-sub{color:var(--tx3);font-size:.82rem;margin-bottom:1rem}',
      '.pq-radar{display:block;width:100%;max-width:340px;margin:0 auto}',
      '.pq-bars{display:grid;gap:8px;margin-top:1rem}',
      '.pq-bar{display:grid;grid-template-columns:110px 1fr 38px;gap:10px;align-items:center;font-size:.78rem;color:var(--tx2)}',
      '.pq-bar span:last-child{text-align:right;color:var(--tx3);font-variant-numeric:tabular-nums}',
      '.pq-track{height:6px;border-radius:6px;background:rgba(139,92,246,.15);overflow:hidden}',
      '.pq-fill{height:100%;border-radius:6px;background:linear-gradient(90deg,#8B5CF6,#06B6D4);width:0;transition:width 1.1s cubic-bezier(.2,.7,.2,1)}',
      '.pq-q{margin-bottom:1rem}',
      '.pq-q p{color:var(--tx);font-size:.92rem;margin:0 0 .5rem;line-height:1.5}',
      '.pq-scale{display:flex;gap:6px;align-items:center}',
      '.pq-scale small{font-size:.66rem;color:var(--tx3);width:54px;line-height:1.2}',
      '.pq-scale small:last-child{text-align:right}',
      '.pq-dot{flex:1;height:38px;border-radius:10px;border:1px solid rgba(139,92,246,.3);background:rgba(139,92,246,.06);color:var(--tx2);font-weight:700;cursor:pointer;font-family:inherit;transition:all .15s}',
      '.pq-dot:hover{border-color:#A78BFA;transform:translateY(-2px)}',
      '.pq-dot.on{background:linear-gradient(135deg,#8B5CF6,#06B6D4);color:#fff;border-color:transparent}',
      '.pq-dot:focus-visible{outline:2px solid #A78BFA;outline-offset:2px}',
      '.pq-prog{height:4px;border-radius:4px;background:rgba(139,92,246,.15);margin-bottom:1.1rem;overflow:hidden}',
      '.pq-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8B5CF6,#06B6D4);transition:width .3s}',
      '.pq-cta{display:inline-flex;align-items:center;gap:8px;padding:13px 26px;border:none;border-radius:14px;background:linear-gradient(135deg,#8B5CF6,#06B6D4);color:#fff;font-weight:700;font-size:.95rem;cursor:pointer;font-family:inherit;box-shadow:0 10px 30px -10px rgba(139,92,246,.6)}',
      '.pq-cta:hover{transform:translateY(-2px)}',
      '.pq-ghost{background:transparent;border:1px solid rgba(139,92,246,.35);color:var(--tx2);box-shadow:none}',
      '.pq-note{font-size:.76rem;color:var(--tx3);margin-top:.9rem;line-height:1.5}',
      '.pq-friend{margin-top:1.4rem;display:flex;gap:1.2rem;align-items:center;justify-content:space-between;flex-wrap:wrap}',
      '.pq-friend h3{margin:0}.pq-friend p{margin:.25rem 0 0;color:var(--tx2);font-size:.9rem;line-height:1.6;max-width:560px}',
      '.pq-count{margin-top:1.4rem;font-size:.82rem;color:var(--tx3);text-align:center}',
      '.pq-danger{margin-top:1.5rem;border:1px solid rgba(239,68,68,.35);background:rgba(239,68,68,.06);border-radius:18px;padding:1.3rem}',
      '.pq-danger h4{margin:0 0 .3rem;color:#F87171 !important;-webkit-text-fill-color:#F87171 !important;font-family:"Syne",sans-serif}',
      '.pq-danger p{margin:0 0 .8rem;font-size:.82rem;color:var(--tx2);line-height:1.6}',
      '.pq-danger input{width:100%;max-width:320px;padding:11px 14px;border-radius:12px;border:1px solid rgba(239,68,68,.3);background:rgba(255,255,255,.04);color:var(--tx);font-family:inherit;margin-right:8px;margin-bottom:8px}',
      '.pq-danger button{padding:11px 20px;border-radius:12px;border:1px solid rgba(239,68,68,.5);background:rgba(239,68,68,.12);color:#F87171;font-weight:700;cursor:pointer;font-family:inherit}',
      '.pq-danger button:disabled{opacity:.5;cursor:default}',
      '.pq-danger .msg{font-size:.82rem;min-height:1.2em;margin-top:.3rem}',
      '@media(prefers-reduced-motion:reduce){.pq-typed i{animation:none}.pq-fill{transition:none}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---- radar chart as inline SVG ---- */
  function radar(vals, label){
    var cx = 150, cy = 150, R = 105, n = 5, rings = '', axes = '', labels = '', pts = [];
    for(var g = 1; g <= 4; g++){
      var p = []; for(var i = 0; i < n; i++){ var a = -Math.PI/2 + i*2*Math.PI/n; p.push((cx + Math.cos(a)*R*g/4).toFixed(1) + ',' + (cy + Math.sin(a)*R*g/4).toFixed(1)); }
      rings += '<polygon points="' + p.join(' ') + '" fill="none" stroke="rgba(139,92,246,.22)" stroke-width="1"/>';
    }
    for(var j = 0; j < n; j++){
      var a2 = -Math.PI/2 + j*2*Math.PI/n;
      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a2)*R).toFixed(1) + '" y2="' + (cy + Math.sin(a2)*R).toFixed(1) + '" stroke="rgba(139,92,246,.18)"/>';
      labels += '<text x="' + (cx + Math.cos(a2)*(R+26)).toFixed(1) + '" y="' + (cy + Math.sin(a2)*(R+20) + 4).toFixed(1) + '" text-anchor="middle" font-size="12" fill="currentColor" opacity=".75">' + SHORT[j] + '</text>';
      var v = Math.max(4, vals[j]) / 100;
      pts.push((cx + Math.cos(a2)*R*v).toFixed(1) + ',' + (cy + Math.sin(a2)*R*v).toFixed(1));
    }
    var dots = pts.map(function(p){ var xy = p.split(','); return '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="3.5" fill="#06B6D4"/>'; }).join('');
    return '<svg class="pq-radar" viewBox="-45 -10 390 320" role="img" aria-label="' + label + '" style="color:var(--tx2)">' + rings + axes +
      '<polygon points="' + pts.join(' ') + '" fill="rgba(139,92,246,.28)" stroke="#8B5CF6" stroke-width="2" stroke-linejoin="round"/>' + dots + labels + '</svg>';
  }

  window.pqRadar = radar;

  /* ---- hero: rotating type line ---- */
  function typed(){
    var btn = document.getElementById('hero-cta-btn');
    if(!btn || document.getElementById('pq-typed')) return;
    var box = btn.parentNode, el = document.createElement('div'); el.id = 'pq-typed'; el.className = 'pq-typed';
    el.innerHTML = 'Are you <b></b><i></i>'; box.parentNode.insertBefore(el, box);
    var words = ['a Visionary?','an Architect?','an Explorer?','a Commander?','a Diplomat?','an Analyst?','a Maverick?','an Empath?'], b = el.querySelector('b');
    if(reduce){ b.textContent = 'a Visionary, an Explorer or an Analyst?'; el.querySelector('i').remove(); return; }
    var wi = 0, ci = 0, del = false;
    (function tick(){
      var w = words[wi];
      if(!del){ ci++; b.textContent = w.slice(0, ci); if(ci === w.length){ del = true; return void setTimeout(tick, 1500); } }
      else { ci--; b.textContent = w.slice(0, ci); if(ci === 0){ del = false; wi = (wi + 1) % words.length; } }
      setTimeout(tick, del ? 35 : 75);
    })();
  }

  /* ---- preview section: sample result + 5-question quick read ---- */
  var QUICK = [
    ['openness','I enjoy trying new ideas and unusual experiences.'],
    ['conscientiousness','I plan ahead and finish what I start.'],
    ['extraversion','I feel energised when I am around other people.'],
    ['agreeableness','I go out of my way to help others.'],
    ['neuroticism','I often feel stressed or worry a lot.']
  ];
  var SAMPLE = [86, 64, 72, 58, 31];

  function section(){
    var hero = document.querySelector('#page-home section');
    if(!hero || document.getElementById('pq-prev')) return;
    var sec = document.createElement('section'); sec.id = 'pq-prev'; sec.className = 'pq-prev';
    var bars = TR.map(function(t, i){ return '<div class="pq-bar"><span>' + NAMES[t].slice(0, 13) + '</span><div class="pq-track"><div class="pq-fill" data-w="' + SAMPLE[i] + '"></div></div><span>' + SAMPLE[i] + '%</span></div>'; }).join('');
    var qs = QUICK.map(function(q, i){
      var dots = [1,2,3,4,5].map(function(v){ return '<button type="button" class="pq-dot" data-q="' + i + '" data-v="' + v + '" aria-label="' + v + ' out of 5">' + v + '</button>'; }).join('');
      return '<div class="pq-q"><p>' + (i + 1) + '. ' + q[1] + '</p><div class="pq-scale"><small>Not me</small>' + dots + '<small>Very me</small></div></div>';
    }).join('');
    sec.innerHTML =
      '<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">What you get</span><h2>See your result <span style="background:linear-gradient(135deg,#8B5CF6,#06B6D4);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">before you sign up</span></h2>' +
      '<p>This is what a result looks like. Then try a 5-question quick read to get a feel for it. No account needed.</p></div>' +
      '<div class="pq-grid">' +
      '<div class="pq-card"><span class="pq-tag">Sample result</span><h3>Your five traits</h3><div class="pq-sub">An example profile, not a real person</div><div id="pq-sample">' + radar(SAMPLE, 'Sample personality radar chart') + '</div><div class="pq-bars">' + bars + '</div></div>' +
      '<div class="pq-card" id="pq-quick"><span class="pq-tag">Quick read</span><h3>Try it now</h3><div class="pq-sub">5 questions, about 30 seconds</div><div class="pq-prog"><i id="pq-prog"></i></div><div id="pq-qs">' + qs + '</div></div>' +
      '</div>' +
      '<div class="pq-card pq-friend"><div><h3>Compare with a friend</h3><p>After your test, share a link. When your friend takes it too, you both see how your personalities match, and where you clash.</p></div><button class="pq-cta" type="button" id="pq-friend-cta">Start the test →</button></div>' +
      '<div class="pq-count" id="pq-count" style="display:none"></div></div>';
    hero.parentNode.insertBefore(sec, hero.nextSibling);

    var ans = {};
    sec.querySelectorAll('.pq-dot').forEach(function(b){
      b.addEventListener('click', function(){
        var q = +b.dataset.q; ans[q] = +b.dataset.v;
        sec.querySelectorAll('.pq-dot[data-q="' + q + '"]').forEach(function(x){ x.classList.toggle('on', x === b); });
        var n = Object.keys(ans).length; document.getElementById('pq-prog').style.width = (n / 5 * 100) + '%';
        if(n === 5) finishQuick(ans);
      });
    });
    document.getElementById('pq-friend-cta').addEventListener('click', function(){ if(window.handleStart) handleStart(); });
    // animate bars when visible
    var fills = sec.querySelectorAll('.pq-fill');
    function grow(){ fills.forEach(function(f){ f.style.width = f.dataset.w + '%'; }); }
    if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es[0].isIntersecting){ grow(); io.disconnect(); } }, {threshold:.25}); io.observe(sec); } else grow();
    counter();
  }

  function finishQuick(ans){
    var vals = QUICK.map(function(q, i){ return Math.round((ans[i] - 1) / 4 * 100); });
    var top = 0; vals.forEach(function(v, i){ if(v > vals[top]) top = i; });
    var box = document.getElementById('pq-quick');
    var line = {
      openness:'You lean towards new ideas and curiosity.',
      conscientiousness:'You lean towards planning and follow-through.',
      extraversion:'You lean towards energy from other people.',
      agreeableness:'You lean towards warmth and cooperation.',
      neuroticism:'You tend to feel things strongly and worry more than most.'
    }[TR[top]];
    box.innerHTML = '<span class="pq-tag">Your quick read</span><h3>Strongest trait: ' + NAMES[TR[top]] + '</h3><div class="pq-sub">' + line + '</div>' + radar(vals, 'Your quick read radar chart') +
      '<p class="pq-note">This is only a 5-question preview, so treat it as a rough guide. The full 25-question test is far more reliable and adds your personality type, career ideas and more.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:.8rem"><button class="pq-cta" type="button" id="pq-full">Take the full test →</button><button class="pq-cta pq-ghost" type="button" id="pq-redo">Try again</button></div>';
    document.getElementById('pq-full').onclick = function(){ if(window.handleStart) handleStart(); };
    document.getElementById('pq-redo').onclick = function(){ var s = document.getElementById('pq-prev'); s.remove(); section(); s = document.getElementById('pq-prev'); if(s) s.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'center'}); };
  }

  /* ---- real counter: only shown once it is a number worth showing ---- */
  function counter(){
    fetch('/api/auth/public-stats').then(function(r){ return r.json(); }).then(function(d){
      if(!d || !d.success || !(d.tests >= 25)) return;
      var n = d.tests >= 100 ? Math.floor(d.tests / 10) * 10 : Math.floor(d.tests / 5) * 5;
      var el = document.getElementById('pq-count'); if(!el) return;
      el.textContent = '🧬 ' + n + '+ personality tests taken so far'; el.style.display = 'block';
    }).catch(function(){});
  }

  /* ---- delete account (Profile tab) ---- */
  function deleteBox(){
    var tab = document.getElementById('tab-profile');
    if(!tab || document.getElementById('pq-danger')) return;
    var box = document.createElement('div'); box.id = 'pq-danger'; box.className = 'pq-danger';
    box.innerHTML = '<h4>Delete my account</h4><p>This permanently deletes your account, your results and your answers. It cannot be undone. Signed up with a password? Enter it to confirm. Signed up with Google? Leave the box empty.</p>' +
      '<input type="password" id="pq-del-pw" placeholder="Your password" autocomplete="current-password"><button type="button" id="pq-del-btn">Delete everything</button><div class="msg" id="pq-del-msg" role="status"></div>';
    tab.appendChild(box);
    document.getElementById('pq-del-btn').onclick = async function(){
      var btn = this, msg = document.getElementById('pq-del-msg');
      if(!confirm('Delete your account and all your data permanently? This cannot be undone.')) return;
      btn.disabled = true; msg.style.color = ''; msg.textContent = 'Deleting...';
      try{
        var d = await api('/api/auth/me', 'DELETE', {password: document.getElementById('pq-del-pw').value});
        if(d && d.success){ try{ localStorage.clear(); }catch(e){} if(window.doLogout) doLogout(); if(window.toast) toast('Your account was deleted.'); }
        else { msg.style.color = '#F87171'; msg.textContent = (d && d.message) || 'Could not delete the account.'; btn.disabled = false; }
      }catch(e){ msg.style.color = '#F87171'; msg.textContent = 'Network problem. Please try again.'; btn.disabled = false; }
    };
  }

  /* ---- share the result card as an image ---- */
  function shareBtn(){
    var dl = document.querySelector('button[onclick="downloadCard()"]');
    if(!dl || document.getElementById('pq-share-img')) return;
    var b = dl.cloneNode(false); b.id = 'pq-share-img'; b.removeAttribute('onclick'); b.textContent = '📤 Share image';
    b.onclick = async function(){
      var card = document.getElementById('card-preview'); if(!card) return;
      try{
        var cv = await html2canvas(card, {backgroundColor:null, scale:2, useCORS:true, logging:false});
        var blob = await new Promise(function(res){ cv.toBlob(res, 'image/png'); });
        var file = new File([blob], 'PersonaIQ-result.png', {type:'image/png'});
        if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'My PersonaIQ result', text:'Take the test: ' + location.origin}); }
        else if(window.downloadCard){ downloadCard(); }
      }catch(e){ if(e && e.name !== 'AbortError' && window.downloadCard) downloadCard(); }
    };
    dl.parentNode.insertBefore(b, dl.nextSibling);
  }

  function boot(){ css(); typed(); section(); deleteBox(); shareBtn(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 600); }); else setTimeout(boot, 600);
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ deleteBox(); shareBtn(); }, 500); }).observe(document.body, {childList:true, subtree:true});
})();
