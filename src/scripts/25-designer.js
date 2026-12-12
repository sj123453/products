/* Workout designer: replaces the three-chip builder. Pick a focus or exact muscles (with recovery dots), time, goal, style, where you train
   (or tick the kit you own), then shape the result: swap, pin, favourite, never, reorder, change sets, fit to time. Favourites and "never" persist in S.set. */
const EQW=[['full','Full gym'],['dbbench','Dumbbells + bench'],['db','Dumbbells only'],['home','Home / minimal'],['bw','Bodyweight'],['park','Park / outdoors'],['custom','Custom']];
const EQK=['barbell','dumbbell','machine','cable','kettlebell','band','bodyweight'];
const EQN={barbell:'Barbell',dumbbell:'Dumbbells',machine:'Machines',cable:'Cables',kettlebell:'Kettlebell',band:'Bands',bodyweight:'Bodyweight'};
const EQSET={full:EQK,dbbench:['dumbbell','bodyweight'],db:['dumbbell','bodyweight'],home:['dumbbell','kettlebell','band','bodyweight'],bw:['bodyweight'],park:['bodyweight']};
const DGOAL={strength:['Strength','Heavy, 3-5 reps, long rests'],size:['Size','Moderate, 8-12 reps'],pump:['Pump','Lighter, 12-20 reps, short rests']};
const DSTYLE=[['isolation','More isolation'],['mix','Mix'],['compound','More compound']];
const MCAT=[['Upper body',['chest','back','shoulders','biceps','triceps']],['Lower body',['quads','hamstrings','glutes','calves']],['Core',['core']]];
[['incline_db'],['skull']].forEach(([i])=>{if(EXI[i])EXI[i].b=1});
let DES=null;
const dzFav=()=>S.set.xfav||(S.set.xfav=[]),dzNever=()=>S.set.xnever||(S.set.xnever=[]);
const dzKit=o=>o.eq==='custom'?o.cust:EQSET[o.eq],dzBench=o=>o.eq==='full'||o.eq==='dbbench'||(o.eq==='custom'&&o.bench);
const dzPool=o=>{const k=dzKit(o),nv=dzNever(),bn=dzBench(o);return LIB.filter(e=>k.includes(e.eq)&&(!e.b||bn)&&!nv.includes(e.id))};
const dzSR=(e,g,red)=>{let s=e.big?4:3,r=e.r;if(e.t==='w'||e.t==='bw'){if(g==='strength'){s=e.big?5:3;if(e.t==='w')r=e.big?'3-5':'6-8'}else if(g==='pump'){s=3;if(e.t==='w')r=e.big?'10-15':'12-20'}}else s=Math.min(s,3);if(red)s=Math.max(2,s-1);return{id:e.id,s,r}};
const dzMus=o=>o.mus.length?o.mus:SESSION_TYPES[o.type].mus;
function dzAddOne(o,res,k,par){if(par==null)par=k;const fav=dzFav(),pool=dzPool(o),mus=dzMus(o),rnd=prng(o.seed*977+res.length*31+k),has=id=>res.some(x=>x.id===id);
 const sc=(e,j)=>(fav.includes(e.id)?100:0)+(o.style==='compound'?(e.big?30:0):o.style==='isolation'?(e.big?0:30):((j%2===0)===!!e.big?15:0))+rnd()*20;
 for(let t=0;t<mus.length;t++){const m=mus[(k+t)%mus.length],c=pool.filter(e=>e.m===m&&!has(e.id));if(c.length){c.sort((a,b)=>sc(b,par)-sc(a,par));res.push(dzSR(c[0],o.goal,o.red));return true}}return false}
function dzGen(o,keep){const res=keep.map(x=>Object.assign({},x)),cap=Math.max(3,Math.round((o.mins-6)/(o.pair?2.9:3.4))),sets=()=>res.reduce((a,x)=>a+x.s,0),mus=dzMus(o);
 mus.forEach((m,i)=>{if(!res.some(x=>EXI[x.id].m===m)&&sets()<cap+2)dzAddOne(o,res,i,0)});
 let g=0,k=mus.length;while(sets()<cap&&g++<60){if(!dzAddOne(o,res,k++))break}
 const lock=new Set(keep.map(x=>x.id));while(sets()>cap+2&&res.length>2){let i=res.length-1;while(i>=0&&lock.has(res[i].id))i--;if(i<0)break;res.splice(i,1)}
 res.sort((a,b)=>(EXI[b.id].big||0)-(EXI[a.id].big||0)||mus.indexOf(EXI[a.id].m)-mus.indexOf(EXI[b.id].m));return o.pair?dzPair(res):res.map(x=>Object.assign(x,{ss:0}))}
/* pair opposing muscles back to back: chest/back, biceps/triceps, quads/hamstrings, shoulders/back */
const DZOPP=[['chest','back'],['biceps','triceps'],['quads','hamstrings'],['shoulders','back'],['glutes','quads']],dzOpp=(a,b)=>DZOPP.some(p=>p.includes(a)&&p.includes(b)&&a!==b),DZNOPAIR=['deadlift','rack_pull','sumo','squat','front_squat','hack','good_morn'];
function dzPair(res){res.forEach(x=>x.ss=0);const out=[],used=new Set();res.forEach((x,i)=>{if(used.has(i))return;used.add(i);out.push(x);const m=EXI[x.id].m;if(DZNOPAIR.includes(x.id))return;for(let j=i+1;j<res.length;j++){if(!used.has(j)&&!DZNOPAIR.includes(res[j].id)&&dzOpp(m,EXI[res[j].id].m)){used.add(j);x.ss=1;out.push(res[j]);break}}});return out}
function dzRegen(){DES.res=dzGen(DES,DES.res.filter(x=>DES.lock.includes(x.id)))}
function dzInit(){const r=recovery(),rd=MUSCLES.filter(m=>r[m].pct>=.85);DES={type:'push',mus:[],mpick:false,pair:false,mins:60,goal:'size',style:'mix',eq:'full',cust:['barbell','dumbbell','bodyweight'],bench:true,red:false,seed:1,res:[],lock:[],view:'main',pq:'',pm:'',pi:-1,name:'',rd};dzRegen()}
function dzDraw(){const m=$('.mdl'),y=m?m.scrollTop:0;openModal(DES.view==='pick'?dzPickHTML():dzHTML(),'wide dz');const n=$('.mdl');if(n)n.scrollTop=y;if(DES.view==='main'){n&&(n.scrollTop=y);setTimeout(()=>{const a=document.activeElement;a&&a.tagName==='INPUT'&&a.blur();const q=$('.mdl');q&&(q.scrollTop=y)},80)}}
const dzChip=(a,g,k,n,on,x)=>`<button class="chip n ${on?'on':''}" data-a="${a}" data-g="${g}" data-k="${k}" aria-pressed="${on}">${n}</button>`;
function dzHTML(){const o=DES,r=recovery(),ex=o.res,sets=ex.reduce((a,x)=>a+x.s,0),est=estMin({ex}),fav=dzFav(),cov={};ex.forEach(x=>{const L=EXI[x.id];cov[L.m]=(cov[L.m]||0)+x.s;L.s.forEach(m=>cov[m]=(cov[m]||0)+x.s*.5)});
 const tired=Object.keys(cov).filter(m=>r[m].pct<.55&&cov[m]>=2),diff=est-o.mins;
 const mrow=m=>{const x=r[m],on=o.mus.includes(m);return `<button class="chip n dzm ${on?'on':''}" data-a="dzmus" data-m="${m}" aria-pressed="${on}"><i class="dzd" style="--c:${x.pct>=.85?'var(--move)':x.pct>=.55?'var(--now)':'var(--mut)'}"></i>${MNAME[m]}<small>${x.pct>=.85?'ready':Math.round(x.pct*100)+'%'}</small></button>`};
 return `<h2>Design a workout<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>
 <div class="bf"><small>Focus</small><div class="chips">${Object.entries(SESSION_TYPES).map(([k,t])=>dzChip('dzset','type',k,t.n,!o.mus.length&&o.type===k)).join('')}<button class="chip n ${o.mus.length||o.mpick?'on':''}" data-a="dzmp" aria-expanded="${o.mpick}">Pick muscles${o.mus.length?' · '+o.mus.length:''}</button></div></div>
 ${o.mpick?`<div class="bf dzmg"><small>Tap the muscles you want. The dot shows how recovered each one is.</small>${MCAT.map(([n,l])=>`<div class="dzcl">${n}</div><div class="chips">${l.map(mrow).join('')}</div>`).join('')}<div class="chips" style="margin-top:10px">${o.rd.length?`<button class="chip n" data-a="dzready">Use my ready muscles</button>`:''}${o.mus.length?`<button class="chip n" data-a="dzclr">Clear</button>`:''}</div></div>`:''}
 <div class="bf"><small>Time</small><div class="chips">${[15,20,30,45,60,75,90].map(m=>dzChip('dzset','mins',m,m+' min',o.mins===m)).join('')}</div></div>
 <div class="bf"><small>Goal</small><div class="chips">${Object.entries(DGOAL).map(([k,v])=>dzChip('dzset','goal',k,v[0],o.goal===k)).join('')}</div><p class="dzh">${DGOAL[o.goal][1]}</p></div>
 <div class="bf"><small>Exercise style</small><div class="chips">${DSTYLE.map(([k,n])=>dzChip('dzset','style',k,n,o.style===k)).join('')}</div></div>
 <div class="bf"><small>Where are you training?</small><div class="chips">${EQW.map(([k,n])=>dzChip('dzset','eq',k,n,o.eq===k)).join('')}</div>${o.eq==='custom'?`<div class="chips" style="margin-top:10px">${EQK.map(k=>`<button class="chip n ${o.cust.includes(k)?'on':''}" data-a="dzkit" data-k="${k}" aria-pressed="${o.cust.includes(k)}">${EQN[k]}</button>`).join('')}<button class="chip n ${o.bench?'on':''}" data-a="dzbench" aria-pressed="${o.bench}">Bench</button></div>`:''}</div>
 <div class="bf"><small>Supersets</small><div class="chips">${dzChip('dzset','pair','0','Straight sets',!o.pair)}${dzChip('dzset','pair','1','Pair opposite muscles',o.pair)}</div>${o.pair?'<p class="dzh">Chest with back, biceps with triceps, quads with hamstrings: no rest between the two, so the session is shorter.</p>':''}</div>
 <label class="dzt"><input type="checkbox" data-a="dzred" ${o.red?'checked':''}><span>More exercises, fewer sets each</span></label>
 <div class="dzsum"><b>Your session</b></div>
 ${ex.length?`<div class="dzcv">${MUSCLES.filter(m=>cov[m]).map(m=>`<span class="chip n"><b class="num">${Math.round(cov[m])}</b> ${MNAME[m]}</span>`).join('')}</div>`:'<p class="mut" style="margin:10px 0">Nothing fits those settings. Add kit, or add exercises yourself.</p>'}
 ${tired.length?`<p class="dzw">${tired.map(m=>MNAME[m]).join(' and ')} ${tired.length>1?'are':'is'} still recovering. Fine to train, or pick another focus.</p>`:''}
 ${ex.length&&diff>8?`<p class="dzw">About ${diff} min over your ${o.mins}. <button class="lk" data-a="dzfit">Trim to fit</button></p>`:ex.length&&diff<-12?`<p class="dzh">Room for about ${-diff} more minutes. <button class="lk" data-a="dzmore">Add one</button></p>`:''}
 <ul class="dzl">${ex.map((x,i)=>{const L=EXI[x.id],sl=ssLab(ex)[i],lk=o.lock.includes(x.id),f=fav.includes(x.id);return `<li class="dzr ${lk?'lk':''}">${figThumb(x.id)}<div class="dzn"><b>${esc(L.n)}</b><small>${MNAME[L.m]} · ${EQN[L.eq]||L.eq}${sl?' · Superset '+sl:''}${f?' · favourite':''}${lk?' · pinned':''}</small></div><div class="dzs"><button class="ib" data-a="dzsets" data-i="${i}" data-d="-1" aria-label="Fewer sets">−</button><span class="num">${x.s} × ${esc(x.r)}</span><button class="ib" data-a="dzsets" data-i="${i}" data-d="1" aria-label="More sets">+</button></div><div class="dzb"><button class="chip n" data-a="dzswap" data-i="${i}">Swap</button><button class="chip n ${lk?'on':''}" data-a="dzpin" data-i="${i}" aria-pressed="${lk}">Pin</button><button class="chip n ${f?'on':''}" data-a="dzfav" data-i="${i}" aria-pressed="${f}" aria-label="Favourite">${f?'★':'☆'}</button>${i<ex.length-1?`<button class="chip n ${x.ss?'on':''}" data-a="dzss" data-i="${i}" aria-pressed="${!!x.ss}" aria-label="Superset with the next exercise">${x.ss?'Unlink':'Link ↓'}</button>`:''}<button class="chip n" data-a="dzno" data-i="${i}" title="Never suggest this again">Never</button><button class="chip n" data-a="dzmv" data-i="${i}" data-d="-1" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="chip n" data-a="dzmv" data-i="${i}" data-d="1" aria-label="Move down" ${i<ex.length-1?'':'disabled'}>↓</button><button class="chip n" data-a="dzdel" data-i="${i}" aria-label="Remove">✕</button></div></li>`}).join('')}</ul>
 <div class="chips" style="margin:10px 0 4px"><button class="btn ghost sm" data-a="dzadd">${ico('plus',16)}Add exercise</button><button class="btn ghost sm" data-a="dzshuf">Reshuffle${o.lock.length?' (keeps pinned)':''}</button></div>
 <input class="inp" id="dz-name" aria-label="Workout name" placeholder="Name (${esc(dzName())})" value="${esc(o.name)}" style="margin-top:10px"><div class="dzf"><p class="dzlive num"><b>${ex.length}</b> exercises · <b>${sets}</b> sets · about <b>${est}</b> min</p><div class="acts"><button class="btn" data-a="dzsave" ${ex.length?'':'disabled'}>Save as workout</button><button class="btn pri" data-a="dzgo" ${ex.length?'':'disabled'}>Start now</button></div></div>`}
function dzName(){const o=DES;return (o.mus.length?o.mus.slice(0,3).map(m=>MNAME[m]).join(' + '):SESSION_TYPES[o.type].n)+' ('+o.mins+' min)'}
function dzPickList(){const o=DES,k=dzKit(o),q=o.pq.toLowerCase();return LIB.filter(e=>(!o.pm||e.m===o.pm)&&(!q||e.n.toLowerCase().includes(q)||MNAME[e.m].toLowerCase().includes(q))&&!o.res.some((x,i)=>x.id===e.id&&i!==o.pi)).sort((a,b)=>(k.includes(b.eq)-k.includes(a.eq))||(dzFav().includes(b.id)-dzFav().includes(a.id))||a.n.localeCompare(b.n))}
function dzPickItems(){const o=DES,k=dzKit(o),nv=dzNever(),fv=dzFav();return dzPickList().map(e=>`<button class="pk" data-a="dzpick" data-id="${e.id}">${figThumb(e.id)}<span><b>${esc(e.n)}</b><small>${MNAME[e.m]} · ${EQN[e.eq]||e.eq}${k.includes(e.eq)?'':' · not in your kit'}${nv.includes(e.id)?' · you said never':''}</small></span>${fv.includes(e.id)?'<small>★</small>':''}</button>`).join('')||'<p class="mut" style="padding:16px 0">No exercise matches.</p>'}
function dzPickHTML(){const o=DES;return `<h2>${o.pi>=0?'Swap exercise':'Add exercise'}<button class="ib" data-a="dzback" aria-label="Back">${ico('x',18)}</button></h2><input class="inp" id="dz-q" type="search" placeholder="Search by name or muscle" aria-label="Search exercises" value="${esc(o.pq)}" style="margin-bottom:12px"><div class="chips" id="dz-pm">${['',...MUSCLES].map(m=>`<button class="chip n ${o.pm===m?'on':''}" data-a="dzpm" data-m="${m}">${m?MNAME[m]:'All'}</button>`).join('')}</div><div class="pkl" id="dz-pl">${dzPickItems()}</div>`}
document.addEventListener('input',e=>{if(!DES)return;if(e.target.id==='dz-q'){DES.pq=e.target.value;const l=$('#dz-pl');if(l)l.innerHTML=dzPickItems()}else if(e.target.id==='dz-name')DES.name=e.target.value});
Object.assign(ACT,{
 build(){closeModal();dzInit();dzDraw()},
 dzset(d){DES[d.g]=d.g==='mins'?+d.k:d.g==='pair'?d.k==='1':d.k;if(d.g==='type')DES.mus=[];DES.seed++;dzRegen();dzDraw()},
 dzmp(){DES.mpick=!DES.mpick;dzDraw()},
 dzmus(d){const a=DES.mus,i=a.indexOf(d.m);i<0?a.push(d.m):a.splice(i,1);DES.seed++;dzRegen();dzDraw()},
 dzready(){DES.mus=DES.rd.slice().sort((a,b)=>recovery()[b].pct-recovery()[a].pct).slice(0,4);DES.seed++;dzRegen();dzDraw()},
 dzclr(){DES.mus=[];DES.seed++;dzRegen();dzDraw()},
 dzkit(d){const a=DES.cust,i=a.indexOf(d.k);i<0?a.push(d.k):a.length>1&&a.splice(i,1);DES.seed++;dzRegen();dzDraw()},
 dzbench(){DES.bench=!DES.bench;DES.seed++;dzRegen();dzDraw()},
 dzred(){DES.red=!DES.red;DES.res.forEach(x=>{if(!DES.lock.includes(x.id)){const e=EXI[x.id],n=dzSR(e,DES.goal,DES.red);x.s=n.s}});DES.seed++;dzRegen();dzDraw()},
 dzshuf(){DES.seed++;dzRegen();dzDraw()},
 dzsets(d){const x=DES.res[+d.i];x.s=Math.max(1,Math.min(8,x.s+(+d.d)));dzDraw()},
 dzpin(d){const id=DES.res[+d.i].id,a=DES.lock,i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);dzDraw()},
 dzfav(d){const id=DES.res[+d.i].id,a=dzFav(),i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);save();dzDraw()},
 dzno(d){const x=DES.res[+d.i],n=EXI[x.id].n;dzNever().push(x.id);const f=dzFav(),j=f.indexOf(x.id);if(j>=0)f.splice(j,1);DES.lock=DES.lock.filter(i=>i!==x.id);DES.res.splice(+d.i,1);dzAddOne(DES,DES.res,DES.res.length);save();dzDraw();toast(`<b>Won't suggest</b><span>${esc(n)}</span>`,'move')},
 dzss(d){const x=DES.res[+d.i];x.ss=x.ss?0:1;dzDraw()},
 dzmv(d){const a=DES.res,i=+d.i,j=i+(+d.d);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];dzDraw()},
 dzdel(d){const id=DES.res[+d.i].id;DES.lock=DES.lock.filter(x=>x!==id);DES.res.splice(+d.i,1);dzDraw()},
 dzfit(){const lock=DES.lock;while(estMin({ex:DES.res})>DES.mins+3&&DES.res.length>2){let i=DES.res.length-1;while(i>=0&&lock.includes(DES.res[i].id))i--;if(i<0)break;DES.res.splice(i,1)}dzDraw()},
 dzmore(){dzAddOne(DES,DES.res,DES.res.length+DES.seed);dzDraw()},
 dzadd(){DES.view='pick';DES.pi=-1;DES.pq='';DES.pm='';dzDraw()},
 dzswap(d){const m=EXI[DES.res[+d.i].id].m;DES.view='pick';DES.pi=+d.i;DES.pq='';DES.pm=m;dzDraw()},
 dzpm(d){DES.pm=d.m;$$('#dz-pm .chip').forEach(c=>c.classList.toggle('on',c.dataset.m===d.m));$('#dz-pl').innerHTML=dzPickItems()},
 dzback(){DES.view='main';dzDraw()},
 dzpick(d){const e=EXI[d.id],n=dzNever(),j=n.indexOf(d.id);if(j>=0){n.splice(j,1);save()}const x=dzSR(e,DES.goal,DES.red);if(DES.pi>=0){const old=DES.res[DES.pi].id;DES.lock=DES.lock.filter(i=>i!==old);DES.res[DES.pi]=x}else DES.res.push(x);DES.view='main';DES.pi=-1;dzDraw()},
 dzgo(){const n=(DES.name||'').trim()||dzName(),ex=DES.res.map((x,i)=>({id:x.id,s:x.s,r:x.r,ss:x.ss&&i<DES.res.length-1?1:0}));closeModal();newSession(n,null,ex)},
 dzsave(){const n=(DES.name||'').trim()||dzName(),k='b'+uid().slice(0,4);S.lift.tpl[k]={name:n,ex:DES.res.map((x,i)=>({id:x.id,s:x.s,r:x.r,ss:x.ss&&i<DES.res.length-1?1:0}))};save();closeModal();update(0,1);toast(`<b>Saved</b><span>${esc(n)}</span>`,'move')}
});
