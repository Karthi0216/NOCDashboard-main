
(function(){
  /* Refined network background: depth-layered nodes joined by fine links, soft glow, data packets,
     blueprint dot grid and a globe arc, all under a gentle vignette. Static parts are cached. */
  var c=document.createElement('canvas');c.id='internetBgCanvas';document.body.insertBefore(c,document.body.firstChild);
  var x=c.getContext('2d'),layer=document.createElement('canvas'),lx=layer.getContext('2d');
  var MOB=window.matchMedia&&matchMedia('(max-width:960px)').matches;var dpr=MOB?1:Math.min(window.devicePixelRatio||1,1.5),W=0,H=0,nodes=[],links=[],pk=[],raf=null,last=0,t=0,rt=null,lastLight=null;
  var mx=0,my=0,px=0,py=0,spr=null;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function light(){return document.body.classList.contains('light-theme')}
  function pal(L){return L?
    {line:'30,90,170',dot:'20,90,180',pulse:'0,150,120',glow:'37,99,235',grid:'30,70,140',vig:'214,230,250'}:
    {line:'90,185,255',dot:'140,210,255',pulse:'94,234,212',glow:'56,160,255',grid:'120,190,255',vig:'2,6,14'}}
  function sprite(rgb,size,a){
    var s=document.createElement('canvas');s.width=s.height=size*2;var g=s.getContext('2d');
    var r=g.createRadialGradient(size,size,0,size,size,size);
    r.addColorStop(0,'rgba('+rgb+','+a+')');r.addColorStop(.35,'rgba('+rgb+','+(a*.35)+')');r.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=r;g.fillRect(0,0,size*2,size*2);return s;
  }
  function buildSprites(L){var C=pal(L);spr={node:sprite(C.glow,14,.55),hub:sprite(C.glow,30,.5),pulse:sprite(C.pulse,12,.7)}}

  function drawLayer(L){
    var C=pal(L);lx.clearRect(0,0,W,H);
    // blueprint dot grid, fading toward the edges
    lx.fillStyle='rgba('+C.grid+','+(L?.16:.085)+')';
    for(var gx=24;gx<W;gx+=48)for(var gy=24;gy<H;gy+=48){lx.fillRect(gx,gy,1.2,1.2)}
    // globe arcs, upper right
    lx.strokeStyle='rgba('+C.line+','+(L?.08:.06)+')';lx.lineWidth=1;
    for(var g=1;g<=5;g++){lx.beginPath();lx.ellipse(W*.8,H*.28,g*150,g*66,0,0,6.283);lx.stroke()}
    lx.beginPath();lx.moveTo(W*.8-750,H*.28);lx.lineTo(W*.8+750,H*.28);lx.stroke();
    // soft vignette to keep focus on the content
    var v=lx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.78);
    v.addColorStop(0,'rgba('+C.vig+',0)');v.addColorStop(1,'rgba('+C.vig+','+(L?.35:.55)+')');
    lx.fillStyle=v;lx.fillRect(0,0,W,H);
  }

  function build(){
    W=innerWidth;H=innerHeight;
    [c,layer].forEach(function(k){k.width=Math.round(W*dpr);k.height=Math.round(H*dpr)});
    x.setTransform(dpr,0,0,dpr,0,0);lx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.max(26,Math.min(58,Math.round(W*H/38000)));if(MOB)n=Math.min(n,16);nodes=[];pk=[];
    for(var i=0;i<n;i++){
      var z=.35+Math.random()*.65;   // depth: small = far and dim, large = near and bright
      nodes.push({x:Math.random()*W,y:Math.random()*H,z:z,vx:(Math.random()-.5)*.22*z,vy:(Math.random()-.5)*.22*z,
        r:.8+z*1.7,hub:z>.86&&Math.random()<.55,ph:Math.random()*6.283});
    }
    var L=light();buildSprites(L);drawLayer(L);lastLight=L;
    if(reduce)frame(performance.now()+100);
  }

  function frame(ts){
    if(!reduce)raf=requestAnimationFrame(frame);
    if(ts-last<(MOB?50:33))return;
    if(document.body.classList.contains('nav-open'))return;
    // PERF: the animated background repaints the whole screen ~30x/sec. Keep it only on Home;
    // on data pages (Host Usage, Application Usage, Dashboard...) it stays as a still frame so they don't hang.
    var __av=document.querySelector('.view.active');
    if(__av&&__av.id!=='view-home'){last=ts;return}
    var dt=Math.min(.1,(ts-last)/1000||.033);last=ts;
    if(!W)return;
    var L=light();if(L!==lastLight){buildSprites(L);drawLayer(L);lastLight=L}
    var C=pal(L),D=Math.min(190,Math.max(135,W/9));t+=dt;
    px+=(mx-px)*.04;py+=(my-py)*.04;   // eased parallax toward the pointer
    x.clearRect(0,0,W,H);x.drawImage(layer,0,0,W,H);
    var i,j,a,b,d,dx,dy,al;
    for(i=0;i<nodes.length;i++){a=nodes[i];
      if(!reduce){a.x+=a.vx;a.y+=a.vy;if(a.x<-20)a.x=W+20;else if(a.x>W+20)a.x=-20;if(a.y<-20)a.y=H+20;else if(a.y>H+20)a.y=-20}
      a.sx=a.x+px*a.z*14;a.sy=a.y+py*a.z*14;
    }
    links.length=0;
    x.lineWidth=1;
    for(i=0;i<nodes.length;i++){a=nodes[i];
      for(j=i+1;j<nodes.length;j++){b=nodes[j];dx=a.sx-b.sx;dy=a.sy-b.sy;d=dx*dx+dy*dy;
        if(d<D*D){d=Math.sqrt(d);al=Math.pow(1-d/D,1.3)*.34*Math.min(a.z,b.z)*1.15;
          x.strokeStyle='rgba('+C.line+','+al+')';x.beginPath();x.moveTo(a.sx,a.sy);x.lineTo(b.sx,b.sy);x.stroke();
          if(a.z>.55&&b.z>.55)links.push([a,b]);}
      }
    }
    // nodes with soft glow; hubs get a slowly turning dashed ring
    for(i=0;i<nodes.length;i++){a=nodes[i];
      var s=a.hub?spr.hub:spr.node,gs=a.hub?60:28;
      x.globalAlpha=.55+.45*Math.sin(t*1.1+a.ph)*.5+.2;x.drawImage(s,a.sx-gs/2,a.sy-gs/2,gs,gs);x.globalAlpha=1;
      x.fillStyle='rgba('+C.dot+','+(.35+a.z*.55)+')';x.beginPath();x.arc(a.sx,a.sy,a.hub?a.r+1.4:a.r,0,6.283);x.fill();
      if(a.hub){x.strokeStyle='rgba('+C.dot+',.32)';x.lineWidth=1;x.setLineDash([2,5]);x.lineDashOffset=-t*7;
        x.beginPath();x.arc(a.sx,a.sy,a.r+8,0,6.283);x.stroke();x.setLineDash([]);}
    }
    // data packets travelling along links
    if(!reduce&&links.length&&pk.length<22&&Math.random()<.12){var l=links[Math.floor(Math.random()*links.length)];
      pk.push(Math.random()<.5?{a:l[0],b:l[1],t:0,sp:.35+Math.random()*.35}:{a:l[1],b:l[0],t:0,sp:.35+Math.random()*.35})}
    for(i=pk.length-1;i>=0;i--){var p=pk[i];p.t+=p.sp*dt;
      if(p.t>=1){pk.splice(i,1);continue}
      var hx=p.a.sx+(p.b.sx-p.a.sx)*p.t,hy=p.a.sy+(p.b.sy-p.a.sy)*p.t,t0=Math.max(0,p.t-.16),
          tx=p.a.sx+(p.b.sx-p.a.sx)*t0,ty=p.a.sy+(p.b.sy-p.a.sy)*t0,
          f=Math.sin(p.t*Math.PI);
      var gr=x.createLinearGradient(tx,ty,hx,hy);gr.addColorStop(0,'rgba('+C.pulse+',0)');gr.addColorStop(1,'rgba('+C.pulse+','+(.85*f)+')');
      x.strokeStyle=gr;x.lineWidth=1.8;x.beginPath();x.moveTo(tx,ty);x.lineTo(hx,hy);x.stroke();
      x.globalAlpha=f;x.drawImage(spr.pulse,hx-12,hy-12,24,24);x.globalAlpha=1;
      x.fillStyle='rgba('+C.pulse+','+(.95*f)+')';x.beginPath();x.arc(hx,hy,1.9,0,6.283);x.fill();
    }
  }
  build();
  var lastW=innerWidth;addEventListener('resize',function(){if(innerWidth===lastW)return;lastW=innerWidth;clearTimeout(rt);rt=setTimeout(build,180)});
  addEventListener('pointermove',function(e){mx=(e.clientX/W-.5)*2;my=(e.clientY/H-.5)*2},{passive:true});
  document.addEventListener('visibilitychange',function(){if(reduce)return;cancelAnimationFrame(raf);if(!document.hidden)raf=requestAnimationFrame(frame)});
  if(!reduce)raf=requestAnimationFrame(frame);
})();


