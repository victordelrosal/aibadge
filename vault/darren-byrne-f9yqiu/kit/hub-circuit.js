/* nci/hub-template: hub-circuit.js, the animated circuit ground (verbatim from bdaib-hub). Adds the canvas if the hub's
   .circuitbg container has none. Load with <script src="/kit/hub-circuit.js" defer></script>. */
(()=>{const bg=document.querySelector('.circuitbg');if(bg&&!document.getElementById('hub-circuit')){const c=document.createElement('canvas');c.id='hub-circuit';bg.appendChild(c);}})();
/* Circuit ground, ported verbatim from the Week 1 deck (s20 maturing
   technologies). Only the canvas target and the fit are changed: the deck
   draws into a fixed 1600x900 sheet, the Hub fits the viewport. */
(()=>{
'use strict';
const canvas=document.getElementById('hub-circuit');
if(!canvas)return;
const back=document.createElement('canvas');
back.className='circuit-static';back.setAttribute('aria-hidden','true');canvas.before(back);
let ctx=canvas.getContext('2d');const front=ctx,base=back.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const settings={speed:0.065,pulses:12};
let w=0,h=0,dpr=1,paths=[],time=0,last=0,raf=0,paused=reduced.matches;
let seed=91226;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function path(points,weight=1){let total=0;const segments=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,length,start:total});total+=length;}paths.push({points,segments,total,weight,phase:random(),speed:.65+random()*.8});}
function build(){seed=91226;paths=[];
for(let i=0;i<32;i++){
const y=-420+i*48,x=250+(i%8)*95;
path([[-180,y+470],[x,y+470],[x+210,y+260],[x+680,y+260],[x+850,y+90],[2140,y+90]],i%5===0?1.5:.8);
}
for(let i=0;i<18;i++){
const x=-150+i*126,y=780+(i%4)*58;
path([[x,1220],[x,y],[x+160,y-160],[x+160,y-410],[x+390,y-640],[x+390,-180]],i%4===0?1.2:.65);
}
}
function point(p,d){d=Math.max(0,Math.min(p.total,d));for(const s of p.segments){if(d<=s.start+s.length){const u=(d-s.start)/s.length;return [s.a[0]+(s.b[0]-s.a[0])*u,s.a[1]+(s.b[1]-s.a[1])*u];}}return p.points[p.points.length-1];}
function line(p){ctx.beginPath();p.points.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.stroke();}
function transform(){const scale=Math.max(w/1920,h/1080);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate((w-1920*scale)/2,(h-1080*scale)/2);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';}
function cache(){back.width=canvas.width;back.height=canvas.height;ctx=base;transform();
ctx.fillStyle='rgba(93,147,255,.11)';for(let x=34;x<1920;x+=42)for(let y=28;y<1080;y+=42){{ctx.beginPath();ctx.arc(x,y,.8,0,Math.PI*2);ctx.fill();}}
paths.forEach((p,i)=>{
ctx.strokeStyle=i%5===0?'rgba(66,143,255,.32)':'rgba(68,121,237,.17)';ctx.lineWidth=p.weight;line(p);
const end=p.points[p.points.length-1];ctx.beginPath();ctx.arc(...end,i%5===0?4.5:2.7,0,Math.PI*2);ctx.fillStyle='#0b2566';ctx.fill();ctx.strokeStyle='rgba(73,155,255,.5)';ctx.lineWidth=1;ctx.stroke();
if(i%6===0){const v=p.points[2];ctx.fillStyle='rgba(79,154,255,.65)';ctx.fillRect(v[0]-2,v[1]-2,4,4);}
});
ctx=front;}
function draw(){
ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);transform();
ctx.globalCompositeOperation='lighter';
for(let i=0;i<settings.pulses;i++){
const p=paths[(i*7)%paths.length];const cycle=p.total+380;const head=(time*settings.speed*p.speed+p.phase*cycle)%cycle;const tail=130;
if(head>p.total+tail)continue;
for(let j=0;j<8;j++){
const a=head-tail+j*tail/8,b=a+tail/8;
if(a<0||b>p.total)continue;
const alpha=(j/8)**2*.85;ctx.beginPath();ctx.moveTo(...point(p,a));ctx.lineTo(...point(p,b));ctx.strokeStyle=`rgba(42,146,255,${alpha})`;ctx.lineWidth=2.1;ctx.shadowBlur=0;ctx.shadowColor='#147cff';ctx.stroke();
}
if(head<=p.total){const v=point(p,head);const glow=ctx.createRadialGradient(...v,0,...v,16);glow.addColorStop(0,'rgba(69,173,255,.42)');glow.addColorStop(1,'rgba(23,104,255,0)');ctx.shadowBlur=0;ctx.fillStyle=glow;ctx.beginPath();ctx.arc(...v,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a9e2ff';ctx.beginPath();ctx.arc(...v,1.8,0,Math.PI*2);ctx.fill();}
}
ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';
}
function tick(now){raf=0;if(!last)last=now;if(now-last>=1000/24){time+=Math.min(now-last,100);last=now;draw();}if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
function sync(){cancelAnimationFrame(raf);raf=0;last=0;draw();if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
let fit=0;
function resize(){
  w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  cache();draw();
}
addEventListener('resize',()=>{clearTimeout(fit);fit=setTimeout(resize,160)});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',e=>{paused=e.matches;sync();});
build();resize();sync();
})();
