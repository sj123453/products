/* Move, part 3: more from Areviax. Session length (Full / Short / Minimum), plate calculator, "something hurts" check-in, 3-minute rescue,
   log a past workout, how a lift felt (sets the next weight), skill ladders, milestones, consistency grid, muscle balance, plateaus, measurements. */
Object.assign(IC,{plates:'<path d="M2.500 12h19"/><rect x="5" y="6.500" width="3.200" height="11" rx="1"/><rect x="15.800" y="6.500" width="3.200" height="11" rx="1"/><rect x="8.800" y="8.800" width="2" height="6.400" rx=".7"/><rect x="13.200" y="8.800" width="2" height="6.400" rx=".7"/>',
 band:'<path d="M5 12a7 7 0 0 1 14 0v0a7 7 0 0 1-14 0z"/><path d="M9 12h6"/>',bolt2:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',back:'<path d="M15 5l-7 7 7 7"/>'});

/* ---------- session length: never zero ---------- */
const LENS={full:['Full','Every exercise and every set'],short:['Short','Only the big compound lifts'],min:['Minimum','One key lift. Never zero, so the habit keeps going']};
function lenEx(T,m){if(m==='full')return T.ex;const big=T.ex.filter(e=>EXI[e.id].big),u=a=>a.map(e=>Object.assign({},e,{ss:0}));if(m==='min')return u([big[0]||T.ex[0]]);return u(big.length>=2?big:T.ex.slice(0,Math.max(2,Math.ceil(T.ex.length/2))))}

/* ---------- plate calculator ---------- */
const PLT={kg:[25,20,15,10,5,2.5,1.25],lb:[45,35,25,10,5,2.5]},BARS={kg:[20,15,10],lb:[45,35,25]};
let PCW={w:'',bar:0};
function plates(tot,bar,u){let side=(tot-bar)/2;if(!(side>0))return null;const used=[];for(const p of PLT[u])while(side>=p-1e-6){used.push(p);side-=p}return{used,got:Math.round((bar+used.reduce((n,p)=>n+p,0)*2)*100)/100}}
function pcHTML(){const u=U(),bar=PCW.bar||BARS[u][0],w=parseFloat(String(PCW.w).replace(',','.')),r=w>bar?plates(w,bar,u):null,mx=PLT[u][0];
 if(!(w>0))return '<p class="mut">Type the total you want on the bar.</p>';if(w<=bar)return `<p class="mut">That is just the bar (${bar} ${u}).</p>`;if(!r||!r.used.length)return `<p class="mut">Too light to load evenly. The closest is the empty bar, ${bar} ${u}.</p>`;
 const cnt=PLT[u].map(p=>[p,r.used.filter(x=>x===p).length]).filter(x=>x[1]);
 return `<div class="pcv" role="img" aria-label="One side of the bar"><i class="pcb"></i>${r.used.map(p=>`<i class="pcp${p>=PLT[u][1]?' big':''}" style="--h:${(.38+.62*p/mx).toFixed(2)}"><b>${p}</b></i>`).join('')}<i class="pcc"></i></div><p class="pcl"><b>On each side:</b> ${cnt.map(([p,n])=>n+' × '+p+' '+u).join(', ')}</p>${Math.abs(r.got-w)>.01?`<p class="mut">You can’t load exactly ${w} ${u}. The closest is <b>${r.got} ${u}</b>.</p>`:`<p class="mut">Bar ${bar} ${u} plus the plates above makes ${r.got} ${u}.</p>`}`}
function plateModal(){const u=U();openModal(`<h2>Plate calculator<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="frow"><div class="fld"><label for="pc-w">Total weight (${u})</label><input class="inp" id="pc-w" inputmode="decimal" value="${esc(PCW.w)}" placeholder="e.g. ${u==='kg'?100:225}"></div><div class="fld"><label>Bar</label><div class="chips">${BARS[u].map(b=>`<button class="chip n ${(PCW.bar||BARS[u][0])===b?'on':''}" data-a="pcbar" data-b="${b}" aria-pressed="${(PCW.bar||BARS[u][0])===b}">${b} ${u}</button>`).join('')}</div></div></div><div id="pc-r" class="pcr">${pcHTML()}</div>`)}
document.addEventListener('input',e=>{if(e.target.id==='pc-w'){PCW.w=e.target.value;$('#pc-r').innerHTML=pcHTML()}});

/* ---------- something hurts: what you can still train (not medical advice) ---------- */
const HURT={knee:['Knee',['quads','glutes','hamstrings','calves']],shoulder:['Shoulder',['shoulders','chest','triceps','back']],back:['Lower back',['back','hamstrings','glutes','core']],wrist:['Wrist',['chest','shoulders','triceps','biceps']],elbow:['Elbow',['biceps','triceps','chest','back']],hip:['Hip',['glutes','quads','hamstrings']],ankle:['Ankle',['quads','glutes','calves','hamstrings']],neck:['Neck',['shoulders','back']]};
let HSEL='';
const hurtSafe=p=>{const r=HURT[p][1];return LIB.filter(e=>!r.includes(e.m)&&!e.s.some(m=>r.includes(m))).sort((a,b)=>(b.big||0)-(a.big||0))};
function hurtModal(){const h=HSEL&&HURT[HSEL],safe=h?hurtSafe(HSEL):[],okM=h?MUSCLES.filter(m=>!h[1].includes(m)):[];
 openModal(`<h2>Something hurts?<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:12px">Tap where. You’ll see what you can still train without loading it.</p><div class="chips" style="margin-bottom:14px">${Object.entries(HURT).map(([k,[n]])=>`<button class="chip n ${HSEL===k?'on':''}" data-a="hurt" data-k="${k}" aria-pressed="${HSEL===k}">${n}</button>`).join('')}</div>
 ${h?`<div class="hurt"><b>Still fair game</b><p>${okM.map(m=>MNAME[m]).join(', ')}</p></div><ul class="exl bx">${safe.slice(0,6).map(e=>`<li><span>${esc(e.n)}<small class="dim"> ${MNAME[e.m]}</small></span><small class="num">${e.r}</small></li>`).join('')}</ul><div class="acts"><button class="btn pri" data-a="hurtgo">${ico('play',16)}Start with these</button></div>`:''}
 <p class="fn" style="margin-top:12px">Not medical advice. Stop if anything feels wrong, and see a professional if pain lasts more than a few days.</p>`,'wide')}

/* ---------- 3-minute rescue: for a day that would otherwise be zero ---------- */
const RESC=[['bw_squat',20,'20 bodyweight squats'],['pushup',15,'15 push-ups (knees down is fine)'],['plank',30,'30-second plank'],['glute_bridge',15,'15 glute bridges']];

/* ---------- how a lift felt sets the next weight ---------- */
const INC=()=>U()==='lb'?2.268:2.5;
function sugW(id){const H=historyOf(id),h=H[H.length-1];if(!h)return null;const e=h.s.ex.find(x=>x.id===id);if(!e||!e.feel||EXI[id].t!=='w')return null;const top=Math.max(...e.sets.map(s=>+s.w||0));if(!top)return null;const i=INC();
 return e.feel==='up'?{w:top+i,why:'Last time felt light'}:e.feel==='down'?{w:Math.max(i,Math.round(top*.9/i)*i),why:'Last time was too heavy'}:{w:top,why:'Last time felt right'}}
const FEEL=[['up','Could go heavier'],['ok','About right'],['down','Too heavy']];
const feelHTML=(X,ei)=>`<div class="feel"><small>How did that feel?</small><div class="chips">${FEEL.map(([k,n])=>`<button class="chip n ${X.feel===k?'on':''}" data-a="sfeel" data-e="${ei}" data-k="${k}" aria-pressed="${X.feel===k}">${n}</button>`).join('')}</div></div>`;

/* ---------- plateau: the same top weight four sessions running (Areviax) ---------- */
function plateau(id){const H=historyOf(id).slice(-4);if(H.length<4||EXI[id].t!=='w')return null;const t=H.map(h=>Math.max(...h.sets.map(s=>+s.w||0)));if(Math.max(...t)!==Math.min(...t)||!t[0])return null;return{w:t[0],dl:Math.round(t[0]*.85/INC())*INC()}}

/* ---------- Workout page: three big ways to start (Areviax), then the tools card ---------- */
const quickTiles=()=>S.lift.active?'':`<div class="qts p-move" role="group" aria-label="Other ways to start">${[['startEmpty','plus','Empty workout','Following a plan? Add exercises as you go'],['build','list','Build one','Pick focus, time and kit'],['rescue','bolt2','3-minute rescue','Better than a zero day']].map(([a,i,n,d])=>`<button class="qt" data-a="${a}"><span class="tli">${ico(i,20)}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div>`;
const toolsCard=()=>`<section class="card p-move"><h2>Tools</h2>${[['plate','plates','Plate calculator','What to load on each side of the bar'],['hurtnew','band','Something hurts?','See what you can still train'],['pastnew','clock','Log a past workout','Forgot to log one? Add it to an earlier day']].map(([a,i,n,d])=>`<button class="tl2" data-a="${a}"><span class="tli">${ico(i,20)}</span><span><b>${n}</b><small>${d}</small></span>${ico('chev',16)}</button>`).join('')}</section>`;

/* ---------- Challenges: skill ladders (calisthenics) and milestones ---------- */
const LADS=[
 {id:'push',n:'Push',to:'Planche',st:[['Pike push-up','Loads the shoulders overhead. The real first step.'],['Wall handstand push-up','Overhead pressing strength, upside down.'],['Tuck planche','Straight arms, knees tucked, feet off the floor.'],['Straddle planche','Legs straight and wide. Most people stay here for months.'],['Full planche','Legs together, fully horizontal.']]},
 {id:'pull',n:'Pull',to:'Front lever and muscle-up',st:[['Tuck front lever','Hang, knees to chest, lean back to horizontal.'],['Advanced tuck front lever','Hips opened out from the tuck.'],['Straddle front lever','Legs straight and wide.'],['Full front lever','Legs together, fully horizontal.'],['Negative muscle-up','Lower slowly from the top to a hang.'],['Muscle-up','A pull-up flowing straight into a dip.']]},
 {id:'legs',n:'Legs',to:'Pistol squat',st:[['Box pistol squat','Sit down to a box on one leg, the other leg out front.'],['Assisted pistol squat','Full depth, a light hand on a doorframe.'],['Pistol squat','Full single-leg squat, no help.']]},
 {id:'core',n:'Core',to:'L-sit and human flag',st:[['Tuck L-sit','Straight-arm support, knees tucked, feet up.'],['L-sit','Legs straight out, level with the floor.'],['V-sit','Legs raised higher, into a V.'],['Tuck human flag','On a pole, one arm pulls and one pushes, knees tucked.'],['Human flag','Body straight, level with the ground.']]}];
const ladAt=id=>S.chal.sk&&S.chal.sk[id]!=null?S.chal.sk[id]:-1;
function laddersCard(){return `<section class="card p-move"><h2>Skill ladders<small>bodyweight skills</small></h2>${LADS.map(l=>{const i=ladAt(l.id);return `<button class="lad" data-a="ladopen" data-id="${l.id}"><span><b>${l.n} · ${l.to}</b><small>${i<0?'Start: '+l.st[0][0]:i>=l.st.length-1?'Top step: '+l.st[i][0]:'On '+l.st[i][0]+' · next '+l.st[i+1][0]}</small></span><span class="ldots" aria-label="Step ${i+1} of ${l.st.length}">${l.st.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span></button>`}).join('')}<p class="hint">Move up only once your current step is solid. Skipping ahead is how people get hurt.</p></section>`}

const nonResc=()=>S.lift.sessions.filter(s=>!s.rescue);
const setsOf=s=>s.ex.reduce((n,e)=>n+e.sets.length,0);
function longest(p){let best=0,run=0,d=new Date();for(let i=0;i<400;i++,d=addD(d,-1)){if(keptOn(p,iso(d))){run++;best=Math.max(best,run)}else run=0}return best}
function laborsOf(){const L=nonResc(),srt=[...L].sort((a,b)=>a.date<b.date?-1:1),aS=L.length?L.reduce((n,s)=>n+setsOf(s),0)/L.length:0,aD=L.length?L.reduce((n,s)=>n+s.dur,0)/L.length:0,wk={};L.forEach(s=>{(wk[weekKey(s.date)]=wk[weekKey(s.date)]||new Set()).add(s.date)});
 const A=[
 ['vol','Volume record','Beat your biggest-volume session (after at least three)',srt.some((s,i)=>i>=3&&s.vol>0&&s.vol>Math.max(...srt.slice(0,i).map(x=>x.vol)))],
 ['sets','Big session','Log 30% more sets than your usual session',L.length>=3&&L.some(s=>setsOf(s)>=Math.max(10,Math.ceil(aS*1.3)))],
 ['fast','Quick and full','Finish a full session well under your usual time',L.length>=3&&L.some(s=>setsOf(s)>=aS*.8&&s.dur<aD*.85)],
 ['pr3','Three records','Set three personal records',L.reduce((n,s)=>n+s.prs.length,0)>=3],
 ['wk','Above target','Train one more day than your weekly target',weekTarget()>0&&Object.values(wk).some(x=>x.size>=weekTarget()+1)],
 ['pro','Protein run','Hit your protein goal ten days running',longest('fuel')>=10],
 ['gold','Gold lift','Reach Gold on one of the big four lifts',BIG4.some(b=>{const r=rankOf(bestE1(b.id),S.lift.bw,b.curve);return r&&r.ti>=3})],
 ['mus','Full coverage','Train five muscle groups in one session',L.some(s=>new Set(s.ex.map(e=>EXI[e.id]&&EXI[e.id].m)).size>=5)],
 ['tests','All four tests','Log all four fitness tests',TESTS.every(t=>S.chal.tests[t.id])],
 ['run21','21 days','Keep Move 21 days running',longest('move')>=21],
 ['skill','Skill climber','Reach step three on a skill ladder',LADS.some(l=>ladAt(l.id)>=2)]];
 A.push(['all','All twelve','Finish the other eleven',A.every(x=>x[3])]);return A}
function laborsCard(){const A=laborsOf(),n=A.filter(x=>x[3]).length;return `<section class="card p-move"><h2>The Twelve Labors<small>${n} of 12</small></h2><div class="lbg">${A.map(([,t,d,on])=>`<div class="lb ${on?'on':''}">${hexMark(on?'kept':'planned',26)}<div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div><p class="hint">Each one is checked against what you have actually logged.</p></section>`}

/* ---------- Stats: consistency grid, muscle balance, measurements ---------- */
function consistCard(){const t0=addD(weekStart(),-77),td=todayStr();let n=0,tot=0,cells='';
 for(let w=0;w<12;w++)for(let d=0;d<7;d++){const dt=iso(addD(t0,w*7+d)),fut=dt>td,on=!fut&&sessionsOn(dt).length>0;if(!fut)tot++;if(on)n++;cells+=`<i class="${on?'on':''}${dt===td?' td':''}${fut?' fu':''}" style="grid-column:${w+1};grid-row:${d+1}" title="${dt}"></i>`}
 return `<section class="card p-move"><h2>Consistency<small>${n} of the last ${tot} days</small></h2><div class="cgrid" role="img" aria-label="Trained on ${n} of the last ${tot} days">${cells}</div><p class="lg"><i class="cgk on"></i><span>Trained</span><i class="cgk"></i><span>No workout</span><span style="margin-left:auto">12 weeks, Monday at the top</span></p></section>`}
function balanceCard(){const cut=iso(addD(new Date(),-28)),c=Object.fromEntries(MUSCLES.map(m=>[m,0]));S.lift.sessions.filter(s=>s.date>=cut).forEach(s=>s.ex.forEach(e=>{const L=EXI[e.id];if(L)c[L.m]+=e.sets.length}));
 const A=MUSCLES.map(m=>[m,c[m]]).sort((a,b)=>b[1]-a[1]),mx=Math.max(1,A[0][1]),lo=A[A.length-1],fix=LIB.filter(e=>e.m===lo[0]).sort((a,b)=>(b.big||0)-(a.big||0))[0];
 return `<section class="card p-move"><h2>Muscle balance<small>sets in the last 4 weeks</small></h2><div class="mbal">${A.map(([m,v])=>`<div class="mb"><span>${MNAME[m]}</span><div class="bar"><i style="width:${v/mx*100}%"></i></div><b class="num">${v}</b></div>`).join('')}</div>${A[0][1]?`<p class="hint">${MNAME[lo[0]]} got the fewest sets${fix?`. Adding ${esc(fix.n.toLowerCase())} would even it out`:''}.</p>`:'<p class="hint">Log a few workouts to see which muscles get the most work.</p>'}</section>`}
const MZ=[['chest','Chest'],['waist','Waist'],['hips','Hips'],['arms','Arms'],['thighs','Thighs']];
const lu=()=>U()==='lb'?'in':'cm',dl=c=>U()==='lb'?Math.round(c/2.54*10)/10:Math.round(c*10)/10;
function measHTML(){const M=S.lift.meas||[],l=M[M.length-1],f=M[0];return `<div class="rs"><div><b>Measurements</b><small>${l?MZ.filter(([k])=>l[k]).map(([k,n])=>`${n} ${dl(l[k])}`).join(' · ')+' '+lu()+(M.length>1&&l.waist&&f.waist?` · waist ${l.waist-f.waist>0?'+':'-'}${dl(Math.abs(l.waist-f.waist))} ${lu()} since ${relDay(f.d)}`:''):'The scale is not everything. Log a tape measure now and then.'}</small></div><button class="btn sm" data-a="measl">${ico('plus',16)}Log</button></div>`}

Object.assign(ACT,{
 lenpick(){const T=S.lift.tpl[plannedKey()];if(!T){ACT.build();return}openModal(`<h2>Short on time?<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:14px">${esc(T.name)}, cut to fit. Your last numbers still fill in.</p><div class="opts">${Object.entries(LENS).map(([m,[n,d]])=>{const ex=lenEx(T,m);return `<button class="opt" data-a="lengo" data-m="${m}"><b>${n} · about ${estMin({ex})} min</b><small>${d}: ${ex.map(e=>esc(EXI[e.id].n)).join(', ')}</small></button>`}).join('')}</div>`)},
 lengo(d){const k=plannedKey(),T=S.lift.tpl[k];closeModal();newSession(T.name+(d.m==='full'?'':' · '+LENS[d.m][0].toLowerCase()),k,lenEx(T,d.m))},
 plate(d){PCW.w=d.w||PCW.w;closeModal();plateModal()},
 pcbar(d){PCW.bar=+d.b;plateModal()},
 hurtnew(){closeModal();hurtModal()},
 hurt(d){HSEL=d.k;hurtModal()},
 hurtgo(){if(S.lift.active){toast('<b>Finish or leave your current workout first</b>','move');return}const ex=hurtSafe(HSEL).slice(0,5).map(e=>({id:e.id,s:3}));closeModal();newSession('Easy on the '+HURT[HSEL][0].toLowerCase(),null,ex)},
 rescue(){openModal(`<h2>3-minute rescue<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:10px">Can’t train properly today? Do these four.</p>${RESC.map(r=>`<button class="chk" data-a="rtick" aria-pressed="false"><span class="bx">${ico('check',16)}</span><span class="t">${r[2]}</span></button>`).join('')}<p class="fn" style="margin:12px 0 14px">This won’t build muscle. It’s here so a bad day doesn’t also break your streak. It counts as a workout today.</p><div class="acts"><button class="btn ghost" data-a="mclose">Not now</button><button class="btn pri" data-a="rescue2">Mark as done</button></div>`)},
 rtick(d,t){const on=!t.classList.contains('on');t.classList.toggle('on',on);t.setAttribute('aria-pressed',on)},
 rescue2(){S.lift.sessions.push({id:uid(),date:todayStr(),at:Date.now(),name:'3-minute rescue',tpl:null,dur:3,ex:RESC.map(([id,r])=>({id,sets:[{w:0,r,done:1}]})),vol:0,prs:[],rescue:1});closeModal();update();toast('<b>Rescue done</b><span>Today still counts</span>','move')},
 pastnew(){if(S.lift.active){toast('<b>Finish or leave your current workout first</b>','move');return}const y=iso(addD(new Date(),-1));openModal(`<h2>Log a past workout<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="past"><div class="frow"><div class="fld"><label for="pw-d">Day</label><input class="inp" id="pw-d" name="date" type="date" value="${y}" max="${todayStr()}" required></div><div class="fld"><label for="pw-m">Minutes</label><input class="inp" id="pw-m" name="min" type="number" min="5" max="300" value="60" inputmode="numeric"></div></div><div class="fld"><label for="pw-k">Workout</label><select class="inp" id="pw-k" name="k">${Object.entries(S.lift.tpl).map(([k,T])=>`<option value="${k}">${esc(T.name)}</option>`).join('')}<option value="">Empty workout</option></select></div><p class="mut" style="margin-bottom:14px;font-size:13px">You’ll fill in the sets as usual. It’s saved to that day.</p><div class="acts"><button class="btn pri" type="submit">Fill in sets</button></div></form>`)},
 sfeel(d){S.lift.active.ex[+d.e].feel=d.k;save();paint()},
 ladopen(d){const l=LADS.find(x=>x.id===d.id),i=ladAt(l.id);openModal(`<h2>${l.n} · ${l.to}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:12px">Tap the step you can do with good form.</p><div class="opts">${l.st.map(([n,ds],k)=>`<button class="opt ${k===i?'on':''}" data-a="ladset" data-id="${l.id}" data-k="${k}" aria-pressed="${k===i}"><b>${k+1}. ${n}${k<i?' · done':''}</b><small>${ds}</small></button>`).join('')}<button class="opt ${i<0?'on':''}" data-a="ladset" data-id="${l.id}" data-k="-1"><b>Not started</b><small>Build a solid base first</small></button></div>`,'wide')},
 ladset(d){S.chal.sk=S.chal.sk||{};S.chal.sk[d.id]=+d.k;closeModal();update()},
 measl(){const l=(S.lift.meas||[]).slice(-1)[0]||{};openModal(`<h2>Measurements<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:12px">Log whichever you measured, in ${lu()}. You don’t need all five.</p><form data-f="meas"><div class="frow">${MZ.map(([k,n])=>`<div class="fld"><label for="mz-${k}">${n}</label><input class="inp" id="mz-${k}" name="${k}" type="number" step="0.1" min="0" inputmode="decimal" placeholder="${l[k]?dl(l[k]):''}"></div>`).join('')}</div><div class="acts"><button class="btn pri" type="submit">Save</button></div></form>`)}
});
Object.assign(FORM,{
 past(f){const v=Object.fromEntries(new FormData(f)),T=S.lift.tpl[v.k];if(!v.date)return;closeModal();newSession(T?T.name:'Workout',v.k||null,T?T.ex:[]);S.lift.active.past=v.date>todayStr()?todayStr():v.date;S.lift.active.pdur=clamp(+v.min||60,5,300);save();paint()},
 meas(f){const v=Object.fromEntries(new FormData(f)),o={d:todayStr()};let any=0;MZ.forEach(([k])=>{const x=parseFloat(v[k]);if(x>0){o[k]=U()==='lb'?Math.round(x*2.54*10)/10:x;any=1}});if(!any)return;S.lift.meas=(S.lift.meas||[]).filter(m=>m.d!==o.d);S.lift.meas.push(o);closeModal();update();toast('<b>Measurements saved</b>','move')}
});
