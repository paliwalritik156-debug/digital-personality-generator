/* PersonaIQ v16: word-by-word scroll reveal for headings and intros */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  var SEL='#page-home section:not(:first-of-type) h2, #page-home section:not(:first-of-type) h3.pq-big, #page-home section:not(:first-of-type) > div > p:first-of-type';
  var done=new WeakSet();
  function split(el){
    if(done.has(el)||el.dataset.pqw)return;done.add(el);el.dataset.pqw='1';var n=0;
    (function walk(node,inGrad){
      [].slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var parts=c.nodeValue.split(/(\s+)/),f=document.createDocumentFragment();
          parts.forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(' '));return;}
            var s=document.createElement('span');s.className='pqw'+(inGrad?' g':'');s.style.setProperty('--i',n++);s.textContent=w;f.appendChild(s);});
          c.parentNode.replaceChild(f,c);
        }else if(c.nodeType===1&&!/^(SCRIPT|STYLE|BR|svg|IMG|BUTTON|INPUT)$/i.test(c.tagName)){walk(c,inGrad||/grad/.test(c.className||'')||/background-clip/.test((c.getAttribute('style')||'')));}
      });
    })(el,false);
    el.classList.add('pqw-wrap');
  }
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('pqw-in');io.unobserve(e.target);}});},{threshold:.35,rootMargin:'0px 0px -8% 0px'});
  function scan(){document.querySelectorAll(SEL).forEach(function(el){if(done.has(el)||el.closest('#pq-daily,#pq-keys,.pq-stage'))return;if((el.textContent||'').trim().length<4||el.children.length>6)return;split(el);io.observe(el);});}
  function init(){scan();setTimeout(scan,1500);setTimeout(scan,4000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
