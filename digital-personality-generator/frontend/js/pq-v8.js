/* PersonaIQ v8: smarter auth, hero scroll zoom, magnetic CTAs, type marquee. Additive. */
(function(){
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function $(id){return document.getElementById(id);}
  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}

  /* ---- remember last user (name + email only, never the password) ---- */
  function remember(){try{if(typeof US!=='undefined'&&US&&US.email)ls('pq_last',JSON.stringify({name:US.name||'',email:US.email}));}catch(e){}}
  var _ss=window.saveS;
  if(typeof _ss==='function'&&!_ss.__v8){window.saveS=function(){var r=_ss.apply(this,arguments);remember();return r;};window.saveS.__v8=1;}
  remember();
  function last(){try{return JSON.parse(ls('pq_last')||'null');}catch(e){return null;}}

  /* ---- login: greeting, prefill, caps lock, live validation ---- */
  function loginPolish(){
    var lf=$('lf'),le=$('le'),lp=$('lp'); if(!lf||!le||lf.dataset.v8)return; lf.dataset.v8=1;
    var l=last();
    if(l&&l.email&&!le.value){le.value=l.email;}
    function greet(){var at=$('at'),as=$('as');if(!at||!l||!l.name||lf.classList.contains('hidden'))return;at.textContent='Welcome back, '+String(l.name).split(' ')[0];if(as)as.textContent='Sign in to see your latest results.';}
    greet();
    var _t=window.toggleAuth;if(typeof _t==='function'&&!_t.__v8){window.toggleAuth=function(m){var r=_t.apply(this,arguments);if(m==='login')setTimeout(greet,0);if(m==='reg')resetSteps();return r;};window.toggleAuth.__v8=1;}
    caps(lp);live(le);
  }
  function note(inp,txt){var host=inp.closest('.fi')||inp.parentNode;var n=host.querySelector(':scope > .pq-fnote');if(!n){n=el('div','pq-fnote');n.setAttribute('aria-live','polite');host.appendChild(n);}n.textContent=txt;inp.classList.toggle('pq-bad',!!txt&&txt!=='Caps Lock is on');return n;}
  function caps(inp){if(!inp||inp.dataset.caps)return;inp.dataset.caps=1;function chk(e){var on=e.getModifierState&&e.getModifierState('CapsLock');var host=inp.closest('.fi');var c=host.querySelector(':scope > .pq-caps');if(on&&!c){c=el('div','pq-caps','⇪ Caps Lock is on');host.appendChild(c);}else if(!on&&c)c.remove();}inp.addEventListener('keydown',chk);inp.addEventListener('keyup',chk);inp.addEventListener('blur',function(){var c=inp.closest('.fi').querySelector(':scope > .pq-caps');if(c)c.remove();});}
  function live(inp){if(!inp||inp.dataset.live)return;inp.dataset.live=1;inp.addEventListener('blur',function(){var v=inp.value.trim();note(inp,v&&!EMAIL.test(v)?'That email address does not look right.':'');});inp.addEventListener('input',function(){if(EMAIL.test(inp.value.trim()))note(inp,'');});}

  /* ---- signup in two steps ---- */
  var step=1,dots,backRow,nextBtn,origBtn,pwFi,rnFi,reFi,extras=[],codeBox=null,cdTimer=0;
  function setStep(n){
    step=n;var rf=$('rf');if(!rf)return;
    rnFi.style.display=reFi.style.display=n===1?'':'none';
    pwFi.style.display=n===2?'':'none';
    origBtn.style.display=n===2?'':'none';
    if(codeBox)codeBox.style.display=n===3?'block':'none';
    if(n===3){backRow.style.display='none';nextBtn.style.display='none';extras.forEach(function(e){e.style.display='none';});dots.querySelectorAll('i').forEach(function(d){d.className='on';});var t3=$('at'),s3=$('as');if(t3)t3.textContent='Check your email';if(s3)s3.textContent='Step 3 of 3 · Enter the 6-digit code';setTimeout(function(){var c=$('pq-code');if(c)c.focus();},60);return;}
    nextBtn.style.display=n===1?'':'none';
    backRow.style.display=n===2?'flex':'none';
    extras.forEach(function(e){e.style.display=n===1?'':'none';});
    dots.querySelectorAll('i').forEach(function(d,i){d.className=i<n?'on':'';});
    var t=$('at'),s=$('as');
    if(!rf.classList.contains('hidden')&&t){t.textContent=n===1?'Create account':'Choose a password';if(s)s.textContent=n===1?'Step 1 of 3 · Tell us who you are':'Step 2 of 3 · Choose a password';}
    if(n===2){backRow.querySelector('span').textContent=$('re').value.trim();setTimeout(function(){$('rp').focus();},60);}
  }
  function resetSteps(){if($('rf')&&$('rf').dataset.v8)setStep(1);}
  function signupPolish(){
    var rf=$('rf');if(!rf||rf.dataset.v8||!$('rp')||!$('rn')||!$('re'))return;rf.dataset.v8=1;
    rnFi=$('rn').closest('.fi');reFi=$('re').closest('.fi');pwFi=$('rp').closest('.fi');origBtn=rf.querySelector('button.bsub');
    dots=el('div','pq-steps');dots.innerHTML='<i class="on"></i><i></i><i></i>';rf.insertBefore(dots,rf.firstChild);
    nextBtn=el('button','bsub','Continue');nextBtn.type='button';origBtn.parentNode.insertBefore(nextBtn,origBtn);
    backRow=el('div','pq-backrow');var b=el('button','pq-back','← Edit details');b.type='button';b.onclick=function(){setStep(1);};backRow.appendChild(b);backRow.appendChild(el('span',''));pwFi.parentNode.insertBefore(backRow,pwFi);
    var after=false;Array.prototype.forEach.call(rf.children,function(c){if(c===origBtn){after=true;return;}if(after&&!c.classList.contains('asw'))extras.push(c);});
    function go(){var n=$('rn').value.trim(),e=$('re').value.trim();if(!n){note($('rn'),'Please enter your name.');$('rn').focus();return;}note($('rn'),'');if(!EMAIL.test(e)){note($('re'),'That email address does not look right.');$('re').focus();return;}note($('re'),'');setStep(2);}
    nextBtn.onclick=go;
    ['rn','re'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go();}});});
    codeBox=el('div','pq-codebox');codeBox.style.display='none';
    codeBox.innerHTML='<p class="pq-codemsg"></p><input id="pq-code" class="pq-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" aria-label="6-digit code"><div class="pq-fnote" id="pq-codeerr" aria-live="polite"></div>';
    var vb=el('button','bsub','Verify and create account');vb.type='button';codeBox.appendChild(vb);
    var row=el('div','pq-coderow');var rs=el('button','pq-back','Resend code');rs.type='button';var ed=el('button','pq-back','← Use a different email');ed.type='button';row.appendChild(ed);row.appendChild(rs);codeBox.appendChild(row);
    origBtn.parentNode.insertBefore(codeBox,origBtn);
    function err(m){var e=$('pq-codeerr');e.textContent=m||'';e.style.display=m?'block':'none';}
    function busy(b,on,txt){b.disabled=on;if(txt)b.dataset.t=b.dataset.t||b.textContent;b.textContent=on?(txt||'Please wait…'):(b.dataset.t||b.textContent);}
    function countdown(){clearInterval(cdTimer);var left=30;rs.disabled=true;rs.textContent='Resend in '+left+'s';cdTimer=setInterval(function(){left--;if(left<=0){clearInterval(cdTimer);rs.disabled=false;rs.textContent='Resend code';}else rs.textContent='Resend in '+left+'s';},1000);}
    async function start(){
      var n=$('rn').value.trim(),e=$('re').value.trim(),p=$('rp').value;
      if(p.length<6){if(window.aMsg)aMsg('Password min 6 chars');return;}
      busy(origBtn,true,'Sending code…');
      var d;try{d=await api('/api/auth/signup/start','POST',{name:n,email:e,password:p});}catch(x){d={success:false,message:'Network error. Please try again.'};}
      busy(origBtn,false);
      if(d&&d.success){codeBox.querySelector('.pq-codemsg').textContent='We sent a 6-digit code to '+e+'. It expires in 15 minutes.';err('');$('pq-code').value='';setStep(3);countdown();return;}
      if(d&&d.code==='MAIL_OFF'){if(window.doRegister)return doRegister();}
      if(window.aMsg)aMsg((d&&d.message)||'Could not start signup');
    }
    origBtn.removeAttribute('onclick');origBtn.addEventListener('click',start);
    var rp=$('rp');rp.removeAttribute('onkeydown');rp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();start();}});
    async function verify(){
      var c=$('pq-code').value.replace(/\D/g,'');if(c.length!==6){err('Please enter all 6 digits.');return;}
      err('');busy(vb,true,'Checking…');
      var d;try{d=await api('/api/auth/signup/verify','POST',{email:$('re').value.trim(),code:c});}catch(x){d={success:false,message:'Network error. Please try again.'};}
      busy(vb,false);
      if(d&&d.success){if(window.saveS)saveS(d);if(window.showPage)showPage('pd');if(window.toast)toast('Account created!');return;}
      err((d&&d.message)||'That code is not right.');
    }
    vb.onclick=verify;$('pq-code').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);if(this.value.length===6)verify();});
    $('pq-code').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();verify();}});
    ed.onclick=function(){clearInterval(cdTimer);setStep(1);};
    rs.onclick=async function(){rs.disabled=true;err('');var d;try{d=await api('/api/auth/signup/resend','POST',{email:$('re').value.trim()});}catch(x){d={success:false,message:'Network error. Please try again.'};}
      if(d&&d.success){countdown();if(window.toast)toast('A new code is on its way.');}else{err((d&&d.message)||'Could not resend.');rs.disabled=false;}};
    live($('re'));caps($('rp'));setStep(1);
  }

  /* ---- hero: scroll zoom, magnetic CTAs, type marquee ---- */
  function heroFx(){
    var hero=document.querySelector('#page-home > section');if(!hero||hero.dataset.v8)return;hero.dataset.v8=1;
    var cv=$('pq-orb');
    if(!reduce){var ticking=false;addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var c=$('pq-orb');if(!c)return;var h=hero.offsetHeight||800,y=Math.min(1,Math.max(0,scrollY/h));c.style.scale=String(1+y*.4);c.style.opacity=String(Math.max(0,1-y*1.15));c.style.setProperty('--pq-blur',(y>.02?y*7:0).toFixed(1)+'px');});},{passive:true});}
    if(fine&&!reduce){
      hero.querySelectorAll('button').forEach(function(b){
        if(b.closest('.pq-bubble,.pq-tabs,.pq-stage'))return;
        b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px';});
        b.addEventListener('pointerleave',function(){b.style.translate='';});
      });
    }
  }
  var T=[['🔮','Visionary'],['🛡️','Guardian'],['🤝','Diplomat'],['🏛️','Architect'],['🧭','Explorer'],['⚡','Commander'],['💖','Empath'],['🔬','Analyst'],['🌿','Mediator'],['🎭','Maverick']];
  function marquee(){
    var tr=document.querySelector('.pq-mq-track');if(!tr||tr.dataset.v8)return;tr.dataset.v8=1;
    var base=Array.prototype.map.call(tr.querySelectorAll('.pq-mq-chip'),function(c){return c.textContent;});base=base.slice(0,base.length/2);
    var mix=[];var ti=0;base.forEach(function(t,i){mix.push({t:t});if(i%2===1&&ti<T.length){mix.push({t:T[ti][0]+' The '+T[ti][1],ty:1});ti++;}});while(ti<T.length){mix.push({t:T[ti][0]+' The '+T[ti][1],ty:1});ti++;}
    tr.innerHTML='';mix.concat(mix).forEach(function(m){tr.appendChild(el('span','pq-mq-chip'+(m.ty?' ty':''),m.t));});
  }

  function boot(){loginPolish();signupPolish();heroFx();marquee();}
  var n=0;(function w(){boot();if(++n<20)setTimeout(w,800);})();
  document.addEventListener('DOMContentLoaded',boot);
})();
