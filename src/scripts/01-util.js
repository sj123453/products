/* helpers shared by every page */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pad=n=>String(n).padStart(2,'0');
const hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const mins=t=>{const [a,b]=String(t||'0:0').split(':').map(Number);return (a||0)*60+(b||0)};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const dow=(d=new Date())=>(d.getDay()+6)%7;
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DAYL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dur=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+pad(m%60)+'m':''):m+' min';
const weekDates=()=>{const d=new Date(),i=dow(d);return DAYS.map((_,k)=>{const x=new Date(d);x.setDate(d.getDate()-i+k);return x})};
const rtime=(el,t)=>{if(el)el.textContent=t};

const IC={
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
 move:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
 fuel:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8.5 7.5c0-1.6 1.5-1.6 1.5-3.2M12.5 7.5c0-1.6 1.5-1.6 1.5-3.2M16.500 7.500c0-1.600 1.500-1.600 1.500-3.200"/>',
 rest:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
 mind:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2"/>',
 plan:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/>',
 cal:'<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
 coach:'<path d="M12 3l1.900 5.100L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900z"/><path d="M19 16.500v4M17 18.500h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 flame:'<path d="M12 3c.5 3-2.500 4.500-2.500 8 0 1.500.7 2.500 1.500 3-.3-1.800 1-2.700 1.800-4 1.800 2 3.200 3.300 3.200 5.500A4 4 0 0 1 12 19.500 6 6 0 0 1 6 13.500c0-4.500 5-6 6-10.500z"/>',
 chev:'<path d="M9 6l6 6-6 6"/>',
 user:'<circle cx="12" cy="8" r="3.600"/><path d="M5 20c.8-3.700 3.700-5.600 7-5.600s6.200 1.900 7 5.600"/>',
 edit:'<path d="M4 20h4L19.500 8.500a2.100 2.100 0 0 0 0-3 2.100 2.100 0 0 0-3 0L5 17z"/><path d="M14.500 7.500l3 3"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 send:'<path d="M4 12l16-8-6 17-3-7z"/>',
 drop:'<path d="M12 3.500c3 4 6 6.500 6 10a6 6 0 0 1-12 0c0-3.500 3-6 6-10z"/>',
 trash:'<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500"/>',
 bolt:'<path d="M13 3L5 13.500h6L10 21l8-10.500h-6z"/>',
 route:'<circle cx="6" cy="18" r="2.500"/><circle cx="18" cy="6" r="2.500"/><path d="M8.500 18H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>',
 play:'<path d="M7 4.500v15l12-7.500z"/>'
};
const ico=(n,s=20,x='')=>`<svg class="i ${x}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* laurel wreath around a level number (the one big Greek nod in the UI) */
const laurel=()=>{let l='';for(let i=0;i<8;i++){const rot=100+i*20,th=rot*Math.PI/180,x=(32+25*Math.cos(th)).toFixed(1),y=(32+25*Math.sin(th)).toFixed(1),x2=(64-x).toFixed(1);l+=`<ellipse cx="${x}" cy="${y}" rx="2.2" ry="4.6" transform="rotate(${rot+25} ${x} ${y})"/><ellipse cx="${x2}" cy="${y}" rx="2.2" ry="4.6" transform="rotate(${-(rot+25)} ${x2} ${y})"/>`}return `<svg viewBox="0 0 64 64" fill="currentColor" fill-opacity=".9" aria-hidden="true">${l}</svg>`};
const lauBadge=(n,sm)=>`<div class="lau${sm?' sm':''}">${laurel()}<b class="num">${n}</b></div>`;

const face=k=>{const m={1:'M8 16.500q4-3.500 8 0',2:'M8.500 16q3.500-1.500 7 0',3:'M8.500 15.500h7',4:'M8 14.500q4 3.500 8 0',5:'M7.500 13.500q4.500 6 9 0'}[k];return `<svg class="i" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".6" fill="currentColor"/><circle cx="15" cy="10" r=".6" fill="currentColor"/><path d="${m}"/></svg>`};

function ringSvg(pct,size=120,w=10){const r=(size-w)/2,c=2*Math.PI*r;return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="rg-b" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${w}"/><circle class="rg-f" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-clamp(pct,0,1))}"/></svg>`}
const bar=(pct,c)=>`<div class="bar" ${c?`style="--c:${c}"`:''}><i style="width:${clamp(pct,0,1)*100}%"></i></div>`;

/* toast, particle burst, modal, sheet */
let _tt;
function toast(html,p){let t=$('#toast');t.style.setProperty('--c',p?`var(--${p})`:'var(--build)');t.innerHTML=html;t.classList.add('show');clearTimeout(_tt);_tt=setTimeout(()=>t.classList.remove('show'),2600)}
function burst(el,p){if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<16;i++){const d=document.createElement('i');d.className='pt';d.style.cssText=`left:${x}px;top:${y}px;--c:var(--${p||'build'})`;document.body.appendChild(d);const a=Math.PI*2*i/16+Math.random()*.4,v=46+Math.random()*50;d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*v}px),calc(-50% + ${Math.sin(a)*v}px)) scale(.2)`,opacity:0}],{duration:650+Math.random()*250,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>d.remove()}}
let _mret=null;
function openModal(html,c){_mret=document.activeElement;const m=$('#modal');m.innerHTML=`<div class="ov" data-a="mclose" data-bg="1"><div class="mdl ${c||''}" role="dialog" aria-modal="true">${html}</div></div>`;const f=$('input,select,textarea,button.pri',m);f&&setTimeout(()=>f.focus(),30)}
function closeModal(){$('#modal').innerHTML='';_mret&&_mret.focus&&_mret.focus()}
function openSheet(html){$('#sheet').innerHTML=`<div class="sheet" data-a="sclose" data-bg="1"><div role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`}
function closeSheet(){$('#sheet').innerHTML=''}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#modal').innerHTML)closeModal();else if($('#sheet').innerHTML)closeSheet()}});

/* click and form handlers; every page adds its own with Object.assign */
const ACT={},FORM={},PAGES={};
const hrs=h=>Math.floor(h)+'h '+pad(Math.round((h%1)*60))+'m';
const rawRoute=()=>(location.hash.replace(/^#\/?/,'')||'home').split('/')[0];
const route=()=>{const r=rawRoute(),a=ALIAS[r]||r;return PAGES[a]?a:'home'};

const nav=h=>{if(location.hash==='#/'+h)paint();else location.hash='#/'+h};
