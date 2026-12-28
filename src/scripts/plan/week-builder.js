/* Plan my week: say how many days and how long, and Pentad lays your training around the free gaps in your calendar. Days are spaced out with no long runs, times fit the part of the day you prefer. */
const WB={n:4,len:60,when:'evening',src:'split',plan:null},WBW={morning:[360,600],lunch:[690,840],evening:[1020,1260],any:[360,1290]};
const WBS={2:['full','full'],3:['push','pull','legs'],4:['upper','lower','upper','lower'],5:['push','pull','legs','upper','lower'],6:['push','pull','legs','push','pull','legs']};
const wbGaps=d=>{const ev=S.events.filter(e=>e.day===d&&e.k!=='lift').sort((a,b)=>a.start-b.start),g=[];let t=360;ev.forEach(e=>{if(e.start>t)g.push([t,e.start]);t=Math.max(t,e.start+e.dur)});if(t<1320)g.push([t,1320]);return g};
function wbSlot(d,len,when){const [w0,w1]=WBW[when];for(const [a,b] of wbGaps(d)){const s=Math.ceil(Math.max(a+5,w0)/15)*15;if(s<=w1&&s+len<=b-5)return s}return null}
function wbPickDays(n,len,when){let best=null;for(let m=0;m<128;m++){const ds=[];for(let d=0;d<7;d++)if(m>>d&1)ds.push(d);if(ds.length!==n)continue;
  let run=1,mx=1;for(let d=1;d<7;d++){run=m>>d&1&&m>>(d-1)&1?run+1:1;mx=Math.max(mx,run)}if(n<6&&mx>2)continue;
  const gaps=ds.map((d,i)=>(ds[(i+1)%n]-d+7)%7||7),mean=7/n,vr=gaps.reduce((s,g)=>s+(g-mean)**2,0)/n,fit=ds.filter(d=>wbSlot(d,len,when)!=null).length,any=ds.filter(d=>wbSlot(d,len,'any')!=null).length,sc=fit*100+any*30-vr*8;
  if(!best||sc>best.sc)best={ds,sc}}return best?best.ds:[]}
const wbFit=(T,len)=>{const ex=T.ex.map(e=>({...e}));while(estMin({ex})>len+5&&ex.length>3)ex.pop();return{name:T.name||T.n,ex}};
function wbBuild(){const days=wbPickDays(WB.n,WB.len,WB.when),mine=Object.keys(S.lift.tpl),keys=WB.src==='mine'&&mine.length?days.map((_,i)=>mine[i%mine.length]):WBS[WB.n];
 return days.map((d,i)=>{const k=keys[i],T=WB.src==='mine'?wbFit(S.lift.tpl[k],WB.len):wbFit(TPL.find(t=>t.k===k),WB.len),len=Math.max(30,Math.ceil((T.ex.reduce((n,e)=>n+e.s,0)*3.4+6)/15)*15),pref=wbSlot(d,len,WB.when),any=pref!=null?pref:wbSlot(d,len,'any');return{d,k,T,len,start:any,pref:pref!=null}})}
function wbHTML(){const P=WB.plan=wbBuild(),by={},W=[['morning','Morning'],['lunch','Lunch'],['evening','Evening'],['any','Anytime']];P.forEach(x=>by[x.d]=x);
 return `<h2>Plan my week<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:14px;font-size:14px">Tell me how often and how long. I will fit it around your calendar.</p>
 <div class="bf"><small>Days a week</small>${rulr('wb-n',2,6,1,WB.n,'days','',1).replace('data-cq=""','data-wb="n"')}</div>
 <div class="bf"><small>Session length</small>${rulr('wb-l',30,90,5,WB.len,'min','',5).replace('data-cq=""','data-wb="len"')}</div>
 <div class="bf"><small>When</small><div class="seg sm" role="group" aria-label="When">${W.map(([k,n])=>`<button class="${WB.when===k?'on':''}" data-a="wbset" data-g="when" data-k="${k}" aria-pressed="${WB.when===k}">${n}</button>`).join('')}</div></div>
 <div class="bf"><small>Workouts</small><div class="seg sm" role="group" aria-label="Workouts"><button class="${WB.src==='split'?'on':''}" data-a="wbset" data-g="src" data-k="split" aria-pressed="${WB.src==='split'}">Standard split</button><button class="${WB.src==='mine'?'on':''}" data-a="wbset" data-g="src" data-k="mine" aria-pressed="${WB.src==='mine'}">My workouts</button></div></div>
 <div class="wbp">${DAYS.map((dn,d)=>{const x=by[d];return `<div class="wbr${x?' on':''}"><b>${dn}</b>${x?`<span><i>${esc(x.T.name)}</i><small>${x.start!=null?hm(x.start)+' · about '+estMin(x.T)+' min'+(x.pref?'':' · outside your usual time'):'no free gap, will go at '+hm(mins(S.set.trainAt||'18:00'))}</small></span>`:'<span class="mut">Rest</span>'}</div>`}).join('')}</div>
 <p class="dzh">Spread out, never more than two days in a row, and on days with a free gap. Applying replaces this week's training days; your saved workouts stay.</p>
 <div class="acts"><button class="btn ghost" data-a="mclose">Cancel</button><button class="btn pri" data-a="wbapply">Apply to my week</button></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.matches&&t.matches('.rng.rl[data-wb]')){WB[t.dataset.wb]=+t.value;wbDraw()}});
function wbDraw(){const m=$('.mdl'),y=m?m.scrollTop:0;openModal(wbHTML(),'wide');const n=$('.mdl');n&&(n.scrollTop=y)}
Object.assign(ACT,{
 wbopen(){if(S.lift.active){toast('<b>Finish or leave your workout first</b>','move');return}WB.n=Math.min(6,Math.max(2,S.lift.week.filter(Boolean).length||WB.n));wbDraw()},
 wbset(d){WB[d.g]=d.k;wbDraw()},
 wbapply(){const P=WB.plan||wbBuild(),wk=Array(7).fill(null),at={};P.forEach(x=>{const key=WB.src==='mine'?x.k:'wk_'+x.k;if(WB.src!=='mine')S.lift.tpl[key]={name:x.T.name,ex:x.T.ex};wk[x.d]=key;if(x.start!=null)at[x.d]=x.start});S.lift.week=wk;S.lift.at=at;syncLift();save();closeModal();paint();toast(`<b>Week planned</b><span>${P.length} sessions, ${P.map(x=>DAYS[x.d]).join(' · ')}</span>`,'move')}});
const wbCard=()=>S.lift.active?'':`<section class="card wbc p-move"><span class="hic">${ico('cal',22)}</span><span class="hmid"><b>Plan my week</b><small>${weekTarget()?weekTarget()+' sessions now. ':''}Fit training around your calendar.</small></span><button class="btn sm pri" data-a="wbopen">Plan</button></section>`;
