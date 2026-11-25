(function(){
  var doc=document.documentElement;
  doc.classList.add('js');
  try{var th=localStorage.getItem('theme');if(th)doc.setAttribute('data-theme',th);}catch(e){}

  var deck=document.getElementById('deck'),track=document.getElementById('track');
  var slides=[].slice.call(track.children),n=slides.length,idx=0,lbOpen=false;
  var prev=document.getElementById('prev'),next=document.getElementById('next');
  var cur=document.getElementById('cur'),tot=document.getElementById('tot'),dotsBox=document.getElementById('dots');
  tot.textContent=pad(n);

  function pad(v){return (v<10?'0':'')+v}

  var dots=slides.map(function(s,i){
    var b=document.createElement('button');
    b.className='dot';b.type='button';
    b.setAttribute('aria-label','Slide '+(i+1)+': '+(s.getAttribute('data-title')||''));
    b.title=s.getAttribute('data-title')||'';
    b.addEventListener('click',function(){go(i)});
    dotsBox.appendChild(b);return b;
  });

  function go(i,instant){
    i=Math.max(0,Math.min(n-1,i));
    idx=i;
    track.style.transition=instant?'none':'';
    track.style.transform='translateX('+(-i*100)+'%)';
    deck.style.setProperty('--idx',i);
    slides.forEach(function(s,k){
      s.classList.toggle('active',k===i);
      s.setAttribute('aria-hidden',k===i?'false':'true');
      if(k===i)s.removeAttribute('inert');else s.setAttribute('inert','');
    });
    dots.forEach(function(d,k){d.classList.toggle('on',k===i)});
    cur.textContent=pad(i+1);
    prev.disabled=i===0;next.disabled=i===n-1;
    slides[i].scrollTop=0;
    try{history.replaceState(null,'','#'+(i+1));}catch(e){}
  }
  prev.addEventListener('click',function(){go(idx-1)});
  next.addEventListener('click',function(){go(idx+1)});
  [].forEach.call(document.querySelectorAll('[data-go]'),function(el){
    el.addEventListener('click',function(){go(parseInt(el.getAttribute('data-go'),10)-1)});
  });

  // keyboard
  document.addEventListener('keydown',function(e){
    if(lbOpen)return;
    if(e.key==='ArrowRight'||e.key==='PageDown'){go(idx+1)}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){go(idx-1)}
    else if(e.key==='Home'){go(0)}
    else if(e.key==='End'){go(n-1)}
  });

  // trackpad / horizontal wheel
  var wl=0;
  deck.addEventListener('wheel',function(e){
    if(lbOpen)return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>25){
      e.preventDefault();
      var t=Date.now();
      if(t-wl>750){wl=t;go(idx+(e.deltaX>0?1:-1));}
    }
  },{passive:false});

  // swipe / drag with finger-follow
  var sx=0,sy=0,st=0,dx=0,lock='',down=false,dragged=false,pid=null;
  deck.addEventListener('pointerdown',function(e){
    if(lbOpen||(e.pointerType==='mouse'&&e.button!==0))return;
    if(e.target.closest('.bar,.top,.lb'))return;
    down=true;lock='';dx=0;sx=e.clientX;sy=e.clientY;st=Date.now();pid=e.pointerId;
  });
  deck.addEventListener('pointermove',function(e){
    if(!down||e.pointerId!==pid)return;
    var mx=e.clientX-sx,my=e.clientY-sy;
    if(!lock){
      if(Math.abs(mx)>9&&Math.abs(mx)>Math.abs(my)*1.2){
        lock='x';
        try{deck.setPointerCapture(pid)}catch(err){}
        track.style.transition='none';deck.classList.add('dragging');
      }else if(Math.abs(my)>9){lock='y';down=false;return;}
      else return;
    }
    dx=mx;
    var edge=(idx===0&&dx>0)||(idx===n-1&&dx<0);
    var d=edge?dx*0.25:dx;
    track.style.transform='translateX(calc('+(-idx*100)+'% + '+d+'px))';
  });
  function end(e){
    if(!down||(e&&e.pointerId!==pid))return;
    down=false;deck.classList.remove('dragging');
    if(lock==='x'){
      dragged=true;setTimeout(function(){dragged=false},60);
      var w=deck.clientWidth,v=Math.abs(dx)/Math.max(1,Date.now()-st);
      if(Math.abs(dx)>w*0.16||v>0.5){go(idx+(dx<0?1:-1))}else{go(idx)}
    }
    lock='';dx=0;
  }
  deck.addEventListener('pointerup',end);
  deck.addEventListener('pointercancel',function(){if(down&&lock==='x'){go(idx)}down=false;lock='';deck.classList.remove('dragging')});
  deck.addEventListener('dragstart',function(e){e.preventDefault()});
  deck.addEventListener('click',function(e){if(dragged){e.preventDefault();e.stopPropagation();}},true);

  // theme
  var tg=document.getElementById('tg');
  tg.addEventListener('click',function(){
    var cl=doc.getAttribute('data-theme')==='light';
    var nx=cl?'dark':'light';doc.setAttribute('data-theme',nx);
    try{localStorage.setItem('theme',nx)}catch(e){}
  });

  // lightbox
  var lb=document.getElementById('lb'),im=lb.querySelector('img'),cap=lb.querySelector('.cap');
  var items=[].slice.call(document.querySelectorAll('[data-full]')),li=0;
  function show(i){
    li=(i+items.length)%items.length;
    var el=items[li];
    im.src=el.getAttribute('data-full');
    var c=el.getAttribute('data-cap')||'';im.alt=c;cap.textContent=c;
    lb.classList.add('open');lbOpen=true;
  }
  function close(){lb.classList.remove('open');lbOpen=false}
  items.forEach(function(el,i){el.addEventListener('click',function(){show(i)})});
  lb.querySelector('.x').addEventListener('click',close);
  lb.querySelector('.pv').addEventListener('click',function(e){e.stopPropagation();show(li-1)});
  lb.querySelector('.nx').addEventListener('click',function(e){e.stopPropagation();show(li+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  document.addEventListener('keydown',function(e){
    if(!lbOpen)return;
    if(e.key==='Escape')close();
    if(e.key==='ArrowLeft')show(li-1);
    if(e.key==='ArrowRight')show(li+1);
  });

  // init
  var h=parseInt((location.hash||'').replace('#',''),10);
  go(isNaN(h)?0:h-1,true);
  window.addEventListener('hashchange',function(){
    var v=parseInt((location.hash||'').replace('#',''),10);
    if(!isNaN(v)&&v-1!==idx)go(v-1);
  });
})();
