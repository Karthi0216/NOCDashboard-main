
(function(){
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function spark(v){var w=100,h=28,mx=Math.max.apply(null,v)||1,mn=Math.min.apply(null,v),r=(mx-mn)||1;
 var p=v.map(function(y,i){return(i/(v.length-1)*w).toFixed(1)+','+(h-2-(y-mn)/r*(h-6)).toFixed(1)});
 return '<svg class="od-spark" viewBox="0 0 100 28" preserveAspectRatio="none"><path class="a" d="M0,28 L'+p.join(' L')+' L100,28Z"/><path class="l" d="M'+p.join(' L')+'"/></svg>'}
function gauge(p,label,c1,c2,id,txt){var v=Math.max(0,Math.min(100,p)),L=163.4;
 return '<div class="od-g"><svg viewBox="0 0 124 70"><defs><linearGradient id="odgg'+id+'" x1="0" x2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs><path class="gt" d="M10 64A52 52 0 0 1 114 64"/><path class="gv" d="M10 64A52 52 0 0 1 114 64" stroke="url(#odgg'+id+')" style="stroke-dasharray:'+(L*v/100).toFixed(1)+' 164"/></svg><b>'+(txt||Math.round(p)+'%')+'</b><span>'+label+'</span></div>'}
function countUp(el){if(reduce)return;var m=/^([\d,]*\.?\d+)(.*)$/.exec(el.textContent.trim());if(!m)return;
 var end=parseFloat(m[1].replace(/,/g,'')),dec=(m[1].split('.')[1]||'').length,suf=m[2],t0=performance.now();
 (function f(t){var k=Math.min(1,(t-t0)/700),e=1-Math.pow(1-k,3),x=end*e;
  el.textContent=x.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;if(k<1)requestAnimationFrame(f)})(t0)}
window.__odHook=function(E,o,avg,peakD,BR){
 var root=document.getElementById('odRoot');if(!root)return;
 var series=o.days.map(function(d){return o.daily[d]||0}),ks=root.querySelectorAll('.od-kpi');
 ks.forEach(function(k){var nv=k.querySelector('.nv');if(nv)countUp(nv)});
 var oh=document.getElementById('odHero');if(oh)oh.remove();
};
var root=document.getElementById('odRoot');if(!root||reduce)return;
root.addEventListener('mousemove',function(ev){var t=ev.target.closest('.od-kpi,.od-p');if(!t)return;
 var r=t.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5,m=t.classList.contains('od-kpi')?12:3;
 t.style.setProperty('--ry',(x*m).toFixed(2)+'deg');t.style.setProperty('--rx',(-y*m).toFixed(2)+'deg');t.style.setProperty('--mx',((x+.5)*100).toFixed(0)+'%');t.style.setProperty('--my',((y+.5)*100).toFixed(0)+'%')});
root.addEventListener('mouseout',function(ev){var t=ev.target.closest('.od-kpi,.od-p');if(t){t.style.setProperty('--rx','0deg');t.style.setProperty('--ry','0deg')}});
})();

