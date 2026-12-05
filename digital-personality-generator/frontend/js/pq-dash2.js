/* PersonaIQ dashboard v2: identity card, trend chart, story view. Additive. */
(function(){
  var TRN = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var TN = ['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'];
  var COL = ['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  var EM = {Visionary:'🔮',Guardian:'🛡️',Diplomat:'🤝',Architect:'🏛️',Explorer:'🧭',Commander:'⚡',Empath:'💖',Analyst:'🔬',Mediator:'🌿',Maverick:'🎭',Individual:'✨'};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(t, c, txt){ var e = document.createElement(t); if(c) e.className = c; if(txt != null) e.textContent = txt; return e; }
  function sc(r, k){ var s = r && r.scores && r.scores[k]; if(s && typeof s === 'object') s = s.score != null ? s.score : s.value; return Math.max(0, Math.min(100, Math.round(+s || 0))); }
  function tname(r){ return String(r.personalityType || 'Individual').replace(/^The\s+/i, ''); }
  function emoji(n){ for(var k in EM) if(n.indexOf(k) > -1) return EM[k]; return '✨'; }
  function token(){ try{ return typeof TK !== 'undefined' ? TK : ''; }catch(e){ return ''; } }

  function load(){
    if(window.__pqHistP) return window.__pqHistP;
    window.__pqHistP = (typeof api === 'function' ? api('/api/history') : Promise.resolve({})).then(function(d){ var h = (d && (d.results || d.data)) || []; return Array.isArray(h) ? h : []; }).catch(function(){ return []; });
    return window.__pqHistP;
  }

  /* ---- identity card ---- */
  function idCard(h){
    var host = document.querySelector('.overview-stats'); if(!host) return;
    var old = document.getElementById('pq-id'); if(old) old.remove();
    var r = h[0];
    var card = el('section', 'pq-id'); card.id = 'pq-id';
    if(!r){
      card.classList.add('empty');
      card.appendChild(el('div', 'pq-id-em', '🧬'));
      var b = el('div', 'pq-id-body');
      b.appendChild(el('h4', null, 'Your identity card will appear here'));
      b.appendChild(el('p', null, 'Take the 25-question test once and you will get your type, a radar chart and a story poster.'));
      var go = el('button', 'pq-btn p', 'Take the test'); go.type = 'button'; go.onclick = function(){ if(window.handleStart) handleStart(); };
      b.appendChild(go); card.appendChild(b);
    } else {
      var n = tname(r), vals = TRN.map(function(k){ return sc(r, k); });
      var left = el('div', 'pq-id-left');
      left.appendChild(el('div', 'pq-id-em', emoji(n)));
      left.appendChild(el('span', 'pq-id-k', 'YOUR LATEST TYPE'));
      left.appendChild(el('h4', null, 'The ' + n));
      var dt = r.completedAt ? new Date(r.completedAt).toLocaleDateString('en', {month:'short', day:'numeric', year:'numeric'}) : '';
      if(dt) left.appendChild(el('p', null, 'Taken on ' + dt));
      var bars = el('div', 'pq-id-bars');
      TRN.forEach(function(k, i){ var row = el('div', 'row'); row.appendChild(el('span', null, TN[i])); var tr = el('i'); var f = el('u'); f.style.width = vals[i] + '%'; f.style.background = COL[i]; tr.appendChild(f); row.appendChild(tr); row.appendChild(el('b', null, String(vals[i]))); bars.appendChild(row); });
      left.appendChild(bars);
      var act = el('div', 'pq-id-act');
      var a1 = el('button', 'pq-btn p', 'View full result'); a1.type = 'button'; a1.onclick = function(){ if(window.viewR) viewR(r.sessionId); };
      var a2 = el('button', 'pq-btn', '▶ Play story'); a2.type = 'button'; a2.onclick = function(){ stories(r); };
      var a3 = el('button', 'pq-btn', '📱 Poster'); a3.type = 'button'; a3.onclick = function(){ try{ window.RC = Object.assign({}, r, {dominantTrait: (r.dominantTraits && r.dominantTraits[0]) || r.dominantTrait}); if(window.pqPoster) pqPoster(true); }catch(e){} };
      act.appendChild(a1); act.appendChild(a2); act.appendChild(a3); left.appendChild(act);
      var right = el('div', 'pq-id-radar'); right.innerHTML = window.pqRadar ? pqRadar(vals, 'Radar chart of your latest result') : '';
      card.appendChild(left); card.appendChild(right);
    }
    host.parentNode.insertBefore(card, host.nextSibling);
  }

  /* ---- trend chart ---- */
  function trend(h){
    var old = document.getElementById('pq-trend'); if(old) old.remove();
    var host = document.getElementById('pq-id'); if(!host) return;
    var box = el('section', 'pq-trend'); box.id = 'pq-trend';
    box.appendChild(el('h4', null, 'Your trait trend'));
    var data = h.slice(0, 8).reverse();
    if(data.length < 2){ box.appendChild(el('p', 'hint', 'Take the test again after a few weeks and this chart will show how your traits move over time.')); host.parentNode.insertBefore(box, host.nextSibling); return; }
    var W = 640, H = 220, L = 34, R = 12, T = 12, B = 28, n = data.length;
    function X(i){ return L + (W - L - R) * i / (n - 1); } function Y(v){ return T + (H - T - B) * (1 - v / 100); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart of your five trait scores across your last ' + n + ' results">';
    [0, 25, 50, 75, 100].forEach(function(g){ s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(g) + '" y2="' + Y(g) + '" stroke="currentColor" opacity=".12"/><text x="' + (L - 6) + '" y="' + (Y(g) + 3) + '" text-anchor="end" font-size="10" fill="currentColor" opacity=".55">' + g + '</text>'; });
    TRN.forEach(function(k, t){
      var pts = data.map(function(r, i){ return X(i).toFixed(1) + ',' + Y(sc(r, k)).toFixed(1); }).join(' ');
      s += '<polyline points="' + pts + '" fill="none" stroke="' + COL[t] + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      data.forEach(function(r, i){ s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(sc(r, k)).toFixed(1) + '" r="3" fill="' + COL[t] + '"/>'; });
    });
    data.forEach(function(r, i){ var d = r.completedAt ? new Date(r.completedAt).toLocaleDateString('en', {month:'short', day:'numeric'}) : '#' + (i + 1); s += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') + '" font-size="10" fill="currentColor" opacity=".6">' + d + '</text>'; });
    s += '</svg>';
    var wrap = el('div', 'pq-trend-svg'); wrap.innerHTML = s; box.appendChild(wrap);
    var key = el('div', 'pq-trend-key'); TRN.forEach(function(k, i){ var it = el('span'); var d = el('i'); d.style.background = COL[i]; it.appendChild(d); it.appendChild(document.createTextNode(TN[i])); key.appendChild(it); }); box.appendChild(key);
    host.parentNode.insertBefore(box, host.nextSibling);
  }

  /* ---- stories ---- */
  function txt(v){ if(!v) return ''; if(typeof v === 'string') return v; if(Array.isArray(v)) return v.map(txt).filter(Boolean).slice(0, 3).join(' · '); if(typeof v === 'object') return txt(v.text || v.description || v.summary || v.title || v.insight || Object.keys(v).map(function(k){ return typeof v[k] === 'string' ? v[k] : ''; }).filter(Boolean)[0]); return String(v); }
  function stories(r){
    var close = function(){}; var ov = el('div', 'pq-stories'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Your insights story'); ov.setAttribute('aria-modal', 'true');
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    var slides = [], n = tname(r);
    slides.push(['YOUR TYPE', emoji(n) + ' The ' + n, TN.map(function(t, i){ return t + ' ' + sc(r, TRN[i]); }).join('  ·  ')]);
    ov.appendChild(el('div', 'pq-st-load', 'Loading your insights…'));
    var closeBtn = el('button', 'pq-st-x', '✕'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Close story'); ov.appendChild(closeBtn);
    var timer, idx = 0, live = true;
    function shut(){ live = false; clearTimeout(timer); ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); }
    closeBtn.onclick = shut;
    function key(e){ if(e.key === 'Escape') shut(); if(e.key === 'ArrowRight') go(idx + 1); if(e.key === 'ArrowLeft') go(idx - 1); }
    document.addEventListener('keydown', key);
    function build(){
      var ld = ov.querySelector('.pq-st-load'); if(ld) ld.remove();
      var prog = el('div', 'pq-st-prog'); slides.forEach(function(){ var s = el('i'); s.appendChild(el('u')); prog.appendChild(s); }); ov.appendChild(prog);
      var body = el('div', 'pq-st-body'); ov.appendChild(body);
      var l = el('button', 'pq-st-tap l'); l.type = 'button'; l.setAttribute('aria-label', 'Previous'); l.onclick = function(){ go(idx - 1); };
      var rr = el('button', 'pq-st-tap r'); rr.type = 'button'; rr.setAttribute('aria-label', 'Next'); rr.onclick = function(){ go(idx + 1); };
      ov.appendChild(l); ov.appendChild(rr);
      ov._prog = prog; ov._body = body; go(0);
    }
    function go(i){
      if(!live || !ov._body) return; clearTimeout(timer);
      if(i < 0) i = 0; if(i >= slides.length){ shut(); return; }
      idx = i; var s = slides[i];
      ov._body.innerHTML = ''; ov._body.appendChild(el('span', 'k', s[0])); ov._body.appendChild(el('h3', null, s[1])); if(s[2]) ov._body.appendChild(el('p', null, s[2]));
      ov._prog.querySelectorAll('i').forEach(function(b, k){ b.className = k < i ? 'done' : (k === i ? 'cur' : ''); var u = b.firstChild; u.style.animation = 'none'; if(k === i){ void u.offsetWidth; u.style.animation = reduce ? 'none' : 'pqst 6s linear forwards'; } });
      if(!reduce) timer = setTimeout(function(){ go(i + 1); }, 6000);
    }
    fetch('/api/result/' + encodeURIComponent(r.sessionId), {headers: {'Authorization': 'Bearer ' + token()}}).then(function(x){ return x.json(); }).then(function(d){
      var f = d && (d.result || d.data) || {};
      [['YOUR DIGITAL TWIN', f.digitalTwin], ['FIRST IMPRESSION', f.firstImpression], ['YOUR CONTRADICTIONS', f.contradictions], ['YOUR PERSONAL BRAND', f.personalityBrand], ['YOUR LIFE TRAILER', f.lifeTrailer]].forEach(function(p){ var t = txt(p[1]); if(t) slides.push([p[0], t.length > 260 ? t.slice(0, 257) + '…' : t, '']); });
      if(slides.length === 1) slides.push(['INSIGHTS', 'Open your full result to read all of your AI insights.', '']);
      if(live) build();
    }).catch(function(){ if(live){ slides.push(['OOPS', 'Could not load your insights right now. Please try again in a moment.', '']); build(); } });
  }

  function run(){ if(!document.querySelector('.overview-stats')) return; if(document.getElementById('pq-id') && document.getElementById('pq-id').dataset.u === String(window.__pqTick || 0)) return; load().then(function(h){ idCard(h); trend(h); var c = document.getElementById('pq-id'); if(c) c.dataset.u = String(window.__pqTick || 0); }); }
  window.pqDashRefresh = function(){ window.__pqHistP = null; window.__pqTick = (window.__pqTick || 0) + 1; run(); };
  function boot(){ var tries = 0; (function w(){ if(document.querySelector('.overview-stats')) run(); if(++tries < 40) setTimeout(w, 1500); })(); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  var _sp = window.showPage; if(typeof _sp === 'function' && !_sp.__pq5){ window.showPage = function(p){ var r = _sp.apply(this, arguments); if(p === 'pd') setTimeout(window.pqDashRefresh, 400); return r; }; window.showPage.__pq5 = 1; }
})();
