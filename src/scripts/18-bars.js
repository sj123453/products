/* bars: scrolling down slides the top bar away, scrolling up slides the tab bar away; near the top of a page both show */
(()=>{const d=document.documentElement;let y0=0,f=0;const set=(t,b)=>{d.toggleAttribute('data-hidetop',t);d.toggleAttribute('data-hidebot',b)};
 const tick=()=>{f=0;const max=d.scrollHeight-innerHeight,y=Math.max(0,Math.min(scrollY,max));if(y<48||max<120){set(0,0);y0=y;return}const dy=y-y0;if(Math.abs(dy)<10)return;set(dy>0,dy<0);y0=y};
 addEventListener('scroll',()=>{if(!f)f=requestAnimationFrame(tick)},{passive:true});
 addEventListener('hashchange',()=>{set(0,0);y0=0})})();
