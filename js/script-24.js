
(function(){
  if(window.__cableOrbsInit)return;
  const svg=document.getElementById('networkLinksSvg'),ws=document.getElementById('networkWorkspace');
  const __ndView=ws&&ws.closest?ws.closest('.view'):null;
  if(!svg||!ws)return;
  window.__cableOrbsInit=1;
  const NS='http://www.w3.org/2000/svg',KEY='nd_cable_prefs_v1';
  const SPEEDS=[['Slow',1],['Normal',2.4],['Fast',4.5]];      /* base speed: fiber 48 px/s, other 30 px/s */
  const prefs={dots:true,labels:true,speed:0};
  try{Object.assign(prefs,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}};
  let g=null,dotsG=null,labG=null,orbs=[],labels=[];
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
  const isDark=s=>{s=String(s||'').trim().toLowerCase();if(!s)return true;let m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);if(!m)return false;let h=m[1];if(h.length===3)h=h.replace(/./g,'$&$&');const n=parseInt(h,16),r=n>>16,gg=(n>>8)&255,b=n&255;return (0.2126*r+0.7152*gg+0.0722*b)<60};

  function build(){
    if(g&&g.parentNode)g.parentNode.removeChild(g);
    orbs=[];labels=[];
    g=mk('g',{id:'ndCableOrbs','pointer-events':'none'});
    labG=mk('g',{class:'nd-cable-labels'},g);
    dotsG=mk('g',{class:'nd-cable-dots'},g);
    const paths=[...svg.querySelectorAll('path.network-link')];
    paths.forEach(p=>{
      const id=p.dataset.id||'',f=svg.querySelector('.cable-flow[data-wire="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
      if(!p.classList.contains('fiber')){
        if(isDark(p.getAttribute('stroke'))||p.classList.contains('cat6')){p.classList.add('cat6');if(f){f.classList.remove('other');f.classList.add('cat6')}}
      }
      const v=p.style.getPropertyValue('--free-line-color');if(f&&v)f.style.setProperty('--free-line-color',v);
    });
    paths.forEach((p,pi)=>{
      let len=0;try{len=p.getTotalLength()}catch(e){}
      if(!(len>20))return;
      const fib=p.classList.contains('fiber'),c=fib?'#FFD400':'#67e8f9',r=3.4,n=fib?3:2;
      for(let i=0;i<n;i++){
        const o=mk('g',{},dotsG);
        const t2=mk('circle',{r:r*.55,fill:c,opacity:.18},o),t1=mk('circle',{r:r*.75,fill:c,opacity:.38},o);
        const halo=mk('circle',{r:r*2.6,fill:c,opacity:.25},o),head=mk('circle',{r:r,fill:'#fff',stroke:c,'stroke-width':r*.55},o);
        orbs.push({p,t2,t1,halo,head,base:fib?48:30,ph:i/n+((pi*37)%100)/1250,d:i%2?-1:1});
      }
      if(len>70&&!p.classList.contains('free-draw')){
        const txt=fib?'FIBER':'CAT6',w=txt.length*5.6+12,col=fib?'#FFD400':'#a9c7f0';
        const lg=mk('g',{},labG);
        mk('rect',{x:-w/2,y:-7.5,width:w,height:15,rx:7.5,fill:'#0b1626',stroke:col,'stroke-opacity':.7,'stroke-width':1},lg);
        const t=mk('text',{x:0,y:3,'text-anchor':'middle','font-size':8.5,'font-weight':700,'letter-spacing':.6,fill:col,style:'font-family:Inter,system-ui,sans-serif'},lg);t.textContent=txt;
        labels.push({lg,p});
      }
    });
    svg.appendChild(g);
  }
  function tick(t){
    requestAnimationFrame(tick);
    if(document.hidden||!(__ndView?__ndView.classList.contains('active'):ws.offsetParent))return;
    if(!g||!g.parentNode){build();return}
    const off=ws.classList.contains('nd-flow-off');
    dotsG.style.display=(prefs.dots&&!off)?'':'none';
    labG.style.display=prefs.labels?'':'none';
    const lens=new Map(),len=p=>{let L=lens.get(p);if(L===undefined){try{L=p.isConnected?p.getTotalLength():0}catch(e){L=0}lens.set(p,L)}return L};
    if(prefs.labels)labels.forEach(b=>{const L=len(b.p);if(!(L>0))return;const pt=b.p.getPointAtLength(L/2);b.lg.setAttribute('transform','translate('+pt.x.toFixed(1)+' '+pt.y.toFixed(1)+')')});
    if(!(prefs.dots&&!off))return;
    const k=SPEEDS[prefs.speed][1],sec=t/1000;
    orbs.forEach(b=>{
      const L=len(b.p);if(!(L>0))return;
      const at=off=>{let u=(sec*b.base*k/L+b.ph)%1;if(b.d<0)u=1-u;u=u-b.d*off/L;u=((u%1)+1)%1;const q=b.p.getPointAtLength(u*L);return 'translate('+q.x.toFixed(1)+' '+q.y.toFixed(1)+')'};
      const h=at(0);b.head.setAttribute('transform',h);b.halo.setAttribute('transform',h);
      b.t1.setAttribute('transform',at(7));b.t2.setAttribute('transform',at(14));
    });
  }
  /* toolbar buttons next to the existing Flow button */
  function ui(){
    const flow=document.getElementById('ndFlowBtn');if(!flow||document.getElementById('ndDotsBtn'))return;
    const mkb=(id,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='btn small ghost';b.onclick=()=>{fn();save();paint()};return b};
    const bd=mkb('ndDotsBtn',()=>{prefs.dots=!prefs.dots}),bs=mkb('ndSpeedBtn',()=>{prefs.speed=(prefs.speed+1)%SPEEDS.length}),bl=mkb('ndLabelsBtn',()=>{prefs.labels=!prefs.labels});
    flow.after(bd,bs,bl);
    window.__ndCablePaint=paint;
    function paint(){
      bd.textContent='● Dots: '+(prefs.dots?'On':'Off');
      bs.textContent='⏱ Dot speed: '+SPEEDS[prefs.speed][0];bs.style.opacity=prefs.dots?'':'.45';
      bl.textContent='🏷 Labels: '+(prefs.labels?'On':'Off');
    }
    paint();
  }
  ui();
  /* renderLinks() wipes the svg on every redraw -> rebuild when that happens */
  new MutationObserver(()=>{if(!g||!g.parentNode)build()}).observe(svg,{childList:true});
  requestAnimationFrame(tick);
})();

