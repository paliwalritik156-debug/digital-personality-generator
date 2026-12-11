/* PersonaIQ v23 (v33): PWA install, daily challenge, retake before/after, aura camera, ambient mode,
   guide-book PDF, trust page, Lite mode, accessibility helpers. Data stays in this browser. */
(function(){
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'],TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'],COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function jl(k,d){try{var x=JSON.parse(ls(k)||'null');return x==null?d:x;}catch(e){return d;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function say(m){if(typeof window.toast==='function')window.toast(m);}
  function vis(id){var e=$(id);return e&&!e.classList.contains('hidden');}
  function hash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function dom(s){var m=0;for(var i=1;i<5;i++)if(s[i]>s[m])m=i;return m;}
  function low(s){var m=0;for(var i=1;i<5;i++)if(s[i]<s[m])m=i;return m;}
  function me(){return window.pqV21&&pqV21.R?pqV21.R():null;}
  function dkey(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function wrap(x,txt,maxW){var w=String(txt).split(' '),ln=[],cur='';w.forEach(function(a){var t=cur?cur+' '+a:a;if(x.measureText(t).width>maxW&&cur){ln.push(cur);cur=a;}else cur=t;});if(cur)ln.push(cur);return ln;}
  function share(blob,name,title){var f=null;try{f=new File([blob],name,{type:blob.type});}catch(e){}
    try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:title}).catch(function(){});return;}}catch(e){}
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();}
  function overlay(id,html,cls){var o=$(id);if(o)o.remove();o=document.createElement('div');o.id=id;o.className=cls||'pq-x22-ov';o.setAttribute('role','dialog');o.innerHTML=html;document.body.appendChild(o);
    function close(){if(o.__off)o.__off();o.remove();}var x=o.querySelector('[data-x]');if(x)x.onclick=close;o.onclick=function(e){if(e.target===o)close();};o.__close=close;return o;}
  /* ======================================================= PWA */
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});
  window.addEventListener('appinstalled',function(){deferred=null;say('Installed. Find PersonaIQ on your home screen.');});
  function installApp(){
    if(deferred){deferred.prompt();deferred.userChoice.finally(function(){deferred=null;});return;}
    var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    say(ios?'On iPhone: tap the Share button, then "Add to Home Screen".':'Use your browser menu and choose "Install app" or "Add to Home Screen".');
  }
  function sw(){
    try{if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(function(){});}catch(e){}
    if(!document.querySelector('link[rel="apple-touch-icon"]')){var l=document.createElement('link');l.rel='apple-touch-icon';l.href='/icons/icon-192.png';document.head.appendChild(l);}
  }
  /* ======================================================= daily challenge */
  var CH=[
    ['Try one thing today you have never tried, even something tiny like a new route home.','Ask a question you would normally keep to yourself, and listen to the whole answer.','Spend ten minutes learning about a topic you know nothing about.','Write down three wild ideas. Do not judge them.','Listen to a song or genre you usually skip.','Teach someone one interesting thing you learned recently.','Change one small routine today, like where you sit or what you drink.','Look at an old problem from the opposite side for five minutes.'],
    ['Pick your most important task and finish it before anything else.','Plan tomorrow in five lines before you sleep.','Clear one small mess you have been ignoring.','Do a 20 minute focus block with your phone in another room.','Finish one half-done thing today.','Write your top three priorities for this week.','Choose a time for one habit and do it at exactly that time.','Take a short break on purpose, so your discipline has room to breathe.'],
    ['Start a conversation with someone you do not talk to often.','Send a voice note to a friend you have not spoken to in a while.','Invite someone for tea or a walk today.','Give someone a sincere compliment in person.','Introduce two people who should know each other.','Share one idea out loud in a group today.','Spend 30 quiet minutes alone to recharge. Energy needs refills too.','Ask a friend how they are, then ask one more follow-up question.'],
    ['Do one small favour without being asked.','Say a kind no to something you do not have energy for.','Thank someone who rarely gets thanked.','Tell one person what you appreciate about them.','Share your honest opinion once today, politely.','Spend ten minutes doing something only for yourself.','Listen without giving advice for one whole conversation.','Forgive one small thing and let it go.'],
    ['Take five slow breaths before your next big decision.','Write down one worry, then one thing you can do about it.','Go for a ten minute walk without your phone.','Name how you feel in one word, out loud or on paper.','Do one thing that calms you, like music, tea or stretching.','Notice one thing that went well today, however small.','Put your phone away 30 minutes before sleep.','Talk to someone you trust about something on your mind.']];
  function challenge(o){var d=dom(o.s),l=low(o.s),k=dkey(),h=hash(k),useLow=h%3===0,arr=CH[useLow?l:d];return {t:arr[h%arr.length],trait:TN[useLow?l:d],stretch:useLow};}
  function dcCard(){
    if($('pq-dc'))return;var o=me();if(!o)return;var pd=$('pd');if(!pd)return;
    var w=document.createElement('section');w.id='pq-dc';w.className='pq-x-card';var sky=$('pq-sky'),host=document.querySelector('#pd .overview-stats');
    if(sky&&sky.parentNode)sky.parentNode.insertBefore(w,sky);else if(host&&host.parentNode)host.parentNode.insertBefore(w,host.nextSibling);else pd.appendChild(w);
    render();
    function render(){
      var c=challenge(me()||o),done=ls('pq_dc')===dkey(),n=+jl('pq_dcn',0)||0;
      w.innerHTML='<h3>🎯 Today\'s challenge</h3><p class="pq-dc-t">'+esc(c.t)+'</p><p class="pq-x-s">'+(c.stretch?'A stretch for your '+c.trait+' side.':'Built for your '+c.trait+' side.')+' Every 5 completed challenges earns your planet a new moon.</p><div class="pq-jr-a"><button type="button" id="pq-dc-b" '+(done?'disabled':'')+'>'+(done?'✓ Done for today':'Mark as done')+'</button><span class="pq-dc-n">'+n+' completed</span></div>';
      var b=$('pq-dc-b');if(b&&!done)b.onclick=function(){ls('pq_dc',dkey());ls('pq_dcn',String(n+1));render();say('Nice. Challenge complete.');};
    }
  }
  /* ======================================================= history + before/after */
  function record(){
    var o=me();if(!o)return;var r=null;try{r=RC;}catch(e){}if(!r||!r.scores)return;
    var key=String(r.sessionId||o.s.join('-')),H=jl('pq_hist',[]);if(H.length&&H[H.length-1].k===key)return;if(H.some(function(x){return x.k===key;}))return;
    H.push({k:key,t:Date.now(),s:o.s,type:o.type});ls('pq_hist',JSON.stringify(H.slice(-20)));
  }
  function openCompare(){
    var H=jl('pq_hist',[]);if(H.length<2)return say('Take another test later to compare. We will show how your traits changed.');
    var a=H[H.length-2],b=H[H.length-1];
    var o=overlay('pq-cmpx','<div class="pq-x22-box"><button type="button" class="pq-x22-x" data-x aria-label="Close">✕</button><small>BEFORE AND AFTER</small><h2>How you changed</h2><canvas id="pq-cmpx-c" width="520" height="440" role="img" aria-label="Radar chart comparing your last two tests"></canvas><div class="pq-cmpx-l"><span><i style="background:#94a3b8"></i>'+new Date(a.t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span><span><i style="background:#22d3ee"></i>'+new Date(b.t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span></div><div id="pq-cmpx-d"></div><p class="pq-x22-n">Small shifts are normal. Mood, sleep and how you read the questions can all move a score a little.</p></div>');
    $('pq-cmpx-d').innerHTML=TN.map(function(n,i){var d=b.s[i]-a.s[i];return '<div class="pq-cmpx-r"><b>'+n+'</b><span class="'+(d>0?'up':d<0?'dn':'')+'">'+(d>0?'▲ +':d<0?'▼ ':'● ')+d+'</span></div>';}).join('');
    var cv=$('pq-cmpx-c'),x=cv.getContext('2d'),W=cv.width,Hh=cv.height,cx=W/2,cy=Hh/2+6,R=150,t0=performance.now(),raf=0,gone=false;o.__off=function(){gone=true;cancelAnimationFrame(raf);};
    function pt(i,v){var an=-Math.PI/2+i*2*Math.PI/5,r=R*v/100;return [cx+Math.cos(an)*r,cy+Math.sin(an)*r];}
    function poly(s,k,fill,stroke){x.beginPath();s.forEach(function(v,i){var p=pt(i,v*k);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);});x.closePath();x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=2.5;x.stroke();}
    function draw(now){if(gone)return;var k=Math.min(1,(now-t0)/1100);k=1-Math.pow(1-k,3);x.clearRect(0,0,W,Hh);
      for(var g=1;g<=4;g++){x.beginPath();for(var i=0;i<5;i++){var p=pt(i,g*25);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);}x.closePath();x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1;x.stroke();}
      x.fillStyle='rgba(255,255,255,.8)';x.font='600 14px system-ui,sans-serif';x.textAlign='center';TN.forEach(function(n,i){var p=pt(i,122);x.fillText(n.slice(0,5)+'.',p[0],p[1]+5);});
      poly(a.s,k,'rgba(148,163,184,.18)','#94a3b8');poly(b.s,k,'rgba(34,211,238,.25)','#22d3ee');if(k<1)raf=requestAnimationFrame(draw);}
    raf=requestAnimationFrame(draw);
  }
  /* ======================================================= aura camera */
  function openAura(){
    var o=me();if(!o)return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return say('Camera is not supported in this browser.');
    var d=dom(o.s),col=COL[d];
    var ov=overlay('pq-aura','<div class="pq-au"><button type="button" class="pq-x22-x" data-x aria-label="Close">✕</button><div class="pq-au-s"><video id="pq-au-v" playsinline muted autoplay></video><canvas id="pq-au-c"></canvas></div><p class="pq-x22-n">Your camera stays on your device. Nothing is uploaded.</p><button type="button" class="pq-x22-b" id="pq-au-b" disabled>📸 Capture aura</button></div>','pq-x22-ov');
    var v=$('pq-au-v'),c=$('pq-au-c'),x=c.getContext('2d'),stream=null,raf=0,gone=false,P=[];for(var i=0;i<46;i++)P.push({a:Math.random()*6.283,r:.28+Math.random()*.3,s:.3+Math.random()*.9,z:1+Math.random()*2.5});
    ov.__off=function(){gone=true;cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(function(t){t.stop();});};
    function paint(g,w,h,t,mirrorVideo){
      if(mirrorVideo){g.save();g.translate(w,0);g.scale(-1,1);var vw=v.videoWidth||w,vh=v.videoHeight||h,sc=Math.max(w/vw,h/vh),dw=vw*sc,dh=vh*sc;g.drawImage(v,(w-dw)/2,(h-dh)/2,dw,dh);g.restore();}
      var cx=w/2,cy=h*.42,R=Math.min(w,h)*.5,pu=1+.05*Math.sin(t*2);
      var gr=g.createRadialGradient(cx,cy,R*.1,cx,cy,R*pu);gr.addColorStop(0,col+'00');gr.addColorStop(.55,col+'44');gr.addColorStop(.8,col+'88');gr.addColorStop(1,col+'00');g.globalCompositeOperation='screen';g.fillStyle=gr;g.fillRect(0,0,w,h);
      P.forEach(function(p){var an=p.a+t*p.s*.5,rr=p.r*Math.min(w,h)*(1+.08*Math.sin(t+p.a)),px=cx+Math.cos(an)*rr*1.1,py=cy+Math.sin(an)*rr*1.25;g.fillStyle=col;g.globalAlpha=.55+.4*Math.sin(t*3+p.a);g.beginPath();g.arc(px,py,p.z,0,6.283);g.fill();});
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
      var vg=g.createLinearGradient(0,h*.72,0,h);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');g.fillStyle=vg;g.fillRect(0,h*.72,w,h*.28);
      g.textAlign='center';g.fillStyle='#fff';g.shadowColor=col;g.shadowBlur=18;g.font='800 '+Math.round(w*.06)+'px system-ui,sans-serif';g.fillText(o.type,cx,h*.9);g.shadowBlur=0;g.font='600 '+Math.round(w*.032)+'px system-ui,sans-serif';g.fillStyle='rgba(255,255,255,.75)';g.fillText(o.name+' · personaiq',cx,h*.9+w*.05);
    }
    function loop(now){if(gone)return;var r=c.getBoundingClientRect();if(c.width!==Math.round(r.width)||c.height!==Math.round(r.height)){c.width=Math.round(r.width)||360;c.height=Math.round(r.height)||480;}x.clearRect(0,0,c.width,c.height);paint(x,c.width,c.height,now/1000,false);raf=requestAnimationFrame(loop);}
    navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720},height:{ideal:960}},audio:false}).then(function(s){if(gone){s.getTracks().forEach(function(t){t.stop();});return;}stream=s;v.srcObject=s;v.play&&v.play().catch(function(){});$('pq-au-b').disabled=false;loop(performance.now());})
      .catch(function(){ov.__close();say('Could not open the camera. Please allow camera access and try again.');});
    $('pq-au-b').onclick=function(){var w=720,h=960,cc=document.createElement('canvas');cc.width=w;cc.height=h;var g=cc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);paint(g,w,h,performance.now()/1000,true);cc.toBlob(function(b){if(b)share(b,'my-personaiq-aura.png','My PersonaIQ aura');},'image/png');};
  }
  /* ======================================================= ambient mode */
  function ambient(){
    var o=me();if(!o||!window.pqV21)return;pqV21.planet();var pl=$('pq-pl');if(!pl)return;pl.classList.add('amb');
    try{if(pl.requestFullscreen)pl.requestFullscreen().catch(function(){});}catch(e){}
    pqV21.music();var ob=new MutationObserver(function(){if(!$('pq-pl')){ob.disconnect();try{pqV21.stopMusic();}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}}});ob.observe(document.body,{childList:true});
    say('Ambient mode. Press Esc to leave.');
  }
  /* ======================================================= guide book PDF */
  var G={
    STR:[['You connect ideas other people keep separate.','Boredom pushes you to improve things.','You handle change and new situations well.'],['You finish what you start.','People trust you with important work.','You plan ahead, so you rarely panic.'],['You bring energy into a room.','You build connections quickly.','You speak up when it matters.'],['People feel safe around you.','You are a natural peacemaker.','You notice what others need.'],['You pick up small signals others miss.','You prepare well because you think ahead.','You feel deeply, which makes you empathetic.']],
    BL:[['You may start more things than you finish.','Routine tasks can feel unbearable, yet some of them matter.'],['Perfection can slow you down.','Sudden change or rest can feel uncomfortable.'],['You may talk more than you listen when excited.','Time alone can feel odd, yet it helps you think.'],['You may say yes when you mean no.','Avoiding conflict lets small problems grow.'],['Worry can run ahead of the facts.','You may be harder on yourself than anyone else is.']],
    WK:[['Look for variety: design, research, product, writing, startups.','Ask for projects with room for new ideas.'],['Clear goals suit you: operations, finance, engineering, project management.','Own the process and people will rely on you.'],['People and momentum suit you: sales, teaching, leadership, events.','Block focus time so talk does not eat your day.'],['Care and cooperation suit you: HR, counselling, healthcare, community work.','State your needs early and clearly.'],['Steady, supportive teams help you do your best work.','Your eye for risk is valuable in quality, safety and planning.']],
    RL:['Share new experiences together, and say when you need freedom so it does not feel like distance.','Leave room for spontaneous moments. Not everything needs a plan to count.','Ask more questions and leave space for quieter people to speak.','Say what you want too. Care works best when it goes both ways.','Share what is going on inside. Small honest updates prevent big misunderstandings.']
  };
  function pageCanvas(){var c=document.createElement('canvas');c.width=1240;c.height=1754;return c;}
  function bg(x,col,k){var g=x.createLinearGradient(0,0,1240,1754);g.addColorStop(0,'#0b0820');g.addColorStop(1,'#1d1042');x.fillStyle=g;x.fillRect(0,0,1240,1754);var r=x.createRadialGradient(1000,200,10,1000,200,700);r.addColorStop(0,col+(k?'66':'99'));r.addColorStop(1,'transparent');x.fillStyle=r;x.fillRect(0,0,1240,1754);x.fillStyle='rgba(255,255,255,.4)';x.font='600 24px system-ui,sans-serif';x.textAlign='left';x.fillText('personaiq',90,1690);}
  function head(x,t,y){x.fillStyle='#22d3ee';x.font='700 26px system-ui,sans-serif';x.textAlign='left';x.fillText(t.toUpperCase().split('').join(' '),90,y);}
  function para(x,items,y,size,gap,bullet){x.font='500 '+size+'px system-ui,sans-serif';x.fillStyle='#f3f0ff';x.textAlign='left';items.forEach(function(it){var ln=wrap(x,it,1010);ln.forEach(function(a,i){x.fillText((i===0&&bullet?'•  ':bullet?'    ':'')+a,90,y);y+=size*1.4;});y+=gap;});return y;}
  function buildPages(o){
    var d=dom(o.s),l=low(o.s),col=COL[d],pgs=[],c,x;
    c=pageCanvas();x=c.getContext('2d');bg(x,col,0);
    var pg=x.createRadialGradient(620,760,20,620,760,300);pg.addColorStop(0,'#fff');pg.addColorStop(.25,col);pg.addColorStop(1,'#1a0f3a');x.fillStyle=pg;x.beginPath();x.arc(620,760,280,0,6.283);x.fill();
    x.save();x.translate(620,760);x.rotate(-.3);x.scale(1,.28);x.strokeStyle='rgba(34,211,238,.8)';x.lineWidth=16;x.beginPath();x.arc(0,0,430,0,6.283);x.stroke();x.restore();
    x.textAlign='center';x.fillStyle='#c4b5fd';x.font='700 30px system-ui,sans-serif';x.fillText('P E R S O N A L   G U I D E B O O K',620,330);x.fillStyle='#fff';x.font='800 96px system-ui,sans-serif';var tl=wrap(x,o.type,1000);tl.forEach(function(a,i){x.fillText(a,620,1220+i*110);});x.font='600 44px system-ui,sans-serif';x.fillStyle='rgba(255,255,255,.8)';x.fillText('Prepared for '+o.name,620,1220+tl.length*110+40);x.font='500 26px system-ui,sans-serif';x.fillStyle='rgba(255,255,255,.5)';x.fillText(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),620,1620);pgs.push(c);
    c=pageCanvas();x=c.getContext('2d');bg(x,col,1);head(x,'Your five traits',150);var y=230;
    TN.forEach(function(n,i){x.fillStyle='#fff';x.font='700 36px system-ui,sans-serif';x.textAlign='left';x.fillText(n,90,y);x.textAlign='right';x.fillText(o.s[i]+'%',1150,y);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(90,y+22,1060,22);x.fillStyle=COL[i];x.fillRect(90,y+22,1060*o.s[i]/100,22);y+=130;});
    head(x,'Where your strengths come from',y+40);y=para(x,G.STR[d],y+100,34,14,true);pgs.push(c);
    c=pageCanvas();x=c.getContext('2d');bg(x,col,1);head(x,'Blind spots to watch',150);y=para(x,G.BL[d],240,36,22,true);
    head(x,'Work that may suit you',y+70);y=para(x,G.WK[d],y+150,34,18,true);head(x,'In relationships',y+70);y=para(x,[G.RL[d]],y+150,34,14,false);
    x.fillStyle='rgba(255,255,255,.45)';x.font='italic 500 24px system-ui,sans-serif';x.textAlign='left';x.fillText('General guidance based on Big Five research. Not a diagnosis or a career test.',90,1620);pgs.push(c);
    c=pageCanvas();x=c.getContext('2d');bg(x,col,1);head(x,'Your 30 day plan',150);
    var wk=[['Week 1 · Notice','Each day, write one moment where your strongest trait ('+TN[d]+') helped you.'],['Week 2 · Stretch','Each day, try one tiny action from your lowest trait ('+TN[l]+'). Small is fine.'],['Week 3 · Connect','Share one insight from this guide with a friend, and ask how they see you.'],['Week 4 · Review','Retake the PersonaIQ test and compare your before and after radar.']];y=240;
    wk.forEach(function(w2,i){x.fillStyle='rgba(255,255,255,.06)';x.fillRect(90,y-50,1060,260);x.fillStyle=COL[i];x.fillRect(90,y-50,8,260);x.fillStyle='#fff';x.font='800 40px system-ui,sans-serif';x.textAlign='left';x.fillText(w2[0],130,y+10);x.font='500 32px system-ui,sans-serif';x.fillStyle='#e9e4ff';var ln=wrap(x,w2[1],960);ln.forEach(function(a,j){x.fillText(a,130,y+70+j*46);});y+=310;});
    pgs.push(c);return pgs;
  }
  function b64(u){var s=atob(u.split(',')[1]),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
  function pdf(pages){
    var enc=function(s){var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a;},parts=[],off=[],len=0;
    function put(b){parts.push(b);len+=b.length;}function obj(n,body){off[n]=len;put(enc(n+' 0 obj\n'));if(typeof body==='string')put(enc(body));else body.forEach(function(b){put(typeof b==='string'?enc(b):b);});put(enc('\nendobj\n'));}
    put(enc('%PDF-1.4\n'));var n=pages.length,kids=[];for(var i=0;i<n;i++)kids.push((3+i*3)+' 0 R');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+n+' /Kids ['+kids.join(' ')+'] >>');
    pages.forEach(function(p,i){var pn=3+i*3,cn=pn+1,im=pn+2,st='q 595 0 0 842 0 0 cm /Im'+i+' Do Q';
      obj(pn,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im'+i+' '+im+' 0 R >> >> /Contents '+cn+' 0 R >>');
      obj(cn,'<< /Length '+st.length+' >>\nstream\n'+st+'\nendstream');
      obj(im,['<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.b.length+' >>\nstream\n',p.b,'\nendstream']);});
    var xr=len,tot=3+n*3;put(enc('xref\n0 '+tot+'\n0000000000 65535 f \n'));for(var k=1;k<tot;k++)put(enc(('0000000000'+off[k]).slice(-10)+' 00000 n \n'));
    put(enc('trailer\n<< /Size '+tot+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF'));
    var all=new Uint8Array(len),p2=0;parts.forEach(function(b){all.set(b,p2);p2+=b.length;});return new Blob([all],{type:'application/pdf'});
  }
  function guide(){
    var o=me();if(!o)return;say('Building your guidebook…');
    setTimeout(function(){try{var pgs=buildPages(o).map(function(c){return {w:c.width,h:c.height,b:b64(c.toDataURL('image/jpeg',.88))};});share(pdf(pgs),'my-personaiq-guidebook.pdf','My PersonaIQ guidebook');}catch(e){say('Could not build the guidebook on this browser.');}},60);
  }
  /* ======================================================= trust page */
  function trust(){
    overlay('pq-trust','<div class="pq-x22-box pq-tr"><button type="button" class="pq-x22-x" data-x aria-label="Close">✕</button><small>HOW THIS WORKS</small><h2>What PersonaIQ is, and is not</h2><h4>What it is</h4><p>A self-reflection tool based on the Big Five model (openness, conscientiousness, extraversion, agreeableness, neuroticism). You answer 25 statements and get scores for each trait.</p><h4>What it is not</h4><p>It is not a medical or psychological diagnosis, and it should not be used for hiring, school admissions or any decision about a person. Scores can shift with mood and context. Treat them as a conversation starter, not a verdict.</p><h4>The extras</h4><p>Archetypes, trailers, planets and letters are creative features made from your scores. They are for fun and reflection, not predictions.</p><h4>Your data</h4><p>Your test results belong to your account. Your daily sky, challenges, journal and letters are stored only in this browser, and are not sent to our server. Clearing site data removes them.</p><h4>If you are struggling</h4><p>A test cannot replace support from a real person. If you feel low or unsafe, please talk to someone you trust or a local helpline. In India you can call Tele-MANAS at 14416.</p></div>');
  }
  function trustLink(){if($('pq-trust-link'))return;var h=$('page-home');if(!h)return;var a=document.createElement('button');a.type='button';a.id='pq-trust-link';a.textContent='How this works, and what it is not';a.onclick=trust;h.appendChild(a);}
  /* ======================================================= Lite mode */
  function lite(on,silent){document.body.classList.toggle('pq-lite',!!on);ls('pq_lite',on?'1':'0');var b=$('pq-lite');if(b){b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',String(!!on));b.title=on?'Lite mode is on. Tap to turn it off.':'Lite mode: turn off 3D effects for smoother speed.';}if(!silent)say(on?'Lite mode on. Fewer effects, smoother speed.':'Lite mode off.');}
  function liteBtn(){if($('pq-lite'))return;var b=document.createElement('button');b.type='button';b.id='pq-lite';b.textContent='⚡';b.setAttribute('aria-label','Lite mode');b.onclick=function(){lite(!document.body.classList.contains('pq-lite'));};document.body.appendChild(b);lite(ls('pq_lite')==='1',true);}
  function autoLite(){
    if(ls('pq_lite')!==null)return;
    var weak=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||(navigator.connection&&navigator.connection.saveData);
    if(weak){lite(true);return;}
    var n=0,t0=0,raf=0;setTimeout(function(){t0=performance.now();(function f(){n++;if(performance.now()-t0<2000)raf=requestAnimationFrame(f);else{var fps=n/2;if(fps<20&&ls('pq_lite')===null){lite(true,true);say('Lite mode switched on for smoother speed. Tap ⚡ to turn it off.');}}})();},5000);
  }
  /* ======================================================= accessibility */
  function a11y(){
    if(!$('pq-skip')){var s=document.createElement('button');s.type='button';s.id='pq-skip';s.className='pq-skip';s.textContent='Skip to content';s.onclick=function(){var p=document.querySelector('.page:not(.hidden)');if(p){p.setAttribute('tabindex','-1');p.focus();p.scrollIntoView({block:'start'});}};document.body.insertBefore(s,document.body.firstChild);}
    [].forEach.call(document.querySelectorAll('button:not([aria-label]),a[role=button]:not([aria-label])'),function(b){var t=(b.textContent||'').trim();if(t.length<=3&&b.title)b.setAttribute('aria-label',b.title);});
    [].forEach.call(document.querySelectorAll('img:not([alt])'),function(i){i.setAttribute('alt','');});
  }
  document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var ids=['pq-trust','pq-cmpx','pq-aura','pq-arch','pq-ltr','pq-vid'];for(var i=0;i<ids.length;i++){var o=$(ids[i]);if(o){var b=o.querySelector('[data-x],.pq-x22-x,.pq-lt-x,.pq-vd-x');if(b){b.click();return;}}}});
  /* ======================================================= card on result page */
  function card(){
    var o=me();if(!o||$('pq-x23'))return;var ref=$('pq-x22')||$('pq-x21');if(!ref||!ref.parentNode)return;
    var H=jl('pq_hist',[]);var w=document.createElement('section');w.id='pq-x23';w.className='pq-x-card';
    w.innerHTML='<h3>🧰 Tools and extras</h3><div class="pq-xg"><button type="button" id="pq-x-cmp"><b>📈</b><span>Before and after</span><small>'+(H.length>1?'See how you changed since last time':'Unlocks after your second test')+'</small></button><button type="button" id="pq-x-aura"><b>📷</b><span>Aura camera</span><small>A selfie wrapped in your aura</small></button><button type="button" id="pq-x-amb"><b>🌙</b><span>Ambient mode</span><small>Your planet and music, fullscreen</small></button><button type="button" id="pq-x-gd"><b>📘</b><span>My guidebook (PDF)</span><small>Strengths, blind spots, 30 day plan</small></button><button type="button" id="pq-x-inst"><b>📲</b><span>Install the app</span><small>Add PersonaIQ to your home screen</small></button><button type="button" id="pq-x-tr"><b>🛡️</b><span>How this works</span><small>What this test is, and is not</small></button></div>';
    ref.parentNode.insertBefore(w,ref.nextSibling);
    $('pq-x-cmp').onclick=openCompare;$('pq-x-aura').onclick=openAura;$('pq-x-amb').onclick=ambient;$('pq-x-gd').onclick=guide;$('pq-x-inst').onclick=installApp;$('pq-x-tr').onclick=trust;
  }
  function tick(){record();liteBtn();trustLink();a11y();if(vis('pr'))card();if(vis('pd'))dcCard();}
  function init(){sw();autoLite();setInterval(tick,1500);tick();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.pqV23={compare:openCompare,aura:openAura,ambient:ambient,guide:guide,trust:trust,lite:lite,challenge:challenge};
})();
