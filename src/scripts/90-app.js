/* shell: router, navigation, events, ticker */
const LOGO='<svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="3.600" height="14" rx="1.200"/><rect x="6.400" y="5" width="3.600" height="18" rx="1.200"/><rect x="11.800" y="2" width="3.600" height="21" rx="1.200" style="color:var(--plan)"/><rect x="17.200" y="6" width="3.600" height="17" rx="1.200"/><rect x="22.600" y="11" width="3.600" height="12" rx="1.200"/></svg>';
const PLANR=['plan','calendar'];
const showRail=r=>PLANR.includes(r)||S.railOn;
let lastRoute='';

function navHTML(r){const L=level(),it=(h,ic,l,p,x)=>`<a class="ni ${p?'p-'+p:''} ${x||''} ${r===h?'on':''}" href="#/${h}" title="${l}" ${r===h?'aria-current="page"':''}>${ico(ic,21)}<span class="lbl">${l}</span></a>`;
 return `<a class="brand" href="#/home" aria-label="Pentad home">${LOGO}<span>PENTAD</span></a>${it('home','home','Home')}${it('coach','coach','Coach','', 'ai')}<div class="ng b"><span>Build</span></div>${['move','fuel','rest','mind'].map(p=>it(p,PL[p].ic,PL[p].n,p)).join('')}<div class="ng p"><span>Plan</span></div>${it('plan','plan','Goals','plan')}${it('calendar','cal','Calendar','plan')}<div class="navfoot"><a class="lv" href="#/settings" aria-label="Profile and settings">${lauBadge(L.lvl,1)}<div><b>${L.rank}</b><small class="num">${L.into} / ${L.need} XP</small>${bar(L.pct,'var(--build)')}</div></a></div>`}
function topHTML(r){return `<a class="brand" href="#/home" aria-label="Pentad home">${LOGO}<span>PENTAD</span></a><a class="chip p-plan" href="#/settings" aria-label="Streak ${S.streak} days">${ico('flame',14)}<span class="num">${S.streak}</span></a><a class="ib ${r==='coach'?'on':''}" href="#/coach" aria-label="Coach" style="--c:var(--build)">${ico('coach',20)}</a><a class="ib ${r==='settings'?'on':''}" href="#/settings" aria-label="Settings">${ico('user',20)}</a>`}
function tabsHTML(r){return [['home','home','Home',''],['move','move','Move','move'],['fuel','fuel','Fuel','fuel'],['rest','rest','Rest','rest'],['mind','mind','Mind','mind'],['plan','plan','Plan','plan']].map(t=>`<a class="tab ${t[3]?'p-'+t[3]:''} ${r===t[0]||(t[0]==='plan'&&r==='calendar')?'on':''}" href="#/${t[0]}" ${r===t[0]?'aria-current="page"':''}>${ico(t[1],22)}${t[2]}</a>`).join('')}

function chrome(r){const a=$('#app');a.dataset.sec=PLANR.includes(r)?'plan':PL[r]?'build':'';a.classList.toggle('norail',!showRail(r));
 $('#nav').innerHTML=navHTML(r);$('#mtop').innerHTML=topHTML(r);$('#tabs').innerHTML=tabsHTML(r);renderUpn();renderRail()}
function paint(){const r=route(),fresh=r!==lastRoute,y=scrollY,cls=PL[r]?'p-'+r:r==='calendar'?'p-plan':'';
 if(lastRoute==='mind'&&r!=='mind')stopBreath();
 $('#main').innerHTML=`<section class="pg ${cls} ${fresh?'fade':''}">${PAGES[r]()}</section>`;
 chrome(r);document.title=(r==='home'?'':(PL[r]?PL[r].n:r[0].toUpperCase()+r.slice(1))+' · ')+'Pentad';
 if(fresh){scrollTo(0,0);closeSheet()}else scrollTo(0,y);lastRoute=r;}
function update(src){settle(src||null);save();paint()}

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const f=ACT[t.dataset.a];if(f)f(t.dataset,t,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();const h=FORM[f.dataset.f];h&&h(f,f.dataset)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&(t.dataset.i==='bed'||t.dataset.i==='wake')&&t.value){S.set[t.dataset.i]=t.value;if(S.set.sync)syncWind();save();paint()}});
addEventListener('hashchange',()=>{paint()});

setInterval(()=>{if(REST.end){const s=Math.ceil((REST.end-Date.now())/1000),el=$('#rtt'),box=$('#rt');if(s<=0){REST.end=0;el&&(el.textContent='Rest over. Next set');box&&box.classList.remove('live')}else if(el){el.textContent='Rest '+s+'s';box&&box.classList.add('live')}}},1000);
setInterval(()=>{renderRail();renderUpn()},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){renderRail();renderUpn()}});
paint();
