/* PersonaIQ v15: daily mood question, keyboard shortcuts */
(function(){
  function $(s,r){return (r||document).querySelector(s);}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
  var Q=[
    ['Your ideal free evening?',['Quiet night with a book','Out with a big group'],['Introverted','Extraverted']],
    ['A plan changes at the last minute. You...',['Adjust and go with it','Feel thrown off'],['Flexible','Structured']],
    ['Pick a starting point for a project.',['A clear checklist','A blank page and ideas'],['Organised','Imaginative']],
    ['A friend is upset. You first...',['Listen and comfort','Suggest a fix'],['Warm','Practical']],
    ['New food on the menu. You...',['Order it','Stick to your usual'],['Curious','Comfort-loving']],
    ['Deadline is tomorrow. You...',['Finished early','Working on it tonight'],['Planner','Last-minute spark']],
    ['At a party you know nobody. You...',['Introduce yourself','Wait to be approached'],['Outgoing','Reserved']],
    ['A big decision. You trust...',['Facts and lists','Your gut feeling'],['Analytical','Intuitive']],
    ['Your desk right now is...',['Neat','Creative chaos'],['Tidy','Free-flowing']],
    ['Someone disagrees with you. You...',['Look for common ground','Defend your point'],['Harmonious','Direct']],
    ['Weekend trip idea.',['Fully planned itinerary','Just pick a direction'],['Prepared','Spontaneous']],
    ['Which sounds more fun?',['Learning something odd','Mastering a skill'],['Explorer','Craftsperson']]
  ];
  function dayN(){return Math.floor(Date.now()/864e5);}
  function daily(){
    if($('#pq-daily'))return true;var anchor=$('.pq-today');if(!anchor)return false;
    var d=dayN(),q=Q[d%Q.length],saved=null;try{saved=JSON.parse(ls('pq_dq')||'null');}catch(e){}
    var w=document.createElement('div');w.id='pq-daily';
    function render(){
      var done=saved&&saved.d===d;
      w.innerHTML='<span class="pq-dq-k">Daily question</span><b>'+q[0]+'</b>'+(done?'<p class="pq-dq-r">Today you lean <em>'+q[2][saved.a]+'</em>. Come back tomorrow for a new one. This is a mood check, not the real test.</p>':'<div class="pq-dq-o"><button type="button" data-a="0">'+q[1][0]+'</button><button type="button" data-a="1">'+q[1][1]+'</button></div>');
      if(!done)w.querySelectorAll('button').forEach(function(b){b.onclick=function(){saved={d:d,a:+b.dataset.a};ls('pq_dq',JSON.stringify(saved));render();if(window.pqOrb&&pqOrb.pulse)try{pqOrb.pulse();}catch(e){}};});
    }
    render();anchor.parentNode.insertBefore(w,anchor.nextSibling);return true;
  }
  function help(){
    var o=$('#pq-keys');if(o){o.remove();return;}
    o=document.createElement('div');o.id='pq-keys';o.setAttribute('role','dialog');o.setAttribute('aria-label','Keyboard shortcuts');
    o.innerHTML='<div><h3>Keyboard shortcuts</h3><ul><li><kbd>T</kbd> Change accent colour</li><li><kbd>S</kbd> Sound on / off</li><li><kbd>Ctrl</kbd>+<kbd>K</kbd> Command palette</li><li><kbd>?</kbd> This list</li><li><kbd>Esc</kbd> Close</li></ul></div>';
    o.onclick=function(){o.remove();};document.body.appendChild(o);
  }
  function keys(){
    addEventListener('keydown',function(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return;var t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
      var k=e.key;
      if(k==='Escape'){var o=$('#pq-keys');if(o)o.remove();return;}
      if(k==='?'){help();return;}
      if(k==='s'||k==='S'){var b=$('.pq-snd');if(b)b.click();return;}
      if(k==='t'||k==='T'){var bs=[].slice.call(document.querySelectorAll('[class*="pq-th-"]'));if(!bs.length)return;var i=bs.findIndex(function(x){return x.getAttribute('aria-pressed')==='true'||x.classList.contains('on');});bs[(i+1)%bs.length].click();}
    });
  }
  function init(){keys();var n=0,iv=setInterval(function(){if(daily()||++n>40)clearInterval(iv);},400);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
