/* PersonaIQ v22 (v32): story archetype match, Wrapped reel, twin voice (mic + spoken replies), Hinglish toggle. */
(function(){
  var TRN=['openness','conscientiousness','extraversion','agreeableness','neuroticism'];
  function $(i){return document.getElementById(i);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function jl(k,d){try{var x=JSON.parse(ls(k)||'null');return x==null?d:x;}catch(e){return d;}}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function say(m){if(typeof window.toast==='function')window.toast(m);}
  function vis(id){var e=$(id);return e&&!e.classList.contains('hidden');}
  function me(){return window.pqV21&&pqV21.R?pqV21.R():null;}
  /* ================= story archetypes (all original) ================= */
  var ARCH=[
    ['The Lighthouse Keeper',[55,80,25,70,30],'Steady and watchful. You keep a light on for everyone else.'],
    ['The Wandering Inventor',[92,45,55,50,45],'Ideas first, maps later. Your best work starts as a strange question.'],
    ['The Quiet Strategist',[70,85,25,45,30],'You see five moves ahead and say only what is needed.'],
    ['The Bold Captain',[65,75,90,50,25],'You walk to the front and people follow without being asked.'],
    ['The Gentle Healer',[60,60,45,92,50],'You notice who is hurting and know how to sit with them.'],
    ['The Night Poet',[88,30,30,60,70],'You feel everything twice, once living it and once writing it.'],
    ['The Restless Explorer',[90,35,80,55,40],'Home is wherever the next unknown road begins.'],
    ['The Steady Builder',[35,92,40,60,30],'You do the patient work that quietly holds everything up.'],
    ['The Spark Maker',[75,40,95,70,45],'You walk in and the whole room wakes up.'],
    ['The Storm Rider',[70,55,60,30,80],'Intensity is your engine. You turn pressure into motion.'],
    ['The Wise Mentor',[75,70,50,85,20],'Calm, kind and clear. People leave your table braver than they came.'],
    ['The Free Spirit Artist',[95,25,60,55,55],'Rules are suggestions. Colour, sound and feeling are your language.']
  ];
  function archMatch(s){return ARCH.map(function(a){var d=0;for(var i=0;i<5;i++)d+=Math.pow(s[i]-a[1][i],2);return {n:a[0],t:a[2],m:Math.max(0,Math.round(100-Math.sqrt(d/5)*1.35))};}).sort(function(a,b){return b.m-a.m;});}
  function openArch(o){
    var old=$('pq-arch');if(old)old.remove();var r=archMatch(o.s).slice(0,3);
    var w=document.createElement('div');w.id='pq-arch';w.className='pq-x22-ov';w.setAttribute('role','dialog');w.setAttribute('aria-label','Story archetype');
    w.innerHTML='<div class="pq-x22-box"><button type="button" class="pq-x22-x" aria-label="Close">✕</button><small>YOUR STORY ARCHETYPE</small><h2>'+esc(r[0].n)+'</h2><div class="pq-ar-m">'+r[0].m+'% match</div><p>'+esc(r[0].t)+'</p><h4>Also close to</h4>'+r.slice(1).map(function(x){return '<div class="pq-ar-r"><b>'+esc(x.n)+'</b><i style="width:'+x.m+'%"></i><span>'+x.m+'%</span></div>';}).join('')+'<p class="pq-x22-n">Original characters made for PersonaIQ. Matched by how close your five trait scores are. Just for fun.</p><button type="button" class="pq-x22-b" id="pq-ar-sh">📤 Share</button></div>';
    document.body.appendChild(w);
    function close(){w.remove();}w.querySelector('.pq-x22-x').onclick=close;w.onclick=function(e){if(e.target===w)close();};
    $('pq-ar-sh').onclick=function(){var t='My PersonaIQ story archetype: '+r[0].n+' ('+r[0].m+'% match). Find yours: '+location.origin;if(navigator.share){navigator.share({text:t}).catch(function(){});}else{try{navigator.clipboard.writeText(t).then(function(){say('Copied.');});}catch(e){say(t);}}};
  }
  /* ================= wrapped ================= */
  function wrapped(){
    var o=me();if(!o)return say('Take a test first.');
    var ci=jl('pq_ci',{}),ks=Object.keys(ci);if(ks.length<3)return say('Check in on at least 3 days in your daily sky to unlock Wrapped.');
    var sum=0,byDay={},cnt={};ks.forEach(function(k){sum+=ci[k];var wd=new Date(k+'T00:00:00').toLocaleDateString('en-GB',{weekday:'long'});byDay[wd]=(byDay[wd]||0)+ci[k];cnt[wd]=(cnt[wd]||0)+1;});
    var best='',bv=-1;Object.keys(byDay).forEach(function(d){var a=byDay[d]/cnt[d];if(a>bv){bv=a;best=d;}});
    pqV21.makeVideo('wrapped',{o:o,st:{days:ks.length,avg:(sum/ks.length).toFixed(1),best:best.toUpperCase(),journal:jl('pq_jr',[]).length}});
  }
  /* ================= cards ================= */
  function card22(){
    var o=me();if(!o||$('pq-x22'))return;var a=$('pq-x21');if(!a||!a.parentNode)return;
    var w=document.createElement('section');w.id='pq-x22';w.className='pq-x-card';
    w.innerHTML='<h3>🎭 More to try</h3><div class="pq-xg"><button type="button" id="pq-x-ar"><b>🎭</b><span>My story archetype</span><small>Which original hero are you?</small></button><button type="button" id="pq-x-wr"><b>🎁</b><span>My Wrapped reel</span><small>From your daily sky check-ins</small></button></div>';
    a.parentNode.insertBefore(w,a.nextSibling);
    $('pq-x-ar').onclick=function(){var r=me();if(r)openArch(r);};$('pq-x-wr').onclick=wrapped;
  }
  function skyWrapped(){var s=$('pq-sky');if(!s||$('pq-sky-wr'))return;var b=document.createElement('button');b.type='button';b.id='pq-sky-wr';b.className='pq-x22-b';b.textContent='🎁 Make my Wrapped reel';b.onclick=wrapped;s.appendChild(b);}
  /* ================= twin voice ================= */
  var spk=ls('pq_twv')==='1',rec=null;
  function speak(t){try{var ss=window.speechSynthesis;if(!ss)return;ss.cancel();var u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g,' '));u.rate=.96;var vs=ss.getVoices().filter(function(v){return /^en/i.test(v.lang);}),pv=vs.filter(function(v){return /Natural|Online|Google UK|Samantha|Daniel|Aaron/i.test(v.name);})[0]||vs[0];if(pv)u.voice=pv;ss.speak(u);}catch(e){}}
  function twinUI(){
    var bar=document.querySelector('.chat-bar-in');if(!bar||$('pq-mic'))return;
    var inp=$('chat-inp'),SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    var sp=document.createElement('button');sp.type='button';sp.id='pq-spk';sp.className='pq-tw-b'+(spk?' on':'');sp.textContent=spk?'🔊':'🔈';sp.title='Speak the twin\'s replies';sp.setAttribute('aria-pressed',String(spk));
    sp.onclick=function(){spk=!spk;ls('pq_twv',spk?'1':'0');sp.textContent=spk?'🔊':'🔈';sp.classList.toggle('on',spk);sp.setAttribute('aria-pressed',String(spk));if(!spk&&window.speechSynthesis)speechSynthesis.cancel();};
    bar.insertBefore(sp,bar.firstChild);
    if(SR){var mic=document.createElement('button');mic.type='button';mic.id='pq-mic';mic.className='pq-tw-b';mic.textContent='🎤';mic.title='Speak your question';
      mic.onclick=function(){
        if(rec){try{rec.stop();}catch(e){}return;}
        try{rec=new SR();rec.lang=(ls('pq_lang')==='hi')?'hi-IN':'en-IN';rec.interimResults=false;rec.maxAlternatives=1;mic.classList.add('rec');
          rec.onresult=function(e){var t=e.results[0][0].transcript;if(inp){inp.value=t;}if(typeof window.sendChat==='function')window.sendChat();};
          rec.onend=function(){rec=null;mic.classList.remove('rec');};rec.onerror=function(){rec=null;mic.classList.remove('rec');say('Could not hear you. Please check the mic permission.');};rec.start();
        }catch(e){rec=null;mic.classList.remove('rec');}
      };bar.insertBefore(mic,inp);}
    if(!window.__pqCM&&typeof window.addCMsg==='function'){window.__pqCM=1;var o=window.addCMsg;window.addCMsg=function(role,text){var r=o.apply(this,arguments);if(role==='ai'&&spk)speak(text);return r;};}
  }
  /* ================= Hinglish ================= */
  var HI={
    'Overview':'Overview','AI Insights':'AI Insights','History':'History','Profile':'Profile','Compatibility':'Compatibility','New Assessment':'Naya Test','Chat Twin':'Chat Twin','Logout':'Logout','Navigation':'Navigation','Actions':'Actions','Active session':'Session chalu hai',
    'Start new assessment':'Naya test shuru karo','🤖 Chat with your Twin':'🤖 Apne Twin se baat karo','Your personality hub. Start a new assessment, or go back to your latest results.':'Tumhara personality hub. Naya test shuru karo, ya apne latest result par wapas jao.',
    'Tests Taken':'Diye hue Tests','Day Streak':'Din ka Streak','Dominant Trait':'Sabse Majboot Trait','Last Test':'Aakhri Test','Saved on this device':'Is device par save hai','First visit':'Pehli visit','3 day streak':'3 din ka streak','7 day streak':'7 din ka streak','First test':'Pehla test','3 tests':'3 tests',
    '🌤 Good afternoon':'🌤 Namaste','Good afternoon,':'Namaste,','Good afternoon.':'Namaste.','Good morning,':'Suprabhat,','Good evening,':'Shubh sandhya,','💞 Compatibility':'💞 Compatibility','Sign in to access your AI reports':'Apni AI reports dekhne ke liye Sign In karo','No assessments yet.':'Abhi tak koi test nahi hua.',
    'Sign In':'Sign In karo','Get Started':'Shuru karo','How it works':'Kaise kaam karta hai','Features':'Features','Pricing':'Pricing','FAQ':'Sawaal-Jawaab','Contact':'Contact',
    '🚀 Start Assessment':'🚀 Test shuru karo','🔐 Sign In':'🔐 Sign In karo','📊 History':'📊 History','🤖 Chat Twin':'🤖 Chat Twin','🚪 Logout':'🚪 Logout',
    'Start Free Analysis':'Free Analysis shuru karo','Sign In →':'Sign In karo →','Daily question':'Aaj ka sawaal','Your ideal free evening?':'Tumhari perfect free shaam kaisi hai?',
    'Quiet night with a book':'Shaant raat, ek kitaab ke saath','Out with a big group':'Bade group ke saath bahar',
    'Free to use':'Muft hai','No credit card required':'Credit card ki zaroorat nahi','Results in 3 minutes':'3 minute me result','Science-backed OCEAN model':'Science par based OCEAN model','Delete your data anytime':'Apna data kabhi bhi delete karo',
    'Scroll':'Neeche scroll karo','What is my personality type?':'Meri personality type kya hai?','Try a 30-second quick read ▸':'30 second ka quick read try karo ▸',
    'Your five traits':'Tumhare paanch traits','Quick read':'Quick read','Try it now':'Abhi try karo','5 questions, about 30 seconds':'5 sawaal, lagbhag 30 second',
    'Not me':'Main nahi hu','Very me':'Bilkul main hu','Compare with a friend':'Dost ke saath compare karo','Start the test →':'Test shuru karo →',
    'STEP 1':'STEP 1','Answer 25 questions':'25 sawaalon ke jawab do','STEP 2':'STEP 2','See your radar and your type':'Apna radar aur type dekho','STEP 3':'STEP 3','Get insights and share them':'Insights pao aur share karo',
    'View full result':'Poora result dekho','10 personality types':'10 personality types','Type vs type':'Type vs type','Build yours':'Apna banao','Save as image':'Image save karo','AI twin':'AI twin',
    'About PersonaIQ':'PersonaIQ ke baare me','Try It Free →':'Free try karo →','Learn More':'Aur jaano','Deep OCEAN Analysis':'Gehra OCEAN Analysis','AI-Powered Insights':'AI se Insights','Digital Twin Chat':'Digital Twin Chat','Visual Radar Charts':'Visual Radar Charts','Private & Secure':'Private aur Safe','100% Private':'100% Private',
    'Quick Actions':'Quick Actions','Take a fresh personality test':'Naya personality test do','Chat with Twin':'Twin se baat karo','Talk to your AI personality':'Apni AI personality se baat karo','View History':'History dekho','See all past results':'Purane saare results dekho','Recent Results':'Haal ke results','🏅 Achievements':'🏅 Achievements',
    '💡 Daily Insight':'💡 Aaj ka Insight','Complete an assessment to see insights':'Insights dekhne ke liye ek test poora karo','Your trait trend':'Tumhare traits ka trend','day streak':'din ka streak',
    '🗺️ Your 6-Month Career Roadmap':'🗺️ Tumhara 6 mahine ka Career Roadmap','📈 Personality Growth Tracker':'📈 Personality Growth Tracker','Assessment History':'Test History','All your past personality assessments':'Tumhare saare purane personality tests',
    'Your Profile':'Tumhari Profile','Account information and settings':'Account ki jaankari aur settings','Personality Type':'Personality Type','🔐 Change Password':'🔐 Password badlo','Update Password':'Password update karo','⚡ New Assessment':'⚡ Naya Test','Delete my account':'Mera account delete karo',
    '💞 Personality Compatibility':'💞 Personality Compatibility','See how compatible you are with different personality types':'Dekho tum alag-alag types ke saath kitne compatible ho','Calculate':'Calculate karo','← Back':'← Wapas',
    'Personality Assessment':'Personality Test','Answer honestly — no right or wrong answers':'Sach-sach jawab do. Koi jawab galat ya sahi nahi hai','🔊 Read Question':'🔊 Sawaal sunao','🎤 Voice Answer':'🎤 Bolkar jawab do',
    '← Dashboard':'← Dashboard','🔄 Retake':'🔄 Dobara do','Personality Profile':'Personality Profile','📝 Summary':'📝 Saar','🔊 Listen':'🔊 Suno','🧬 Your AI Avatar':'🧬 Tumhara AI Avatar','📊 OCEAN Radar':'📊 OCEAN Radar','🎯 Trait Breakdown':'🎯 Trait Breakdown',
    '💪 Strengths':'💪 Taakat','Growth Areas':'Sudhaar ke Areas','💼 Career Suggestions':'💼 Career Suggestions','🧬 Digital Twin':'🧬 Digital Twin','🧠 Thinking Pattern':'🧠 Sochne ka Tarika','👀 First Impression':'👀 Pehli Impression','🎭 Contradictions':'🎭 Contradictions','🏷 Personality Brand':'🏷 Personality Brand',
    '🎬 Personality Movie Trailer':'🎬 Personality Movie Trailer','▶ Play Trailer':'▶ Trailer chalao','🦁 Your Spirit Animal':'🦁 Tumhara Spirit Animal','🔗 Share My Animal':'🔗 Animal share karo','🌟 Celebrity Personality Match':'🌟 Celebrity Match','🎬 What Movie Character Are You?':'🎬 Tum kaunsa Movie Character ho?',
    '😂 Roast My Personality':'😂 Meri Personality ko Roast karo','🔥 Roast Me Again':'🔥 Phir se Roast karo','🔗 Share Roast':'🔗 Roast share karo','🎨 Your Personality Color Palette':'🎨 Tumhara Personality Color Palette','⬇️ Download Palette':'⬇️ Palette download karo','🔗 Share':'🔗 Share karo',
    '📱 Personality Wallpaper':'📱 Personality Wallpaper','⬇️ Download':'⬇️ Download karo','⬇️ Download Card':'⬇️ Card download karo','📤 Share image':'📤 Image share karo','📱 Story poster':'📱 Story poster','💬 WhatsApp':'💬 WhatsApp','🐦 Twitter':'🐦 Twitter','🔗 Copy Link':'🔗 Link copy karo',
    '🎨 Personality Theme':'🎨 Personality Theme','↺ Reset':'↺ Reset','📄 Download PDF':'📄 PDF download karo','📧 Email Report':'📧 Report email karo','Send Report →':'Report bhejo →','← Back to Home':'← Home par wapas',
    '🎬 Save as video':'🎬 Video ke roop me save karo','✕ Close':'✕ Band karo','Your History':'Tumhari History','New Test':'Naya Test','🤖 Chat with Your AI Personality Twin':'🤖 Apne AI Personality Twin se baat karo','Ask anything about your personality, career or growth':'Apni personality, career ya growth ke baare me kuch bhi poocho',
    'What are my biggest strengths?':'Meri sabse badi taakat kya hai?','What career suits me?':'Mere liye kaunsa career sahi hai?','How do I handle stress?':'Stress ko kaise sambhalu?','What are my blind spots?':'Meri blind spots kya hain?',
    '🌌 Your daily sky':'🌌 Tumhara daily sky','How are you today? One tap a day turns into your own constellation.':'Aaj kaisa lag raha hai? Roz ek tap se tumhara apna nakshatra ban jayega.','Tap how you feel today. Your first star appears right away.':'Aaj kaisa lag raha hai, tap karo. Pehla tara turant aa jayega.',
    '📓 Private journal':'📓 Private journal','Save and reflect':'Save karo aur reflect karo','Clear all':'Sab hatao','✨ Go further with your result':'✨ Apne result ke saath aage badho',
    'Save my trailer as a video':'Mera trailer video me save karo','Make a 25 second reel to share':'Share karne ke liye 25 second ki reel banao','Explore my planet':'Mera planet explore karo','Spin your own world in 3D':'Apni duniya 3D me ghumao','My theme music':'Mera theme music','Made from your personality':'Tumhari personality se bana','Letter from future me':'Future me ka letter','A note from one year ahead':'Ek saal baad se ek chitthi',
    '🎭 More to try':'🎭 Aur try karo','My story archetype':'Meri story archetype','Which original hero are you?':'Tum kaunse original hero ho?','My Wrapped reel':'Meri Wrapped reel','From your daily sky check-ins':'Tumhare daily sky check-ins se',
    '💼 Work that may suit you':'💼 Kaam jo tumhe suit kar sakta hai','💞 In relationships':'💞 Rishton me','👯 Compare with a friend':'👯 Dost ke saath compare karo','📱 Story size':'📱 Story size',
    'Letter from future me ':'Future me ka letter','📋 Copy':'📋 Copy karo','🔊 Read aloud':'🔊 Padhkar sunao','🖼 Save as image':'🖼 Image save karo','Tap to open':'Kholne ke liye tap karo','Voice':'Voice','Skip ⏭':'Skip ⏭'
  };
  var PH={'Ask your personality twin...':'Apne personality twin se poocho...','How was your day?':'Aaj ka din kaisa tha?','Email Address':'Email Address'};
  var lang=ls('pq_lang')==='hi'?'hi':'en',orig=new WeakMap(),oph=new WeakMap(),obs=null,busy=false;
  function skip(n){var p=n.parentNode;if(!p)return true;var t=p.tagName;return t==='SCRIPT'||t==='STYLE'||t==='TEXTAREA'||t==='CODE'||t==='NOSCRIPT'||(p.closest&&p.closest('#pq-lang'));}
  function tr(root){
    var w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT),n;
    while(n=w.nextNode()){if(skip(n))continue;var t=n.nodeValue,k=t.trim();if(!k)continue;
      if(lang==='hi'){if(HI[k]!=null){if(!orig.has(n))orig.set(n,t);var nv=t.replace(k,HI[k]);if(nv!==t)n.nodeValue=nv;}}
      else if(orig.has(n)){n.nodeValue=orig.get(n);orig.delete(n);}}
    [].forEach.call((root||document).querySelectorAll?(root||document).querySelectorAll('input[placeholder],textarea[placeholder]'):[],function(e){var p=e.getAttribute('placeholder');
      if(lang==='hi'){if(PH[p]){oph.set(e,p);e.setAttribute('placeholder',PH[p]);}}else if(oph.has(e)){e.setAttribute('placeholder',oph.get(e));oph.delete(e);}});
  }
  function apply(){if(busy)return;busy=true;try{tr(document.body);}catch(e){}busy=false;}
  var pend=0;
  function schedule(){if(lang!=='hi'||pend)return;pend=setTimeout(function(){pend=0;apply();},400);}
  function setLang(l){lang=l;ls('pq_lang',l);document.documentElement.setAttribute('lang',l==='hi'?'hi-Latn':'en');var b=$('pq-lang');if(b)b.textContent=l==='hi'?'EN':'हिं';if(b)b.setAttribute('aria-label',l==='hi'?'Switch to English':'Hinglish me badlo');apply();
    if(l==='hi'&&!obs){obs=new MutationObserver(schedule);obs.observe(document.body,{childList:true,subtree:true,characterData:true});}}
  function langBtn(){if($('pq-lang'))return;var b=document.createElement('button');b.type='button';b.id='pq-lang';b.textContent=lang==='hi'?'EN':'हिं';b.title='Language';b.setAttribute('aria-label',lang==='hi'?'Switch to English':'Hinglish me badlo');b.onclick=function(){setLang(lang==='hi'?'en':'hi');};document.body.appendChild(b);if(lang==='hi')setLang('hi');}
  function tick(){langBtn();if(vis('pr'))card22();if(vis('pd'))skyWrapped();twinUI();}
  function init(){setInterval(tick,1500);tick();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.pqV22={setLang:setLang,arch:function(){var o=me();if(o)openArch(o);},wrapped:wrapped};
})();
