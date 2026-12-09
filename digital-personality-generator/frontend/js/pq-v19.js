/* PersonaIQ v19 (v27): cinematic trailer. Layered score + sound design, generated artwork per scene,
   narrator voice (natural server voice when available, browser voice otherwise), poster ending. */
(function(){
  var kf=1,token=0,voiceOn=true,stopScore=null,cached=null,ttsState=null,ART=null,duck=null,buf={};
  try{voiceOn=localStorage.getItem('pq_tv')!=='0';}catch(e){}
  function $(i){return document.getElementById(i);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function sc(v){return typeof v==='object'&&v?+v.score||0:+v||0;}
  function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
  function ctx(){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;var c=window._trailerAudioCtx||(window._trailerAudioCtx=new AC());if(c.state==='suspended')c.resume();return c;}
  /* ================= audio engine ================= */
  var bus=null;
  function engine(){
    var c=ctx();if(!c)return null;if(bus&&bus.c===c)return bus;
    var out=c.createGain();out.gain.value=.9;var comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;out.connect(comp);comp.connect(c.destination);
    var len=Math.floor(c.sampleRate*3),ir=c.createBuffer(2,len,c.sampleRate);
    for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<len;i++){d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}}
    var rev=c.createConvolver();rev.buffer=ir;var wet=c.createGain();wet.gain.value=.45;rev.connect(wet);wet.connect(out);
    var dry=c.createGain();dry.connect(out);dry.connect(rev);
    var nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);for(var k=0;k<nd.length;k++)nd[k]=Math.random()*2-1;
    bus={c:c,out:out,dry:dry,rev:rev,noise:nb};return bus;
  }
  function env(g,t,a,peak,d){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
  function noiseSrc(b,t,dur){var s=b.c.createBufferSource();s.buffer=b.noise;s.loop=true;s.start(t);s.stop(t+dur);return s;}
  var FX={
    boom:function(b,t,v){var o=b.c.createOscillator(),g=b.c.createGain();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(26,t+1.4);env(g,t,.012,.9*v,2.2);o.connect(g);g.connect(b.dry);o.start(t);o.stop(t+2.4);
      var n=noiseSrc(b,t,.5),f=b.c.createBiquadFilter(),g2=b.c.createGain();f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(120,t+.5);env(g2,t,.005,.5*v,.45);n.connect(f);f.connect(g2);g2.connect(b.dry);},
    braaam:function(b,t,v){var lp=b.c.createBiquadFilter(),g=b.c.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(1400,t+.5);lp.frequency.exponentialRampToValueAtTime(260,t+2.4);env(g,t,.06,.5*v,2.4);lp.connect(g);g.connect(b.dry);
      [[55,0],[55.6,0],[82.4,5],[110,-4],[164.8,3],[27.5,0]].forEach(function(n){var o=b.c.createOscillator();o.type='sawtooth';o.frequency.value=n[0]*kf;o.detune.value=n[1]*6;o.connect(lp);o.start(t);o.stop(t+2.6);});
      FX.boom(b,t,.8*v);},
    impact:function(b,t,v){FX.boom(b,t,v);var n=noiseSrc(b,t,.25),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='highpass';f.frequency.value=3000;env(g,t,.002,.22*v,.2);n.connect(f);f.connect(g);g.connect(b.dry);},
    riser:function(b,t,v,d){d=d||3;var n=noiseSrc(b,t,d+.1),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(200,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.45*v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.05);n.connect(f);f.connect(g);g.connect(b.dry);
      var o=b.c.createOscillator(),g2=b.c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(880,t+d);g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(.08*v,t+d);g2.gain.linearRampToValueAtTime(0,t+d+.05);o.connect(g2);g2.connect(b.dry);o.start(t);o.stop(t+d+.1);},
    whoosh:function(b,t,v){var n=noiseSrc(b,t,1.2),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5000,t+.5);f.frequency.exponentialRampToValueAtTime(400,t+1.1);env(g,t,.35,.4*v,.8);n.connect(f);f.connect(g);g.connect(b.dry);},
    heart:function(b,t,v){[0,.34].forEach(function(dt,i){var o=b.c.createOscillator(),g=b.c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t+dt);o.frequency.exponentialRampToValueAtTime(38,t+dt+.18);env(g,t+dt,.01,(i?.55:.8)*v,.3);o.connect(g);g.connect(b.dry);o.start(t+dt);o.stop(t+dt+.5);});},
    shimmer:function(b,t,v){[880,1318.5,1760,2637].forEach(function(fq,i){var o=b.c.createOscillator(),g=b.c.createGain();o.type='sine';o.frequency.value=fq;env(g,t+i*.12,.02,.12*v,1.6);o.connect(g);g.connect(b.dry);o.start(t+i*.12);o.stop(t+i*.12+1.8);});},
    reverse:function(b,t,v){var d=1.6,n=noiseSrc(b,t,d+.1),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='highpass';f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35*v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.02);n.connect(f);f.connect(g);g.connect(b.dry);},
    stinger:function(b,t,v){FX.reverse(b,t,v);FX.braaam(b,t+1.6,v);FX.shimmer(b,t+1.7,v);},
    drum:function(b,t,v){var o=b.c.createOscillator(),g=b.c.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(48,t+.22);env(g,t,.004,.9*v,.5);o.connect(g);g.connect(b.dry);o.start(t);o.stop(t+.6);
      var n=noiseSrc(b,t,.2),f=b.c.createBiquadFilter(),g2=b.c.createGain();f.type='bandpass';f.frequency.value=900;env(g2,t,.002,.25*v,.12);n.connect(f);f.connect(g2);g2.connect(b.dry);},
    hat:function(b,t,v){var n=noiseSrc(b,t,.1),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='highpass';f.frequency.value=7000;env(g,t,.001,.12*v,.05);n.connect(f);f.connect(g);g.connect(b.dry);},
    drop:function(b,t,v){var o=b.c.createOscillator(),g=b.c.createGain();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(22,t+3);env(g,t,.02,1*v,3.2);o.connect(g);g.connect(b.dry);o.start(t);o.stop(t+3.3);},
    crash:function(b,t,v){var n=noiseSrc(b,t,2.6),f=b.c.createBiquadFilter(),g=b.c.createGain();f.type='highpass';f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(2600,t+2.4);env(g,t,.003,.3*v,2.4);n.connect(f);f.connect(g);g.connect(b.dry);g.connect(b.rev);},
    pad:function(b,t,v){var lp=b.c.createBiquadFilter(),g=b.c.createGain();lp.type='lowpass';lp.frequency.value=1500;env(g,t,1.6,.2*v,3.2);lp.connect(g);g.connect(b.dry);g.connect(b.rev);
      [110,130.8,164.8,196,261.6].forEach(function(fq,i){[-7,7].forEach(function(dt){var o=b.c.createOscillator();o.type='sawtooth';o.frequency.value=fq*kf;o.detune.value=dt;o.connect(lp);o.start(t+i*.05);o.stop(t+5);});});},
    tick:function(b,t,v){var o=b.c.createOscillator(),g=b.c.createGain();o.type='square';o.frequency.value=1700;env(g,t,.001,.03*v,.05);o.connect(g);g.connect(b.dry);o.start(t);o.stop(t+.07);}
  };
  function sfx(name,flash,v,d){try{var b=engine();if(b&&FX[name])FX[name](b,b.c.currentTime+.02,v||1,d);}catch(e){}
    if(flash&&typeof trailerFlash==='function')try{trailerFlash(Math.min(flash,.45));}catch(e){}}
  function startScore(){
    try{var b=engine();if(!b)return function(){};var c=b.c,now=c.currentTime,master=c.createGain(),lp=c.createBiquadFilter(),nodes=[];
      lp.type='lowpass';lp.frequency.setValueAtTime(180,now);lp.frequency.exponentialRampToValueAtTime(2400,now+34);lp.Q.value=2.2;
      master.gain.setValueAtTime(0,now);master.gain.linearRampToValueAtTime(.2,now+5);lp.connect(master);master.connect(b.dry);duck=master;
      [[55,'sawtooth',0],[55.4,'sawtooth',0],[82.4,'sawtooth',4],[110,'sine',6],[130.8,'sine',9],[164.8,'sine',12],[220,'triangle',16]].forEach(function(n){
        var o=c.createOscillator(),g=c.createGain();o.type=n[1];o.frequency.value=n[0]*kf;g.gain.setValueAtTime(0,now+n[2]);g.gain.linearRampToValueAtTime(n[1]==='sine'?.32:.16,now+n[2]+5);o.connect(g);g.connect(lp);o.start(now);nodes.push(o);});
      var tk=setInterval(function(){try{FX.tick(b,c.currentTime,1);}catch(e){}},500);
      return function(fade){clearInterval(tk);duck=null;try{var t=c.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+(fade?3:.15));nodes.forEach(function(o){o.stop(t+(fade?3.1:.2));});}catch(e){}};
    }catch(e){return function(){};}
  }
  function ducking(on){try{if(duck){var t=duck.context.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(on?.09:.2,t,.25);}}catch(e){}}
  /* ================= voice ================= */
  function pickVoice(){
    if(cached)return cached;var vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];if(!vs.length)return null;
    var en=vs.filter(function(v){return /^en/i.test(v.lang);});
    var pref=[/Natural/i,/Online/i,/Microsoft (Guy|Ryan|Christopher|Davis|Eric|Brian)/i,/Google UK English Male/i,/Daniel/i,/Alex/i,/Aaron/i,/Fred/i,/David/i,/Mark/i,/Male/i,/Google US English/i];
    for(var i=0;i<pref.length;i++){var m=en.filter(function(v){return pref[i].test(v.name);})[0];if(m){cached=m;return m;}}
    cached=en[0]||vs[0];return cached;
  }
  function speakBrowser(text,tok){
    var parts=text.match(/[^.!?…]+[.!?…]*/g)||[text];
    return parts.reduce(function(p,part){return p.then(function(){
      if(tok!==token||!voiceOn)return;part=part.trim();if(!part)return;
      return new Promise(function(res){var done=false;function fin(){if(!done){done=true;res();}}
        try{var u=new SpeechSynthesisUtterance(part),v=pickVoice();if(v){u.voice=v;u.lang=v.lang;}else u.lang='en-US';u.pitch=.78;u.rate=.88;u.volume=1;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u);}catch(e){fin();}
        setTimeout(fin,Math.max(2000,part.length*110+1200));}).then(function(){return wait(260);});
    });},Promise.resolve());
  }
  function ttsFetch(text){
    if(ttsState===false)return Promise.resolve(null);
    if(buf[text])return buf[text];
    var h={'Content-Type':'application/json'};try{if(TK)h.Authorization='Bearer '+TK;}catch(e){}
    var p=fetch('/api/tts',{method:'POST',headers:h,body:JSON.stringify({text:text})}).then(function(r){
      if(!r.ok||!/audio/.test(r.headers.get('content-type')||'')){if(r.status===404||r.status===503||r.status===501)ttsState=false;return null;}
      return r.arrayBuffer();}).then(function(ab){if(!ab)return null;var b=engine();if(!b)return null;ttsState=true;
        return new Promise(function(res){b.c.decodeAudioData(ab,function(x){res(x);},function(){res(null);});});}).catch(function(){return null;});
    buf[text]=p;return p;
  }
  function playBuf(ab,tok){
    return new Promise(function(res){var b=engine();if(!b||tok!==token){res();return;}
      var s=b.c.createBufferSource();s.buffer=ab;var g=b.c.createGain();g.gain.value=1.15;s.connect(g);g.connect(b.dry);s.onended=function(){res();};ducking(true);s.start();window._pqtSrc=s;});
  }
  function sub(t){var m=$('trailer-modal');if(!m)return;var e=$('pqt-sub');if(!e){e=document.createElement('div');e.id='pqt-sub';m.appendChild(e);}var L=$('trailer-lines'),nz=function(x){return String(x||'').replace(/[^a-z0-9]/gi,'').toLowerCase();};if(t&&L&&nz(L.textContent).indexOf(nz(t))>-1)t='';e.textContent=t||'';e.style.opacity=t?'1':'0';}
  function say(text,tok){
    var t0=Date.now(),minMs=text.length*60+700;if(tok===token)sub(text);
    function pad(){ducking(false);if(tok===token)setTimeout(function(){if(tok===token)sub('');},350);var left=minMs-(Date.now()-t0);return left>0?wait(left):Promise.resolve();}
    if(!voiceOn||tok!==token)return wait(minMs);
    return ttsFetch(text).then(function(ab){
      if(tok!==token)return;
      if(ab)return playBuf(ab,tok);
      if(window.speechSynthesis){ducking(true);return speakBrowser(text,tok);}
    }).then(pad,pad);
  }
  function prefetch(lines){if(!voiceOn)return;lines.forEach(function(t){ttsFetch(t);});}
  /* ================= generated artwork ================= */
  function art(modal){
    var c=$('pqt-art');if(!c){c=document.createElement('canvas');c.id='pqt-art';c.width=960;c.height=540;modal.insertBefore(c,modal.firstChild);c.style.scale='1';if(!window.matchMedia('(prefers-reduced-motion:reduce)').matches){c.style.transition='scale 40s linear';requestAnimationFrame(function(){requestAnimationFrame(function(){c.style.scale='1.14';});});}var v=document.createElement('div');v.id='pqt-vig';modal.appendChild(v);}
    return c;
  }
  var A={mode:'warp',prev:null,fade:1,t:0,stars:null,raf:0,cols:['#8B5CF6','#06B6D4','#EC4899'],pl:'#8B5CF6',scores:[50,50,50]};
  function setMode(m){if(A.mode===m)return;A.prev=A.mode;A.mode=m;A.fade=0;}
  function rnd(i){var x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x);}
  var DR={
    warp:function(x,W,H,t,a){x.fillStyle='#04030c';x.fillRect(0,0,W,H);x.globalAlpha=a;if(!A.stars){A.stars=[];for(var i=0;i<260;i++)A.stars.push({x:rnd(i)*2-1,y:rnd(i+77)*2-1,z:rnd(i+3)});}
      A.stars.forEach(function(s){s.z-=.0035;if(s.z<=.02)s.z=1;var k=1/s.z,px=W/2+s.x*k*W*.12,py=H/2+s.y*k*H*.12,k2=1/(s.z+.03),qx=W/2+s.x*k2*W*.12,qy=H/2+s.y*k2*H*.12;x.strokeStyle='rgba(200,210,255,'+Math.min(1,(1-s.z)*1.1)+')';x.lineWidth=Math.max(.5,(1-s.z)*1.8);x.beginPath();x.moveTo(qx,qy);x.lineTo(px,py);x.stroke();});x.globalAlpha=1;},
    figure:function(x,W,H,t,a){x.globalAlpha=a;var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05030f');g.addColorStop(.55,'#2a1250');g.addColorStop(.8,'#c2410c');g.addColorStop(1,'#f59e0b');x.fillStyle=g;x.fillRect(0,0,W,H);
      for(var i=0;i<60;i++){x.fillStyle='rgba(255,255,255,'+(.2+.5*rnd(i))+')';x.fillRect(rnd(i)*W,rnd(i+9)*H*.55,1.4,1.4);}
      var mx=W*.7,my=H*.34+Math.sin(t*.3)*3,rg=x.createRadialGradient(mx,my,10,mx,my,H*.4);rg.addColorStop(0,'rgba(255,230,190,.55)');rg.addColorStop(1,'rgba(255,200,150,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);x.fillStyle='#fff3dc';x.beginPath();x.arc(mx,my,H*.085,0,6.283);x.fill();
      x.fillStyle='#0a0614';x.beginPath();x.moveTo(0,H);for(var k=0;k<=W;k+=12){x.lineTo(k,H*.74+Math.sin(k*.008+1)*H*.045+Math.sin(k*.021)*H*.012);}x.lineTo(W,H);x.fill();
      var fx=W*.32,fy=H*.74+Math.sin(fx*.008+1)*H*.045+Math.sin(fx*.021)*H*.012;x.fillStyle='#000';x.beginPath();x.arc(fx,fy-H*.17,H*.021,0,6.283);x.fill();x.beginPath();x.moveTo(fx-H*.022,fy-H*.145);x.lineTo(fx+H*.022,fy-H*.145);x.lineTo(fx+H*.03+Math.sin(t*1.4)*3,fy);x.lineTo(fx-H*.03,fy);x.fill();x.globalAlpha=1;},
    rays:function(x,W,H,t,a){x.fillStyle='#05030f';x.fillRect(0,0,W,H);x.globalAlpha=a;x.save();x.translate(W/2,H/2);x.rotate(t*.05);for(var i=0;i<18;i++){x.rotate(Math.PI*2/18);var g=x.createLinearGradient(0,0,W*.7,0);g.addColorStop(0,A.cols[i%3]+'88');g.addColorStop(1,A.cols[i%3]+'00');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(W*.7,-H*.035);x.lineTo(W*.7,H*.035);x.fill();}x.restore();var rg=x.createRadialGradient(W/2,H/2,0,W/2,H/2,H*.4);rg.addColorStop(0,'rgba(255,255,255,.35)');rg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);x.globalAlpha=1;},
    orbs:function(x,W,H,t,a){x.fillStyle='#05030f';x.fillRect(0,0,W,H);x.globalAlpha=a;for(var i=0;i<3;i++){var an=t*.5+i*2.094,r=H*(.12+A.scores[i]/100*.2)+Math.sin(t*2+i)*6,px=W/2+Math.cos(an)*W*.24,py=H/2+Math.sin(an)*H*.2,g=x.createRadialGradient(px,py,2,px,py,r*2.2);g.addColorStop(0,A.cols[i]+'ee');g.addColorStop(.35,A.cols[i]+'55');g.addColorStop(1,A.cols[i]+'00');x.fillStyle=g;x.fillRect(0,0,W,H);}x.globalAlpha=1;},
    nebula:function(x,W,H,t,a){x.fillStyle='#04030c';x.fillRect(0,0,W,H);x.globalAlpha=a;for(var i=0;i<4;i++){var px=W*(.2+.6*rnd(i+4))+Math.sin(t*.12+i)*40,py=H*(.2+.6*rnd(i+9))+Math.cos(t*.1+i)*30,g=x.createRadialGradient(px,py,0,px,py,H*.7);g.addColorStop(0,A.cols[i%3]+'66');g.addColorStop(1,A.cols[i%3]+'00');x.fillStyle=g;x.fillRect(0,0,W,H);}
      var cx=W*.5,cy=H*.5,R=H*.2,pg=x.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);pg.addColorStop(0,'#fff');pg.addColorStop(.3,A.pl);pg.addColorStop(1,'#0b0820');
      x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.26);x.beginPath();x.arc(0,0,R*1.9,Math.PI,2*Math.PI);x.lineWidth=R*.18;x.strokeStyle=A.pl+'99';x.stroke();x.restore();
      x.fillStyle=pg;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill();x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.26);x.beginPath();x.arc(0,0,R*1.9,0,Math.PI);x.lineWidth=R*.18;x.strokeStyle=A.pl+'dd';x.stroke();x.restore();x.globalAlpha=1;},
    city:function(x,W,H,t,a){var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04030c');g.addColorStop(1,'#1b1040');x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=a;
      for(var l=0;l<2;l++){var base=H*(.78+l*.05),sh=l?'#07040f':'#0d0820';for(var i=0;i<26;i++){var bw=W/26,bx=i*bw+l*10,bh=H*(.12+rnd(i+l*30)*.34);x.fillStyle=sh;x.fillRect(bx,base-bh,bw-3,bh+H);if(l===0)for(var wy=0;wy<bh-12;wy+=14)for(var wx=5;wx<bw-9;wx+=10){if(rnd(i*100+wy+wx+Math.floor(t*.4))>.72){x.fillStyle='rgba(255,210,120,.65)';x.fillRect(bx+wx,base-bh+wy+6,4,6);}}}}
      x.strokeStyle='rgba(170,190,255,.22)';x.lineWidth=1;for(var r=0;r<70;r++){var rx=(rnd(r)*W+t*40)%W,ry=((rnd(r+50)*H+t*520)%H);x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-3,ry+14);x.stroke();}
      var fg=x.createLinearGradient(0,H*.6,0,H);fg.addColorStop(0,'rgba(120,90,200,0)');fg.addColorStop(1,'rgba(120,90,200,.3)');x.fillStyle=fg;x.fillRect(0,H*.6,W,H*.4);x.globalAlpha=1;}
  };
  function loop(){
    var c=$('pqt-art');if(!c){A.raf=0;return;}var x=c.getContext('2d'),W=c.width,H=c.height;A.t+=.016;A.fade=Math.min(1,A.fade+.02);
    if(A.prev&&A.fade<1){DR[A.prev](x,W,H,A.t,1);DR[A.mode](x,W,H,A.t,A.fade);}else DR[A.mode](x,W,H,A.t,1);
    A.raf=requestAnimationFrame(loop);
  }
  function shake(k){var m=$('trailer-modal');if(!m||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;m.style.setProperty('--sk',(k||1).toString());m.classList.remove('pqt-shake');void m.offsetWidth;m.classList.add('pqt-shake');}
  function flare(){var m=$('trailer-modal');if(!m||window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;var f=document.createElement('div');f.className='pqt-flare';f.innerHTML='<i></i>';m.appendChild(f);setTimeout(function(){f.remove();},1300);}
  function hit(name,flash,v){sfx(name,flash,v);shake(name==='braaam'?1.6:1);if(flash)flare();}
  function roll(n,gap0,gapMin){return (async function(){var g=gap0;for(var i=0;i<n;i++){sfx('drum',0,.5+i/n*.5);shake(.5+i/n*.6);if(i%2)sfx('hat',0,1);await wait(g);g=Math.max(gapMin,g*.86);}})();}
  function silence(ms){try{if(duck){var t=duck.context.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.0001,t,.05);setTimeout(function(){ducking(false);},ms);}}catch(e){}return wait(ms);}
  /* ================= scenes ================= */
  function clearLines(l){[].slice.call(l.children).forEach(function(k){k.style.opacity='0';k.style.transform='scale(1.04)';setTimeout(function(){k.remove();},500);});}
  function show(l,html,cls){var d=document.createElement('div');d.className='pqt-s '+(cls||'');d.innerHTML=html;l.appendChild(d);return d;}
  function ui(){
    var m=$('trailer-modal');if(!m)return;
    if(!$('pqt-grain')){var g=document.createElement('div');g.id='pqt-grain';m.appendChild(g);}
    if(!$('pqt-grade')){var gr=document.createElement('div');gr.id='pqt-grade';m.appendChild(gr);var du=document.createElement('div');du.id='pqt-dust';var hh='';for(var i=0;i<26;i++){hh+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*100).toFixed(1)+'%;--d:'+(6+Math.random()*10).toFixed(1)+'s;--s:'+(1+Math.random()*2.2).toFixed(1)+'px;animation-delay:-'+(Math.random()*12).toFixed(1)+'s"></i>';}du.innerHTML=hh;m.appendChild(du);var lt=document.createElement('div');lt.id='pqt-leak';m.appendChild(lt);}
    if(!$('pqt-ctl')){var c=document.createElement('div');c.id='pqt-ctl';c.innerHTML='<button type="button" id="pqt-v" aria-pressed="true">🎙️ Voice</button><button type="button" id="pqt-sk">Skip ⏭</button>';m.appendChild(c);
      $('pqt-v').onclick=function(){voiceOn=!voiceOn;try{localStorage.setItem('pq_tv',voiceOn?'1':'0');}catch(e){}this.setAttribute('aria-pressed',String(voiceOn));this.classList.toggle('off',!voiceOn);if(!voiceOn){if(window.speechSynthesis)speechSynthesis.cancel();try{window._pqtSrc&&window._pqtSrc.stop();}catch(e){}}};
      $('pqt-sk').onclick=function(){token++;if(window.speechSynthesis)speechSynthesis.cancel();try{window._pqtSrc&&window._pqtSrc.stop();}catch(e){}finish(window._pqtData,true);};}
    $('pqt-v').classList.toggle('off',!voiceOn);$('pqt-v').setAttribute('aria-pressed',String(voiceOn));
    if(!$('pqt-bar')){var b=document.createElement('div');b.id='pqt-bar';b.innerHTML='<i></i>';m.appendChild(b);}
    art(m);
  }
  async function credits(d,tok,us,type){
    var l=$('trailer-lines');if(!l)return;clearLines(l);await wait(600);if(tok!==token)return;setMode('warp');sfx('whoosh');
    var rows=[['Starring',us+' as '+type],['Directed by','Your Choices'],['Written by','Your Past'],['Music by','Your Mind'],['Cinematography by','Your Perspective'],['Produced by','Every Decision You Made'],['Based on a true story','Yours']];
    var h='<div class="pqt-roll">'+rows.map(function(r){return '<p><small>'+esc(r[0])+'</small><b>'+esc(r[1])+'</b></p>';}).join('')+'</div>';
    var dv=show(l,h,'pqt-credits');sfx('pad',0,.8);await wait(8200);if(tok!==token)return;clearLines(l);await wait(500);
  }
  function finish(d,skipped){sub('');
    var l=$('trailer-lines'),a=$('trailer-actions');if(!l)return;if(stopScore){stopScore(true);stopScore=null;}
    setMode('nebula');
    var cr=(d.top||[]).map(function(t){return '<span>'+esc(t)+'</span>';}).join('<i>·</i>');
    l.innerHTML='<div class="pqt-poster"><div class="pqt-p1">PersonaIQ presents</div><div class="pqt-p2">'+esc(d.title||d.type)+'</div><div class="pqt-p3">'+esc(d.genre)+'</div><div class="pqt-p4">'+esc(d.narr)+'</div><div class="pqt-p5">A film starring <b>'+esc(d.us)+'</b></div><div class="pqt-p6">'+cr+'</div><div class="pqt-p7">Rated P for Personality · Coming soon to a life near you</div></div>';
    if(a)a.style.display='flex';var b=document.querySelector('#pqt-bar i');if(b)b.style.width='100%';if(!skipped)sfx('stinger',.4);
  }
  async function play(){
    if(typeof RC==='undefined'||!RC){if(typeof toast==='function')toast('Complete a test first!');return;}
    var r=RC,tok=++token;window._trailerResult=r;
    var modal=$('trailer-modal'),l=$('trailer-lines'),a=$('trailer-actions'),bt=$('trailer-bar-top'),bb=$('trailer-bar-bot');
    modal.style.display='flex';l.innerHTML='';a.style.display='none';
    setTimeout(function(){if(bt)bt.style.transform='translateY(0)';if(bb)bb.style.transform='translateY(0)';},100);
    if(typeof initTrailerParticles==='function')initTrailerParticles();ui();engine();
    A.mode='warp';A.prev=null;A.fade=1;if(!A.raf)A.raf=requestAnimationFrame(loop);
    if(window.speechSynthesis){speechSynthesis.cancel();if(!speechSynthesis.getVoices().length)await wait(350);}
    var tyS=String(r.personalityType||''),hh=0;for(var qq=0;qq<tyS.length;qq++)hh=(hh*31+tyS.charCodeAt(qq))%7;kf=Math.pow(2,(hh-3)/12);
    var us=(typeof US!=='undefined'&&US&&US.name)?US.name.split(' ')[0]:'You';
    var trl=r.lifeTrailer||{},type=r.personalityType||'The Unknown',genre=trl.genre||'Psychological Drama';
    var title=trl.title||('The Story of '+type),narr=trl.narrative||'In a world that rewards noise, one person dares to be still.';
    var TL2={openness:'Openness',conscientiousness:'Conscientiousness',extraversion:'Extraversion',agreeableness:'Agreeableness',neuroticism:'Neuroticism'};
    var ADJ={openness:'Curious',conscientiousness:'Relentless',extraversion:'Magnetic',agreeableness:'Kind',neuroticism:'Intense'};
    var CL={openness:'#8B5CF6',conscientiousness:'#06B6D4',extraversion:'#EC4899',agreeableness:'#F59E0B',neuroticism:'#34D399'};
    var top=Object.keys(TL2).map(function(k){return [k,sc(r.scores&&r.scores[k])];}).sort(function(x,y){return y[1]-x[1];}).slice(0,3);
    A.cols=top.map(function(t){return CL[t[0]];});A.scores=top.map(function(t){return t[1];});A.pl=A.cols[0];
    var GIFT={openness:'a mind that never stops wondering',conscientiousness:'a discipline that never breaks',extraversion:'a presence that fills every room',agreeableness:'a heart that always makes room for others',neuroticism:'feelings that run deeper than most'};
    var BATT={openness:'the comfort of the familiar',conscientiousness:'the pull of distraction',extraversion:'the silence after the crowd',agreeableness:'the need to always be right',neuroticism:'a calm so deep it hides what hurts'};
    var all=Object.keys(TL2).map(function(k){return [k,sc(r.scores&&r.scores[k])];}).sort(function(x,y){return y[1]-x[1];});
    var gift=GIFT[all[0][0]],batt=BATT[all[all.length-1][0]];
    var adj=top.map(function(t){return ADJ[t[0]];}).join('. ')+'.';
    var d=window._pqtData={type:type,genre:genre,narr:narr,title:title,us:us,top:top.map(function(t){return ADJ[t[0]]+' '+Math.round(t[1])+'%';})};
    var lines=['In a world full of personalities.','One stood apart.',us+'.',adj,'Armed with '+gift+'. Haunted by '+batt+'.',title+'.',narr,type+'. '+genre+'.','Coming soon, to a life near you.'];
    prefetch(lines);
    var bar=document.querySelector('#pqt-bar i');if(bar)bar.style.width='0';var total=12,n=0;function prog(){if(bar)bar.style.width=(++n/total*100)+'%';}
    function alive(){return tok===token;}
    stopScore=startScore();
    try{
      var rc=show(l,'The following preview has been approved for<br><b>all personalities</b>','pqt-rating');rc.parentNode.classList.add('pqt-greenroom');prog();await wait(2600);if(!alive())return;rc.parentNode.classList.remove('pqt-greenroom');clearLines(l);await wait(500);
      setMode('warp');sfx('riser',0,.8,3.6);await wait(800);if(!alive())return;
      show(l,'A <b>PersonaIQ</b> Original','pqt-small');prog();sfx('heart');await wait(2600);if(!alive())return;clearLines(l);await wait(500);
      show(l,'In a world full of personalities...','pqt-line');prog();sfx('whoosh');await say(lines[0],tok);if(!alive())return;await wait(450);clearLines(l);await wait(450);
      setMode('figure');hit('impact',.5);show(l,'One stood apart.','pqt-line big');prog();await say(lines[1],tok);if(!alive())return;await wait(800);clearLines(l);await wait(450);
      setMode('rays');hit('braaam',.9);show(l,esc(us),'pqt-name');prog();await say(lines[2],tok);if(!alive())return;await wait(1500);clearLines(l);await wait(450);
      setMode('orbs');sfx('riser',0,.7,3.2);show(l,top.map(function(t){return '<span class="pqt-trait" style="--c:'+CL[t[0]]+'"><b>'+Math.round(t[1])+'%</b>'+TL2[t[0]]+'</span>';}).join(''),'pqt-traits');prog();
      await say(lines[3],tok);if(!alive())return;sfx('shimmer');await wait(700);clearLines(l);await wait(350);
      setMode('figure');sfx('pad',0,1);show(l,'<span class="pqt-gb"><em>Armed with</em> '+esc(gift)+'</span><span class="pqt-gb b"><em>Haunted by</em> '+esc(batt)+'</span>','pqt-gifts');prog();await say(lines[4],tok);if(!alive())return;await wait(700);clearLines(l);await wait(350);
      /* rapid-cut montage with a pulse that speeds up */
      setMode('rays');var words=top.map(function(t){return ADJ[t[0]];}).concat(['Mind.','Heart.','Doubt.','Courage.',us+'.']),gap=520;
      for(var wi=0;wi<words.length;wi++){if(!alive())return;if(wi===0)roll(words.length+2,420,150);var dv=show(l,esc(words[wi]),'pqt-cut');setMode(['rays','warp','orbs','figure','nebula'][wi%5]);if(wi>3)flare();await wait(gap);dv.remove();gap=Math.max(230,gap-45);}
      await silence(1100);if(!alive())return;
      sfx('heart',0,.9);await wait(700);sfx('drop',0,1);setMode('nebula');hit('impact',.8);sfx('crash',0,1);show(l,esc(title),'pqt-title glitch');prog();await wait(450);hit('braaam',1);await say(lines[5],tok);if(!alive())return;await wait(1100);clearLines(l);await wait(450);
      setMode('city');sfx('whoosh');show(l,'“'+esc(narr)+'”','pqt-narr');prog();await say(lines[6],tok);if(!alive())return;await wait(900);clearLines(l);await wait(450);
      setMode('nebula');hit('boom',.6);show(l,esc(type)+'<small>'+esc(genre.toUpperCase())+'</small>','pqt-type');prog();await say(lines[7],tok);if(!alive())return;await wait(1300);clearLines(l);await wait(450);
      setMode('warp');sfx('reverse');show(l,'Coming soon to a life near you.','pqt-line');prog();await say(lines[8],tok);if(!alive())return;await wait(900);
      if(!alive())return;await credits(d,tok,us,type);if(!alive())return;finish(d,false);
    }catch(e){console.error('trailer',e&&e.stack||e);if(alive())finish(d,true);}
  }
  function install(){
    if(typeof window.playTrailer!=='function'||window.__pqtv)return false;window.__pqtv=1;window.playTrailer=play;
    var oc=window.closeTrailer;window.closeTrailer=function(){token++;ducking(false);if(window.speechSynthesis)speechSynthesis.cancel();try{window._pqtSrc&&window._pqtSrc.stop();}catch(e){}if(stopScore){stopScore(false);stopScore=null;}A.raf&&cancelAnimationFrame(A.raf);A.raf=0;var c=$('pqt-art');if(c)c.remove();var v=$('pqt-vig');if(v)v.remove();if(oc)oc.apply(this,arguments);};
    return true;
  }
  var n=0,iv=setInterval(function(){if(install()||++n>40)clearInterval(iv);},300);
  if(window.speechSynthesis)speechSynthesis.onvoiceschanged=function(){cached=null;};
})();
