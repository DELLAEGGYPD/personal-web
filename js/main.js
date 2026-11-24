document.documentElement.classList.add('js');
(function(){
  var r=document.documentElement;
  try{var t=localStorage.getItem('theme');if(t)r.setAttribute('data-theme',t);}catch(e){}
  var els=document.querySelectorAll('.rv');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});}
  else{
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}})},{threshold:.1});
    els.forEach(function(e){io.observe(e)});
  }
  var b=document.getElementById('tg');
  if(b)b.addEventListener('click',function(){
    var dark=r.getAttribute('data-theme')?r.getAttribute('data-theme')==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;
    var n=dark?'light':'dark';r.setAttribute('data-theme',n);
    try{localStorage.setItem('theme',n);}catch(e){}
  });
  var m=document.getElementById('mn'),nav=document.getElementById('nav');
  if(m&&nav)m.addEventListener('click',function(){var o=nav.classList.toggle('open');m.setAttribute('aria-expanded',o);});

  // sertifikat: filter + lightbox
  var fb=document.querySelectorAll('.fbtn'),cs=document.querySelectorAll('.cert');
  fb.forEach(function(btn){btn.addEventListener('click',function(){
    fb.forEach(function(x){x.classList.remove('on')});btn.classList.add('on');
    var f=btn.getAttribute('data-f');
    cs.forEach(function(c){c.classList.toggle('hide',f!=='all'&&c.getAttribute('data-c')!==f)});
  })});
  var lb=document.getElementById('lb');
  if(lb){
    var im=lb.querySelector('img'),cap=lb.querySelector('.cap'),list=[],idx=0;
    function show(i){idx=(i+list.length)%list.length;im.src=list[idx].src;im.alt=list[idx].cap;cap.textContent=list[idx].cap;lb.classList.add('open');}
    function build(){list=[];document.querySelectorAll('[data-full]').forEach(function(el){
      if(el.classList.contains('hide'))return;
      var o={src:el.getAttribute('data-full'),cap:el.getAttribute('data-cap'),el:el};list.push(o);
    });}
    document.querySelectorAll('[data-full]').forEach(function(el){el.addEventListener('click',function(){
      build();var i=list.findIndex(function(o){return o.el===el});show(i<0?0:i);
    })});
    lb.querySelector('.x').addEventListener('click',function(){lb.classList.remove('open')});
    lb.querySelector('.pv').addEventListener('click',function(e){e.stopPropagation();show(idx-1)});
    lb.querySelector('.nx').addEventListener('click',function(e){e.stopPropagation();show(idx+1)});
    lb.addEventListener('click',function(e){if(e.target===lb)lb.classList.remove('open')});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open'))return;
      if(e.key==='Escape')lb.classList.remove('open');
      if(e.key==='ArrowLeft')show(idx-1);
      if(e.key==='ArrowRight')show(idx+1);
    });
  }
})();
