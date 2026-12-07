/* PersonaIQ v13: scroll progress, hero spotlight, type vs type */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(i){return document.getElementById(i);}
  function progress(){
    if($('pq-prog'))return;var b=document.createElement('div');b.id='pq-prog';b.setAttribute('aria-hidden','true');document.body.appendChild(b);
    var t=0;function u(){t=0;var h=document.documentElement.scrollHeight-innerHeight;b.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';}
    addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(u);},{passive:true});u();
  }
  function spotlight(){
    var s=document.querySelector('#page-home > section:first-of-type');if(!s||reduce||matchMedia('(pointer:coarse)').matches)return;
    var t=0,x=0,y=0;s.addEventListener('pointermove',function(e){var r=s.getBoundingClientRect();x=e.clientX-r.left;y=e.clientY-r.top;if(!t)t=requestAnimationFrame(function(){t=0;s.style.setProperty('--sx',x+'px');s.style.setProperty('--sy',y+'px');});});
    s.classList.add('pq-spot');
  }
  function versus(){
    var sec=$('pq-types');if(!sec||$('pq-vs'))return;
    var cards=[].slice.call(sec.querySelectorAll('.pq-type')).map(function(c){return{n:c.querySelector('h3').textContent,e:c.querySelector('.em').textContent,d:c.querySelector('p').textContent,r:c.querySelector('small').textContent,c:c.style.getPropertyValue('--c')};});
    if(cards.length<2)return;
    var opt=cards.map(function(c,i){return '<option value="'+i+'">'+c.e+' '+c.n+'</option>';}).join('');
    var w=document.createElement('section');w.id='pq-vs';
    w.innerHTML='<div class="pq-wrap"><div class="pq-head"><span class="pq-eyebrow">Type vs type</span><h2>Put two types <span class="pq-grad">side by side</span></h2><p>Pick any two and see what it takes to land on each. Just for fun.</p></div><div class="pq-vs-pick"><select aria-label="First type">'+opt+'</select><span>vs</span><select aria-label="Second type">'+opt+'</select></div><div class="pq-vs-out"></div></div>';
    sec.parentNode.insertBefore(w,sec.nextSibling);
    var se=w.querySelectorAll('select'),out=w.querySelector('.pq-vs-out');se[1].selectedIndex=1;
    function card(c){return '<article class="pq-vs-c" style="--c:'+c.c+'"><div class="em">'+c.e+'</div><h3>'+c.n+'</h3><p>'+c.d+'</p><small>'+c.r+'</small></article>';}
    function draw(){var a=cards[se[0].value],b=cards[se[1].value];out.innerHTML=card(a)+card(b)+(a===b?'<p class="pq-vs-n">Same type twice. Pick a different one to compare.</p>':'');}
    se[0].onchange=se[1].onchange=draw;draw();
  }
  function init(){progress();spotlight();var n=0,iv=setInterval(function(){versus();if($('pq-vs')||++n>40)clearInterval(iv);},400);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
