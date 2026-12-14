(function(){
  // mobile menu
  var head=document.querySelector('header.site'),btn=head&&head.querySelector('.menu');
  if(btn)btn.addEventListener('click',function(){var o=head.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Close':'Menu';});

  // gentle reveal on scroll; anything not yet revealed shows after 2.5s regardless
  var els=[].slice.call(document.querySelectorAll('.reveal'));
  function show(e){e.classList.add('in');}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){io.observe(e);});
  } else els.forEach(show);
  setTimeout(function(){els.forEach(function(e){var r=e.getBoundingClientRect();if(r.top<innerHeight)show(e);});},2500);

  // lightbox for photos
  var lb=document.createElement('dialog');lb.className='lb';lb.innerHTML='<img alt=""><p></p>';document.body.appendChild(lb);
  if(lb.showModal){
    window.openLightbox=function(f){
      var img=f.querySelector('img'),cap=f.querySelector('figcaption');
      lb.querySelector('img').src=img.currentSrc||img.src;lb.querySelector('img').alt=img.alt;
      lb.querySelector('p').textContent=cap?cap.textContent:'';lb.showModal();
    };
    document.querySelectorAll('.ph').forEach(function(f){f.addEventListener('click',function(){window.openLightbox(f);});});
    lb.addEventListener('click',function(){lb.close();});
  }
})();
