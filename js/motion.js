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
