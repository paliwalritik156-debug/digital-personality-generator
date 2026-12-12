/* PersonaIQ v21 (v31): trailer-as-video download, duo trailer, theme music, letter from future you,
   planet explorer, daily sky (check-in constellation + weather), private journal.
   Everything is stored in the browser only (localStorage). No backend needed. */
(function(){
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'],TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'],COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'],ADJ=['Curious','Relentless','Magnetic','Kind','Intense'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function jl(k,d){try{var x=JSON.parse(ls(k)||'null');return x==null?d:x;}catch(e){return d;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function say(m){if(typeof window.toast==='function')window.toast(m);}
  function num(v){return typeof v==='object'&&v?+v.score||0:+v||0;}
  function reduced(){try{return window.matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}}
  function hash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function rng(seed){var a=seed>>>0||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
  function dom(s){var m=0;for(var i=1;i<5;i++)if(s[i]>s[m])m=i;return m;}
  function low(s){var m=0;for(var i=1;i<5;i++)if(s[i]<s[m])m=i;return m;}
  /* ---------- who is the user ---------- */
  function R(){
    var r=null,u=null;try{r=RC;}catch(e){}try{u=US;}catch(e){}
    if(r&&r.scores){
      var s=TRN.map(function(k){return Math.round(num(r.scores[k]));});
      var o={name:(u&&u.name?String(u.name).split(' ')[0]:'You'),type:r.personalityType||'The Unknown',s:s,trl:r.lifeTrailer||{}};
      ls('pq_last',JSON.stringify({name:o.name,type:o.type,s:o.s,trl:o.trl}));return o;
    }
    return jl('pq_last',null);
  }
  function title(o){return (o.trl&&o.trl.title)||('The Story of '+o.type);}
  function genre(o){return (o.trl&&o.trl.genre)||'Psychological Drama';}
  function narr(o){var n=(o.trl&&o.trl.narrative)||'In a world that rewards noise, one person dares to be still.';if(n.length>170){var p=n.slice(0,170),i=Math.max(p.lastIndexOf('. '),p.lastIndexOf(', '));n=i>60?p.slice(0,i+1):p.trim()+'…';}return n;}
  /* ======================================================= audio helpers */
  var NB=null;
  function noiseBuf(c){if(NB&&NB.sampleRate===c.sampleRate)return NB;NB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return NB;}
  function env(g,t,a,pk,d){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
  function nz(c,out,t,dur,type,f0,f1,pk,a,d){var s=c.createBufferSource();s.buffer=noiseBuf(c);s.loop=true;var f=c.createBiquadFilter(),g=c.createGain();f.type=type;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,a,pk,d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.1);}
  function tone(c,out,t,type,f0,f1,dur,pk,a){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,a||.01,pk,dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+(a||.01)+.1);}
  var HIT={
    boom:function(c,o,t,v){tone(c,o,t,'sine',95,26,1.4,.9*v);nz(c,o,t,.5,'lowpass',1800,120,.45*v,.005,.45);},
    impact:function(c,o,t,v){HIT.boom(c,o,t,v);nz(c,o,t,.25,'highpass',3000,0,.22*v,.002,.2);},
    drum:function(c,o,t,v){tone(c,o,t,'sine',140,48,.35,.9*v,.004);nz(c,o,t,.2,'bandpass',900,0,.25*v,.002,.12);},
    heart:function(c,o,t,v){[0,.34].forEach(function(dt,i){tone(c,o,t+dt,'sine',70,38,.3,(i?.55:.8)*v);});},
    drop:function(c,o,t,v){tone(c,o,t,'sine',70,22,3,1*v,.02);},
    crash:function(c,o,t,v){nz(c,o,t,2.4,'highpass',5200,2600,.3*v,.003,2.4);},
    riser:function(c,o,t,v,d){d=d||3;nz(c,o,t,d,'bandpass',200,7000,.45*v,d*.95,.05);tone(c,o,t,'sawtooth',110,880,d,.08*v,d*.95);},
    whoosh:function(c,o,t,v){nz(c,o,t,1.1,'bandpass',300,5000,.4*v,.35,.8);},
    braaam:function(c,o,t,v){var lp=c.createBiquadFilter(),g=c.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(1400,t+.5);lp.frequency.exponentialRampToValueAtTime(260,t+2.4);env(g,t,.06,.5*v,2.4);lp.connect(g);g.connect(o);
      [55,55.6,82.4,110,164.8,27.5].forEach(function(f,i){var x=c.createOscillator();x.type='sawtooth';x.frequency.value=f;x.detune.value=(i-2)*6;x.connect(lp);x.start(t);x.stop(t+2.6);});HIT.boom(c,o,t,.8*v);},
    stinger:function(c,o,t,v){nz(c,o,t,1.5,'highpass',1500,9000,.35*v,1.4,.05);HIT.braaam(c,o,t+1.5,v);HIT.crash(c,o,t+1.5,v);}
  };
  /* ======================================================= VIDEO */
  var VID=null;
  function soloScenes(o){
    var top=o.s.map(function(v,i){return [i,v];}).sort(function(a,b){return b[1]-a[1];}).slice(0,3),name=o.name,S=[],t=0;
    function add(len,sc){sc.at=t;sc.len=len;S.push(sc);t+=len;}
    add(2.2,{bg:'warp',hit:'riser',L:[{t:'A PERSONAIQ ORIGINAL',s:30,c:'#c4b5fd'}]});
    add(2.2,{bg:'warp',hit:'whoosh',L:[{t:'In a world full of personalities…',s:46,it:1,wrap:1}]});
    add(1.9,{bg:'calm',hit:'impact',L:[{t:'One stood apart.',s:68,w:800}]});
    add(2.2,{bg:'rays',hit:'braaam',L:[{t:name,s:120,w:800,c:COL[top[0][0]]}]});
    add(2.7,{bg:'orbs',hit:'riser',L:top.map(function(x,i){return {t:Math.round(x[1])+'%  '+ADJ[x[0]].toUpperCase(),s:50,w:800,c:COL[x[0]],y:(i-1)*110};})});
    var words=top.map(function(x){return ADJ[x[0]]+'.';}).concat(['Mind.','Heart.',name+'.']);
    words.forEach(function(w,i){add(.42,{bg:['rays','warp','orbs','calm','rays','nebula'][i%6],hit:'drum',cut:1,L:[{t:w.toUpperCase(),s:120,w:800}]});});
    add(1,{bg:'black',hit:'heart',L:[]});
    add(3,{bg:'nebula',hit:'drop',hit2:'crash',L:[{t:title(o),s:80,w:800,wrap:1,glitch:1,y:-30},{t:genre(o).toUpperCase(),s:28,c:'#22d3ee',y:150}]});
    add(3.2,{bg:'calm',hit:'whoosh',L:[{t:'“'+narr(o)+'”',s:38,it:1,wrap:1}]});
    add(2.6,{bg:'nebula',hit:'boom',L:[{t:o.type,s:76,w:800,wrap:1},{t:genre(o).toUpperCase(),s:26,c:'#22d3ee',y:110}]});
    add(3.4,{bg:'warp',hit:'stinger',L:[{t:'COMING SOON',s:64,w:800,y:-30},{t:'TO A LIFE NEAR YOU',s:34,c:'#c4b5fd',y:40},{t:'personaiq',s:26,c:'rgba(255,255,255,.55)',y:300}]});
    return S;
  }
  function duoScenes(o,f,match,lineTxt){
    var S=[],t=0,fn=String(f.name||'Friend').split(' ')[0],on=String(o.name||'You').split(' ')[0],ca=COL[dom(o.s)],cb=COL[dom(f.s)];
    function add(len,sc){sc.at=t;sc.len=len;S.push(sc);t+=len;}
    add(2.2,{bg:'warp',hit:'riser',L:[{t:'A PERSONAIQ ORIGINAL',s:30,c:'#c4b5fd'}]});
    add(2.2,{bg:'warp',hit:'whoosh',L:[{t:'Two personalities.',s:62,w:800}]});
    add(2.4,{bg:'rays',hit:'braaam',L:[{t:on,s:116,w:800,c:ca},{t:o.type,s:32,c:'#fff',y:100}]});
    add(2.4,{bg:'orbs',hit:'braaam',L:[{t:fn,s:116,w:800,c:cb},{t:f.type,s:32,c:'#fff',y:100}]});
    add(2,{bg:'calm',hit:'impact',L:[{t:'One collision.',s:70,w:800}]});
    ['Mind.','Heart.','Chaos.','Magic.'].forEach(function(w,i){add(.45,{bg:['rays','warp','orbs','nebula'][i],hit:'drum',cut:1,L:[{t:w.toUpperCase(),s:120,w:800,c:i%2?cb:ca}]});});
    add(1,{bg:'black',hit:'heart',L:[]});
    add(2.6,{bg:'nebula',hit:'drop',hit2:'crash',L:[{t:function(p){return Math.round(match*Math.min(1,p*1.6))+'%';},s:190,w:800,y:-20,glitch:1},{t:'SIMILARITY',s:30,c:'#22d3ee',y:170}]});
    add(3.2,{bg:'calm',hit:'whoosh',L:[{t:lineTxt,s:40,it:1,wrap:1}]});
    add(3,{bg:'nebula',hit:'boom',L:[{t:on+' & '+fn,s:84,w:800,wrap:1},{t:'A FRIENDSHIP IN TWO PERSONALITIES',s:24,c:'#22d3ee',y:150}]});
    add(3.2,{bg:'warp',hit:'stinger',L:[{t:'COMING SOON',s:64,w:800,y:-30},{t:'TO A GROUP CHAT NEAR YOU',s:30,c:'#c4b5fd',y:40},{t:'personaiq',s:26,c:'rgba(255,255,255,.55)',y:300}]});
    return S;
  }
  function wrappedScenes(o,st){
    var S=[],t=0;function add(len,sc){sc.at=t;sc.len=len;S.push(sc);t+=len;}
    var top=o.s.map(function(v,i){return [i,v];}).sort(function(a,b){return b[1]-a[1];}).slice(0,3);
    add(2.4,{bg:'warp',hit:'riser',L:[{t:'YOUR PERSONAIQ',s:34,c:'#c4b5fd',y:-50},{t:'WRAPPED',s:110,w:800,y:30}]});
    add(2.6,{bg:'orbs',hit:'impact',L:[{t:function(p){return String(Math.round(st.days*Math.min(1,p*1.8)));},s:200,w:800,c:'#22d3ee',y:-30},{t:'DAYS YOU SHOWED UP',s:30,y:130}]});
    add(2.6,{bg:'nebula',hit:'boom',L:[{t:st.avg+' / 5',s:150,w:800,c:'#fcd34d',y:-30},{t:'YOUR AVERAGE MOOD',s:30,y:110}]});
    add(2.6,{bg:'rays',hit:'braaam',L:[{t:st.best,s:100,w:800,c:'#EC4899',y:-30},{t:'WAS YOUR BEST DAY',s:30,y:90}]});
    if(st.journal>0)add(2.4,{bg:'calm',hit:'whoosh',L:[{t:String(st.journal),s:180,w:800,y:-30},{t:'THOUGHTS YOU WROTE DOWN',s:28,y:110}]});
    add(2.6,{bg:'nebula',hit:'drop',hit2:'crash',L:[{t:'YOUR TYPE',s:30,c:'#22d3ee',y:-100},{t:o.type,s:84,w:800,wrap:1}]});
    top.forEach(function(x,i){add(.5,{bg:['rays','warp','orbs'][i],hit:'drum',cut:1,L:[{t:ADJ[x[0]].toUpperCase(),s:110,w:800,c:COL[x[0]]}]});});
    add(3.4,{bg:'warp',hit:'stinger',L:[{t:'SEE YOU',s:70,w:800,y:-30},{t:'NEXT TIME, '+String(o.name).toUpperCase(),s:34,c:'#c4b5fd',y:50},{t:'personaiq',s:26,c:'rgba(255,255,255,.55)',y:300}]});
    return S;
  }
  function wrapLines(x,txt,maxW){var w=String(txt).split(' '),ln=[],cur='';w.forEach(function(a){var tt=cur?cur+' '+a:a;if(x.measureText(tt).width>maxW&&cur){ln.push(cur);cur=a;}else cur=tt;});if(cur)ln.push(cur);return ln;}
  function makeVideo(kind,payload){
    if(VID)return;
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){say('Your browser cannot record video. Please try Chrome or Safari 14.1+.');return;}
    var o=payload.o,S=kind==='duo'?duoScenes(o,payload.f,payload.match,payload.line):kind==='wrapped'?wrappedScenes(o,payload.st):soloScenes(o),total=S[S.length-1].at+S[S.length-1].len+.4;
    var cols=kind==='duo'?[COL[dom(o.s)],COL[dom(payload.f.s)],'#8B5CF6']:o.s.map(function(v,i){return [i,v];}).sort(function(a,b){return b[1]-a[1];}).slice(0,3).map(function(x){return COL[x[0]];});
    var W=720,H=1280,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
    var ov=document.createElement('div');ov.id='pq-vid';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Trailer video');
    ov.innerHTML='<div class="pq-vd"><button type="button" class="pq-vd-x" aria-label="Close">✕</button><div class="pq-vd-h">🎬 Making your trailer video</div><div class="pq-vd-c"></div><div class="pq-vd-b"><i></i></div><p class="pq-vd-n">Keep this tab open and in front for about '+Math.round(total)+' seconds. The video is recorded live.</p><div class="pq-vd-a"></div></div>';
    document.body.appendChild(ov);ov.querySelector('.pq-vd-c').appendChild(cv);VID={ov:ov,stop:false};
    function close(){if(VID){VID.stop=true;try{VID.rec&&VID.rec.state==='recording'&&VID.rec.stop();}catch(e){}try{VID.ac&&VID.ac.close();}catch(e){}}VID=null;ov.remove();}
    ov.querySelector('.pq-vd-x').onclick=close;ov.onclick=function(e){if(e.target===ov)close();};
    /* audio */
    var ac=null,dest=null,master=null,stream=cv.captureStream(30),aud=false;
    try{var AC=window.AudioContext||window.webkitAudioContext;ac=new AC();ac.resume&&ac.resume();dest=ac.createMediaStreamDestination();master=ac.createGain();master.gain.value=.9;var cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;master.connect(cp);cp.connect(dest);
      var len=ac.sampleRate*2,ir=ac.createBuffer(2,len,ac.sampleRate);for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
      var rv=ac.createConvolver();rv.buffer=ir;var wg=ac.createGain();wg.gain.value=.4;rv.connect(wg);wg.connect(master);var dry=ac.createGain();dry.connect(master);dry.connect(rv);
      var t0=ac.currentTime+.15,kf=Math.pow(2,((hash(o.type)%7)-3)/12);
      var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(180,t0);lp.frequency.exponentialRampToValueAtTime(2400,t0+total*.9);var dg=ac.createGain();dg.gain.setValueAtTime(0,t0);dg.gain.linearRampToValueAtTime(.2,t0+4);dg.gain.setValueAtTime(.2,t0+total-2);dg.gain.linearRampToValueAtTime(0,t0+total);lp.connect(dg);dg.connect(dry);
      [[55,'sawtooth'],[55.4,'sawtooth'],[82.4,'sawtooth'],[110,'sine'],[164.8,'sine']].forEach(function(n){var os=ac.createOscillator();os.type=n[1];os.frequency.value=n[0]*kf;var gg=ac.createGain();gg.gain.value=n[1]==='sine'?.3:.16;os.connect(gg);gg.connect(lp);os.start(t0);os.stop(t0+total+.2);});
      S.forEach(function(sc){var tt=t0+sc.at;if(sc.hit&&HIT[sc.hit])HIT[sc.hit](ac,dry,tt,sc.cut?.7:1,sc.len);if(sc.hit2&&HIT[sc.hit2])HIT[sc.hit2](ac,dry,tt,1);});
      dest.stream.getAudioTracks().forEach(function(tr){stream.addTrack(tr);});aud=true;
    }catch(e){aud=false;}
    VID.ac=ac;
    var mimes=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'],mime='';
    for(var mi=0;mi<mimes.length;mi++){try{if(MediaRecorder.isTypeSupported(mimes[mi])){mime=mimes[mi];break;}}catch(e){}}
    var rec;try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:4000000}:{});}catch(e){close();say('Could not start the video recorder on this browser.');return;}
    var chunks=[];rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};VID.rec=rec;
    rec.onstop=function(){
      if(!VID&&!ov.parentNode)return;var type=(rec.mimeType||mime||'video/webm').split(';')[0],blob=new Blob(chunks,{type:type}),ext=/mp4/.test(type)?'mp4':'webm',url=URL.createObjectURL(blob);
      ov.querySelector('.pq-vd-h').textContent='✅ Your trailer is ready';ov.querySelector('.pq-vd-n').textContent=aud?'Saved with sound. Voice narration is only in the live trailer, not in the video file.':'Saved without sound (your browser blocked audio recording).';
      var c=ov.querySelector('.pq-vd-c');c.innerHTML='';var v=document.createElement('video');v.src=url;v.controls=true;v.playsInline=true;v.loop=true;c.appendChild(v);
      var a=ov.querySelector('.pq-vd-a');a.innerHTML='';var dl=document.createElement('a');dl.className='pq-vd-btn';dl.href=url;dl.download=(kind==='duo'?'our-personaiq-duo-trailer.':kind==='wrapped'?'my-personaiq-wrapped.':'my-personaiq-trailer.')+ext;dl.textContent='⬇ Download video';a.appendChild(dl);
      try{var file=new File([blob],dl.download,{type:type});if(navigator.canShare&&navigator.canShare({files:[file]})){var sb=document.createElement('button');sb.type='button';sb.className='pq-vd-btn alt';sb.textContent='📤 Share';sb.onclick=function(){navigator.share({files:[file],title:'My PersonaIQ trailer'}).catch(function(){});};a.appendChild(sb);}}catch(e){}
      window.__pqVideo={size:blob.size,type:type};
      if(VID){try{VID.ac&&VID.ac.close();}catch(e){}VID=null;}
    };
    /* drawing */
    var stars=[];var rr=rng(7);for(var i=0;i<150;i++)stars.push({a:rr()*6.283,r:rr()*.9+.05,z:rr(),h:rr()});
    var fontOK=(document.fonts&&document.fonts.check&&document.fonts.check('800 40px Syne'))?'Syne,':'';var FF=fontOK+'"DM Sans",system-ui,-apple-system,Segoe UI,Arial,sans-serif';
    function bg(mode,tt,k){
      x.fillStyle='#04030c';x.fillRect(0,0,W,H);if(mode==='black')return;
      var gl=[[.25,.2,cols[0]],[.8,.55,cols[1]||cols[0]],[.4,.9,cols[2]||cols[0]]];
      gl.forEach(function(g,i){var gx=W*(g[0]+Math.sin(tt*.3+i*2)*.08),gy=H*(g[1]+Math.cos(tt*.25+i)*.05),gr=x.createRadialGradient(gx,gy,0,gx,gy,W*.9);gr.addColorStop(0,g[2]+(mode==='nebula'||mode==='orbs'?'55':'33'));gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(0,0,W,H);});
      var sp=mode==='warp'?.6:mode==='rays'?.35:.05,cx=W/2,cy=H/2;
      stars.forEach(function(s){var z=(s.z+tt*sp*.25)%1,rad=s.r*H*.62*(z*z*1.6+.02),px=cx+Math.cos(s.a)*rad,py=cy+Math.sin(s.a)*rad;if(mode==='warp'||mode==='rays'){var z2=Math.max(0,z-.07),r2=s.r*H*.62*(z2*z2*1.6+.02);x.strokeStyle='rgba(255,255,255,'+(.15+z*.6)+')';x.lineWidth=1+z*2;x.beginPath();x.moveTo(cx+Math.cos(s.a)*r2,cy+Math.sin(s.a)*r2);x.lineTo(px,py);x.stroke();}else{x.fillStyle='rgba(255,255,255,'+(.2+.5*Math.abs(Math.sin(tt*2+s.h*9)))+')';x.fillRect(((s.a*97+tt*8*(.2+s.z))%W+W)%W,((s.r*1311+tt*3*s.z)%H+H)%H,1+s.z*2,1+s.z*2);}});
      if(mode==='orbs'){for(var q=0;q<5;q++){var a=tt*.6+q*1.25,ox=cx+Math.cos(a)*W*.32,oy=cy+Math.sin(a*1.3)*H*.18,og=x.createRadialGradient(ox,oy,0,ox,oy,70);og.addColorStop(0,cols[q%cols.length]+'cc');og.addColorStop(1,'transparent');x.fillStyle=og;x.fillRect(ox-70,oy-70,140,140);}}
      if(mode==='nebula'){var pg=x.createRadialGradient(cx,cy,10,cx,cy,W*.45);pg.addColorStop(0,cols[0]+'66');pg.addColorStop(.6,cols[0]+'18');pg.addColorStop(1,'transparent');x.fillStyle=pg;x.beginPath();x.arc(cx,cy,W*.45,0,6.283);x.fill();x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.28);x.strokeStyle=cols[0]+'77';x.lineWidth=18;x.beginPath();x.arc(0,0,W*.5,0,6.283);x.stroke();x.restore();}
    }
    function text(L,lt,len,tt){
      var fi=Math.min(1,lt/.18),fo=Math.min(1,(len-lt)/.18),al=Math.max(0,Math.min(fi,fo)),sc=1+.06*(lt/len);
      L.forEach(function(l){
        var s=l.s||50,txt=typeof l.t==='function'?l.t(lt/len):l.t,y=H/2+(l.y||0);
        x.save();x.globalAlpha=al;x.translate(W/2,y);x.scale(sc,sc);x.textAlign='center';x.textBaseline='middle';x.font=(l.it?'italic ':'')+(l.w||600)+' '+s+'px '+FF;
        var col=l.c||'#fff';if(l.glitch&&lt<.7){var gj=(Math.random()-.5)*14;x.fillStyle='rgba(255,0,80,.7)';x.fillText(txt,gj+6,0);x.fillStyle='rgba(0,220,255,.7)';x.fillText(txt,-gj-6,0);}
        x.shadowColor=col==='#fff'?'rgba(139,92,246,.8)':col;x.shadowBlur=26;x.fillStyle=col;
        if(l.wrap){var ln=wrapLines(x,txt,W-110),lh=s*1.22;ln.forEach(function(a,i){x.fillText(a,0,(i-(ln.length-1)/2)*lh);});}else x.fillText(txt,0,0);
        x.restore();
      });
    }
    function frame(tt){
      var sc=S[S.length-1];for(var i=0;i<S.length;i++){if(tt>=S[i].at&&tt<S[i].at+S[i].len){sc=S[i];break;}}
      var lt=Math.max(0,tt-sc.at);bg(sc.bg,tt,lt/sc.len);
      if(tt<S[S.length-1].at+S[S.length-1].len)text(sc.L||[],lt,sc.len,tt);
      if(sc.hit&&lt<.12&&sc.hit!=='whoosh'&&sc.hit!=='heart'){x.fillStyle='rgba(255,255,255,'+(.22*(1-lt/.12))+')';x.fillRect(0,0,W,H);}
      /* letterbox, vignette, grain */
      var vg=x.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.75);vg.addColorStop(0,'transparent');vg.addColorStop(1,'rgba(0,0,0,.7)');x.fillStyle=vg;x.fillRect(0,0,W,H);
      x.fillStyle='rgba(255,255,255,.07)';for(var g=0;g<90;g++)x.fillRect(Math.random()*W,Math.random()*H,1.5,1.5);
      x.fillStyle='rgba(255,255,255,.35)';x.font='600 20px '+FF;x.textAlign='left';x.textBaseline='alphabetic';x.fillText('personaiq',24,H-24);
    }
    var bar=ov.querySelector('.pq-vd-b i'),start=0;
    function loop(now){
      if(!VID||VID.stop)return;var tt=(now-start)/1000;
      if(tt>=total){frame(total-.01);if(bar)bar.style.width='100%';try{rec.state==='recording'&&rec.stop();}catch(e){}return;}
      frame(tt);if(bar)bar.style.width=(tt/total*100)+'%';requestAnimationFrame(loop);
    }
    try{rec.start(250);}catch(e){close();say('Could not start recording.');return;}
    start=performance.now();requestAnimationFrame(loop);
  }
  /* ======================================================= THEME MUSIC */
  var MUS=null;
  var SCALES=[[0,2,4,6,7,9,11],[0,2,3,5,7,9,10],[0,2,4,7,9,12,14],[0,2,4,5,7,9,11],[0,1,3,5,7,8,10]],BPM=[78,84,116,68,76];
  function stopMusic(){if(!MUS)return;clearInterval(MUS.iv);try{var t=MUS.c.currentTime;MUS.m.gain.cancelScheduledValues(t);MUS.m.gain.setValueAtTime(MUS.m.gain.value,t);MUS.m.gain.linearRampToValueAtTime(0,t+.8);var c=MUS.c;setTimeout(function(){try{c.close();}catch(e){}},1000);}catch(e){}MUS=null;var p=$('pq-mus');if(p)p.remove();var b=$('pq-x-mus');if(b)b.textContent='🎵 My theme music';}
  function startMusic(o){
    stopMusic();var AC=window.AudioContext||window.webkitAudioContext;if(!AC){say('Audio is not supported here.');return;}
    var c=new AC();c.resume&&c.resume();var d=dom(o.s),mood=jl('pq_ci',{})[dkey()]||3,sc=mood<=2?SCALES[4]:mood>=5?SCALES[2]:SCALES[d],bpm=Math.round(BPM[d]*(.84+.08*mood)),beat=60/bpm,root=48+(hash(o.type)%12),R2=rng(hash(o.type)+3);
    var m=c.createGain();m.gain.value=0;m.gain.linearRampToValueAtTime(.2,c.currentTime+1.5);m.connect(c.destination);
    var dl=c.createDelay(1);dl.delayTime.value=beat*.75;var fb=c.createGain();fb.gain.value=.38;var dw=c.createGain();dw.gain.value=.45;dl.connect(fb);fb.connect(dl);dl.connect(dw);dw.connect(m);
    var bus=c.createGain();bus.connect(m);bus.connect(dl);
    function mf(n){return 440*Math.pow(2,(n-69)/12);}
    function deg(i,oct){var l=sc.length,o2=Math.floor(i/l),k=((i%l)+l)%l;return root+sc[k]+12*(o2+(oct||0));}
    var prog=[0,4,5,3],step=0,next=c.currentTime+.1,walk=2;
    function pluck(t,n,v,len){var os=c.createOscillator(),og=c.createGain();os.type='triangle';os.frequency.value=mf(n);var f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(500,t+len);env(og,t,.01,v,len);os.connect(f);f.connect(og);og.connect(bus);os.start(t);os.stop(t+len+.1);}
    function pad(t,r0){[0,2,4].forEach(function(k){[-6,6].forEach(function(dt){var os=c.createOscillator(),og=c.createGain();os.type='sawtooth';os.frequency.value=mf(deg(r0+k,-1));os.detune.value=dt;var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;env(og,t,beat*1.5,.05,beat*3);os.connect(f);f.connect(og);og.connect(bus);os.start(t);os.stop(t+beat*5);});});}
    function tick(){
      while(next<c.currentTime+.6){
        var bar=Math.floor(step/8),r0=prog[bar%4],s8=step%8;
        if(s8===0){pad(next,r0);pluck(next,deg(r0,-2),.22,beat*1.8);}
        if(s8===4&&d!==1)pluck(next,deg(r0+4,-2),.14,beat);
        if(d===1&&s8%2===0)pluck(next,deg(r0,-1),.1,beat*.5);
        if(R2()<(d===2?.85:.6)){walk+=Math.round((R2()-.5)*4);walk=Math.max(0,Math.min(9,walk));pluck(next,deg(r0+walk,0),.09+R2()*.05,beat*(d===3?1.2:.7));}
        if(d===4&&s8===6)pluck(next,deg(r0+1,1),.05,beat*2);
        next+=beat/2;step++;
      }
    }
    MUS={c:c,m:m,iv:setInterval(tick,120)};tick();
    var pill=document.createElement('button');pill.type='button';pill.id='pq-mus';pill.innerHTML='🎵 Playing your theme · <b>Stop</b>';pill.onclick=stopMusic;document.body.appendChild(pill);
    var b=$('pq-x-mus');if(b)b.textContent='⏹ Stop theme music';
  }
  /* ======================================================= LETTER */
  var HI=[
    'You kept following your curiosity, even when it made your plans messier. That is where the best surprises came from. Keep a notebook close, because the ideas you almost ignored turned out to matter.',
    'The small, boring, daily things you kept doing quietly added up. You were right to trust your routines. I would only add this: let one day a week be unplanned. Nothing fell apart when you did.',
    'People were the engine of this year. The rooms you walked into and the calls you made opened doors you could not see from where you are now. Just protect a few quiet hours. Your energy is a gift, not an endless supply.',
    'You kept showing up for people, and it came back to you. Life got easier once you learned that saying no kindly is also a form of care. Your kindness is strongest when it includes you.',
    'You felt a lot this year, and it turned out that was not a weakness. The days you paused, breathed and wrote things down were the days that went well. Be patient with yourself. Your sensitivity notices what others miss.'];
  var LO=[
    'One small thing: you tried one new thing every month. It felt silly at first, and it became your favourite habit.',
    'You found one tiny system that really worked for you. Just one. It carried more weight than all the big plans together.',
    'You chose a few people carefully and gave them your best attention. That was enough.',
    'You learned that being honest and being gentle can live in the same sentence.',
    'You stayed calm in storms, and that calm became someone else\'s shelter too. Just tell people when you are hurting, because your calm can hide it.'];
  function letterText(o){
    var d=dom(o.s),l=low(o.s),n=o.name&&o.name!=='You'?o.name:'friend',y=new Date();y.setFullYear(y.getFullYear()+1);
    var order=o.s.map(function(v,i){return [i,v];}).sort(function(a,b){return b[1]-a[1];});
    var p=['Dear '+n+',','I am writing this a year from now, from the life you are about to build. I want to tell you what I remember.',HI[order[0][0]]];
    if(order[1]&&order[1][1]>=45)p.push(HI[order[1][0]]);
    p.push(LO[l]);
    p.push('It was not all easy, and I will not pretend it was. But you were more ready than you thought. Keep going, one honest day at a time.');
    p.push('With love,\nYou, one year from now');
    p.push('P.S. Your type was '+o.type+'. Take the test again on '+y.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+' and see who you became.');
    return p;
  }
  function openLetter(o){
    var old=$('pq-ltr');if(old)old.remove();var P=letterText(o),full=P.join('\n\n');
    var w=document.createElement('div');w.id='pq-ltr';w.setAttribute('role','dialog');w.setAttribute('aria-label','Letter from future you');
    w.innerHTML='<div class="pq-lt"><button type="button" class="pq-lt-x" aria-label="Close">✕</button><div class="pq-lt-env" id="pq-lt-env"><span>✉️</span><b>A letter for '+esc(o.name)+'</b><small>Tap to open</small></div><div class="pq-lt-paper" id="pq-lt-paper" hidden><div id="pq-lt-body"></div><p class="pq-lt-n">A reflective letter written from your scores. It is a creative exercise, not a prediction.</p><div class="pq-lt-a"><button type="button" id="pq-lt-say">🔊 Read aloud</button><button type="button" id="pq-lt-cp">📋 Copy</button><button type="button" id="pq-lt-img">🖼 Save as image</button></div></div></div>';
    document.body.appendChild(w);var stopTy=false;
    function close(){stopTy=true;try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}w.remove();}
    w.querySelector('.pq-lt-x').onclick=close;w.onclick=function(e){if(e.target===w)close();};
    $('pq-lt-env').onclick=function(){this.style.display='none';var pp=$('pq-lt-paper');pp.hidden=false;var body=$('pq-lt-body'),i=0;
      if(reduced()){body.textContent=full;return;}
      (function ty(){if(stopTy)return;i+=2;body.textContent=full.slice(0,i);if(i<full.length)setTimeout(ty,16);})();};
    $('pq-lt-cp').onclick=function(){try{navigator.clipboard.writeText(full+'\n\n(PersonaIQ)').then(function(){say('Letter copied.');});}catch(e){say('Could not copy.');}};
    $('pq-lt-say').onclick=function(){try{var ss=window.speechSynthesis;if(!ss)return say('Voice is not supported here.');if(ss.speaking){ss.cancel();return;}var u=new SpeechSynthesisUtterance(full.replace(/\n+/g,' '));u.rate=.92;u.pitch=.95;var vs=ss.getVoices().filter(function(v){return /^en/i.test(v.lang);}),pv=vs.filter(function(v){return /Natural|Online|Google UK|Daniel|Samantha|Aaron/i.test(v.name);})[0]||vs[0];if(pv)u.voice=pv;ss.speak(u);}catch(e){}};
    $('pq-lt-img').onclick=function(){
      var cw=1080,ch=1350,c=document.createElement('canvas');c.width=cw;c.height=ch;var x=c.getContext('2d');var g=x.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#f6efe0');g.addColorStop(1,'#e9dcc0');x.fillStyle=g;x.fillRect(0,0,cw,ch);
      x.fillStyle='#3a2f1d';x.font='34px Georgia,serif';x.textBaseline='top';var yy=90;
      P.forEach(function(par){par.split('\n').forEach(function(line){var ln=wrapLines(x,line,cw-190);ln.forEach(function(a){x.fillText(a,95,yy);yy+=48;});});yy+=26;});
      x.fillStyle='rgba(58,47,29,.5)';x.font='24px Georgia,serif';x.fillText('personaiq · a reflective letter, not a prediction',95,ch-70);
      var a=document.createElement('a');a.download='letter-from-future-me.png';a.href=c.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
    };
  }
  /* ======================================================= PLANET */
  function vnoise(px,py,pz){var ix=Math.floor(px),iy=Math.floor(py),iz=Math.floor(pz),fx=px-ix,fy=py-iy,fz=pz-iz;
    function h(a,b,c){var s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s);}
    function sm(t){return t*t*(3-2*t);}fx=sm(fx);fy=sm(fy);fz=sm(fz);
    function l(a,b,t){return a+(b-a)*t;}
    return l(l(l(h(ix,iy,iz),h(ix+1,iy,iz),fx),l(h(ix,iy+1,iz),h(ix+1,iy+1,iz),fx),fy),l(l(h(ix,iy,iz+1),h(ix+1,iy,iz+1),fx),l(h(ix,iy+1,iz+1),h(ix+1,iy+1,iz+1),fx),fy),fz);}
  function fbm(x,y,z){var a=.5,f=1,s=0;for(var i=0;i<4;i++){s+=a*vnoise(x*f,y*f,z*f);f*=2.05;a*=.5;}return s/.9375;}
  function hexRGB(h){return [parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];}
  function openPlanet(o){
    if(!window.THREE){say('3D is not available on this page.');return;}
    var old=$('pq-pl');if(old)old.remove();var T=THREE,s=o.s,d=dom(o.s),base=hexRGB(COL[d]);
    var w=document.createElement('div');w.id='pq-pl';w.setAttribute('role','dialog');w.setAttribute('aria-label','Your planet');
    var rough=.03+s[0]/100*.08,sea=.46+(100-s[4])/100*.05,snow=s[1]>=60,cdays=Object.keys(jl('pq_ci',{})).length+(+jl('pq_dcn',0)||0),refn=Math.min(5,+jl('pq_refn',0)||0),ring=s[2]>=55||cdays>=15||refn>=3,moons=Math.min(4,Math.round(s[3]/25))+Math.min(3,Math.floor(cdays/5))+Math.min(2,refn),atmo=.35+s[4]/100*.7;
    w.innerHTML='<button type="button" class="pq-pl-x" aria-label="Close">✕</button><div class="pq-pl-i"><b>'+esc(o.name)+'\'s planet</b><span>'+esc(o.type)+'</span><ul><li><i style="background:'+COL[0]+'"></i>Terrain: '+(s[0]>=66?'wild mountains and deep valleys':s[0]>=40?'rolling hills':'calm, smooth plains')+'</li><li><i style="background:'+COL[1]+'"></i>Poles: '+(snow?'bright ice caps (very organised)':'bare rock (go with the flow)')+'</li><li><i style="background:'+COL[2]+'"></i>Ring: '+(ring?'yes, you shine in company':'none, you glow quietly')+'</li><li><i style="background:'+COL[3]+'"></i>Moons: '+moons+' (people you keep close, plus 1 for every 5 check-in days)</li><li><i style="background:'+COL[4]+'"></i>Sky glow: '+(s[4]>=60?'bright and stormy':s[4]>=35?'soft':'very calm')+'</li></ul><small>Check-in days: '+cdays+(cdays<15?' · reach 15 for a golden ring':' · golden ring unlocked')+'<br>Drag to spin · scroll or pinch to zoom</small></div><button type="button" class="pq-pl-sh" id="pq-pl-sh">📸 Share planet card</button>';
    var cv=document.createElement('canvas');cv.className='pq-pl-c';w.insertBefore(cv,w.firstChild);document.body.appendChild(w);
    var W=w.clientWidth||window.innerWidth,H=w.clientHeight||window.innerHeight,ren;
    try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false});}catch(e){w.remove();say('Your browser could not start 3D.');return;}
    ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));ren.setSize(W,H,false);ren.setClearColor(0x04030c,1);
    var sc=new T.Scene(),cam=new T.PerspectiveCamera(38,W/H,.1,100);cam.position.z=4.3;
    sc.add(new T.AmbientLight(0x8890c0,.55));var sun=new T.DirectionalLight(0xfff2dd,1.5);sun.position.set(4,2,3);sc.add(sun);
    var grp=new T.Group();sc.add(grp);
    var geo=new T.IcosahedronGeometry(1,34),pos=geo.attributes.position,col=new Float32Array(pos.count*3),nrm=new Float32Array(pos.count*3),seed=(hash(o.type)%97)/7;
    var v=new T.Vector3();
    for(var i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).normalize();var hr=fbm(v.x*1.7+seed,v.y*1.7+seed,v.z*1.7+seed),hgt=Math.max(0,Math.min(1,(hr-.3)/.4)),lat=Math.abs(v.y),e=Math.max(hgt,sea),r=1+(e-sea)*rough*2.2;
      nrm[i*3]=v.x;nrm[i*3+1]=v.y;nrm[i*3+2]=v.z;
      pos.setXYZ(i,v.x*r,v.y*r,v.z*r);var c=[0,0,0];
      if(hgt<sea){var dp=Math.min(1,(sea-hgt)/sea);c=[.01+.05*base[0],.06+.16*(1-dp)+.05*base[1],.16+.26*(1-dp)];}
      else{var k=(hgt-sea)/(1-sea);if(k<.05)c=[.8,.72,.5];else if(k<.6){var f=k*1.4;c=[base[0]*.45+.06+.12*f,base[1]*.4+.3-.12*f,base[2]*.4+.07];}else if(k<.9)c=[.38+base[0]*.1,.34+base[1]*.07,.3+base[2]*.07];else c=[.86,.86,.9];}
      if(snow&&lat>.92)c=[.92,.95,1];
      col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2];
    }
    geo.setAttribute('color',new T.BufferAttribute(col,3));geo.setAttribute('normal',new T.BufferAttribute(nrm,3));
    var mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}));grp.add(mesh);
    var at=new T.Mesh(new T.SphereGeometry(1.16,48,48),new T.ShaderMaterial({transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,uniforms:{c:{value:new T.Color(COL[d])},k:{value:atmo}},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;uniform vec3 c;uniform float k;void main(){float i=pow(.72-dot(n,vec3(0.,0.,1.)),2.2);gl_FragColor=vec4(c,1.)*i*k*1.6;}'}));sc.add(at);
    if(ring){var rc=document.createElement('canvas');rc.width=256;rc.height=4;var rx=rc.getContext('2d'),gg=rx.createLinearGradient(0,0,256,0);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.25,COL[2]+'cc');gg.addColorStop(.5,'rgba(255,255,255,.25)');gg.addColorStop(.7,COL[2]+'aa');gg.addColorStop(1,'rgba(255,255,255,0)');rx.fillStyle=gg;rx.fillRect(0,0,256,4);
      var rt=new T.CanvasTexture(rc),rg=new T.RingGeometry(1.35,2.1,96),rp=rg.attributes.position,uv=rg.attributes.uv;for(var j=0;j<rp.count;j++){var rd=Math.sqrt(rp.getX(j)*rp.getX(j)+rp.getY(j)*rp.getY(j));uv.setXY(j,(rd-1.35)/.75,.5);}
      var rm=new T.Mesh(rg,new T.MeshBasicMaterial({map:rt,transparent:true,side:T.DoubleSide,depthWrite:false}));rm.rotation.x=Math.PI/2.3;rm.rotation.y=.25;grp.add(rm);}
    var mo=[];for(var m=0;m<moons;m++){var mm=new T.Mesh(new T.SphereGeometry(.07+m*.015,20,20),new T.MeshStandardMaterial({color:0xe6e3f5,roughness:1}));sc.add(mm);mo.push({m:mm,a:m*1.9,r:1.55+m*.28,sp:.5/(1+m*.5)});}
    var sp=[],sg=new T.BufferGeometry();for(var q=0;q<900;q++){var u=Math.random()*6.283,zz=Math.random()*2-1,rr2=Math.sqrt(1-zz*zz),R3=18+Math.random()*10;sp.push(Math.cos(u)*rr2*R3,zz*R3,Math.sin(u)*rr2*R3);}
    sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sc.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.07,sizeAttenuation:true})));
    var rx2=.3,ry=0,vx=0,vy=.0035,drag=false,lx=0,ly=0,zoom=4.3,raf=0,alive=true,t=0;
    cv.onpointerdown=function(e){drag=true;lx=e.clientX;ly=e.clientY;try{cv.setPointerCapture(e.pointerId);}catch(x){}};
    cv.onpointermove=function(e){if(!drag)return;vy=(e.clientX-lx)*.005;vx=(e.clientY-ly)*.005;ry+=vy;rx2=Math.max(-1.2,Math.min(1.2,rx2+vx));lx=e.clientX;ly=e.clientY;};
    cv.onpointerup=cv.onpointercancel=function(){drag=false;};
    cv.addEventListener('wheel',function(e){e.preventDefault();zoom=Math.max(2.6,Math.min(7,zoom+e.deltaY*.003));},{passive:false});
    var pd=0;cv.addEventListener('touchmove',function(e){if(e.touches.length===2){var dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY,dd=Math.hypot(dx,dy);if(pd)zoom=Math.max(2.6,Math.min(7,zoom-(dd-pd)*.01));pd=dd;}},{passive:true});cv.addEventListener('touchend',function(){pd=0;});
    function loop(){if(!alive)return;t+=.016;if(!drag){ry+=vy;vy+=(.0035-vy)*.02;}grp.rotation.y=ry;grp.rotation.x=rx2;cam.position.z+=(zoom-cam.position.z)*.1;
      mo.forEach(function(k){k.a+=k.sp*.016;k.m.position.set(Math.cos(k.a)*k.r,Math.sin(k.a*.7)*.25,Math.sin(k.a)*k.r);});ren.render(sc,cam);raf=requestAnimationFrame(loop);}
    loop();
    $('pq-pl-sh').onclick=function(){
      ren.render(sc,cam);var img=new Image();img.onload=function(){
        var cw=1080,ch=1350,c2=document.createElement('canvas');c2.width=cw;c2.height=ch;var x=c2.getContext('2d');x.fillStyle='#04030c';x.fillRect(0,0,cw,ch);
        var side=Math.min(img.width,img.height),sw=cw,sh=cw*(img.height/img.width);var gr=x.createRadialGradient(cw/2,540,50,cw/2,540,700);gr.addColorStop(0,COL[d]+'55');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(0,0,cw,ch);
        x.save();x.beginPath();x.arc(cw/2,540,500,0,6.283);x.clip();var iw=img.width,ih=img.height,sz=Math.min(iw,ih);x.drawImage(img,(iw-sz)/2,(ih-sz)/2,sz,sz,cw/2-500,40,1000,1000);x.restore();if((+jl('pq_refn',0)||0)>=5){x.save();x.shadowColor='#fbbf24';x.shadowBlur=60;x.lineWidth=10;x.strokeStyle='#fcd34d';x.beginPath();x.arc(cw/2,540,512,0,6.283);x.stroke();x.restore();}
        x.textAlign='center';x.fillStyle='#fff';x.font='800 64px Syne,system-ui,sans-serif';x.fillText(o.name+'\'s planet',cw/2,1130);x.fillStyle='#c4b5fd';x.font='600 36px system-ui,sans-serif';x.fillText(o.type,cw/2,1185);
        TRN.forEach(function(k,i){var bx=150,by=1235+i*20,bw=780;x.fillStyle='rgba(255,255,255,.12)';x.fillRect(bx,by,bw,8);x.fillStyle=COL[i];x.fillRect(bx,by,bw*s[i]/100,8);});
        x.fillStyle='rgba(255,255,255,.5)';x.font='600 26px system-ui,sans-serif';x.fillText('personaiq · explore yours',cw/2,ch-24);
        c2.toBlob(function(bl){var f=new File([bl],'my-personaiq-planet.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'My PersonaIQ planet'}).catch(function(){});return;}}catch(e){}var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='my-personaiq-planet.png';document.body.appendChild(a);a.click();a.remove();},'image/png');
      };img.src=cv.toDataURL('image/png');
    };
    function close(){alive=false;cancelAnimationFrame(raf);try{ren.dispose();geo.dispose();}catch(e){}document.removeEventListener('keydown',kd);w.remove();}
    function kd(e){if(e.key==='Escape')close();}document.addEventListener('keydown',kd);w.querySelector('.pq-pl-x').onclick=close;
    window.addEventListener('resize',function rs(){if(!alive){window.removeEventListener('resize',rs);return;}var a=w.clientWidth,b=w.clientHeight;ren.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix();});
  }
  /* ======================================================= SKY: check-in, constellation, weather */
  var MOODS=['😞','🙁','😐','🙂','🤩'],MN=['Rough','Low','Okay','Good','Great'];
  function dkey(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function lastDays(n){var a=[],d=new Date();for(var i=n-1;i>=0;i--){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i);a.push(dkey(x));}return a;}
  function drawSky(cv,ci,o){
    var x=cv.getContext('2d'),W=cv.width,H=cv.height;x.clearRect(0,0,W,H);var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a0820');g.addColorStop(1,'#1a0f3a');x.fillStyle=g;x.fillRect(0,0,W,H);
    var r0=rng(5);for(var i=0;i<60;i++){x.fillStyle='rgba(255,255,255,'+(.1+r0()*.3)+')';x.fillRect(r0()*W,r0()*H,1.2,1.2);}
    var days=lastDays(30).filter(function(k){return ci[k];});if(!days.length)return days;
    var pts=days.map(function(k){var r=rng(hash(k));return {x:30+r()*(W-60),y:26+r()*(H-52),m:ci[k]};});
    x.strokeStyle='rgba(196,181,253,.35)';x.lineWidth=1;x.beginPath();pts.forEach(function(p,i){i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y);});x.stroke();
    pts.forEach(function(p){var rad=3+p.m*1.8,col=['#7c8cff','#7c8cff','#c4b5fd','#fcd34d','#fff7c2'][p.m-1],gr=x.createRadialGradient(p.x,p.y,0,p.x,p.y,rad*4);gr.addColorStop(0,col+'cc');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.beginPath();x.arc(p.x,p.y,rad*4,0,6.283);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(p.x,p.y,rad*.45,0,6.283);x.fill();});
    return days;
  }
  function weather(ci){
    var ds=lastDays(7).filter(function(k){return ci[k];});if(ds.length<2)return null;
    var vals=ds.map(function(k){return ci[k];}),avg=vals.reduce(function(a,b){return a+b;},0)/vals.length;
    var h=Math.floor(vals.length/2),a1=vals.slice(0,h).reduce(function(a,b){return a+b;},0)/h,a2=vals.slice(h).reduce(function(a,b){return a+b;},0)/(vals.length-h),tr=a2-a1;
    var wx=avg>=4.3?['☀️','Clear skies']:avg>=3.5?['🌤️','Mostly sunny']:avg>=2.8?['⛅','Partly cloudy']:avg>=2?['🌧️','Overcast with showers']:['⛈️','A stormy week'];
    var best=ds[vals.indexOf(Math.max.apply(null,vals))],bd=new Date(best+'T00:00:00').toLocaleDateString('en-GB',{weekday:'long'});
    var t=tr>.6?'It is getting brighter as the week goes on.':tr<-.6?'It got heavier toward the end of the week.':'The week stayed fairly steady.';
    var tip=avg<2.5?'Be gentle with yourself. If low days keep piling up, it can help to talk to someone you trust.':'Your best day was '+bd+'. Notice what made it good and repeat a little of it.';
    return {ic:wx[0],t:wx[1],avg:avg.toFixed(1),line:t+' '+tip,n:ds.length};
  }
  function skyCard(){
    if($('pq-sky'))return;var o=R();var host=document.querySelector('#pd .overview-stats');var pd=$('pd');if(!pd)return;
    var w=document.createElement('section');w.id='pq-sky';w.className='pq-x-card';
    w.innerHTML='<h3>🌌 Your daily sky</h3><p class="pq-x-s">How are you today? One tap a day turns into your own constellation.</p><div class="pq-ci" id="pq-ci"></div><canvas id="pq-skyc" width="640" height="220" aria-label="Your mood constellation"></canvas><div class="pq-wx" id="pq-wx"></div>';
    if(host&&host.parentNode)host.parentNode.insertBefore(w,host.nextSibling);else pd.appendChild(w);
    function render(){
      var ci=jl('pq_ci',{}),tk=dkey(),row=$('pq-ci');row.innerHTML=MOODS.map(function(e,i){return '<button type="button" data-m="'+(i+1)+'" class="'+(ci[tk]===i+1?'on':'')+'" aria-label="'+MN[i]+'" title="'+MN[i]+'">'+e+'</button>';}).join('');
      [].forEach.call(row.querySelectorAll('button'),function(b){b.onclick=function(){var c=jl('pq_ci',{});c[tk]=+b.dataset.m;var ks=Object.keys(c).sort();if(ks.length>120)ks.slice(0,ks.length-120).forEach(function(k){delete c[k];});ls('pq_ci',JSON.stringify(c));render();};});
      var days=drawSky($('pq-skyc'),ci,o),wx=weather(ci),el=$('pq-wx');
      if(wx)el.innerHTML='<div class="pq-wx-i">'+wx.ic+'</div><div><b>'+wx.t+'</b><small>average mood '+wx.avg+' / 5 over '+wx.n+' days</small><p>'+esc(wx.line)+'</p></div>';
      else el.innerHTML='<p class="pq-x-s">'+(days&&days.length?'Great start. Check in on one more day to unlock your weekly weather report.':'Tap how you feel today. Your first star appears right away.')+'</p>';
    }
    render();window.addEventListener('pq-ci',function(){if($('pq-sky'))render();});
  }
  /* ======================================================= JOURNAL */
  var BK=[
    {k:/(suicide|kill myself|end it all|self.?harm|marna chahta|marne ka mann|jeena nahi|don'?t want to live)/i,id:'crisis'},
    {k:/(stress|anxi|worr|overwhelm|pressure|panic|tension|ghabra|dar lag)/i,id:'stress'},
    {k:/(sad|cry|lonely|alone|down|hurt|empty|miss|dukhi|akela|udaas|ro )/i,id:'sad'},
    {k:/(angry|anger|annoy|frustrat|irritat|furious|gussa|chid)/i,id:'angry'},
    {k:/(tired|exhaust|burn|sleep|drain|thak|neend)/i,id:'tired'},
    {k:/(happy|proud|excite|grateful|thank|win|won|achiev|joy|khush|maza|mast)/i,id:'happy'},
    {k:/(exam|deadline|work|job|project|boss|study|assignment|interview|padhai)/i,id:'work'},
    {k:/(friend|family|mom|dad|love|partner|girlfriend|boyfriend|relationship|dost|ghar)/i,id:'people'},
    {k:/(goal|plan|dream|future|career|decid|confus)/i,id:'goal'}];
  var RE={
    stress:'That sounds like a lot to carry. Stress usually shrinks when it is written down in small pieces.',
    sad:'I am sorry today feels heavy. It is okay to feel this without fixing it right away.',
    angry:'Anger often points at something you care about. It is useful to notice what.',
    tired:'Your body and mind are asking for a pause. Rest is part of the work, not a break from it.',
    happy:'That is lovely to read. Good moments stick better when you stay with them for a minute.',
    work:'It sounds like work is taking a lot of your attention right now.',
    people:'The people around us shape most of how we feel. Thank you for writing about it.',
    goal:'Thinking about where you are heading takes courage, even when it feels unclear.',
    plain:'Thank you for writing this down. Putting a day into words already changes how it feels.'};
  var TIP=[
    'Your curious side may like this: write the same thought as a question, then list three possible answers.',
    'Your organised side may like this: pick one tiny next step and put a time on it.',
    'Your social side may like this: tell one person about it today, even in one line.',
    'Your caring side may like this: ask yourself what you would say to a friend in the same spot.',
    'Your sensitive side may like this: take five slow breaths first, then decide what is actually in your control.'];
  var QS=['What is one small thing you could do in the next ten minutes?','What would make tomorrow 10% better?','What did you need today that you did not get?','Who or what helped you, even a little?'];
  function reflect(txt,o){
    var id='plain',i;for(i=0;i<BK.length;i++)if(BK[i].k.test(txt)){id=BK[i].id;break;}
    if(id==='crisis')return 'I am really glad you wrote this down. What you are feeling matters, and you deserve support from a real person right now. Please reach out to someone you trust, or a local helpline. In India you can call Tele-MANAS at 14416. If you are in immediate danger, contact your local emergency number.';
    var d=o?dom(o.s):0;return RE[id]+' '+TIP[d]+' '+QS[hash(txt)%QS.length];
  }
  function journalCard(){
    if($('pq-jr'))return;var pd=$('pd');if(!pd)return;var o=R();
    var w=document.createElement('section');w.id='pq-jr';w.className='pq-x-card';
    w.innerHTML='<h3>📓 Private journal</h3><p class="pq-x-s">Write whatever is on your mind. You get a short reflection back. It is automatic (not AI and not therapy), and your entries stay only in this browser.</p><textarea id="pq-jr-t" rows="3" maxlength="800" placeholder="How was your day?"></textarea><div class="pq-jr-a"><button type="button" id="pq-jr-s">Save and reflect</button><button type="button" id="pq-jr-c" class="alt">Clear all</button></div><div id="pq-jr-l"></div>';
    var s=$('pq-sky');if(s&&s.parentNode)s.parentNode.insertBefore(w,s.nextSibling);else pd.appendChild(w);
    function render(){var L=jl('pq_jr',[]);$('pq-jr-l').innerHTML=L.slice(-5).reverse().map(function(e){return '<div class="pq-jr-e"><small>'+new Date(e.t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</small><p>'+esc(e.x)+'</p><em>'+esc(e.r)+'</em></div>';}).join('');}
    $('pq-jr-s').onclick=function(){var t=$('pq-jr-t'),v=t.value.trim();if(!v)return say('Write a line first.');var L=jl('pq_jr',[]);L.push({t:Date.now(),x:v,r:reflect(v,R()||o)});ls('pq_jr',JSON.stringify(L.slice(-60)));t.value='';render();};
    $('pq-jr-c').onclick=function(){if(confirm('Delete all journal entries from this browser?')){ls('pq_jr',null);render();}};
    render();
  }
  /* ======================================================= result-page card + hooks */
  function extrasCard(){
    var o=R();if(!o||$('pq-x21'))return;var last=document.querySelectorAll('#pr .rc'),l=last.length?last[last.length-1]:null,host=l?l.parentNode:$('pr');if(!host)return;
    var w=document.createElement('section');w.id='pq-x21';w.className='pq-x-card';
    w.innerHTML='<h3>✨ Go further with your result</h3><div class="pq-xg"><button type="button" id="pq-x-vid"><b>🎬</b><span>Save my trailer as a video</span><small>Make a 25 second reel to share</small></button><button type="button" id="pq-x-pl"><b>🪐</b><span>Explore my planet</span><small>Spin your own world in 3D</small></button><button type="button" id="pq-x-mus"><b>🎵</b><span>My theme music</span><small>Made from your personality</small></button><button type="button" id="pq-x-lt"><b>✉️</b><span>Letter from future me</span><small>A note from one year ahead</small></button></div>';
    var n=$('pq-notes');if(n&&n.parentNode)n.parentNode.insertBefore(w,n.nextSibling);else if(l)l.parentNode.insertBefore(w,l.nextSibling);else host.appendChild(w);
    $('pq-x-vid').onclick=function(){var r=R();if(r)makeVideo('solo',{o:r});};
    $('pq-x-pl').onclick=function(){var r=R();if(r)openPlanet(r);};
    $('pq-x-mus').onclick=function(){var r=R();if(!r)return;if(MUS)stopMusic();else startMusic(r);};
    $('pq-x-lt').onclick=function(){var r=R();if(r)openLetter(r);};
  }
  function trailerBtn(){
    var a=$('trailer-actions');if(!a||$('pq-tv-vid'))return;var b=document.createElement('button');b.type='button';b.id='pq-tv-vid';b.textContent='🎬 Save as video';
    var ref=a.querySelector('button');if(ref){b.className=ref.className;b.style.cssText=ref.style.cssText;}b.style.background='linear-gradient(135deg,#8B5CF6,#EC4899)';b.style.color='#fff';b.style.border='0';
    b.onclick=function(){var r=R();if(!r)return;try{if(typeof closeTrailer==='function')closeTrailer();}catch(e){}makeVideo('solo',{o:r});};a.insertBefore(b,a.firstChild);
  }
  function duoBtn(){
    var m=document.querySelector('#pq-cmp .pq-cm');if(!m||m.querySelector('.pq-duo')||!window.__pqCmp)return;var d=window.__pqCmp;
    var b=document.createElement('button');b.type='button';b.className='pq-duo';b.textContent='🎬 Make our duo trailer';
    b.onclick=function(){
      var norm=function(p){return {name:p.name||'You',type:p.type||'The Unknown',s:TRN.map(function(k){return Math.round(num(p.scores&&p.scores[k]));})};};
      var line=d.match>=85?'Very similar wiring. You will probably get each other fast.':d.match>=70?'Quite close. A few differences keep it interesting.':d.match>=55?'A real mix of similarities and differences.':'Very different wiring. That is exactly what makes it interesting.';
      var c=$('pq-cmp');if(c)c.remove();makeVideo('duo',{o:norm(d.owner),f:norm(d.friend),match:Math.round(d.match),line:line});
    };
    m.appendChild(b);
  }
  function vis(id){var e=$(id);return e&&!e.classList.contains('hidden');}
  function tick(){
    if(vis('pr'))extrasCard();
    if(vis('pd')){skyCard();journalCard();}
    trailerBtn();duoBtn();
    var tm=$('trailer-modal');if(MUS&&tm&&tm.style.display&&tm.style.display!=='none')stopMusic();
  }
  function init(){setInterval(tick,1500);tick();
    document.addEventListener('visibilitychange',function(){if(document.hidden&&MUS)stopMusic();});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.pqV21={stopMusic:stopMusic,makeVideo:makeVideo,R:R,video:function(){var r=R();if(r)makeVideo('solo',{o:r});},planet:function(){var r=R();if(r)openPlanet(r);},letter:function(){var r=R();if(r)openLetter(r);},music:function(){var r=R();if(r)startMusic(r);}};
})();
