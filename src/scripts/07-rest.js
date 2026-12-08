/* Rest: Home, Sleep, Wind-down, Recovery, Mobility */
const WIND=[['phone','Phone on charge, out of the bedroom'],['lights','Lights dimmed'],['stretch','Five minutes of stretching'],['read','Read a few pages']];
const sleepBars=()=>{const td=dow();return S.hist.sleep.map((h,i)=>({h,l:i===6?'Last':DAYS[(td-(6-i)+7)%7].slice(0,2),hi:i===6}))};
const syncWind=()=>{S.events.filter(e=>e.k==='wind').forEach(e=>{e.start=mins(S.set.bed)-30})};
const slp=h=>h?hrs(h):'Not logged';
const sleepStats=()=>{const ls=lastSleep(),tg=sleepTarget(),avg=S.hist.sleep.reduce((a,b)=>a+b,0)/7,debt=S.hist.sleep.reduce((a,h)=>a+Math.max(0,tg-h),0),wd=mins(S.set.bed)-30;return{ls,tg,avg,debt,wd}};
const windDone=()=>WIND.filter(([k])=>S.d.wind[k]).length+(S.d.man.screens?1:0);
const windCard=()=>{const {wd}=sleepStats();return `<section class="card"><h2>Wind-down<small class="num">starts ${hm(wd)}</small></h2>${WIND.map(([k,n])=>`<button class="chk p-rest ${S.d.wind[k]?'on':''}" data-a="wind" data-k="${k}" aria-pressed="${S.d.wind[k]}"><span class="bx">${ico('check',16)}</span><span class="t">${n}</span></button>`).join('')}<button class="chk p-rest ${S.d.man.screens?'on':''}" data-a="man" data-id="screens" aria-pressed="${!!S.d.man.screens}"><span class="bx">${ico('check',16)}</span><span class="t">Screens off 30 minutes before bed</span></button></section>`};

PAGES.rest=()=>{const {ls,tg,avg,debt,wd}=sleepStats(),r=recovery(),ready=MUSCLES.filter(m=>r[m].pct>=.85).length;
 return `${pageHead('rest','Rest','Sleep on a schedule, wind down on purpose.','<button class="btn sm" data-a="slog">'+ico('plus',16)+'Log last night</button>'+railBtn())}
 <section class="card focus"><div class="sleeph"><div class="ring">${ringSvg(Math.min(1,ls/tg),150,14)}<div class="rt"><b class="num">${ls?hrs(ls):'None'}</b><small>last night</small></div></div>
  <div style="flex:1;min-width:230px"><div class="stats"><div class="stat"><b class="num">${Math.round(ls/tg*100)}%</b><small>of your goal</small></div><div class="stat"><b class="num">${hrs(avg)}</b><small>7-night average</small></div><div class="stat"><b class="num">${hrs(debt)}</b><small>short this week</small></div></div></div></div></section>
 <div class="grid g2 mt"><section class="card"><h2>Tonight<a class="lk" href="#/wind">Wind-down</a></h2><div class="rs"><div><b>Bedtime</b><small>${hrs(tg)} in bed</small></div><span class="num">${S.set.bed}</span></div><div class="rs"><div><b>Wind-down starts</b><small>${windDone()} of 5 steps done</small></div><span class="num">${hm(wd)}</span></div></section>
 <section class="card"><h2>Recovery<a class="lk" href="#/recover">Details</a></h2><div class="rs"><div><b>Muscles ready to train</b><small>Ready at 85% and up</small></div><span class="num">${ready} of ${MUSCLES.length}</span></div><p class="hint">${ls&&ls<tg-.5?'Short on sleep: hold your weights steady today.':'Sleep is when you recover. Protect tonight.'}</p></section></div>`};

PAGES.sleep=()=>{const {ls,tg,wd}=sleepStats(),sb=sleepBars();
 return `${pageHead('rest','Sleep','Your nights and your schedule.','<button class="btn sm" data-a="slog">'+ico('plus',16)+'Log last night</button>'+railBtn())}
 <div class="grid g21"><section class="card focus"><h2>Last seven nights<small>Goal ${hrs(tg)}</small></h2><div class="bars" style="margin-top:22px"><i class="tg" style="--p:${Math.min(1,tg/10)}"><span>Goal</span></i>${sb.map(b=>`<div class="b ${b.hi?'hi':''}"><div class="pl"><i style="height:${Math.min(100,b.h/10*100)}%"></i></div><span class="lb num">${b.l}</span></div>`).join('')}</div></section>
  <section class="card"><h2>Sleep schedule</h2><div class="tinp"><div class="fld"><label for="bed">Bedtime</label><input class="inp" id="bed" type="time" value="${S.set.bed}" data-i="bed"></div><div class="fld"><label for="wake">Wake up</label><input class="inp" id="wake" type="time" value="${S.set.wake}" data-i="wake"></div></div>
   <p class="mut" style="margin-bottom:10px">That’s <b style="color:var(--ink)" class="num">${hrs(tg)}</b> in bed. Wind-down starts at <b style="color:var(--ink)" class="num">${hm(wd)}</b>.</p></section></div>`};

PAGES.wind=()=>{const {wd}=sleepStats();
 return `${pageHead('rest','Wind-down','Five small steps before bed.',railBtn())}
 <div class="grid g2">${windCard()}<section class="card"><h2>Calendar</h2><p class="mut" style="margin-bottom:12px">Wind-down starts at <b class="num" style="color:var(--ink)">${hm(wd)}</b>, thirty minutes before your bedtime.</p><button class="swr p-rest" data-a="wsync" aria-pressed="${S.set.sync}"><span>Show wind-down in my calendar</span><i class="sw ${S.set.sync?'on':''}"></i></button></section></div>`};

PAGES.recover=()=>{const r=recovery(),ready=MUSCLES.filter(m=>r[m].pct>=.85).length,nx=nextWorkout();
 return `${pageHead('rest','Recovery','How ready each muscle is to train again.',railBtn())}
 <div class="grid g21">${recoveryCard().replace('card p-move','card focus p-rest')}<div class="stack"><section class="card"><h2>Ready to train</h2><div class="stats"><div class="stat"><b class="num">${ready}</b><small>of ${MUSCLES.length} muscles</small></div><div class="stat"><b class="num">${lastSleep()?hrs(lastSleep()):'None'}</b><small>last night</small></div></div><p class="hint" style="margin-top:12px">${nx?`Next in your routine: ${esc(nx.T.name)} ${nx.when}.`:'No workout planned.'} ${lastSleep()&&lastSleep()<sleepTarget()-.5?'You are short on sleep, so keep the weights where they are.':'Sleep and food are doing their job.'}</p></section>
  <section class="card"><h2>Tips</h2><div class="rs"><div><b>Sleep seven to nine hours</b><small>Most muscle repair happens overnight</small></div></div><div class="rs"><div><b>Eat protein at every meal</b><small>About a quarter of your daily goal each time</small></div></div><div class="rs"><div><b>Walk on rest days</b><small>Easy movement helps sore muscles</small></div></div></section></div></div>`};

const MOB=[
 {id:'hips',n:'Hips and hamstrings',m:8,s:['90/90 hip switches, 1 minute','Couch stretch, 1 minute each side','Seated forward fold, 1 minute','Deep squat hold, 1 minute','Glute bridge, 20 slow reps']},
 {id:'shoulders',n:'Shoulders and upper back',m:7,s:['Thread the needle, 10 each side','Wall slides, 15 reps','Doorway chest stretch, 1 minute each side','Cat and cow, 1 minute','Child’s pose with reach, 1 minute']},
 {id:'full',n:'Full body reset',m:10,s:['Cat and cow, 1 minute','World’s greatest stretch, 5 each side','Deep squat hold, 1 minute','Thoracic rotations, 10 each side','Hamstring floss, 1 minute each side','Breathing in child’s pose, 2 minutes']}
];
const mobWeek=()=>Object.entries(S.rec.mob).filter(([d])=>d>=iso(addD(new Date(),-6))).reduce((n,[,m])=>n+m,0);
PAGES.mobility=()=>{const dn=S.d.man.mobility;
 return `${pageHead('rest','Mobility','Short routines to loosen up.',railBtn())}
 <div class="grid g3">${MOB.map(r=>`<section class="card p-rest"><h2>${r.n}<small>${r.m} min</small></h2><ol class="mob">${r.s.map(x=>`<li>${x}</li>`).join('')}</ol><button class="btn pri" data-a="mobdone" data-id="${r.id}">${ico('check',16)}Mark done</button></section>`).join('')}</div>
 <section class="card mt p-rest"><h2>This week<small>${dn?'Done today':'Not yet today'}</small></h2><div class="stats"><div class="stat"><b class="num">${mobWeek()}</b><small>minutes in 7 days</small></div><div class="stat"><b class="num">${S.rec.mob[todayStr()]||0}</b><small>minutes today</small></div></div><p class="hint" style="margin-top:12px">Ten minutes ticks off “10 minutes of mobility” on your Today list.</p></section>`};

Object.assign(ACT,{
 wind(d,t){S.d.wind[d.k]=!S.d.wind[d.k];update(t)},
 mobdone(d,t){const r=MOB.find(x=>x.id===d.id),k=todayStr();S.rec.mob[k]=(S.rec.mob[k]||0)+r.m;if(S.rec.mob[k]>=10)S.d.man.mobility=true;update(t);toast(`<b>${r.n} done</b><span>${r.m} minutes logged</span>`,'rest')},
 wsync(){S.set.sync=!S.set.sync;if(S.set.sync){if(!S.events.some(e=>e.k==='wind'))for(let i=0;i<7;i++)S.events.push({id:uid(),day:i,start:mins(S.set.bed)-30,dur:30,title:'Wind-down',p:'rest',k:'wind'});else syncWind()}else S.events=S.events.filter(e=>e.k!=='wind');save();paint()},
 slog(){openModal(`<h2>Log last night<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="slog"><div class="fld"><label for="sl-h">Hours slept</label><input class="inp" id="sl-h" name="h" type="number" step="0.25" min="0" max="16" required value="${lastSleep()||sleepTarget()}"></div><div class="acts"><button class="btn pri" type="submit">Save</button></div></form>`)}
});
Object.assign(FORM,{slog(f){const h=Math.max(0,Math.min(16,parseFloat(new FormData(f).get('h'))||0));S.hist.sleep[6]=Math.round(h*100)/100;save();closeModal();update()}});
