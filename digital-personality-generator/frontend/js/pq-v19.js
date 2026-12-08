/* PersonaIQ v19: cinematic trailer with a narrator voice, score and scene pacing */
(function(){
  var token=0,voiceOn=true,stopScore=null,cached=null;
  try{voiceOn=localStorage.getItem('pq_tv')!=='0';}catch(e){}
  function $(i){return document.getElementById(i);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function sc(v){return typeof v==='object'&&v?+v.score||0:+v||0;}
  function wait(ms,t){return new Promise(function(r){setTimeout(r,ms);});}
  /* ---- voice ---- */
  function pickVoice(){
    if(cached)return cached;var vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];if(!vs.length)return null;
    var en=vs.filter(function(v){return /^en/i.test(v.lang);});
    var pref=[/Google UK English Male/i,/Daniel/i,/Microsoft (Guy|Ryan|Christopher|Davis|Eric)/i,/Alex/i,/Fred/i,/David/i,/Mark/i,/Male/i,/Google US English/i];
    for(var i=0;i<pref.length;i++){var m=en.filter(function(v){return pref[i].test(v.name);})[0];if(m){cached=m;return m;}}
    cached=en[0]||vs[0];return cached;
  }
  function say(text,tok){
    var t0=Date.now(),minMs=text.length*62+700;
    function pad(){var left=minMs-(Date.now()-t0);return left>0?wait(left):Promise.resolve();}
    return new Promise(function(res){
      if(!voiceOn||!window.speechSynthesis||tok!==token){res();return;}
      var done=false;function fin(){if(!done){done=true;res();}}
      try{var u=new SpeechSynthesisUtterance(text),v=pickVoice();if(v){u.voice=v;u.lang=v.lang;}else u.lang='en-US';
        u.pitch=.55;u.rate=.84;u.volume=1;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);}catch(e){fin();}
      setTimeout(fin,Math.max(2500,text.length*105+1500));
    }).then(pad);
  }
  /* ---- score (drone + pad that swells) ---- */
  function startScore(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext,ctx=window._trailerAudioCtx||(window._trailerAudioCtx=new AC());if(ctx.state==='suspended')ctx.resume();
      var now=ctx.currentTime,master=ctx.createGain(),lp=ctx.createBiquadFilter(),nodes=[];
      lp.type='lowpass';lp.frequency.setValueAtTime(220,now);lp.frequency.exponentialRampToValueAtTime(2200,now+26);lp.Q.value=2;
      master.gain.setValueAtTime(0,now);master.gain.linearRampToValueAtTime(.22,now+4);
      lp.connect(master);master.connect(ctx.destination);
      [[55,'sawtooth',0],[55.4,'sawtooth',0],[82.4,'sawtooth',3],[110,'sine',5],[130.8,'sine',7],[164.8,'sine',9]].forEach(function(n){
        var o=ctx.createOscillator(),g=ctx.createGain();o.type=n[1];o.frequency.value=n[0];g.gain.setValueAtTime(0,now+n[2]);g.gain.linearRampToValueAtTime(n[1]==='sine'?.35:.18,now+n[2]+4);o.connect(g);g.connect(lp);o.start(now);nodes.push(o);});
      /* ticking pulse */
      var tk=setInterval(function(){try{var o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='square';o.frequency.value=1800;g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.06);}catch(e){}},500);
      return function(fade){clearInterval(tk);try{var t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+(fade?2.5:.15));nodes.forEach(function(o){o.stop(t+(fade?2.6:.2));});}catch(e){}};
    }catch(e){return function(){};}
  }
  /* ---- scenes ---- */
  function clearLines(l){var kids=[].slice.call(l.children);kids.forEach(function(k){k.style.opacity='0';k.style.transform='scale(1.04)';setTimeout(function(){k.remove();},500);});}
  function show(l,html,cls){var d=document.createElement('div');d.className='pqt-s '+(cls||'');d.innerHTML=html;l.appendChild(d);return d;}
  function sfx(n,f){if(typeof trailerSound==='function')trailerSound(n);if(f&&typeof trailerFlash==='function')trailerFlash(Math.min(f,.45));}
  function ui(){
    var m=$('trailer-modal');if(!m)return;
    if(!$('pqt-grain')){var g=document.createElement('div');g.id='pqt-grain';m.appendChild(g);}
    if(!$('pqt-ctl')){var c=document.createElement('div');c.id='pqt-ctl';c.innerHTML='<button type="button" id="pqt-v" aria-pressed="true">🎙️ Voice</button><button type="button" id="pqt-sk">Skip ⏭</button>';m.appendChild(c);
      $('pqt-v').onclick=function(){voiceOn=!voiceOn;try{localStorage.setItem('pq_tv',voiceOn?'1':'0');}catch(e){}this.setAttribute('aria-pressed',String(voiceOn));this.classList.toggle('off',!voiceOn);if(!voiceOn&&window.speechSynthesis)speechSynthesis.cancel();};
      $('pqt-sk').onclick=function(){token++;if(window.speechSynthesis)speechSynthesis.cancel();finish(window._pqtData,true);};}
    $('pqt-v').classList.toggle('off',!voiceOn);$('pqt-v').setAttribute('aria-pressed',String(voiceOn));
    if(!$('pqt-bar')){var b=document.createElement('div');b.id='pqt-bar';b.innerHTML='<i></i>';m.appendChild(b);}
  }
  function finish(d,skipped){
    var l=$('trailer-lines'),a=$('trailer-actions');if(!l)return;if(stopScore){stopScore(true);stopScore=null;}
    l.innerHTML='<div class="pqt-end"><div class="pqt-endt">'+esc(d.type)+'</div><div class="pqt-endg">'+esc(d.genre)+'</div><div class="pqt-endn">'+esc(d.narr)+'</div></div>';
    if(a)a.style.display='flex';var b=document.querySelector('#pqt-bar i');if(b)b.style.width='100%';if(!skipped)sfx('boom',.4);
  }
  async function play(){
    if(typeof RC==='undefined'||!RC){if(typeof toast==='function')toast('Complete a test first!');return;}
    var r=RC,tok=++token;window._trailerResult=r;
    var modal=$('trailer-modal'),l=$('trailer-lines'),a=$('trailer-actions'),bt=$('trailer-bar-top'),bb=$('trailer-bar-bot');
    modal.style.display='flex';l.innerHTML='';a.style.display='none';
    setTimeout(function(){if(bt)bt.style.transform='translateY(0)';if(bb)bb.style.transform='translateY(0)';},100);
    if(typeof initTrailerParticles==='function')initTrailerParticles();ui();
    if(window.speechSynthesis){speechSynthesis.cancel();if(!speechSynthesis.getVoices().length)await wait(350);}
    var us=(typeof US!=='undefined'&&US&&US.name)?US.name.split(' ')[0]:'You';
    var trl=r.lifeTrailer||{},type=r.personalityType||'The Unknown',genre=trl.genre||'Psychological Drama';
    var title=trl.title||('The Story of '+type),narr=trl.narrative||'In a world that rewards noise, one person dares to be still.';
    var TL2={openness:'Openness',conscientiousness:'Conscientiousness',extraversion:'Extraversion',agreeableness:'Agreeableness',neuroticism:'Neuroticism'};
    var ADJ={openness:'Curious',conscientiousness:'Relentless',extraversion:'Magnetic',agreeableness:'Kind',neuroticism:'Intense'};
    var top=Object.keys(TL2).map(function(k){return [k,sc(r.scores&&r.scores[k])];}).sort(function(x,y){return y[1]-x[1];}).slice(0,3);
    var d=window._pqtData={type:type,genre:genre,narr:narr};
    var bar=document.querySelector('#pqt-bar i');if(bar)bar.style.width='0';
    var total=9,n=0;function prog(){if(bar)bar.style.width=(++n/total*100)+'%';}
    function alive(){return tok===token;}
    stopScore=startScore();
    try{
      sfx('rumble');await wait(900);if(!alive())return;
      show(l,'A <b>PersonaIQ</b> Original','pqt-small');prog();sfx('heartbeat');await wait(2400);if(!alive())return;clearLines(l);await wait(500);
      show(l,'In a world full of personalities...','pqt-line');prog();sfx('whoosh',.25);await say('In a world full of personalities.',tok);if(!alive())return;await wait(500);clearLines(l);await wait(450);
      show(l,'One stood apart.','pqt-line big');prog();sfx('impact',.6);await say('One stood apart.',tok);if(!alive())return;await wait(700);clearLines(l);await wait(450);
      show(l,esc(us),'pqt-name');prog();sfx('braaam',.9);await say(us+'.',tok);if(!alive())return;await wait(1500);clearLines(l);await wait(450);
      var tl=show(l,top.map(function(t){return '<span class="pqt-trait"><b>'+Math.round(t[1])+'%</b>'+TL2[t[0]]+'</span>';}).join(''),'pqt-traits');prog();sfx('riseTension');
      await say(top.map(function(t){return ADJ[t[0]];}).join('. ')+'.',tok);if(!alive())return;await wait(900);clearLines(l);await wait(450);
      show(l,esc(title),'pqt-title');prog();sfx('impact',.8);await wait(500);sfx('braaam',1);await say(title+'.',tok);if(!alive())return;await wait(1100);clearLines(l);await wait(450);
      show(l,'“'+esc(narr)+'”','pqt-narr');prog();sfx('whoosh');await say(narr,tok);if(!alive())return;await wait(900);clearLines(l);await wait(450);
      show(l,esc(type)+'<small>'+esc(genre.toUpperCase())+'</small>','pqt-type');prog();sfx('boom',.6);await say(type+'. '+genre+'.',tok);if(!alive())return;await wait(1300);clearLines(l);await wait(450);
      show(l,'Coming soon to a life near you.','pqt-line');prog();sfx('whoosh');await say('Coming soon, to a life near you.',tok);if(!alive())return;await wait(900);
      if(!alive())return;finish(d,false);
    }catch(e){console.error('trailer',e&&e.stack||e);if(alive())finish(d,true);}
  }
  function install(){
    if(typeof window.playTrailer!=='function'||window.__pqtv)return false;window.__pqtv=1;window.playTrailer=play;
    var oc=window.closeTrailer;window.closeTrailer=function(){token++;if(window.speechSynthesis)speechSynthesis.cancel();if(stopScore){stopScore(false);stopScore=null;}if(oc)oc.apply(this,arguments);};
    return true;
  }
  var n=0,iv=setInterval(function(){if(install()||++n>40)clearInterval(iv);},300);
  if(window.speechSynthesis)speechSynthesis.onvoiceschanged=function(){cached=null;};
})();
