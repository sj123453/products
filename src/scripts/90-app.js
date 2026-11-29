/* shell: router, the pillar slider, events, ticker */
const LOGO='<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="3.600" height="14" rx="1.200"/><rect x="6.400" y="5" width="3.600" height="18" rx="1.200"/><rect x="11.800" y="2" width="3.600" height="21" rx="1.200" style="color:var(--plan)"/><rect x="17.200" y="6" width="3.600" height="17" rx="1.200"/><rect x="22.600" y="11" width="3.600" height="12" rx="1.200"/></svg>';
const PLANR=['plan','calendar'];
const showRail=r=>PLANR.includes(r)||S.railOn;
const ORD=['home',...PK];
const base=r=>r==='calendar'?'plan':r;
const STEP=56;
let lastRoute='';
const skinOf=()=>S.skin==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):(S.skin||'light');
const applySkin=()=>{document.documentElement.dataset.skin=skinOf();const m=document.querySelector('meta[name=theme-color]');m&&(m.content=skinOf()==='dark'?'#07090d':'#f6f7fb')};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(S.skin==='auto')applySkin()});

/* built once so the slider thumb can animate between stops */
function chromeInit(){
 $('#nav').innerHTML=`<a class="brand" href="#/home" aria-label="Pentad home">${LOGO}<span>PENTAD</span></a>
 <a class="ni" data-n="home" href="#/home">${ico('home',21)}<span class="lbl">Home</span></a>
 <a class="ni ai" data-n="coach" href="#/coach">${ico('coach',21)}<span class="lbl">Coach</span></a>
 <div class="ng">Pillars</div>
 <div class="slid off" id="slid" role="group" aria-label="Pillars"><i class="sl-track"><i class="sl-fill"></i></i>${PK.map(p=>`<a class="sl-stop p-${p}" data-n="${p}" href="#/${p}" title="${PL[p].n}"><span class="sl-node">${ico(PL[p].ic,21)}</span><b class="lbl">${PL[p].n}</b><small class="num lbl"></small></a>`).join('')}<div class="sl-thumb" id="thumb" aria-hidden="true"></div></div>
 <div class="navfoot"><a class="lv" href="#/settings" aria-label="Profile and settings"></a><p class="pv">Preview with sample data</p></div>`;
 $('#mtop').innerHTML=`<a class="brand" href="#/home" aria-label="Pentad home">${LOGO}<span>PENTAD</span></a><a class="chip p-plan" href="#/settings" id="mstk"></a><a class="ib" data-n="coach" href="#/coach" aria-label="Coach" style="--c:var(--build)">${ico('coach',20)}</a><a class="ib" data-n="settings" href="#/settings" aria-label="Settings">${ico('user',20)}</a>`;
 $('#tabs').innerHTML=`<i class="tabs-ind"></i>`+ORD.map(k=>`<a class="tab ${k==='home'?'':'p-'+k}" data-n="${k}" href="#/${k}">${ico(k==='home'?'home':PL[k].ic,22)}${k==='home'?'Home':PL[k].n}</a>`).join('');
 slideEvents()}

function chromeUpdate(r){const b=base(r),i=PK.indexOf(b),L=level(),a=$('#app');
 a.dataset.sec=PLANR.includes(r)?'plan':PL[r]?'build':'';a.style.setProperty('--pc',`var(--${PK.includes(b)?b:'build'})`);$('.colmain').style.setProperty('--pc',`var(--${PK.includes(b)?b:'build'})`);a.classList.toggle('norail',!showRail(r));
 $$('[data-n]').forEach(e=>{const on=e.dataset.n===b||(e.dataset.n==='settings'&&r==='settings');e.classList.toggle('on',on);on?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current')});
 const s=$('#slid');s.classList.toggle('off',i<0);if(i>=0){s.style.setProperty('--i',i);s.style.setProperty('--c',`var(--${PK[i]})`);$('.sl-fill',s).style.height=i*STEP+'px'}
 $$('.sl-stop small',s).forEach((e,k)=>{const g=prog(PK[k]);e.textContent=g.d+'/'+g.n});
 $('.lv').innerHTML=`${lauBadge(L.lvl,1)}<div><b>${L.rank}</b><small class="num">${L.into} / ${L.need} XP</small>${bar(L.pct,'var(--build)')}</div>`;
 $('#mstk').innerHTML=`${ico('flame',14)}<span class="num">${S.streak}</span>`;$('#mstk').setAttribute('aria-label','Streak '+S.streak+' days');
 const t=$('#tabs'),ti=ORD.indexOf(b);t.classList.toggle('off',ti<0);if(ti>=0){t.style.setProperty('--ti',ti);t.style.setProperty('--c',b==='home'?'var(--ink)':`var(--${b})`)}
 renderUpn();renderRail()}

/* slider: drag the thumb, or use the arrow keys on a stop. Dropping it on a stop opens that pillar. */
function slideEvents(){const sl=$('#slid'),th=$('#thumb');let d=null;
 const set=v=>{sl.style.setProperty('--i',v);sl.style.setProperty('--c',`var(--${PK[Math.round(v)]})`);$('.sl-fill',sl).style.height=v*STEP+'px'};
 th.addEventListener('pointerdown',e=>{d={y:e.clientY,i:parseFloat(sl.style.getPropertyValue('--i'))||0};th.setPointerCapture(e.pointerId);sl.classList.add('drag')});
 th.addEventListener('pointermove',e=>{if(d)set(clamp(d.i+(e.clientY-d.y)/STEP,0,PK.length-1))});
 const end=()=>{if(!d)return;const v=Math.round(clamp(parseFloat(sl.style.getPropertyValue('--i'))||0,0,PK.length-1));d=null;sl.classList.remove('drag');set(v);location.hash='#/'+PK[v]};
 th.addEventListener('pointerup',end);th.addEventListener('pointercancel',end);
 sl.addEventListener('keydown',e=>{const k={ArrowDown:1,ArrowUp:-1}[e.key];if(!k)return;const i=PK.indexOf(base(route()));if(i<0)return;const n=clamp(i+k,0,PK.length-1);if(n===i)return;e.preventDefault();location.hash='#/'+PK[n];$$('.sl-stop',sl)[n].focus()})}

const dirOf=(a,b)=>{const x=ORD.indexOf(base(a)),y=ORD.indexOf(base(b));return x<0||y<0||x===y?0:Math.sign(y-x)};
function paint(){const r=route(),fresh=r!==lastRoute,y=scrollY,cls=PL[r]?'p-'+r:r==='calendar'?'p-plan':'';
 if(lastRoute==='mind'&&r!=='mind')stopBreath();
 const dir=fresh&&lastRoute?dirOf(lastRoute,r):0,wide=matchMedia('(min-width:1000px)').matches,an=!fresh?'':dir===0?'fade':wide?(dir>0?'dn':'up'):(dir>0?'rt':'lf');
 $('#main').innerHTML=`<section class="pg ${cls} ${an}">${PAGES[r]()}</section>`;
 chromeUpdate(r);document.title=(r==='home'?'':(PL[r]?PL[r].n:r[0].toUpperCase()+r.slice(1))+' · ')+'Pentad';
 if(fresh){scrollTo(0,0);closeSheet()}else scrollTo(0,y);lastRoute=r}
function update(src){settle(src||null);save();paint()}

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=ACT[t.dataset.a];if(f)f(t.dataset,t,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const h=FORM[f.dataset.f];h&&h(f,f.dataset)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&(t.dataset.i==='bed'||t.dataset.i==='wake')&&t.value){S.set[t.dataset.i]=t.value;if(S.set.sync)syncWind();save();paint()}});
addEventListener('hashchange',()=>{paint()});

/* phone: swipe sideways to move between Home and the five pillars */
(()=>{const m=$('#main');let x=0,y=0,ok=0;
 m.addEventListener('touchstart',e=>{const t=e.touches[0];x=t.clientX;y=t.clientY;ok=!e.target.closest('input,textarea,select,.rsc,.seg,.tl,.wkc,.bars,.sets')},{passive:true});
 m.addEventListener('touchend',e=>{if(!ok||matchMedia('(min-width:1000px)').matches)return;const t=e.changedTouches[0],dx=t.clientX-x,dy=t.clientY-y;if(Math.abs(dx)<90||Math.abs(dy)>45)return;const i=ORD.indexOf(base(route()));if(i<0)return;const n=i+(dx<0?1:-1);if(n>=0&&n<ORD.length)location.hash='#/'+ORD[n]},{passive:true})})();

setInterval(()=>{if(REST.end){const s=Math.ceil((REST.end-Date.now())/1000),el=$('#rtt'),box=$('#rt');if(s<=0){REST.end=0;el&&(el.textContent='Rest over. Next set');box&&box.classList.remove('live')}else if(el){el.textContent='Rest '+s+'s';box&&box.classList.add('live')}}},1000);
setInterval(()=>{renderRail();renderUpn()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderRail();renderUpn()}});
applySkin();chromeInit();paint();
