/* World map: countries Husam lived in, visited, or passed through by air. Data: window.WORLD (shapes), window.COUNTRIES (content). */
(function(){
  var W=window.WORLD,D=window.COUNTRIES;if(!W||!D)return;
  var NS='http://www.w3.org/2000/svg';
  var CAT={L:{c:'#2F69A8',label:'Lived in',one:'Lived here'},V:{c:'#E9C46A',label:'Visited',one:'Visited'},A:{c:'#E07B2E',label:'Airport connections',one:'Airport connection'}};
  var ORDER=['L','V','A'];
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  document.querySelectorAll('.worldmap').forEach(function(root){
    var mini=root.hasAttribute('data-mini');
    var svg=root.querySelector('svg.wm');svg.setAttribute('viewBox','0 0 '+W.w+' '+W.h);
    var byShape={},byCode={};
    D.forEach(function(e){byCode[e.code]=e;(e.shapes||[]).forEach(function(s){if(!byShape[s])byShape[s]=e;});});
    var gLand=el('g',{'class':'wm-land'},svg),gHit=el('g',{'class':'wm-hits'},svg),gPads=el('g',{'class':'wm-pads'},svg),gPts=el('g',{'class':'wm-pts'},svg);
    var nodes={};
    Object.keys(W.shapes).forEach(function(code){
      var e=byShape[code];
      var p=el('path',{d:W.shapes[code],fill:e?CAT[e.cat].c:'#DDD8CE'},e?gHit:gLand);
      if(e){p.setAttribute('class','hit');p.dataset.code=e.code;(nodes[e.code]=nodes[e.code]||[]).push(p);}
    });
    D.forEach(function(e){
      if(!e.pt||!W.pt[e.pt])return;var xy=W.pt[e.pt];
      // an invisible, larger circle around each dot so small places are easy to tap
      var pad=el('circle',{cx:xy[0],cy:xy[1],r:10,'class':'hit pad'},gPads);pad.dataset.code=e.code;
      var c=el('circle',{cx:xy[0],cy:xy[1],r:3.4,fill:CAT[e.cat].c,'class':'hit pt'},gPts);
      c.dataset.code=e.code;(nodes[e.code]=nodes[e.code]||[]).push(c);
    });
    // keep dots a readable size on screen: they grow when the map is drawn small (phones)
    function sizeDots(){
      var k=svg.getBoundingClientRect().width/W.w;if(!k)return;
      var r=Math.min(8,Math.max(3.4,3.2/k)),pr=Math.min(18,Math.max(r+3,11/k));
      gPts.querySelectorAll('circle').forEach(function(c){c.setAttribute('r',r);});
      gPads.querySelectorAll('circle').forEach(function(c){c.setAttribute('r',pr);});
    }
    sizeDots();addEventListener('resize',sizeDots);
    // on phones the full map is wider than the screen: start centred on the Middle East
    var stage=root.querySelector('.wm-stage');
    if(!mini&&stage.scrollWidth>stage.clientWidth+4&&W.pt.PSX){var kk=svg.getBoundingClientRect().width/W.w;stage.scrollLeft=W.pt.PSX[0]*kk-stage.clientWidth/2;}

    // tooltip
    var tip=document.createElement('div');tip.className='wm-tip';root.querySelector('.wm-stage').appendChild(tip);
    svg.addEventListener('mousemove',function(ev){
      var t=ev.target.closest('.hit');if(!t){tip.style.opacity=0;return;}
      var e=byCode[t.dataset.code],r=root.querySelector('.wm-stage').getBoundingClientRect();
      tip.innerHTML='<b>'+esc(e.name)+'</b><span style="--c:'+CAT[e.cat].c+'">'+CAT[e.cat].one+'</span>';
      tip.style.left=(ev.clientX-r.left+this.parentNode.scrollLeft)+'px';tip.style.top=(ev.clientY-r.top)+'px';tip.style.opacity=1;
    });
    svg.addEventListener('mouseleave',function(){tip.style.opacity=0;});

    var current=null,panel=root.querySelector('.wm-panel');
    function mark(code,on){(nodes[code]||[]).forEach(function(n){n.classList.toggle('sel',on);if(on)n.parentNode.appendChild(n);});
      root.querySelectorAll('.wm-chip[data-code="'+code+'"]').forEach(function(c){c.classList.toggle('sel',on);c.setAttribute('aria-pressed',on);});}
    function select(code,scroll){
      var e=byCode[code];if(!e)return;
      if(mini){location.href='countries.html?c='+encodeURIComponent(code)+'#world';return;}
      if(current)mark(current,false);current=code;mark(code,true);
      panel.innerHTML=render(e);
      panel.querySelectorAll('.ph').forEach(function(f){f.addEventListener('click',function(){if(window.openLightbox)window.openLightbox(f);});});
      if(scroll&&innerWidth<980)panel.scrollIntoView({behavior:'smooth',block:'start'});
    }
    // tap areas around small places overlap (Palestine, Lebanon, Cyprus...): pick the dot nearest the finger
    function nearest(ev){
      var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;p=p.matrixTransform(svg.getScreenCTM().inverse());
      var best=null,bd=1e9;D.forEach(function(e){if(!e.pt||!W.pt[e.pt])return;var q=W.pt[e.pt],d=(q[0]-p.x)*(q[0]-p.x)+(q[1]-p.y)*(q[1]-p.y);if(d<bd){bd=d;best=e.code;}});
      return best;
    }
    svg.addEventListener('click',function(ev){var t=ev.target.closest('.hit');if(!t)return;
      select(t.classList.contains('pad')||t.classList.contains('pt')?nearest(ev):t.dataset.code,true);});

    // list of countries, grouped
    var list=root.querySelector('.wm-list');
    if(list){
      list.innerHTML=ORDER.map(function(k){var g=D.filter(function(e){return e.cat===k;});
        return '<div class="wm-group"><h4><i style="background:'+CAT[k].c+'"></i>'+CAT[k].label+' <span>'+g.length+'</span></h4><div class="wm-chips">'+
          g.map(function(e){return '<button type="button" class="wm-chip" aria-pressed="false" data-code="'+e.code+'">'+esc(e.name)+'</button>';}).join('')+'</div></div>';}).join('');
      list.addEventListener('click',function(ev){var b=ev.target.closest('.wm-chip');if(b)select(b.dataset.code,true);});
    }
    var counts=root.querySelector('.wm-counts');
    if(counts)counts.innerHTML='<b>'+D.length+'</b> countries'+ORDER.map(function(k){return '<span><i style="background:'+CAT[k].c+'"></i>'+D.filter(function(e){return e.cat===k;}).length+' '+CAT[k].label.toLowerCase()+'</span>';}).join('');

    function section(title,html){return html?'<div class="wm-sec"><h4>'+title+'</h4>'+html+'</div>':'';}
    function render(e){
      var head='<div class="wm-cat" style="--c:'+CAT[e.cat].c+'">'+CAT[e.cat].one+(e.years?' · '+esc(e.years):'')+'</div><h3>'+esc(e.name)+'</h3>'+(e.place?'<p class="wm-place">'+esc(e.place)+'</p>':'');
      var has=e.prof||e.personal||(e.stories&&e.stories.length)||(e.pics&&e.pics.length)||(e.media&&e.media.length);
      if(!has)return head+'<p class="tbc" style="margin-top:18px">Husam will add a short note, stories, pictures and media for '+esc(e.name)+'.</p>';
      var brief=(e.prof?'<p><b>Professional.</b> '+e.prof+'</p>':'')+(e.personal?'<p><b>Personal.</b> '+e.personal+'</p>':'');
      var stories=(e.stories||[]).map(function(s){return '<li><a href="'+s[1]+'">'+esc(s[0])+'</a></li>';}).join('');
      var pics=(e.pics||[]).map(function(p){return '<figure class="ph"><div class="frame"><img src="/images/'+p[0]+'" alt="'+esc(p[1])+'" loading="lazy"></div><figcaption>'+esc(p[1])+'</figcaption></figure>';}).join('');
      var media=(e.media||[]).map(function(m){return '<li><a href="'+m[1]+'" target="_blank" rel="noopener">'+esc(m[0])+'</a></li>';}).join('');
      return head+section('Brief',brief)+section('Stories',stories&&'<ul>'+stories+'</ul>')+section('Pictures',pics&&'<div class="wm-pics">'+pics+'</div>')+section('Media',media&&'<ul>'+media+'</ul>')+
        (e.more?'<a class="wm-more" href="'+e.more+'">Read the full chapter →</a>':'');
    }

    var q=new URLSearchParams(location.search).get('c');
    if(q&&byCode[q]&&!mini)select(q,false);
  });
})();
