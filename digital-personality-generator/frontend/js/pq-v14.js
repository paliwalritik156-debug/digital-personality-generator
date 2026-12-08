/* PersonaIQ v14: story share image, streak + badges (this device), page fade */
(function(){
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'],TN=['Openness','Conscientiousness','Extraversion','Agreeableness','Neuroticism'],COL=['#8B5CF6','#06B6D4','#EC4899','#F59E0B','#34D399'];
  function $(i){return document.getElementById(i);}
  function sv(r,k){var s=r&&r.scores&&r.scores[k];if(s&&typeof s==='object')s=s.score;return Math.max(0,Math.min(100,Math.round(+s||0)));}
  function rc(){try{return RC;}catch(e){return null;}}
  /* ---- story image ---- */
  function story(){
    var r=rc();if(!r)return;
    var c=document.createElement('canvas');c.width=1080;c.height=1920;var x=c.getContext('2d');
    var g=x.createLinearGradient(0,0,1080,1920);g.addColorStop(0,'#0b0820');g.addColorStop(.5,'#1a1040');g.addColorStop(1,'#06303c');x.fillStyle=g;x.fillRect(0,0,1080,1920);
    [[200,300,260,'#8B6BFF'],[900,700,220,'#22D3EE'],[160,1500,240,'#FF6FB5'],[920,1700,200,'#F59E0B']].forEach(function(b){var rg=x.createRadialGradient(b[0],b[1],10,b[0],b[1],b[2]);rg.addColorStop(0,b[3]+'cc');rg.addColorStop(1,b[3]+'00');x.fillStyle=rg;x.fillRect(0,0,1080,1920);});
    var name=(typeof US!=='undefined'&&US&&US.name)||'My';var type=r.personalityType||'Balanced';
    x.textAlign='center';x.fillStyle='#fff';x.font='600 40px DM Sans,sans-serif';x.fillText('PersonaIQ',540,170);
    x.fillStyle='rgba(255,255,255,.65)';x.font='500 38px DM Sans,sans-serif';x.fillText(name==='My'?'My personality type is':name+' is',540,420);
    x.fillStyle='#fff';var fs=110;x.font='800 '+fs+'px Syne,sans-serif';while(x.measureText(type).width>940&&fs>50){fs-=6;x.font='800 '+fs+'px Syne,sans-serif';}x.fillText(type,540,560);
    TRN.forEach(function(k,i){var y=760+i*180,v=sv(r,k);x.textAlign='left';x.fillStyle='#fff';x.font='600 44px DM Sans,sans-serif';x.fillText(TN[i],100,y);x.textAlign='right';x.fillText(v+'%',980,y);
      x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(100,y+26,880,26,13);x.fill();x.fillStyle=COL[i];x.beginPath();x.roundRect(100,y+26,Math.max(26,880*v/100),26,13);x.fill();});
    x.textAlign='center';x.fillStyle='rgba(255,255,255,.7)';x.font='500 40px DM Sans,sans-serif';x.fillText('What is your type?',540,1740);x.fillStyle='#22D3EE';x.font='700 44px DM Sans,sans-serif';x.fillText('digital-personality-generator.onrender.com',540,1810);
    c.toBlob(function(b){var f=new File([b],'PersonaIQ-story.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'My PersonaIQ result'}).catch(function(){});}
      else{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='PersonaIQ-story.png';a.click();if(window.toast)toast('Story image downloaded');}});
  }
  function saveType(t){try{if(t)localStorage.setItem('pq_type',String(t));}catch(e){}}
  function addStoryBtn(){var r0=rc();if(r0)saveType(r0.personalityType);
    var b0=document.querySelector('button[onclick="downloadCard()"]');if(!b0||$('pq-story-btn'))return;
    var b=document.createElement('button');b.id='pq-story-btn';b.type='button';b.textContent='📱 Story size';b.className=b0.className;b.style.cssText=b0.style.cssText;b.onclick=story;b0.parentNode.insertBefore(b,b0.nextSibling);
  }
  /* ---- streak + badges ---- */
  function day(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function streak(){
    var s={};try{s=JSON.parse(localStorage.getItem('pq_streak')||'{}');}catch(e){}
    var t=new Date(),td=day(t),y=new Date(t-864e5);
    if(s.last!==td){s.count=(s.last===day(y))?(s.count||0)+1:1;s.last=td;s.best=Math.max(s.best||0,s.count);try{localStorage.setItem('pq_streak',JSON.stringify(s));}catch(e){}}
    return s;
  }
  function badges(){
    var host=document.querySelector('.overview-stats');if(!host)return;var s=streak();var old=$('pq-badges');if(old)old.remove();
    var tests=0;var p=window.__pqHistP;
    function draw(n){
      var L=[['🌱','First visit',true],['🔥','3 day streak',(s.best||0)>=3],['⚡','7 day streak',(s.best||0)>=7],['🧪','First test',n>=1],['🔁','3 tests',n>=3]];
      var w=document.createElement('section');w.id='pq-badges';w.setAttribute('aria-label','Your badges');
      w.innerHTML='<div class="pq-bd-h"><b>🔥 '+(s.count||1)+' day streak</b><small>Saved on this device</small></div><div class="pq-bd-r">'+L.map(function(b){return '<span class="pq-bd'+(b[2]?' on':'')+'" title="'+b[1]+'"><i>'+b[0]+'</i>'+b[1]+'</span>';}).join('')+'</div>';
      var o=$('pq-badges');if(o)o.remove();host.parentNode.insertBefore(w,host);
    }
    draw(0);if(p&&p.then)p.then(function(h){if(h&&h[0]){saveType(h[0].personalityType);myPlanet(h[0],$('pq-badges')||host);}draw(Array.isArray(h)?h.length:0);});
  }
  function myPlanet(r,host){
    var old=$('pq-planet');if(old)old.remove();if(!r||!r.scores)return;
    var v=TRN.map(function(k){return sv(r,k);}),top=v.indexOf(Math.max.apply(null,v)),col=COL[top];
    var w=document.createElement('section');w.id='pq-planet';w.className='pq-planet';
    var c=document.createElement('canvas');c.width=c.height=260;c.setAttribute('role','img');c.setAttribute('aria-label','Your personal planet');
    var x=c.getContext('2d'),cx=130,cy=130,R=74;
    var g=x.createRadialGradient(cx-18,cy-20,6,cx,cy,R);g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,'#0b0820');
    if(v[2]>=55){x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.28);x.beginPath();x.arc(0,0,118,Math.PI,2*Math.PI);x.lineWidth=12;x.strokeStyle=col+'aa';x.stroke();x.restore();}
    x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill();
    x.save();x.beginPath();x.arc(cx,cy,R,0,6.283);x.clip();var bands=2+Math.round(v[1]/22);for(var b=0;b<bands;b++){x.fillStyle='rgba(255,255,255,'+(b%2?.12:.06)+')';x.fillRect(cx-R,cy-R+(b+.5)*(2*R/bands)-5,2*R,10);}x.restore();
    if(v[2]>=55){x.save();x.translate(cx,cy);x.rotate(-.35);x.scale(1,.28);x.beginPath();x.arc(0,0,118,0,Math.PI);x.lineWidth=12;x.strokeStyle=col+'dd';x.stroke();x.restore();}
    var moons=Math.min(3,Math.round(v[3]/34));for(var m=0;m<moons;m++){var a=m*2.2+.6;x.fillStyle='#e9e6ff';x.beginPath();x.arc(cx+Math.cos(a)*92,cy+Math.sin(a)*70,6+m,0,6.283);x.fill();}
    var sp=8+Math.round(v[0]/4);x.fillStyle='#fff';for(var q=0;q<sp;q++){var u=(q*97%360)*Math.PI/180,rr=70+(q*37%50);var px=cx+Math.cos(u)*rr,py=cy+Math.sin(u)*rr*.85;x.globalAlpha=.4+(q%3)*.25;x.fillRect(px-1,py-4,2,8);x.fillRect(px-4,py-1,8,2);}
    x.globalAlpha=1;
    var tx=document.createElement('div');tx.innerHTML='<h4>Your personal planet</h4><p>Made from your last result. Band lines show Conscientiousness, a ring means high Extraversion, moons stand for Agreeableness, and sparkles for Openness. Its colour comes from your strongest trait: '+TN[top]+'.</p>';
    w.appendChild(c);w.appendChild(tx);host.parentNode.insertBefore(w,host);
  }
  function watch(id,fn){var el=$(id);if(!el)return;var run=function(){if(!el.classList.contains('hidden'))setTimeout(fn,350);};new MutationObserver(run).observe(el,{attributes:true,attributeFilter:['class']});run();}
  function init(){watch('pr',addStoryBtn);watch('pd',badges);
    var st=document.createElement('style');st.textContent='.page:not(.hidden){animation:pqfade .35s ease both}@keyframes pqfade{from{opacity:0}to{opacity:1}}@media(prefers-reduced-motion:reduce){.page:not(.hidden){animation:none}}';document.head.appendChild(st);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
