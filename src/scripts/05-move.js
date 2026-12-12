/* Move: today's workout, the week, recovery honeycomb, recent sessions; routine editor and session builder */
const moveSeg=cur=>`<div class="seg p-move">${[['progress','Lifts'],['history','Workouts']].map(([k,n])=>`<a class="${cur===k?'on':''}" href="#/${k}">${n}</a>`).join('')}</div>`;
const relDay=date=>{const t=todayStr();if(date===t)return'Today';if(date===iso(addD(new Date(),-1)))return'Yesterday';const d=fromIso(date);return DAYS[dIdx(d)]+' '+d.getDate()+' '+MONL[d.getMonth()].slice(0,3)};
const estMin=T=>Math.round(T.ex.reduce((n,e,i)=>n+e.s*(i&&T.ex[i-1].ss?2.4:3.4),0)+6);
const recCol=p=>p>=.85?'var(--move)':'var(--mut)';

const prChips=ids=>ids.length?`<div class="prl">${ids.map(id=>`<span class="chip pr">${hexMark('kept',14)}${esc(EXI[id].n)} · PR</span>`).join('')}</div>`:'';
function todayCard(){const A=S.lift.active,k=plannedKey(),T=S.lift.tpl[k],done=sessionsOn(todayStr());
 if(A){const tot=A.ex.reduce((n,e)=>n+e.sets.length,0),d=A.ex.reduce((n,e)=>n+e.sets.filter(s=>s.done).length,0);
  return `<section class="card focus p-move"><div class="tk">Workout in progress</div><div class="gp" style="margin:12px 0 18px">${bar(tot?d/tot:0)}<small class="num" style="width:auto">${d} of ${tot} sets</small></div><div class="phr"><button class="btn pri" data-a="resume">${ico('play',16)}Resume workout</button><button class="btn ghost" data-a="leave">Discard</button></div></section>`}
 if(done.length){const s=done[done.length-1];return `<section class="card focus p-move"><div class="tk">Done today</div><div class="stats" style="margin:14px 0"><div class="stat"><b class="num">${s.dur}</b><small>minutes</small></div><div class="stat"><b class="num">${s.ex.reduce((n,e)=>n+e.sets.length,0)}</b><small>sets</small></div><div class="stat"><b class="num">${volTxt(s.vol)}</b><small>volume</small></div></div>${prChips(s.prs)}${(()=>{const nw=nextWorkout();return `<p class="nxl"><b>Next:</b> ${nw?esc(nw.T.name)+', '+nw.when:'nothing planned'}</p><div class="phr" style="margin-top:14px">${nw?`<button class="btn pri" data-a="startTpl" data-k="${nw.k}">${ico('play',16)}Start ${esc(nw.T.name)}</button>`:''}<button class="btn" data-a="build">Build a session</button></div>`})()}</section>`}
 const m=typeof missed==='function'&&missed();
 if(m){const M=S.lift.tpl[m.k];return `<section class="card focus p-move"><div class="tk">Catch up · missed ${DAYL[m.i]} · about ${estMin(M)} min</div><p class="tcx">Today is free, so it fits here and your week stays on track.</p>${exList(M)}<button class="btn pri big" data-a="misstart" data-k="${m.k}">${ico('play',18)}Start ${esc(M.name)}</button><div class="phr tsub"><button class="btn ghost sm" data-a="missoff">Skip it this week</button></div></section>`}
 if(!k||!T)return `<section class="card focus p-move"><div class="tk">Today</div><p class="tcx big">Rest day. Recovery is part of the plan.</p><p class="tcx">Want to train anyway? Pick a workout below or start an empty one.</p><div class="phr tsub"><button class="btn ghost sm" data-a="rday" data-d="${dow()}">Change today’s plan</button></div></section>`;
 return `<section class="card focus p-move"><div class="tk">Up next · about ${estMin(T)} min · your last numbers are filled in</div>${exList(T)}<button class="btn pri big" data-a="startToday">${ico('play',18)}Start ${esc(T.name)}</button><div class="phr tsub"><button class="btn ghost sm" data-a="lenpick">Short on time</button></div></section>`}
const exList=T=>`<ul class="exl" style="margin-top:8px">${T.ex.map(e=>{const L=EXI[e.id],p=prevFor(e.id,0);return `<li><span>${esc(L.n)}</span><small class="num">${e.s} × ${e.r}${p&&L.t==='w'?' · last '+dw(p.w):''}</small></li>`}).join('')}</ul>`;

function weekCard(){const wd=weekDays();
 return `<section class="card p-move"><h2>This week<small class="num">${weekCount()} of ${weekTarget()} sessions</small></h2><div class="wkr">${wd.map(x=>{const k=S.lift.week[x.i],T=k&&S.lift.tpl[k],kept=sessionsOn(x.date).length>0,kind=x.today?(kept?'today-kept':'today'):kept?'kept':T&&x.future?'planned':'none';
  return `<button class="wc ${x.today?'td':''}" data-a="rday" data-d="${x.i}" aria-label="${DAYL[x.i]}: ${T?T.name:'rest'}${kept?', trained':''}. Tap to change">${hexMark(kind,28)}<b>${x.today?'Today':DAYS[x.i]}</b><small>${kept?esc(sessionsOn(x.date)[0].name.replace(/ Day$/,'')):T?esc(T.name.replace(/ Day$/,'')):'Rest'}</small></button>`}).join('')}</div><p class="hint">Tap a day to change what you train.</p><div class="phr"><button class="btn sm" data-a="editw">${ico('edit',16)}Edit workouts</button></div></section>`}

function nextUp(r){const t=dow();for(let k=trainedToday()||!plannedKey()?1:0;k<8;k++){const i=(t+k)%7,key=S.lift.week[i];if(key){const T=S.lift.tpl[key],pri=[...new Set(T.ex.map(e=>EXI[e.id].m))],slow=pri.filter(m=>r[m].pct<.85);return `<b>Next in your routine:</b> ${esc(T.name)} ${k===0?'today':k===1?'tomorrow':'on '+DAYL[i]}. ${slow.length?'Not yet recovered for it: '+slow.map(m=>MNAME[m].toLowerCase()).join(', ')+'.':'The muscles it works are all ready.'}`}}return''}
/* body diagram: front and back, each muscle tinted by how recovered it is; tap one for its name and percent */
let BODYV='body',BODYSEL='';
const sym=d=>`<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 100 0)"/>`;
const BFR={shoulders:sym('M30 36Q22 38 21 48Q21 54 28 54Q34 50 35 42Z'),chest:sym('M49 38L36 40Q31 44 33 52Q38 59 49 57Z'),biceps:sym('M20 54Q15 62 17 74Q22 78 26 74Q28 62 27 55Z'),core:'<path d="M41 58H59V92Q50 96 41 92Z"/>',quads:sym('M49 100Q38 98 33 104Q30 126 35 150Q42 154 48 148Q50 124 49 100Z'),calves:sym('M35 158Q31 172 34 190Q39 194 43 190Q45 172 44 158Z')};
const BBK={back:'<path d="M50 34L38 38L31 48Q32 66 40 80Q50 86 60 80Q68 66 69 48L62 38Z"/>',shoulders:BFR.shoulders,triceps:sym('M20 54Q15 64 18 76Q23 78 26 74Q28 62 27 55Z'),glutes:sym('M49 88Q38 86 34 94Q34 106 44 108Q50 106 49 88Z'),hamstrings:sym('M49 110Q38 108 34 114Q32 132 36 152Q42 156 48 150Q50 130 49 110Z'),calves:BFR.calves};
const bodyBase='<circle cx="50" cy="16" r="10"/><path d="M45 24h10v8H45z"/><path d="M33 34H67L65 98H35Z"/><path d="M16 78Q12 92 12 104Q16 108 20 104Q23 92 25 78Z"/><path d="M84 78Q88 92 88 104Q84 108 80 104Q77 92 75 78Z"/><path d="M35 96H65L66 150L62 196H55L50 150L45 196H38L34 150Z"/>';
function bodySVG(M,r,nm){return `<figure class="bfig"><svg viewBox="0 0 100 200" role="group" aria-label="${nm} view of the body, muscles tinted by recovery"><g class="bbase">${bodyBase}</g>${Object.entries(M).map(([m,d])=>{const x=r[m],ok=x.pct>=.85;return `<g class="bm ${ok?'ok':''} ${BODYSEL===m?'sel':''}" style="fill:${ok?'var(--move)':`color-mix(in srgb,var(--move) ${Math.round(x.pct*65)}%,var(--t2))`}" data-a="mbody" data-m="${m}" tabindex="0" role="button" aria-label="${MNAME[m]}: ${ok?'ready':Math.round(x.pct*100)+' percent recovered'}">${d}</g>`}).join('')}</svg><figcaption>${nm}</figcaption></figure>`}
function bodyMap(r){const sel=BODYSEL&&r[BODYSEL];return `<div class="bwrap">${bodySVG(BFR,r,'Front')}${bodySVG(BBK,r,'Back')}</div><p class="bcap" aria-live="polite">${sel?`<b>${MNAME[BODYSEL]}</b> ${sel.pct>=.85?'is ready to train':Math.round(sel.pct*100)+'% recovered'}${sel.days!=null?' · last trained '+(sel.days?sel.days+' day'+(sel.days>1?'s':'')+' ago':'today'):''}`:'Tap a muscle to see how recovered it is. Orange means ready.'}</p>`}
function recoveryCard(){const r=recovery(),rows=[MUSCLES.slice(0,3),MUSCLES.slice(3,7),MUSCLES.slice(7)],ready=MUSCLES.filter(m=>r[m].pct>=.85);
 return `<section class="card p-move"><h2>Muscle recovery<span class="seg2"><button class="${BODYV==='body'?'on':''}" data-a="rview" data-v="body">Body</button><button class="${BODYV==='grid'?'on':''}" data-a="rview" data-v="grid">Grid</button></span></h2>${BODYV==='body'?bodyMap(r):''}<div class="hcw" ${BODYV==='body'?'hidden':''}><div class="hcomb">${rows.map(row=>`<div class="hrow">${row.map(m=>{const x=r[m],ok=x.pct>=.85;return `<div class="hc ${ok?'ok':''}" style="--c:${recCol(x.pct)}" role="img" aria-label="${MNAME[m]}: ${ok?'ready':Math.round(x.pct*100)+' percent recovered'}"><b>${MNAME[m]}</b><small class="num">${ok?'Ready':Math.round(x.pct*100)+'%'}</small></div>`}).join('')}</div>`).join('')}</div></div><p class="rdy">${nextUp(r)}</p><p class="rdy sub">${ready.length===MUSCLES.length?'Everything is recovered. Train what you like.':ready.length?`<b>Ready to train:</b> ${ready.map(m=>MNAME[m]).slice(0,6).join(', ')}`:'Everything is still recovering. Take it easy today.'}</p></section>`}

function recentCard(){const L=[...S.lift.sessions].sort((a,b)=>a.date<b.date?1:-1).slice(0,3);
 return `<section class="card p-move"><h2>Recent<a class="lk" href="#/history">All history</a></h2>${L.length?L.map(s=>`<div class="rs"><div><b>${esc(s.name)}</b><small>${relDay(s.date)} · ${s.dur} min${s.prs.length?' · '+s.prs.length+' PR':''}</small></div><span class="num">${volTxt(s.vol)}</span></div>`).join(''):'<p class="mut">No workouts yet. Your first one shows up here.</p>'}</section>`}

function ranksCard(){return `<section class="card p-move"><h2>Lift ranks<a class="lk" href="#/progress">Progress</a></h2>${BIG4.map(b=>{const e=bestE1(b.id),r=rankOf(e,S.lift.bw,b.curve);return `<div class="rk"><div><b>${b.n}</b><small>${r?`${r.tier} ${r.sub}`:'Not ranked yet'}</small></div>${r?bar(r.pct):`<small class="dim">Log it once to get ranked</small>`}</div>`}).join('')}</section>`}


/* ---------- routine: pick what a weekday is ---------- */
Object.assign(ACT,{
 rday(d){const i=+d.d,cur=S.lift.week[i];openModal(`<h2>${DAYL[i]}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="opts">${Object.entries(S.lift.tpl).map(([k,T])=>`<button class="opt ${cur===k?'on':''}" data-a="setday" data-d="${i}" data-k="${k}"><b>${esc(T.name)}</b><small>${T.ex.length} exercises · about ${estMin(T)} min</small></button>`).join('')}<button class="opt ${!cur?'on':''}" data-a="setday" data-d="${i}" data-k=""><b>Rest day</b><small>Nothing planned</small></button></div><div class="acts"><button class="btn" data-a="editw">Edit workouts</button></div>`)},
 setday(d){S.lift.week[+d.d]=d.k||null;syncLift();save();closeModal();update(0,1)},
 editw(){openModal(`<h2>Your workouts<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="opts">${Object.entries(S.lift.tpl).map(([k,T])=>`<button class="opt" data-a="tpl" data-k="${k}"><b>${esc(T.name)}</b><small>${T.ex.map(e=>EXI[e.id].n).slice(0,4).join(', ')}${T.ex.length>4?'…':''}</small></button>`).join('')}</div><div class="acts"><button class="btn" data-a="tpl" data-k="">${ico('plus',16)}New workout</button><button class="btn" data-a="pgopen">Paste a program</button><button class="btn pri" data-a="build">Build one</button></div>`)},
 tpl(d){const k=d.k||('w'+uid().slice(0,4)),T=S.lift.tpl[k]||{name:'New workout',ex:[]};TPLE={k,T:JSON.parse(JSON.stringify(T)),isNew:!S.lift.tpl[k]};tplModal()},
 tdel(){const k=TPLE.k;Object.keys(S.lift.tpl).length<2?toast('<b>Keep at least one workout</b>'):(delete S.lift.tpl[k],S.lift.week=S.lift.week.map(x=>x===k?null:x),syncLift(),save(),closeModal(),update(0,1))},
 tsave(){const e=TPLE;e.T.name=($('#t-n').value.trim()||'Workout');S.lift.tpl[e.k]=e.T;if(e.isNew&&!S.lift.week.includes(e.k)){}syncLift();save();closeModal();update(0,1)},
 tadd(){TPLE.T.name=$('#t-n').value;openPicker(id=>{TPLE.T.ex.push({id,s:3,r:EXI[id].r});tplModal()})},
 trm(d){TPLE.T.name=$('#t-n').value;TPLE.T.ex.splice(+d.i,1);tplModal()},
 tup(d){const i=+d.i;if(i>0){TPLE.T.name=$('#t-n').value;const a=TPLE.T.ex;[a[i-1],a[i]]=[a[i],a[i-1]];tplModal()}}
});
let TPLE=null;
function tplModal(){const {T,isNew}=TPLE;openModal(`<h2>${isNew?'New workout':'Edit workout'}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="fld"><label for="t-n">Name</label><input class="inp" id="t-n" value="${esc(T.name)}"></div>
 <div class="tex">${T.ex.map((e,i)=>`<div class="te"><span><b>${esc(EXI[e.id].n)}</b><small>${MNAME[EXI[e.id].m]}</small></span><input class="inp ts" aria-label="Sets" inputmode="numeric" value="${e.s}" data-a="noop" data-tsi="${i}" data-tf="s"><span class="x">×</span><input class="inp tr" aria-label="Reps" value="${esc(e.r)}" data-tsi="${i}" data-tf="r"><button class="ib q" data-a="tup" data-i="${i}" aria-label="Move up">${ico('chev',16,'up')}</button><button class="ib q" data-a="trm" data-i="${i}" aria-label="Remove">${ico('x',16)}</button></div>`).join('')||'<p class="mut">No exercises yet.</p>'}</div>
 <div class="acts" style="margin-top:12px"><button class="btn ghost" data-a="tadd">${ico('plus',16)}Add exercise</button>${isNew?'':'<button class="btn ghost" data-a="tdel">Delete</button>'}<button class="btn pri" data-a="tsave">Save</button></div>`,'wide')}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.tsi!=null&&TPLE){const x=TPLE.T.ex[+t.dataset.tsi];if(t.dataset.tf==='s')x.s=Math.max(1,Math.min(10,parseInt(t.value)||1));else x.r=t.value}});

/* ---------- session builder (Areviax idea: muscle-balanced, compounds first) ---------- */
let BLD={type:'push',mins:60,eq:'gym',seed:1,res:null};
function bldModal(){BLD.res=buildSession(BLD.type,BLD.mins,BLD.eq,BLD.seed*977);
 const chip=(g,k,n,cur)=>`<button class="chip n ${cur===k?'on':''}" data-a="bset" data-g="${g}" data-k="${k}" aria-pressed="${cur===k}">${n}</button>`;
 openModal(`<h2>Build a workout<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>
 <div class="bf"><small>Focus</small><div class="chips">${Object.entries(SESSION_TYPES).map(([k,t])=>chip('type',k,t.n,BLD.type)).join('')}</div></div>
 <div class="bf"><small>Time</small><div class="chips">${[30,45,60,75].map(m=>chip('mins',m,m+' min',BLD.mins)).join('')}</div></div>
 <div class="bf"><small>Equipment</small><div class="chips">${[['gym','Full gym'],['dumbbell','Dumbbells'],['bodyweight','Bodyweight']].map(([k,n])=>chip('eq',k,n,BLD.eq)).join('')}</div></div>
 <ul class="exl bx">${BLD.res.ex.map(e=>`<li><span>${esc(EXI[e.id].n)}<small class="dim"> ${MNAME[EXI[e.id].m]}</small></span><small class="num">${e.s} × ${e.r}</small></li>`).join('')}</ul>
 <div class="acts"><button class="btn ghost" data-a="bshuf">Reshuffle</button><button class="btn" data-a="bsave">Save as workout</button><button class="btn pri" data-a="bgo">Start now</button></div>`,'wide')}
Object.assign(ACT,{
 build(){closeModal();bldModal()},
 bset(d){BLD[d.g]=d.g==='mins'?+d.k:d.k;BLD.seed++;bldModal()},
 bshuf(){BLD.seed++;bldModal()},
 bgo(){const r=BLD.res;closeModal();newSession(r.name,null,r.ex)},
 bsave(){const r=BLD.res,k='b'+uid().slice(0,4);S.lift.tpl[k]={name:r.name,ex:r.ex};save();closeModal();update(0,1);toast(`<b>Saved</b><span>${esc(r.name)}</span>`,'move')},
 noop(){}
});

Object.assign(ACT,{rview(d){BODYV=d.v;paint()},mbody(d){BODYSEL=BODYSEL===d.m?'':d.m;paint()}});
