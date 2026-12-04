/* PersonaIQ story poster: draws a 1080x1920 share image straight from the result data. Additive. */
(function(){
  var TR = ['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var LBL = ['Openness','Conscientious','Extraversion','Agreeable','Neuroticism'];
  var COL = {openness:'#8B5CF6', conscientiousness:'#06B6D4', extraversion:'#EC4899', agreeableness:'#F59E0B', neuroticism:'#34D399'};
  var TAG = {
    'Visionary':'You see what could be, and bring people along.',
    'Guardian':'Steady, loyal and the one people rely on.',
    'Diplomat':'You make every room feel easier to be in.',
    'Architect':'You turn big ideas into systems that work.',
    'Explorer':'Curious first, careful second.',
    'Commander':'Energy, drive and a plan to match.',
    'Empath':'You feel deeply and care even more.',
    'Analyst':'Quiet focus. Sharp thinking.',
    'Mediator':'Calm, fair and hard to rattle.',
    'Maverick':'You question the rules and write your own.',
    'Individual':'A mix that is entirely your own.'
  };
  function strip(s){ return String(s||'').replace(/^[^A-Za-z]+/, '').replace(/^The\s+/, '').trim(); }
  function emojiOf(s){ var m = String(s||'').match(/^[^A-Za-z]+/); return m ? m[0].trim() : '✨'; }
  function pct(v){ return Math.max(0, Math.min(100, Math.round(v))); }
  function getScore(sc, t){ var v = sc && sc[t]; if(v && typeof v === 'object') v = v.score != null ? v.score : v.value; return pct(+v || 0); }

  function draw(res){
    var W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var dom = res.dominantTrait && COL[res.dominantTrait] ? res.dominantTrait : 'openness', c = COL[dom];
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07060f'); g.addColorStop(1, '#160b30'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    var rg = x.createRadialGradient(W/2, 1060, 20, W/2, 1060, 760); rg.addColorStop(0, c + '55'); rg.addColorStop(1, 'transparent'); x.fillStyle = rg; x.fillRect(0, 300, W, 1500);
    var seed = 7; function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for(var i = 0; i < 160; i++){ x.globalAlpha = 0.15 + rnd() * 0.5; x.fillStyle = '#fff'; x.beginPath(); x.arc(rnd() * W, rnd() * H, 0.8 + rnd() * 1.8, 0, 6.283); x.fill(); } x.globalAlpha = 1;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var F = 'Syne, "Space Grotesk", system-ui, sans-serif';
    // brand
    x.font = '800 54px ' + F; var bw = x.measureText('PersonaIQ').width, bx = W/2 - (bw + 80)/2;
    var lg = x.createLinearGradient(bx, 0, bx + 56, 0); lg.addColorStop(0, '#8B5CF6'); lg.addColorStop(1, '#06B6D4'); x.fillStyle = lg;
    x.beginPath(); if(x.roundRect) x.roundRect(bx, 118, 56, 56, 16); else x.rect(bx, 118, 56, 56); x.fill();
    x.fillStyle = '#EEEAF8'; x.textAlign = 'left'; x.fillText('PersonaIQ', bx + 80, 162); x.textAlign = 'center';
    // type
    var type = res.personalityType || 'The Individual', name = strip(type) || 'Individual';
    x.fillStyle = 'rgba(238,234,248,.6)'; x.font = '700 30px ' + F; try{ x.letterSpacing = '8px'; }catch(e){} x.fillText('MY PERSONALITY TYPE', W/2, 380); try{ x.letterSpacing = '0px'; }catch(e){}
    x.font = '170px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillStyle = '#fff'; x.fillText(emojiOf(type), W/2, 590);
    var fs = 120; x.font = '800 ' + fs + 'px ' + F; while(x.measureText('The ' + name).width > 900 && fs > 56){ fs -= 4; x.font = '800 ' + fs + 'px ' + F; }
    var tg = x.createLinearGradient(140, 0, 940, 0); tg.addColorStop(0, '#fff'); tg.addColorStop(1, c); x.fillStyle = tg; x.fillText('The ' + name, W/2, 760);
    x.fillStyle = 'rgba(238,234,248,.78)'; x.font = '500 40px ' + F;
    var tag = TAG[name] || TAG.Individual, words = tag.split(' '), line = '', ly = 850;
    words.forEach(function(w){ var t = line ? line + ' ' + w : w; if(x.measureText(t).width > 860){ x.fillText(line, W/2, ly); ly += 54; line = w; } else line = t; }); x.fillText(line, W/2, ly);
    // radar
    var cx = W/2, cy = 1310, R = 285, n = 5, vals = TR.map(function(t){ return getScore(res.scores, t); });
    for(var k = 1; k <= 4; k++){ x.beginPath(); for(var i2 = 0; i2 < n; i2++){ var a = -Math.PI/2 + i2 * 2 * Math.PI / n; var px = cx + Math.cos(a) * R * k / 4, py = cy + Math.sin(a) * R * k / 4; i2 ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.strokeStyle = 'rgba(255,255,255,' + (k === 4 ? .28 : .13) + ')'; x.lineWidth = 2; x.stroke(); }
    for(var j = 0; j < n; j++){ var a2 = -Math.PI/2 + j * 2 * Math.PI / n; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R); x.strokeStyle = 'rgba(255,255,255,.12)'; x.stroke(); }
    x.beginPath(); vals.forEach(function(v, j2){ var a3 = -Math.PI/2 + j2 * 2 * Math.PI / n, r = R * Math.max(.05, v / 100); var px2 = cx + Math.cos(a3) * r, py2 = cy + Math.sin(a3) * r; j2 ? x.lineTo(px2, py2) : x.moveTo(px2, py2); }); x.closePath();
    x.fillStyle = c + '55'; x.fill(); x.strokeStyle = c; x.lineWidth = 6; x.lineJoin = 'round'; x.stroke();
    vals.forEach(function(v, j3){ var a4 = -Math.PI/2 + j3 * 2 * Math.PI / n, r2 = R * Math.max(.05, v / 100); x.beginPath(); x.arc(cx + Math.cos(a4) * r2, cy + Math.sin(a4) * r2, 11, 0, 6.283); x.fillStyle = '#fff'; x.fill();
      x.fillStyle = 'rgba(238,234,248,.85)'; x.font = '600 30px ' + F; x.fillText(LBL[j3], cx + Math.cos(a4) * (R + 70), cy + Math.sin(a4) * (R + 56) + 10);
      x.fillStyle = COL[TR[j3]]; x.font = '800 34px ' + F; x.fillText(v + '%', cx + Math.cos(a4) * (R + 70), cy + Math.sin(a4) * (R + 56) + 48); });
    // footer
    x.fillStyle = 'rgba(238,234,248,.9)'; x.font = '700 46px ' + F; x.fillText('What is your type?', W/2, 1740);
    x.fillStyle = 'rgba(238,234,248,.55)'; x.font = '500 34px ' + F; x.fillText('Take the 5-minute test at ' + location.host, W/2, 1800);
    return cv;
  }

  async function makePoster(share){
    var res = window.RC; try{ if(!res && typeof RC !== 'undefined') res = RC; }catch(e){}
    if(!res || !res.scores){ if(window.toast) toast('Open a result first'); return; }
    try{ if(document.fonts && document.fonts.ready) await document.fonts.ready; }catch(e){}
    var cv = draw(res);
    var blob = await new Promise(function(r){ cv.toBlob(r, 'image/png'); });
    var file = new File([blob], 'PersonaIQ-story.png', {type:'image/png'});
    if(share && navigator.canShare && navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file], title:'My PersonaIQ result', text:'What is your type? ' + location.origin}); return; }catch(e){ if(e && e.name === 'AbortError') return; }
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'PersonaIQ-story.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    if(window.toast) toast('Story poster saved');
  }
  window.pqPoster = makePoster; window.pqDrawPoster = draw;

  function addBtn(){
    var dl = document.querySelector('button[onclick="downloadCard()"]');
    if(!dl || document.getElementById('pq-poster-btn')) return;
    var b = dl.cloneNode(false); b.id = 'pq-poster-btn'; b.removeAttribute('onclick'); b.textContent = '📱 Story poster';
    b.onclick = function(){ makePoster(true); };
    var after = document.getElementById('pq-share-img') || dl; after.parentNode.insertBefore(b, after.nextSibling);
  }
  var t; new MutationObserver(function(){ clearTimeout(t); t = setTimeout(addBtn, 600); }).observe(document.body, {childList:true, subtree:true});
  setTimeout(addBtn, 1500);
})();
