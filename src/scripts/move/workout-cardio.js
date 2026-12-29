/* Move: the Workout start page, Cardio, and Challenges (a rough fitness level) */
const wkKey=d=>iso(weekStart(fromIso(d)));
/* ---------- Workout ---------- */
PAGES.workout=()=>{const k=plannedKey(),T=S.lift.tpl[k],wc=weekCount(),wt=Math.max(1,weekTarget());
 return `${dayHead({k:'Move · Workout',big:S.lift.active?'Workout in progress':trainedToday()?'Done for today':T?T.name:missed()?'Catch up: '+esc(S.lift.tpl[missed().k].name):'Rest day',status:`${wc} of ${wt} this week`,pct:wc/wt,label:'Sessions this week',cls:'p-move',nav:railBtn()})}
 <div class="grid g21"><div class="stack">${replanNote()}${todayCard()}${quickTiles()}${wbCard()}${readCard()}
  <section class="card p-move"><h2>Your workouts<button class="btn sm" data-a="editw">${ico('edit',16)}Edit</button></h2>${Object.entries(S.lift.tpl).map(([key,t])=>{const days=S.lift.week.map((x,i)=>x===key?DAYS[i]:'').filter(Boolean);return `<div class="rs"><div><b>${esc(t.name)}</b><small>${t.ex.length} exercises · about ${estMin(t)} min${days.length?' · '+days.join(', '):''}</small></div><button class="btn sm" data-a="startTpl" data-k="${key}" aria-label="Start ${esc(t.name)}">${ico('play',16)}Start</button></div>`}).join('')}</section>${templatesCard()}${cardioQuick()}</div>
 <div class="stack">${weekCard()}${recentCard()}${toolsCard()}</div></div>`};

/* ---------- Cardio ---------- */
const CT={run:['Run','route'],ride:['Ride','route'],walk:['Walk','route'],row:['Row','route'],swim:['Swim','route'],hike:['Hike','route'],football:['Football','route'],basketball:['Basketball','route'],tennis:['Tennis','route'],boxing:['Boxing','route'],rope:['Jump rope','route'],hiit:['HIIT','route']};
const pace=c=>{if(!c.km)return c.min+' min';if(c.type==='ride')return(c.km/(c.min/60)).toFixed(1)+' km/h';const m=c.min/c.km,mm=Math.floor(m),ss=Math.round((m-mm)*60);return mm+':'+pad(ss===60?0:ss)+' /km'};
const cardioWeek=k=>S.cardio.filter(c=>wkKey(c.date)===k);
const cardioWeeks=()=>{const t0=weekStart(),o=[];for(let w=-7;w<=0;w++){const k=iso(addD(t0,w*7)),a=cardioWeek(k);o.push({k,km:a.reduce((n,c)=>n+c.km,0),min:a.reduce((n,c)=>n+c.min,0),cur:w===0})}return o};
let CARD={type:'run'};
PAGES.cardio=()=>{const W=cardioWeeks(),cw=W[7],list=[...S.cardio].sort((a,b)=>a.date<b.date?1:-1),mx=Math.max(1,...W.map(x=>x.km)),runs=S.cardio.filter(c=>c.type==='run'),fast=runs.length?runs.reduce((a,c)=>c.min/c.km<a.min/a.km?c:a):null,far=runs.length?runs.reduce((a,c)=>c.km>a.km?c:a):null;
 return `${dayHead({k:'Move · Cardio',big:cw.km.toFixed(1).replace(/\.0$/,'')+' km this week',status:`${cw.min} of 150 min`,pct:Math.min(1,cw.min/150),pl:cw.min+' min',label:'Active minutes this week toward 150',cls:'p-move',note:S.sample?'':'',nav:'<button class="btn pri sm" data-a="cardnew">'+ico('plus',16)+'Log cardio</button>'+railBtn()})}
 ${walkCard()}
 <div class="grid g21"><div class="stack">
  <section class="card focus p-move"><h2>Weekly distance<small>kilometres, last 8 weeks</small></h2><div class="bars vol">${W.map(x=>`<div class="b ${x.cur?'hi':''}"><div class="pl"><em class="num">${x.km?Math.round(x.km):''}</em><i style="height:${x.km/mx*100}%"></i></div><span class="lb num">${fromIso(x.k).getDate()}</span></div>`).join('')}</div></section>
  <section class="card p-move"><h2>Recent<small>${list.length} logged</small></h2>${list.length?list.slice(0,8).map(c=>`<div class="rs"><div><b>${CT[c.type][0]}${c.km?' · '+c.km+' km':''}</b><small>${relDay(c.date)} · ${c.min} min${c.km?' · '+pace(c):''}${c.eff?' · '+c.eff.toLowerCase():''}</small></div><button class="ib" style="width:44px;height:44px;border:0;background:none" data-a="carddel" data-id="${c.id}" aria-label="Delete">${ico('trash',17)}</button></div>`).join(''):'<p class="mut">Nothing logged yet. A run, a ride or a walk counts: tap Log cardio.</p>'}</section></div>
 <div class="stack"><section class="card p-move"><h2>Personal bests</h2>${fast?`<div class="rs"><div><b>Fastest run pace</b><small>${relDay(fast.date)} · ${fast.km} km</small></div><span class="num">${pace(fast)}</span></div><div class="rs"><div><b>Longest run</b><small>${relDay(far.date)}</small></div><span class="num">${far.km} km</span></div>`:'<p class="mut">Log a run and your bests show up here.</p>'}</section>
  <section class="card p-move"><h2>This week</h2><div class="stats"><div class="stat"><b class="num">${cw.km.toFixed(1).replace(/\.0$/,'')}</b><small>km</small></div><div class="stat"><b class="num">${cw.min}</b><small>minutes</small></div><div class="stat"><b class="num">${cardioWeek(W[7].k).length}</b><small>sessions</small></div></div><p class="hint">Aim for 150 active minutes a week. Easy effort counts.</p></section></div></div>`};
Object.assign(ACT,{
 cardnew(){openModal(`<h2>Log cardio<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="card"><div class="fld"><label for="c-t">Type</label><select class="inp" id="c-t" name="type">${Object.entries(CT).map(([k,v])=>`<option value="${k}" ${k===CARD.type?'selected':''}>${v[0]}</option>`).join('')}</select></div><div class="frow"><div class="fld"><label for="c-k">Distance (km)</label><input class="inp" id="c-k" name="km" type="number" step="0.1" min="0.1" required inputmode="decimal"></div><div class="fld"><label for="c-m">Time (minutes)</label><input class="inp" id="c-m" name="min" type="number" step="1" min="1" required inputmode="numeric"></div></div><div class="fld"><label for="c-d">Date</label><input class="inp" id="c-d" name="date" type="date" value="${todayStr()}" max="${todayStr()}"></div><div class="acts"><button class="btn pri" type="submit">Save</button></div></form>`)},
 carddel(d){S.cardio=S.cardio.filter(c=>c.id!==d.id);save();paint()}
});
Object.assign(FORM,{card(f){const v=Object.fromEntries(new FormData(f)),km=+v.km,mn=+v.min;if(!(km>0&&mn>0))return;CARD.type=v.type;S.cardio.push({id:uid(),date:v.date||todayStr(),type:v.type,km:Math.round(km*10)/10,min:Math.round(mn)});closeModal();update();toast(`<b>${CT[v.type][0]} logged</b><span>${km} km in ${Math.round(mn)} min</span>`,'move')}});

/* ---------- Challenges: a rough fitness level from your lifts, a few quick tests and your cardio ---------- */
const TESTS=[
 {id:'pushups',n:'Push-ups',d:'Most strict reps in one set',u:'reps',lad:[10,20,30,40,50],hi:1},
 {id:'plank',n:'Plank hold',d:'Forearm plank, hold until your form breaks',u:'sec',lad:[30,60,90,120,180],hi:1},
 {id:'squats',n:'Bodyweight squats',d:'Full-depth reps in 60 seconds',u:'reps',lad:[20,30,40,50,60],hi:1},
 {id:'mile',n:'1.6 km run',d:'Run or run-walk it as fast as you can',u:'min',lad:[12,10,9,8,7],hi:0}
];
const LVN=['Not yet','Beginner','Novice','Intermediate','Advanced','Elite'];
const stepsOf=(t,v)=>t.lad.filter(x=>t.hi?v>=x:v<=x).length;
function fitness(){const parts=[],why=[];
 const st=BIG4.map(b=>rankOf(bestE1(b.id),S.lift.bw,b.curve)).filter(Boolean);if(st.length){parts.push([.4,st.reduce((n,r)=>n+(r.ti*3+r.si+r.pct)/26,0)/st.length]);why.push(st.length+' of 4 big lifts')}
 const ts=TESTS.filter(t=>S.chal.tests[t.id]);if(ts.length){parts.push([.4,ts.reduce((n,t)=>n+stepsOf(t,S.chal.tests[t.id].v)/5,0)/ts.length]);why.push(ts.length+' of 4 tests')}
 const cm=cardioWeeks()[7].min;if(S.cardio.length){parts.push([.2,Math.min(1,cm/150)]);why.push('cardio')}
 const w=parts.reduce((n,p)=>n+p[0],0),sc=w?Math.round(parts.reduce((n,p)=>n+p[0]*p[1],0)/w*100):0,lv=sc<20?0:sc<40?1:sc<60?2:sc<80?3:4;
 return{sc,lv:['Beginner','Novice','Intermediate','Advanced','Elite'][lv],why,has:parts.length>0}}
const prsWeek=()=>S.lift.sessions.some(s=>s.prs.length&&s.date>=iso(addD(new Date(),-7)));
const CHALS=[
 {id:'w4',n:'Four sessions this week',d:'Train four times, Monday to Sunday',f:()=>[weekCount(),4,'sessions']},
 {id:'k20',n:'20 km of cardio this week',d:'Any mix of run, ride, walk and row',f:()=>[Math.round(cardioWeeks()[7].km),20,'km']},
 {id:'pr',n:'Set a PR in the last 7 days',d:'Beat an estimated one-rep max',f:()=>[prsWeek()?1:0,1,'']},
 {id:'bb',n:'Bench your bodyweight',d:'Estimated one-rep max at your bodyweight',f:()=>[Math.round(bestE1('bench')*10)/10,S.lift.bw,'kg']},
 {id:'t4',n:'Log all four fitness tests',d:'Push-ups, plank, squats and the 1.6 km',f:()=>[TESTS.filter(t=>S.chal.tests[t.id]).length,4,'']}
];
PAGES.challenges=()=>{const F=fitness(),n=CHALS.filter(c=>{const[a,b]=c.f();return a>=b}).length;
 return `${dayHead({k:'Move · Challenges',big:F.has?F.lv:'Take a test',status:F.has?'Score '+F.sc+' of 100':'Log a test to get a level',pct:F.has?F.sc/100:null,pl:F.sc+'',label:'Rough fitness level',cls:'p-move',note:F.has?'Rough gauge from '+F.why.join(', ')+'. Not a medical test.':'Your level comes from your lifts, four quick tests and your cardio.',nav:railBtn()})}
 <div class="grid g2"><section class="card focus p-move"><h2>Quick tests<small>${TESTS.filter(t=>S.chal.tests[t.id]).length} of 4 logged</small></h2>${TESTS.map(t=>{const r=S.chal.tests[t.id],s=r?stepsOf(t,r.v):0,nx=t.lad[s];return `<div class="rs"><div><b>${t.n}</b><small>${r?`${LVN[s]} · ${relDay(r.date)}`:t.d}${r&&nx!=null?` · next level at ${nx} ${t.u}`:''}</small></div><div style="display:flex;align-items:center;gap:10px"><span class="num"><b>${r?r.v+' '+t.u:'None'}</b></span><button class="btn sm" data-a="testnew" data-id="${t.id}">${r?'Retest':'Log'}</button></div></div>`}).join('')}</section>
 <section class="card p-move"><h2>This week<small>${n} of ${CHALS.length} done</small></h2>${CHALS.map(c=>{const[a,b,u]=c.f(),d=a>=b;return `<div class="rk"><div><b>${c.n}${d?' · done':''}</b><small>${c.d}${b>1?` · ${a} of ${b}${u?' '+u:''}`:''}</small></div>${bar(Math.min(1,a/b),'var(--c)')}</div>`}).join('')}</section></div>
 <div class="grid g2 mt">${laddersCard()}${laborsCard()}</div>`};
Object.assign(ACT,{testnew(d){const t=TESTS.find(x=>x.id===d.id),r=S.chal.tests[t.id];openModal(`<h2>${t.n}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:14px">${t.d}.</p><form data-f="test" data-id="${t.id}"><div class="fld"><label for="x-v">Your result (${t.u})</label><input class="inp" id="x-v" name="v" type="number" step="${t.id==='mile'?'0.1':'1'}" min="0" required inputmode="decimal" value="${r?r.v:''}"></div><div class="acts"><button class="btn pri" type="submit">Save</button></div></form>`)}});
Object.assign(FORM,{test(f,d){const v=+new FormData(f).get('v');if(!(v>0))return;S.chal.tests[d.id]={v,date:todayStr()};closeModal();update();toast(`<b>${TESTS.find(t=>t.id===d.id).n} saved</b><span>${LVN[stepsOf(TESTS.find(t=>t.id===d.id),v)]}</span>`,'move')}});
