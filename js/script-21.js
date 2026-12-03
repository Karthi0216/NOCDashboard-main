
(function(){
  /* Network Diagram: the moment it opens (and whenever 2D/3D is switched) bring the diagram into view
     and size it to the screen, so it never sits half below the fold. */
  var view=document.getElementById('view-networkdiagram'),ws=document.getElementById('networkWorkspace');
  if(!view||!ws)return;
  var tmr=0;
  function inset(){var a=document.getElementById('sidebar'),t=a?a.getBoundingClientRect().top:0;return Math.max(8,Math.min(80,t+8))}
  function sizeIt(){
    var card=ws.parentElement;if(!card||!view.classList.contains('active'))return false;
    var top=inset(),vh=window.innerHeight,hdr=ws.getBoundingClientRect().top-card.getBoundingClientRect().top;
    if(!ws.clientWidth)return false;
    if(hdr<0||hdr>200)hdr=60;
    var h=Math.max(380,Math.round(vh-top-hdr-16));
    ws.style.setProperty('height',h+'px','important');
    ws.style.setProperty('min-height',h+'px','important');
    return card;
  }
  function bringIntoView(smooth){
    var card=sizeIt();if(!card)return;
    var sc=document.scrollingElement||document.body,host=document.body;
    var y=card.getBoundingClientRect().top-inset();
    var el=(host.scrollHeight>host.clientHeight+2)?host:sc;
    el.scrollTo({top:el.scrollTop+y,behavior:smooth?'smooth':'auto'});
  }
  function run(smooth,tries){
    clearTimeout(tmr);
    tmr=setTimeout(function(){
      if(!view.classList.contains('active'))return;
      if(!ws.clientWidth&&(tries||0)<8){run(smooth,(tries||0)+1);return}
      bringIntoView(smooth);
    },(tries?120:90));
  }
  new MutationObserver(function(){if(view.classList.contains('active'))run(false,0)}).observe(view,{attributes:true,attributeFilter:['class']});
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('.network-view-switch button'))run(true,0);
  },true);
  var rz=0;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(sizeIt,150)});
  if(view.classList.contains('active'))run(false,0);
})();

