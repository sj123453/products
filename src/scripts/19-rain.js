/* rain in Rest mode (from the iPhone Weather app): drops fall behind the cards and splash on their top edges. Off for reduced motion, other modes and hidden tabs. */
(()=>{const d=document.documentElement,cv=document.createElement('canvas'),g=cv.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)');if(!g)return;
 cv.className='rain';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
 let W=0,H=0,R=1,drops=[],bits=[],beads=[],tops=[],raf=0,last=0,tq=0;
 const size=()=>{R=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*R;cv.height=H*R;const n=Math.round(Math.min(90,W/9));while(drops.length<n)drops.push(seed(1));drops.length=n};
 const seed=any=>({x:Math.random()*(W+60)-30,y:any?Math.random()*H:-20-Math.random()*H*.4,v:620+Math.random()*420,l:10+Math.random()*14,a:.16+Math.random()*.26});
 const scan=()=>{tops=[...document.querySelectorAll('#main .card,#main .qt')].map(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<H?[r.left+6,r.right-6,r.top]:null}).filter(Boolean)};
 const hit=(x,y0,y1)=>{for(const t of tops)if(x>t[0]&&x<t[1]&&y0<t[2]&&y1>=t[2])return t[2];return null};
 const splash=(x,y)=>{const n=1+(Math.random()*3|0);for(let i=0;i<n;i++)bits.push({x,y,vx:(Math.random()-.5)*140,vy:-50-Math.random()*120,t:0,L:.25+Math.random()*.15});if(beads.length<18&&Math.random()<.35)beads.push({x,y,t:0,L:.5+Math.random()*.7,r:.8+Math.random()*.8})};
 const frame=now=>{raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(now-tq>120){scan();tq=now}
  g.setTransform(R,0,0,R,0,0);g.clearRect(0,0,W,H);g.lineCap='round';g.lineWidth=1;
  for(const p of drops){const y0=p.y;p.y+=p.v*dt;p.x-=p.v*dt*.06;const ty=hit(p.x,y0,p.y);if(ty!=null){splash(p.x,ty);Object.assign(p,seed(0));continue}if(p.y-p.l>H||p.x<-30)Object.assign(p,seed(0));
   g.strokeStyle=`rgba(196,206,255,${p.a})`;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+p.l*.06,p.y-p.l);g.stroke()}
  g.fillStyle='rgb(210,218,255)';
  bits=bits.filter(b=>(b.t+=dt)<b.L);for(const b of bits){b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;g.globalAlpha=.45*(1-b.t/b.L);g.beginPath();g.arc(b.x,b.y,.9,0,7);g.fill()}
  beads=beads.filter(b=>(b.t+=dt)<b.L);for(const b of beads){g.globalAlpha=.4*(1-b.t/b.L);g.beginPath();g.ellipse(b.x,b.y-.6,b.r*1.6,b.r,0,0,7);g.fill()}
  g.globalAlpha=1};
 const sync=()=>{const on=d.dataset.mode==='rest'&&!RM.matches&&!document.hidden;d.toggleAttribute('data-rain',on);if(on&&!raf){size();scan();last=performance.now();raf=requestAnimationFrame(frame)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0;g.clearRect(0,0,cv.width,cv.height);bits=[];beads=[]}};
 new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['data-mode']});
 document.addEventListener('visibilitychange',sync);RM.addEventListener&&RM.addEventListener('change',sync);addEventListener('resize',()=>{if(raf)size()});setTimeout(sync,0)})();
