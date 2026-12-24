(function(){
  var root=document.documentElement,btn=document.getElementById('mode'),wall=document.getElementById('wall');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function apply(bright){
    if(bright)root.setAttribute('data-mode','bright');else root.removeAttribute('data-mode');
    wall.src='assets/img/wall'+(bright?'':'-night')+'.svg';
    btn.setAttribute('aria-pressed',String(bright));
  }
  apply(root.getAttribute('data-mode')==='bright');
  btn.addEventListener('click',function(){
    var bright=root.getAttribute('data-mode')!=='bright',r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    try{localStorage.setItem('sz_mode',bright?'bright':'night')}catch(e){}
    apply(bright);
    if(still||!document.body.animate)return;
    // волна света от кнопки. View Transition убран: на Android из-за него прыгала шапка
    var w=document.createElement('div');w.className='wave';w.style.left=x+'px';w.style.top=y+'px';
    document.body.appendChild(w);setTimeout(function(){w.remove()},800);
  });
  // стекло Liquid Glass на верхней капсуле
  var G=window.LiquidGlass&&window.LiquidGlass.glass;
  if(G)G(document.getElementById('hdr'));
  // волна от пальца
  document.addEventListener('pointerdown',function(e){
    var t=!still&&e.target.closest&&e.target.closest('.btn,.chip,.app,.card');if(!t)return;
    var el=t.matches('.app')?t.querySelector('i'):t.matches('.card')?t.querySelector('.ph'):t;
    var r=el.getBoundingClientRect(),s=document.createElement('span');s.className='rip';
    s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';
    el.appendChild(s);setTimeout(function(){s.remove()},750);
  },{passive:true});
})();

// тумблер языка как на айфоне: пружина и стеклянный бегунок (по образцу toggle.html)
(function(){
  var el=document.getElementById('lang');if(!el)return;
  var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function spring(x,force,soft){return {x:x,to:x,v:0,force:force,brake:2*soft*Math.sqrt(force)}}
  function checked(){return el.getAttribute('aria-checked')==='true'?1:0}
  var go=spring(checked(),380,.8),grow=spring(0,700,.8),live=false,last=0,finger=null,skip=0;
  function paint(){
    var stretch=Math.min(.18,Math.abs(go.v)*.03);
    el.style.setProperty('--at',go.x);
    el.style.setProperty('--sx',1+grow.x*.18+stretch);
    el.style.setProperty('--sy',1+grow.x*.3-stretch);
    el.style.setProperty('--clear',Math.max(0,Math.min(1,grow.x)));
  }
  function tick(now){
    var dt=Math.min(.05,(now-last)/1000)/4,rest=!finger;last=now;
    if(!finger&&Math.abs(go.to-go.x)<.3)grow.to=0;
    [go,grow].forEach(function(s){
      for(var i=0;i<4;i++){s.v+=(s.to-s.x)*s.force*dt;s.x+=s.v*dt;s.v-=s.v*s.brake*dt}
      if(calm||Math.abs(s.to-s.x)+Math.abs(s.v)/60<.002){s.x=s.to;s.v=0}else rest=false;
    });
    paint();
    if(rest)live=false;else requestAnimationFrame(tick);
  }
  function wake(){if(!live){live=true;last=performance.now();requestAnimationFrame(tick)}}
  el.addEventListener('pointerdown',function(e){finger={x:e.clientX,from:go.x,moved:false};grow.to=1;el.setPointerCapture(e.pointerId);wake()});
  el.addEventListener('pointermove',function(e){
    if(!finger)return;var d=e.clientX-finger.x;
    if(Math.abs(d)>4)finger.moved=true;
    if(finger.moved){go.to=Math.max(0,Math.min(1,finger.from+d/(el.offsetWidth/2)));wake()}
  });
  function release(){
    if(!finger)return;var moved=finger.moved;finger=null;
    if(moved){
      var want=go.x>.5?1:0;go.to=checked();
      if(want!==checked())el.click();else go.to=want;
      skip=performance.now();
    }
    wake();
  }
  el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);
  // щелчок после перетаскивания уже посчитан
  el.addEventListener('click',function(e){if(e.isTrusted&&performance.now()-skip<300)e.stopImmediatePropagation()},true);
  if(el.onclick){var act=el.onclick;el.onclick=function(e){if(e.isTrusted&&performance.now()-skip<300)return;act.call(el,e)}}
  new MutationObserver(function(){go.to=checked();grow.to=1;wake();navigator.vibrate&&navigator.vibrate(9)}).observe(el,{attributes:true,attributeFilter:['aria-checked']});
  go.x=go.to=checked();paint();
})();
