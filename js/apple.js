(function(){
  var nav=document.getElementById('nav'),app=document.getElementById('app');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // нижняя панель вкладок: копия главного меню
  var bar=document.createElement('div');bar.className='tabbar';bar.setAttribute('role','navigation');
  var links=[].slice.call(nav.querySelectorAll('a'));
  var copies=links.map(function(a){var c=document.createElement('a');c.href=a.getAttribute('href');bar.appendChild(c);return c});
  function copy(){links.forEach(function(a,i){var c=copies[i],t=a.textContent.trim();
    if(c.dataset.t!==t){c.dataset.t=t;c.textContent=t}
    if(a.getAttribute('aria-current')){if(!c.getAttribute('aria-current'))c.setAttribute('aria-current','page')}else c.removeAttribute('aria-current')})}
  copy();document.body.appendChild(bar);
  // повторное нажатие на открытую вкладку поднимает страницу наверх, как на айфоне
  bar.addEventListener('click',function(e){var a=e.target.closest('a');
    if(a&&a.getAttribute('href')===(location.hash||'#/'))window.scrollTo({top:0,behavior:still?'auto':'smooth'})});
  new MutationObserver(copy).observe(nav,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-current']});
  var mq=window.matchMedia('all');
  function sync(){var g=window.LiquidGlass&&window.LiquidGlass.glass;if(!g)return;
    if(mq.matches){if(!g.get(bar))g(bar,{type:'tabs'})}else if(g.get(bar))g.remove(bar)}
  sync();if(mq.addEventListener)mq.addEventListener('change',sync);else mq.addListener(sync);

  // мягкий переход между страницами
  window.addEventListener('hashchange',function(){
    if(!still&&app.animate)app.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:550,easing:'cubic-bezier(.22,1,.36,1)'});
  });

  // свет под пальцем
  var lit;
  document.addEventListener('pointerdown',function(e){
    var el=e.target.closest&&e.target.closest('.btn,.chip,.lang');if(!el)return;
    var r=el.getBoundingClientRect();el.style.setProperty('--px',e.clientX-r.left+'px');el.style.setProperty('--py',e.clientY-r.top+'px');
    lit=el;el.classList.add('lit');
  },{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){if(lit)lit.classList.remove('lit')},{passive:true})});
})();

(function(){
  var burger=document.getElementById('burger');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease='cubic-bezier(.3,1.25,.4,1)';
  var T=window.I18N.t;
  if(!burger)return;

  // три полоски: стеклянное меню категорий, кнопка сама превращается в него
  var more;
  function build(){
    var G=window.LiquidGlass&&window.LiquidGlass.glass;
    if(!G||!window.catList)return;
    if(more){if(G.get(more))G.remove(more);more.remove()}
    var cur=new URLSearchParams(location.hash.split('?')[1]||'').get('cat')||'';
    var cat=/^#\/catalog/.test(location.hash);
    more=document.createElement('div');more.className='more';
    more.innerHTML='<button type="button" class="more-btn" aria-label="'+T('Категории')+'">'+burger.innerHTML+'</button><div>'+
      [['',T('Все')]].concat(window.catList()).map(function(c){
        return '<a href="#/catalog'+(c[0]?'?cat='+c[0]:'')+'"'+(cat&&c[0]===cur?' aria-current="page"':'')+'>'+c[1]+'</a>'}).join('')+'</div>';
    burger.parentNode.insertBefore(more,burger.nextSibling);
    G(more,{type:'menu'});
    document.documentElement.classList.add('has-more');
  }
  // app.js подгружается позже: ждём список категорий; при смене страницы или языка собираем заново
  var view=document.getElementById('app'),ready=new MutationObserver(function(){if(window.catList){ready.disconnect();build()}});
  ready.observe(view,{childList:true});
  window.addEventListener('hashchange',function(){setTimeout(build,450)});
  new MutationObserver(function(){setTimeout(build,0)}).observe(document.getElementById('nav'),{subtree:true,childList:true,characterData:true});

  // категории в каталоге появляются по очереди
  function chips(){if(still||!/^#\/catalog/.test(location.hash))return;
    [].forEach.call(document.querySelectorAll('#chips .chip,#subchips .chip'),function(c,i){
      if(c.animate)c.animate([{opacity:0,transform:'translateY(16px) scale(.75)'},{opacity:1,transform:'none'}],{duration:600,delay:80+i*60,easing:ease,fill:'backwards'})});
  }
  window.addEventListener('hashchange',chips);
  var app=document.getElementById('app'),first=new MutationObserver(function(){if(app.firstChild){first.disconnect();chips()}});first.observe(app,{childList:true});
  // выбранная категория слегка «подпрыгивает»
  document.addEventListener('click',function(e){
    var c=e.target.closest&&e.target.closest('#chips [data-c],#subchips [data-c]');if(!c||still)return;
    var k=c.getAttribute('data-c');
    setTimeout(function(){var n=document.querySelector('.chip.on[data-c="'+k+'"]');if(n&&n.animate)n.animate([{transform:'scale(.85)'},{transform:'none'}],{duration:550,easing:ease})},0);
  });
})();
