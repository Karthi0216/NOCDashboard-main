/* Mobile stability + performance guard (loaded last). */
(function(){
  'use strict';
  var mq = window.matchMedia ? matchMedia('(max-width:960px)') : {matches:false};
  function isMobile(){ return mq.matches; }

  /* 1. Phones: cable-flow animation on the Network Diagram is the single heaviest thing in the app.
        Start it OFF on phones (user can still switch it on with the Flow button). */
  function initFlow(){
    var ws = document.getElementById('networkWorkspace'), btn = document.getElementById('ndFlowBtn');
    if(!ws || ws.dataset.mobFlowInit) return;
    ws.dataset.mobFlowInit = '1';
    if(isMobile()){
      ws.classList.add('nd-flow-off');
      if(btn) btn.textContent = '⚡ Flow: Off';
    }
  }

  /* 2. Tapping the dark area outside the drawer closes it. */
  function closeNav(){
    var sb = document.getElementById('sidebar'); if(sb) sb.classList.remove('open');
    document.body.classList.remove('nav-open');
    var b = document.getElementById('burgerBtn');
    if(b){ b.setAttribute('aria-expanded','false'); b.setAttribute('aria-label','Open menu'); }
  }
  document.addEventListener('click', function(e){
    var sp = e.target && e.target.closest && e.target.closest('#syncBanner > span');
    if(sp && isMobile()) sp.parentNode.classList.toggle('expanded');
    if(e.target && e.target.id === 'navScrim') closeNav();
  }, true);

  /* 3. Keep --vh correct when the mobile address bar shows/hides (no layout thrash: only on width change). */
  var lw = window.innerWidth;
  function setVh(){ document.documentElement.style.setProperty('--app-vh', (window.innerHeight*0.01)+'px'); }
  setVh();
  window.addEventListener('resize', function(){ if(window.innerWidth !== lw){ lw = window.innerWidth; setVh(); } else { setVh(); } }, {passive:true});

  /* 4. Pause infinite decorative animation while the tab is hidden. */
  document.addEventListener('visibilitychange', function(){
    document.documentElement.classList.toggle('tab-hidden', document.hidden);
  });

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFlow); else initFlow();
  setTimeout(initFlow, 1500);
})();
