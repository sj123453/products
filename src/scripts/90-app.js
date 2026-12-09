/* shell: router, the mode bar, page links, events, ticker */
const LOGO='<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="3.600" height="14" rx="1.200"/><rect x="6.400" y="5" width="3.600" height="18" rx="1.200"/><rect x="11.800" y="2" width="3.600" height="21" rx="1.200"/><rect x="17.200" y="6" width="3.600" height="17" rx="1.200"/><rect x="22.600" y="11" width="3.600" height="12" rx="1.200"/></svg>';
const base=r=>modeOf(r)||lastMode;
const showRail=r=>r!=='session'&&(modeOf(r)==='plan'||S.railOn);
let lastRoute='';
const skinOf=()=>S.skin==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):(S.skin||'light');
/* Move and Rest are always dark (orange on black, indigo on night blue); the other modes follow the Light/Dark setting */
const schemeOf=m=>m==='move'||m==='rest'?'dark':skinOf();
const themeMeta=()=>{const t=document.querySelector('meta[name=theme-color]');t&&(t.content=getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#f6f7fb')};
const applySkin=()=>{const d=document.documentElement,m=base(route());d.dataset.mode=m;d.dataset.skin=schemeOf(m);themeMeta()};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(S.skin==='auto')applySkin()});

/* built once, the mode switch slides its pill; the page links are rebuilt only when the mode changes */
let builtMode='';
function chromeInit(){
 $('#top').innerHTML=`<a class="brand" href="#/home" aria-label="Pentad home">${LOGO}<span>PENTAD</span></a>
 <div class="modes" id="modes" role="group" aria-label="Mode" style="--mn:${MORD.length}"><i class="md-ind" aria-hidden="true"></i>${MORD.map(m=>`<a class="md p-${m}" data-m="${m}" href="#/${hubOf(m)}">${ico(PL[m].ic,20)}<span>${MODES[m].n}</span></a>`).join('')}</div>
 <div class="topr"><a class="chip n num deskonly" href="#/review" title="Stars: one for each pillar you keep, two extra for a perfect day, one for each record" id="topst"></a><button class="ib" data-a="aiopen" aria-label="Assistant" style="--c:var(--acc)">${ico('coach',20)}</button><a class="ib deskonly" data-n="settings" href="#/settings" aria-label="Settings">${ico('user',20)}</a></div>`}

function buildPages(m){builtMode=m;const tb=MODES[m].tabs;
 $('#nav').innerHTML=`<div class="ng">${MODES[m].n}</div>`+tb.map(t=>`<a class="ni" data-n="${t[0]}" href="#/${t[0]}">${ico(t[2],21)}<span class="lbl">${t[1]}</span></a>`).join('')+`<div class="ng">More</div><a class="ni ai" data-n="coach" href="#/coach">${ico('coach',21)}<span class="lbl">Coach</span></a><a class="ni" data-n="settings" href="#/settings">${ico('gear',21)}<span class="lbl">Settings</span></a>
 <div class="navfoot"><a class="lv" href="#/review" aria-label="Level and stars"></a><p class="pv">Preview with sample data</p></div>`;
 $('#tabs').innerHTML=`<i class="tabs-ind"></i>`+tb.map(t=>`<a class="tab" data-n="${t[0]}" href="#/${t[0]}">${ico(t[2],22)}${t[1]}</a>`).join('')}

function chromeUpdate(r){const m=base(r),mi=MORD.indexOf(m),ti=tabOf(r),L=level(),a=$('#app');lastMode=m;if(modeOf(r))MLAST[m]=r;
 if(builtMode!==m)buildPages(m);
 const d=document.documentElement;d.dataset.mode=m;d.dataset.skin=schemeOf(m);
 a.dataset.route=r;d.dataset.route=r;a.classList.toggle('norail',!showRail(r));d.toggleAttribute('data-upn',r!=='home'&&m==='plan');
 /* a mode's pill returns to the page you last had open there; tapping the mode you are in goes to its first page */
 $$('.md').forEach(e=>{const k=e.dataset.m,on=k===m;e.classList.toggle('on',on);on?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current');e.setAttribute('href','#/'+(on?hubOf(k):MLAST[k]||hubOf(k)))});
 $('#modes').style.setProperty('--mi',mi);
 $$('[data-n]').forEach(e=>{const on=e.dataset.n===ti||(e.dataset.n==='settings'&&r==='settings')||(e.dataset.n==='coach'&&r==='coach');e.classList.toggle('on',on);on?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current')});
 const t=$('#tabs'),i=tabIdx(r);t.classList.toggle('off',i<0);if(i>=0)t.style.setProperty('--ti',i);
 $('.lv').innerHTML=`${lauBadge(L.lvl,1)}<div><b>${L.rank} · ${L.stars} ★</b><small class="num">${L.into} of ${L.need} to level ${L.lvl+1}</small>${bar(L.pct,'var(--acc)')}</div>`;
 $('#topst').textContent='★ '+L.stars.toLocaleString();
 themeMeta();renderUpn();renderRail()}

const PAGETITLE=r=>{const m=modeOf(r);if(!m)return r[0].toUpperCase()+r.slice(1);const t=MODES[m].tabs.find(t=>t[0]===r||(t[3]||[]).includes(r));return MODES[m].n+' · '+t[1]};
const dirOf=(a,b)=>{const ma=modeOf(a)||(a==='home'?lastMode:null),mb=modeOf(b)||(b==='home'?ma:null);if(!ma||!mb)return 0;if(ma!==mb)return Math.sign(MORD.indexOf(mb)-MORD.indexOf(ma));return Math.sign(tabIdx(b)-tabIdx(a))};
function paint(){if(ALIAS[rawRoute()]){location.replace('#/'+ALIAS[rawRoute()]);return}if(MALL.some(m=>!MORD.includes(m)&&MODES[m].tabs.slice(1).some(t=>t[0]===route()))){location.replace('#/home');return}if(route()==='workout'&&S.lift.active){location.replace('#/session');return}const r=route(),fresh=r!==lastRoute,y=scrollY,m=modeOf(r)||lastMode,cls='p-'+m;
 if(lastRoute==='breathe'&&r!=='breathe')stopBreath();
 if(lastRoute==='focus'&&r!=='focus')stopFocus();
 const dir=fresh&&lastRoute?dirOf(lastRoute,r):0,wide=matchMedia('(min-width:1000px)').matches,sm=fresh&&lastRoute&&(modeOf(lastRoute)||lastMode)===(modeOf(r)||lastMode),an=!fresh?'':dir===0?'fade':wide?(sm?(dir>0?'dn':'up'):'fade'):(dir>0?'rt':'lf');
 chromeUpdate(r);
 $('#main').innerHTML=`<section class="pg ${cls} ${an}">${PAGES[r]()}</section>`;
 document.title=(r==='home'?'':PAGETITLE(r)+' · ')+'Pentad';
 if(fresh){scrollTo(0,0);closeSheet()}else scrollTo(0,y);lastRoute=r}
function update(src){settle(src||null);save();paint()}

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=ACT[t.dataset.a];if(f)f(t.dataset,t,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const h=FORM[f.dataset.f];h&&h(f,f.dataset)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&(t.dataset.i==='bed'||t.dataset.i==='wake')&&t.value){S.set[t.dataset.i]=t.value;if(S.set.sync)syncWind();save();paint()}});
addEventListener('hashchange',()=>{paint()});

/* phone: swipe sideways to move between the pages of the current mode */
(()=>{const m=$('#main');let x=0,y=0,ok=0;
 m.addEventListener('touchstart',e=>{const t=e.touches[0];x=t.clientX;y=t.clientY;ok=!e.target.closest('input,textarea,select,.rsc,.seg,.tl,.wkc,.bars,.sets,.scroll,.chips')},{passive:true});
 m.addEventListener('touchend',e=>{if(!ok||matchMedia('(min-width:1000px)').matches)return;const t=e.changedTouches[0],dx=t.clientX-x,dy=t.clientY-y;if(Math.abs(dx)<90||Math.abs(dy)>45)return;const r=route(),mo=modeOf(r)||(r==='home'?lastMode:null),i=tabIdx(r);if(!mo||i<0)return;const n=i+(dx<0?1:-1),tb=MODES[mo].tabs;if(n>=0&&n<tb.length)location.hash='#/'+tb[n][0]},{passive:true})})();

setInterval(restTick,1000);
setInterval(()=>{renderRail();renderUpn()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderRail();renderUpn()}});
ensureState();applySkin();chromeInit();paint();
