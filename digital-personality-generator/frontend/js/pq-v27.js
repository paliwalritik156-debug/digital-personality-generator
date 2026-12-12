/* PersonaIQ v37 frontend: opt-in cloud sync, weekly email switch, referral rewards, group rooms, archetype guide link */
(function(){
  'use strict';
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function jl(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function say(m){if(typeof window.toast==='function')window.toast(m);}
  function tok(){try{return TK||null;}catch(e){return null;}}
  function call(p,m,b){if(typeof window.api==='function')return window.api(p,m||'GET',b||null);var o={method:m||'GET',headers:{'Content-Type':'application/json'}};if(tok())o.headers.Authorization='Bearer '+tok();if(b)o.body=JSON.stringify(b);return fetch(p,o).then(function(r){return r.json();});}
  function visible(id){var e=$(id);return !!e&&!e.classList.contains('hidden');}
  var TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Emotional sensitivity'],TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  var COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#10B981','#F43F5E'];

  /* ================= 1. cloud sync (opt-in) ================= */
  var KEYS=['pq_ci','pq_jr','pq_dc','pq_dcn','pq_hist'],busy=false,lastPush=0,lastSnap='',okAt=+ls('pq_sync_at')||0;
  function snap(){return JSON.stringify(KEYS.map(function(k){return ls(k);}));}
  function syncOn(){return ls('pq_sync')==='1'&&!!tok();}
  function local(){var d={};KEYS.forEach(function(k){var v=ls(k);if(v==null)return;try{d[k]=(k==='pq_dc'||k==='pq_dcn')?(k==='pq_dcn'?+v||0:v):JSON.parse(v);}catch(e){}});return d;}
  function adopt(m){
    var changed={};
    KEYS.forEach(function(k){
      var v=m[k];if(v==null)return;
      var s=(k==='pq_dc'||k==='pq_dcn')?String(v):JSON.stringify(v);
      if(k==='pq_dc'&&!v)return;
      if(ls(k)!==s){ls(k,s);changed[k]=1;}
    });
    if(changed.pq_ci||changed.pq_dcn||changed.pq_dc){try{window.dispatchEvent(new Event('pq-ci'));}catch(e){}}
    if(changed.pq_jr){var j=$('pq-jr');if(j)j.remove();}
  }
  function syncNow(force){
    if(!syncOn()||busy)return Promise.resolve();
    var s=snap();if(!force&&s===lastSnap&&Date.now()-lastPush<600000)return Promise.resolve();
    if(Date.now()-lastPush<8000&&!force)return Promise.resolve();
    busy=true;lastPush=Date.now();
    var body={data:local()},jn=+ls('pq_sync_jn');
    if(!isNaN(jn)&&ls('pq_sync_jn')!==null&&(jl('pq_jr',[]).length<jn))body.replace=['pq_jr'];
    return call('/api/sync','PUT',body).then(function(d){
      busy=false;
      if(d&&d.success){adopt(d.data||{});ls('pq_sync_jn',String(((d.data||{}).pq_jr||[]).length));lastSnap=snap();okAt=Date.now();ls('pq_sync_at',String(okAt));paint();}
      else if(d&&/token|denied|expired/i.test(d.message||'')){paint('Sign in again to sync.');}
    }).catch(function(){busy=false;});
  }
  function ago(t){if(!t)return 'never';var m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago';}

  /* ---------- settings card ---------- */
  function setCard(){
    var d=$('tab-overview');if(!d||$('pq-set37'))return;
    var w=document.createElement('section');w.id='pq-set37';w.className='pq-x-card';
    w.innerHTML='<h3>☁️ Sync and email</h3><p class="pq-x-s">Everything here is off until you switch it on.</p>'+
      '<label class="pq-sw37"><input type="checkbox" id="pq-sy"><span class="pq-sw-k"></span><span class="pq-sw-t"><b>Sync across my devices</b><small>Saves your mood check-ins, journal entries, challenge count and test history to your account so your other devices show them too. Journal text is stored on our server linked to your account and is not end-to-end encrypted. Switch it off and delete the cloud copy any time.</small></span></label>'+
      '<label class="pq-sw37"><input type="checkbox" id="pq-wk"><span class="pq-sw-k"></span><span class="pq-sw-t"><b>Weekly email</b><small>A short note once a week with your mood weather and one idea. It goes to your account email. Works best with sync on, so it can show your week. Every email has an unsubscribe link.</small></span></label>'+
      '<div class="pq-set-f"><span id="pq-sy-s"></span><button type="button" class="pq-b37 g" id="pq-sy-n">Sync now</button><button type="button" class="pq-b37 g d" id="pq-sy-d">Delete my cloud copy</button></div>';
    var j=$('pq-jr'),anchor=j&&j.parentNode===d?j:null;
    if(anchor)anchor.parentNode.insertBefore(w,anchor.nextSibling);else{var q=d.querySelector('.quick-actions');if(q)d.insertBefore(w,q);else d.appendChild(w);}
    var sy=$('pq-sy'),wk=$('pq-wk');sy.checked=ls('pq_sync')==='1';wk.checked=ls('pq_wk')==='1';
    sy.onchange=function(){
      if(!tok()){sy.checked=false;return say('Sign in first to use sync.');}
      ls('pq_sync',sy.checked?'1':'0');
      if(sy.checked){say('Sync is on. Syncing now.');syncNow(true);}else say('Sync is off. Your cloud copy is still there until you delete it.');
      paint();
    };
    wk.onchange=function(){
      if(!tok()){wk.checked=false;return say('Sign in first.');}
      var want=wk.checked;
      call('/api/sync/weekly','PUT',{on:want}).then(function(r){
        if(r&&r.success){ls('pq_wk',want?'1':'0');say(want?'Weekly email is on.':'Weekly email is off.');}
        else{wk.checked=!want;say((r&&r.message)||'Could not change this right now.');}
      }).catch(function(){wk.checked=!want;say('Could not reach the server.');});
    };
    $('pq-sy-n').onclick=function(){if(!syncOn())return say('Turn on sync first.');syncNow(true).then(function(){say('Synced.');});};
    $('pq-sy-d').onclick=function(){
      if(!tok())return say('Sign in first.');
      if(!confirm('Delete your cloud copy and turn off sync and the weekly email? Your data on this device stays.'))return;
      call('/api/sync','DELETE').then(function(r){
        if(r&&r.success){ls('pq_sync','0');ls('pq_wk','0');ls('pq_sync_jn',null);sy.checked=false;wk.checked=false;say('Cloud copy deleted.');paint();}else say('Could not delete right now.');
      }).catch(function(){say('Could not reach the server.');});
    };
    paint();
  }
  function paint(msg){var s=$('pq-sy-s');if(!s)return;s.textContent=msg||(!tok()?'Sign in to use sync.':ls('pq_sync')==='1'?'Last synced: '+ago(okAt):'Sync is off.');}

  /* ================= 2. referral ================= */
  function grabRef(){
    try{var m=location.search.match(/[?&]ref=([a-f0-9]{8})\b/i);if(m){ls('pq_ref',m[1].toLowerCase());var u=new URL(location.href);u.searchParams.delete('ref');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);}}catch(e){}
  }
  var refTry=0;
  function claimRef(){
    var c=ls('pq_ref');if(!c||!tok()||Date.now()-refTry<45000)return;
    refTry=Date.now();
    call('/api/ref/claim','POST',{code:c}).then(function(r){
      if(!r)return;
      if(r.success&&r.status!=='pending')ls('pq_ref',null);
      else if(!r.success&&r._s!==500&&/invalid|not found|own link/i.test(r.message||''))ls('pq_ref',null);
    }).catch(function(){});
  }
  var TIERS=[[1,'Extra moons on your planet'],[3,'A ring around your planet'],[5,'A golden glow on your planet share card']];
  function refCard(){
    var d=$('tab-overview');if(!d||$('pq-ref37')||!tok())return;
    var w=document.createElement('section');w.id='pq-ref37';w.className='pq-x-card';
    w.innerHTML='<h3>🎁 Invite friends, unlock your planet</h3><p class="pq-x-s">Share your link. When a friend joins and finishes the test, your planet earns rewards.</p><div id="pq-ref-b"><small>Loading your link…</small></div>';
    var s=$('pq-set37');if(s&&s.parentNode===d)d.insertBefore(w,s);else{var q=d.querySelector('.quick-actions');if(q)d.insertBefore(w,q);else d.appendChild(w);}
    call('/api/ref/me').then(function(r){
      var b=$('pq-ref-b');if(!b)return;
      if(!r||!r.success){b.innerHTML='<small>Could not load your link. Try again later.</small>';return;}
      ls('pq_refn',String(r.count));
      var link=location.origin+r.path,next=TIERS.filter(function(t){return r.count<t[0];})[0];
      b.innerHTML='<div class="pq-ref-l"><input readonly value="'+esc(link)+'" aria-label="Your invite link"><button type="button" class="pq-b37" id="pq-ref-c">Copy</button><button type="button" class="pq-b37 g" id="pq-ref-w">WhatsApp</button></div>'+
        '<div class="pq-ref-t">'+TIERS.map(function(t){return '<span class="'+(r.count>=t[0]?'on':'')+'">'+(r.count>=t[0]?'✓ ':'')+t[0]+' friend'+(t[0]>1?'s':'')+': '+esc(t[1])+'</span>';}).join('')+'</div>'+
        '<small>'+r.count+' friend'+(r.count===1?'':'s')+' joined'+(next?'. '+(next[0]-r.count)+' more for the next reward.':'. All rewards unlocked.')+'</small>';
      $('pq-ref-c').onclick=function(){try{navigator.clipboard.writeText(link).then(function(){say('Link copied.');});}catch(e){var i=b.querySelector('input');i.select();document.execCommand('copy');say('Link copied.');}};
      $('pq-ref-w').onclick=function(){window.open('https://wa.me/?text='+encodeURIComponent('I found a free personality test that gives you a planet, a trailer and a type. Try it: '+link),'_blank','noopener');};
    }).catch(function(){var b=$('pq-ref-b');if(b)b.innerHTML='<small>Could not reach the server.</small>';});
  }

  /* ================= 3. group rooms ================= */
  function roomCard(){
    var d=$('tab-overview');if(!d||$('pq-room37')||!tok())return;
    var w=document.createElement('section');w.id='pq-room37';w.className='pq-x-card';
    w.innerHTML='<h3>👥 Group room</h3><p class="pq-x-s">Make a room, send the link to 2 to 5 friends, and see who is calmest, who is most curious and which two of you are most alike.</p>'+
      '<div class="pq-rm-n"><input id="pq-rm-name" maxlength="40" placeholder="Room name, e.g. Chai gang" aria-label="Room name"><button type="button" class="pq-b37" id="pq-rm-new">Create room</button></div><div id="pq-rm-l"></div>';
    var s=$('pq-ref37')||$('pq-set37');if(s&&s.parentNode===d)d.insertBefore(w,s);else{var q=d.querySelector('.quick-actions');if(q)d.insertBefore(w,q);else d.appendChild(w);}
    $('pq-rm-new').onclick=function(){
      var n=$('pq-rm-name').value.trim();this.disabled=true;var b=this;
      call('/api/room','POST',{name:n}).then(function(r){b.disabled=false;if(r&&r.success){$('pq-rm-name').value='';showRoom(r.room);list();}else say((r&&r.message)||'Could not create the room.');}).catch(function(){b.disabled=false;say('Could not reach the server.');});
    };
    function list(){call('/api/room/mine').then(function(r){var l=$('pq-rm-l');if(!l)return;if(!r||!r.success||!r.rooms.length){l.innerHTML='';return;}
      l.innerHTML=r.rooms.map(function(x){return '<button type="button" class="pq-rm-i" data-c="'+esc(x.code)+'"><b>'+esc(x.name)+'</b><small>'+x.count+' of 6 people</small></button>';}).join('');
      [].forEach.call(l.querySelectorAll('.pq-rm-i'),function(b){b.onclick=function(){openRoom(b.dataset.c);};});}).catch(function(){});}
    list();
  }
  function openRoom(code){call('/api/room/'+code+'/full').then(function(r){if(r&&r.success)showRoom(r.room);else say((r&&r.message)||'Could not open the room.');}).catch(function(){say('Could not reach the server.');});}
  function radar(ms){
    var cx=130,cy=130,R=88;function pt(i,v){var a=-Math.PI/2+i*2*Math.PI/5;return [cx+Math.cos(a)*R*v/100,cy+Math.sin(a)*R*v/100];}
    var grid=[25,50,75,100].map(function(g){return '<polygon points="'+TRN.map(function(t,i){return pt(i,g).join(',');}).join(' ')+'" fill="none" stroke="rgba(255,255,255,.13)"/>';}).join('');
    var lab=TN.map(function(n,i){var p=pt(i,124);return '<text x="'+p[0]+'" y="'+p[1]+'" fill="rgba(255,255,255,.7)" font-size="9.5" text-anchor="middle">'+esc(n.slice(0,5))+'.</text>';}).join('');
    var polys=ms.map(function(m,k){var c=COL[k%COL.length];return '<polygon points="'+TRN.map(function(t,i){return pt(i,m.scores[t]||0).join(',');}).join(' ')+'" fill="'+c+'" fill-opacity=".14" stroke="'+c+'" stroke-width="2"/>';}).join('');
    return '<svg viewBox="0 0 260 260" role="img" aria-label="Radar chart comparing everyone in the room">'+grid+polys+lab+'</svg>';
  }
  var EM={openness:'🧠',conscientiousness:'📋',extraversion:'🎉',agreeableness:'💛',neuroticism:'🌊'};
  function showRoom(room){
    var o=$('pq-roomov');if(o)o.remove();o=document.createElement('div');o.id='pq-roomov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Group room');
    var link=location.origin+'/r/'+room.code,I=room.insights||{};
    var chips=room.members.map(function(m,k){return '<span class="pq-rm-c" style="--c:'+COL[k%COL.length]+'"><i></i><b>'+esc(m.name)+(m.you?' (you)':'')+'</b>'+(m.type?'<small>'+esc(m.type)+'</small>':'')+'</span>';}).join('');
    var avg=TRN.map(function(t,i){var v=(I.average||{})[t]||0;return '<div class="pq-rm-b"><span>'+TN[i]+'</span><div><i style="width:'+v+'%"></i></div><b>'+v+'</b></div>';}).join('');
    var sup=(I.superlatives||[]).filter(function(s){return !s.low||s.trait==='neuroticism';}).map(function(s){return '<li>'+EM[s.trait]+' <b>'+esc(s.label)+':</b> '+esc(s.name)+' <small>('+s.value+')</small></li>';}).join('');
    var pair=function(p,l){return p?'<li>'+l+' <b>'+esc(p.a)+' and '+esc(p.b)+'</b> <small>('+p.match+'% match)</small></li>':'';};
    o.innerHTML='<div class="pq-rm"><button type="button" class="pq-rm-x" aria-label="Close">✕</button><h2>'+esc(room.name)+'</h2>'+
      '<div class="pq-rm-s"><input readonly value="'+esc(link)+'" aria-label="Room link"><button type="button" class="pq-b37" id="pq-rm-cp">Copy link</button><button type="button" class="pq-b37 g" id="pq-rm-wa">WhatsApp</button></div>'+
      '<div class="pq-rm-m">'+chips+'</div>'+
      (room.members.length<2?'<p class="pq-rm-w">Waiting for friends. Send the link and ask them to take the test. Room fills up to 6 people.</p>':'')+
      '<div class="pq-rm-g"><div>'+radar(room.members)+'</div><div>'+avg+'</div></div>'+
      (room.members.length>=2?'<p class="pq-rm-v">'+esc(I.vibe||'')+'</p><ul class="pq-rm-u">'+sup+pair(I.closest,'💞 Most alike:')+pair(I.furthest,'🔀 Most different:')+'</ul>':'')+
      '<div class="pq-rm-f"><button type="button" class="pq-b37 g" id="pq-rm-rf">Update my scores</button><button type="button" class="pq-b37 g d" id="pq-rm-lv">'+(room.owner?'Delete room':'Leave room')+'</button></div></div>';
    o.onclick=function(e){if(e.target===o||e.target.classList.contains('pq-rm-x'))o.remove();};document.body.appendChild(o);
    $('pq-rm-cp').onclick=function(){try{navigator.clipboard.writeText(link).then(function(){say('Link copied.');});}catch(e){say(link);}};
    $('pq-rm-wa').onclick=function(){window.open('https://wa.me/?text='+encodeURIComponent('Join our personality room "'+room.name+'" on PersonaIQ. Take the free test and see who is the calmest: '+link),'_blank','noopener');};
    $('pq-rm-rf').onclick=function(){call('/api/room/'+room.code+'/join','POST').then(function(r){if(r&&r.success){showRoom(r.room);say('Updated.');}else say((r&&r.message)||'Could not update.');});};
    $('pq-rm-lv').onclick=function(){if(!confirm(room.owner?'Delete this room for everyone?':'Leave this room?'))return;call('/api/room/'+room.code+'/leave','POST').then(function(r){if(r&&r.success){o.remove();var c=$('pq-room37');if(c)c.remove();say(room.owner?'Room deleted.':'You left the room.');}else say('Could not do that.');});};
  }
  /* landing from /r/CODE */
  var joinTry=0;
  function roomLanding(){
    var m=location.pathname.match(/^\/r\/([A-Za-z0-9]{6})\/?$/);
    if(m){ls('pq_room',m[1].toUpperCase());try{history.replaceState(null,'','/');}catch(e){}}
    var code=ls('pq_room');if(!code)return;
    if(tok()){
      if(Date.now()-joinTry<9000)return;joinTry=Date.now();
      call('/api/room/'+code+'/join','POST').then(function(r){
        if(r&&r.success){ls('pq_room',null);var b=$('pq-roombar');if(b)b.remove();showRoom(r.room);}
        else if(r&&/not found|full/i.test(r.message||'')){ls('pq_room',null);say(r.message);}
        // "finish the test first": keep the code and try again later
      }).catch(function(){});
    }
    if($('pq-roombar'))return;
    call('/api/room/'+code).then(function(r){
      if(!r||!r.success){ls('pq_room',null);return;}
      var b=document.createElement('div');b.id='pq-roombar';b.className='pq-bar37';b.setAttribute('role','status');
      b.innerHTML='<span>👥 <b>'+esc(r.host||'A friend')+'</b> invited you to the room <b>'+esc(r.name)+'</b>. '+(tok()?'Finish the test and you will join automatically.':'Sign in, take the test and you will join automatically.')+'</span><button type="button" class="pq-b37" id="pq-rb-go">Start</button><button type="button" class="pq-b37 g" id="pq-rb-x" aria-label="Dismiss">✕</button>';
      document.body.appendChild(b);
      $('pq-rb-go').onclick=function(){b.remove();if(typeof window.handleStart==='function')window.handleStart();else if(typeof showPage==='function')showPage('pq');};
      $('pq-rb-x').onclick=function(){b.remove();};
    }).catch(function(){});
  }

  /* ================= 4. archetype guide link ================= */
  function guideLink(){
    var cf=$('pq-cf');if(!cf||$('pq-guide37'))return;
    var a=document.createElement('p');a.id='pq-guide37';a.className='pq-guide37';a.innerHTML='<a href="/types">Read the full guide to all 12 archetypes →</a>';
    cf.parentNode.insertBefore(a,cf.nextSibling);
  }

  /* ================= boot ================= */
  grabRef();
  function tick(){
    try{
      if(visible('pd')){setCard();refCard();roomCard();}
      guideLink();
      if(tok()){claimRef();roomLanding();if(syncOn()&&!document.hidden)syncNow(false);}
      else roomLanding();
    }catch(e){}
  }
  setInterval(tick,2500);setTimeout(tick,800);
  window.addEventListener('pq-ci',function(){if(syncOn())setTimeout(function(){syncNow(false);},1200);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&syncOn())syncNow(false);});
  window.pqV27={syncNow:function(){return syncNow(true);},openRoom:openRoom,showRoom:showRoom};
})();
