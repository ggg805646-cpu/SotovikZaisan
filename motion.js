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
    if(still||!document.startViewTransition)return apply(bright);
    // новый режим расходится кругом от кнопки
    document.startViewTransition(function(){apply(bright)}).ready.then(function(){
      root.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle(150vmax at '+x+'px '+y+'px)']},{duration:700,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'});
    });
  });
  // волна от пальца
  document.addEventListener('pointerdown',function(e){
    var t=!still&&e.target.closest&&e.target.closest('.btn,.chip,.app,.card');if(!t)return;
    var el=t.matches('.app')?t.querySelector('i'):t.matches('.card')?t.querySelector('.ph'):t;
    var r=el.getBoundingClientRect(),s=document.createElement('span');s.className='rip';
    s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';
    el.appendChild(s);setTimeout(function(){s.remove()},750);
  },{passive:true});
})();
