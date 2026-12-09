/* PersonaIQ v20: friend compare (invite links), career + relationship notes */
(function(){
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'],TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'],COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function say(m){if(typeof window.toast==='function')window.toast(m);}
  function tok(){try{return TK;}catch(e){return null;}}
  function call(p,m,b){if(typeof window.api==='function')return window.api(p,m||'GET',b||null);return fetch(p,{method:m||'GET',headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).then(function(r){return r.json();});}
  /* ---------- landing from an invite link ---------- */
  function landing(){
    var m=location.pathname.match(/^\/c\/([a-f0-9]{8})\/?$/);
    if(m){ls('pq_inv',m[1]);try{history.replaceState(null,'','/');}catch(e){}}
    var code=ls('pq_inv');if(!code||$('pq-invbar'))return;
    call('/api/invite/'+code).then(function(d){
      if(!d||!d.success){ls('pq_inv',null);return;}
      var b=document.createElement('div');b.id='pq-invbar';b.setAttribute('role','status');
      b.innerHTML='<span>👯 <b>'+esc(d.ownerName)+'</b> invited you. Take the test and see how your personalities match.</span><button type="button" id="pq-inv-go">Start</button><button type="button" id="pq-inv-x" aria-label="Dismiss">✕</button>';
      document.body.appendChild(b);
      $('pq-inv-go').onclick=function(){b.remove();if(typeof window.handleStart==='function')window.handleStart();else if(typeof showPage==='function')showPage('pq');};
      $('pq-inv-x').onclick=function(){b.remove();};
    }).catch(function(){});
  }
  /* ---------- compare overlay ---------- */
  function radar(a,b){
    var cx=130,cy=130,R=88;function pt(i,v){var an=-Math.PI/2+i*2*Math.PI/5,r=R*v/100;return [cx+Math.cos(an)*r,cy+Math.sin(an)*r];}
    function poly(s){return TRN.map(function(t,i){return pt(i,s[t]||0).join(',');}).join(' ');}
    var grid=[25,50,75,100].map(function(g){return '<polygon points="'+TRN.map(function(t,i){return pt(i,g).join(',');}).join(' ')+'" fill="none" stroke="rgba(255,255,255,.12)"/>';}).join('');
    var lab=TN.map(function(n,i){var p=pt(i,122);return '<text x="'+p[0]+'" y="'+p[1]+'" fill="rgba(255,255,255,.65)" font-size="10" text-anchor="middle">'+n.slice(0,5)+'.</text>';}).join('');
    return '<svg viewBox="0 0 260 260" role="img" aria-label="Radar comparing both profiles">'+grid+'<polygon points="'+poly(a)+'" fill="rgba(139,92,246,.25)" stroke="#8B5CF6" stroke-width="2"/><polygon points="'+poly(b)+'" fill="rgba(6,182,212,.22)" stroke="#06B6D4" stroke-width="2"/>'+lab+'</svg>';
  }
  function line(match){return match>=85?'Very similar wiring. You will probably get each other fast.':match>=70?'Quite close. A few differences keep it interesting.':match>=55?'A real mix of similar and different. Good for balance if you talk it through.':'Very different profiles. That can be a strength when you respect the gap.';}
  function overlay(d){
    window.__pqCmp=d;
    var o=$('pq-cmp');if(o)o.remove();o=document.createElement('div');o.id='pq-cmp';o.setAttribute('role','dialog');o.setAttribute('aria-label','Friend comparison');
    var rows=TRN.map(function(t,i){var a=d.owner.scores[t]||0,b=d.friend.scores[t]||0;return '<div class="pq-cm-r"><span>'+TN[i]+'</span><div class="pq-cm-b"><i style="width:'+a+'%;background:#8B5CF6"></i><i style="width:'+b+'%;background:#06B6D4"></i></div><em>'+a+' / '+b+'</em></div>';}).join('');
    o.innerHTML='<div class="pq-cm"><button type="button" class="pq-cm-x" aria-label="Close">✕</button><div class="pq-cm-t"><b>'+esc(d.owner.name)+'</b> <small>'+esc(d.owner.type||'')+'</small><span>vs</span><b>'+esc(d.friend.name)+'</b> <small>'+esc(d.friend.type||'')+'</small></div><div class="pq-cm-g">'+radar(d.owner.scores,d.friend.scores)+'<div><div class="pq-cm-m">'+d.match+'%</div><div class="pq-cm-s">similarity</div><p>'+line(d.match)+'</p></div></div><div class="pq-cm-leg"><span style="--c:#8B5CF6">'+esc(d.owner.name)+'</span><span style="--c:#06B6D4">'+esc(d.friend.name)+'</span></div>'+rows+'<p class="pq-cm-n">Similarity is how close your five trait scores are. It is a fun comparison, not a verdict on your friendship.</p></div>';
    o.onclick=function(e){if(e.target===o||e.target.classList.contains('pq-cm-x'))o.remove();};document.body.appendChild(o);
  }
  /* ---------- join after the result ---------- */
  var joining=false;
  function tryJoin(){
    var code=ls('pq_inv');if(!code||joining||!tok())return;var sid=null;try{sid=CRID;}catch(e){}if(!sid)return;
    joining=true;
    call('/api/invite/'+code+'/join','POST',{sessionId:sid}).then(function(d){
      joining=false;
      if(d&&d.success){ls('pq_inv',null);var ib=$('pq-invbar');if(ib)ib.remove();overlay(d);}
      else if(d&&/own invite/i.test(d.message||'')){ls('pq_inv',null);say(d.message);}
      else if(d&&/not found/i.test(d.message||'')){ls('pq_inv',null);}
    }).catch(function(){joining=false;});
  }
  /* ---------- invite button on the result page ---------- */
  function addInviteBtn(){
    var b0=$('pq-story-btn')||document.querySelector('button[onclick="downloadCard()"]');if(!b0||$('pq-invite-btn'))return;
    var b=document.createElement('button');b.id='pq-invite-btn';b.type='button';b.textContent='👯 Compare with a friend';b.className=b0.className;b.style.cssText=b0.style.cssText;
    b.onclick=function(){
      var sid=null;try{sid=CRID;}catch(e){}b.disabled=true;
      call('/api/invite','POST',{sessionId:sid}).then(function(d){b.disabled=false;
        if(!d||!d.success){say((d&&d.message)||'Could not create the link.');return;}
        var url=location.origin+d.path,text='Let us compare our personalities on PersonaIQ. Take the test here: '+url;
        if(navigator.share){navigator.share({title:'Compare personalities',text:text,url:url}).catch(function(){});}
        else{try{navigator.clipboard.writeText(url);say('Invite link copied. Send it to a friend.');}catch(e){window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank');}}
      }).catch(function(){b.disabled=false;say('Could not create the link.');});
    };
    b0.parentNode.insertBefore(b,b0.nextSibling);
  }
  /* ---------- friend matches card on the dashboard ---------- */
  function friendsCard(){
    var host=$('pq-planet')||$('pq-badges')||document.querySelector('.overview-stats');if(!host||!tok())return;
    call('/api/invite/mine').then(function(d){
      var old=$('pq-friends');if(old)old.remove();if(!d||!d.success||!d.compares||!d.compares.length)return;
      var w=document.createElement('section');w.id='pq-friends';
      w.innerHTML='<div class="pq-fr-h"><b>👯 Friend matches</b><small>'+d.compares.length+' so far</small></div>'+d.compares.slice(0,5).map(function(c,i){return '<button type="button" class="pq-fr" data-i="'+i+'"><span>'+esc(c.name)+'<small>'+esc(c.type||'')+'</small></span><em>'+c.match+'%</em></button>';}).join('');
      host.parentNode.insertBefore(w,host);
      w.querySelectorAll('.pq-fr').forEach(function(b){b.onclick=function(){var c=d.compares[+b.dataset.i];overlay({match:c.match,owner:c.owner,friend:c.friend});};});
    }).catch(function(){});
  }
  /* ---------- career + relationship notes ---------- */
  function sv(r,k){var s=r&&r.scores&&r.scores[k];if(s&&typeof s==='object')s=s.score;return Math.round(+s||0);}
  function notes(){
    var r=null;try{r=RC;}catch(e){}if(!r||!r.scores||$('pq-notes'))return;
    var O=sv(r,'openness'),C=sv(r,'conscientiousness'),E=sv(r,'extraversion'),A=sv(r,'agreeableness'),N=sv(r,'neuroticism');
    var work=[];
    if(O>=60)work.push('Roles with new problems and room to experiment: design, research, product, writing, startups.');
    if(C>=60)work.push('Roles that reward follow-through and planning: operations, engineering, finance, project management.');
    if(E>=60)work.push('People-facing work: sales, teaching, community, leadership, media.');
    if(E<=40)work.push('Deep, focused work with fewer interruptions: analysis, programming, craft, long-form writing.');
    if(A>=60)work.push('Helping and teamwork: counselling, healthcare, HR, customer success.');
    if(A<=40)work.push('Roles where tough calls are part of the job: negotiation, strategy, auditing, law.');
    if(N>=60)work.push('Pick a calm environment with clear expectations. Regular breaks help you more than most people.');
    if(!work.length)work.push('Your scores are balanced, so you can fit many roles. Pick by interest and the kind of team you enjoy.');
    var love=[];
    love.push(A>=60?'You lead with warmth. Say what you need out loud so your kindness is not taken for granted.':A<=40?'You are direct. Add one sentence of appreciation before the honest part.':'You balance kindness and honesty well.');
    love.push(E>=60?'You recharge around people. Plan shared outings, and respect a partner who needs quiet.':E<=40?'You recharge alone. Tell people that quiet time is not a sign you care less.':'You enjoy both company and calm evenings.');
    love.push(N>=60?'Big feelings show up fast. Name them early ("I feel anxious about this") instead of waiting.':N<=35?'You stay steady under pressure, which helps in conflict. Check that others feel heard too.':'Your emotions are fairly even. Share the small worries before they grow.');
    var w=document.createElement('div');w.id='pq-notes';
    w.innerHTML='<h4>💼 Work that may suit you</h4><ul>'+work.slice(0,4).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><h4>💞 In relationships</h4><ul>'+love.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><p class="pq-nt">General guidance based on Big Five research, not a diagnosis or career test.</p>';
    var host=$('pq-invite-btn')||$('pq-story-btn');var rcs=document.querySelectorAll('#pr .rc');var last=rcs.length?rcs[rcs.length-1]:null;
    if(last)last.parentNode.insertBefore(w,last.nextSibling);else if(host)host.parentNode.parentNode.appendChild(w);
  }
  function watch(id,fn){var el=$(id);if(!el)return;var run=function(){if(!el.classList.contains('hidden'))setTimeout(fn,2600);};new MutationObserver(run).observe(el,{attributes:true,attributeFilter:['class']});run();}
  function init(){
    landing();
    watch('pr',function(){addInviteBtn();var o=$('pq-notes');if(o)o.remove();notes();tryJoin();});
    watch('pd',friendsCard);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
