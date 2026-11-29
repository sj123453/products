/* Move: today's workout, steps, activity feed (Strava-style) */
const REST={end:0};
const setTxt=s=>(s[0]==null?'':s[0]+(typeof s[0]==='number'?' kg ':' '))+(s[0]==null?'':'× ')+s[1]+(s[2]||'');
const routeSvg=i=>{const p=ROUTES[i%3].map(x=>x.join(',')).join(' '),a=ROUTES[i%3][0],b=ROUTES[i%3].slice(-1)[0];return `<svg class="rte" viewBox="0 0 100 60" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="${p}" style="filter:drop-shadow(0 0 4px var(--c))"/><circle cx="${a[0]}" cy="${a[1]}" r="3" fill="var(--c)" stroke="none"/><circle cx="${b[0]}" cy="${b[1]}" r="3" fill="#fff" stroke="none"/></svg>`};
const weekMove=()=>{const td=dow();return DAYS.map((d,i)=>({d:d[0],v:i<td?S.hist.move[6-(td-i)]:i===td?moveMins():0,t:i===td}))};

PAGES.move=()=>{const w=S.workout,done=setsDone(),tot=setsTotal(),wm=weekMove(),mx=Math.max(60,...wm.map(x=>x.v)),run=REST.end>Date.now();
 return `${pageHead('move','Move','Train, walk and run. Everything feeds your streak.',railBtn())}
 <div class="grid g21"><div class="stack">
  <section class="card neon"><i class="mean top"></i><h2>${esc(w.name)}<span class="chip">~${w.est} min · ${w.ex.length} exercises</span></h2>
   <div class="gp" style="margin-bottom:6px">${bar(done/tot)}<small class="num" style="width:auto">${done}/${tot} sets</small></div>
   <div style="display:flex;gap:10px;align-items:center;margin:12px 0 8px;flex-wrap:wrap"><span class="rtc ${run?'live':''}" id="rt">${ico('clock',17)}<span id="rtt">${run?'Rest '+Math.ceil((REST.end-Date.now())/1000)+'s':'Rest timer · starts after each set'}</span></span>${done===tot?'<span class="chip">Workout complete</span>':''}</div>
   ${w.ex.map((e,ei)=>`<div class="ex"><h3>${esc(e.n)}${S.d.prs[ei]?'<span class="chip p-plan">New PR</span>':''}${e.pr?`<span class="dim" style="font-size:12px;font-weight:600;margin-left:auto">Best ${e.pr} kg</span>`:''}</h3><div class="sets">${e.sets.map((s,si)=>`<button class="set ${S.d.sets[ei+'-'+si]?'on':''}" data-a="set" data-k="${ei}-${si}" aria-pressed="${!!S.d.sets[ei+'-'+si]}"><small>Set ${si+1}</small>${setTxt(s)}</button>`).join('')}</div></div>`).join('')}
  </section>
  <section class="card"><h2>Activity<button class="btn sm" data-a="actnew">${ico('plus',16)}Log activity</button></h2>
   ${S.acts.map(a=>`<div class="act"><div style="--c:var(--move)">${routeSvg(a.route)}</div><div style="flex:1;min-width:0"><b>${esc(a.type)} · ${a.when}</b><div class="m"><span><b class="num">${a.km}</b> km</span><span><b class="num">${a.min}</b> min</span><span><b class="num">${(a.min/a.km).toFixed(1)}</b> min/km</span></div></div><button class="chip p-plan" data-a="kudo" data-id="${a.id}" aria-label="Give kudos">${ico('flame',14)}${a.kudos}</button></div>`).join('')}</section>
 </div><div class="stack">
  <section class="card"><h2>Steps</h2><div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div class="ring">${ringSvg(S.d.steps/S.set.steps,132,12)}<div class="rt"><b class="num">${S.d.steps.toLocaleString()}</b><small>of ${S.set.steps.toLocaleString()}</small></div></div><div style="flex:1;min-width:130px"><p class="mut" style="margin-bottom:12px">${S.d.steps>=S.set.steps?'Goal reached.':`${(S.set.steps-S.d.steps).toLocaleString()} to go.`}</p><button class="btn sm" data-a="walk">${ico('route',16)}Log a walk</button></div></div></section>
  <section class="card"><h2>This week<small>${wm.reduce((n,x)=>n+x.v,0)} active min</small></h2><div class="bars">${wm.map(x=>`<div class="b ${x.t?'hi':''}"><div class="pl"><i style="height:${Math.max(4,x.v/mx*100)}%"></i></div><span class="lb">${x.d}</span></div>`).join('')}</div></section>
  <section class="card flat"><div class="stats"><div class="stat"><b class="num">${S.workout.ex.reduce((n,e)=>n+e.sets.length,0)}</b><small>Sets today</small></div><div class="stat"><b class="num">${S.streak}</b><small>Day streak</small></div><div class="stat"><b class="num">${Object.keys(S.d.prs).length}</b><small>PRs today</small></div></div></section>
 </div></div>`};

Object.assign(ACT,{
 set(d,t){const [ei,si]=d.k.split('-').map(Number),k=d.k,on=!S.d.sets[k],ex=S.workout.ex[ei],s=ex.sets[si];S.d.sets[k]=on;if(!on)delete S.d.sets[k];
  let pr=false;if(on){REST.end=Date.now()+75000;if(typeof s[0]==='number'&&ex.pr!=null&&s[0]>ex.pr&&!S.d.prs[ei]){S.d.prs[ei]=1;pr=true}}else REST.end=0;
  update(t);if(pr){burst($(`[data-k="${k}"]`),'plan');toast(`<b>New PR</b><span>${esc(ex.n)} ${s[0]} kg</span>`,'plan')}},
 walk(d,t){S.d.steps+=2600;update(t)},
 kudo(d,t){const a=S.acts.find(x=>x.id===d.id);a.kudos++;save();t.innerHTML=ico('flame',14)+a.kudos},
 actnew(){openModal(`<h2>Log activity<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="act"><div class="fld"><label for="a-t">Type</label><select class="inp" id="a-t" name="type"><option>Run</option><option>Walk</option><option>Ride</option><option>Swim</option></select></div><div class="frow"><div class="fld"><label for="a-k">Distance (km)</label><input class="inp" id="a-k" name="km" type="number" step="0.1" min="0.1" value="5" required></div><div class="fld"><label for="a-m">Time (min)</label><input class="inp" id="a-m" name="min" type="number" min="1" value="30" required></div></div><div class="acts"><button class="btn pri p-move" type="submit">Save</button></div></form>`)}
});
Object.assign(FORM,{act(f){const v=Object.fromEntries(new FormData(f)),km=+v.km,min=+v.min;S.acts.unshift({id:uid(),type:v.type,km,min,when:'Today',route:S.acts.length%3,kudos:0});if(v.type==='Run'||v.type==='Walk')S.d.steps+=Math.round(km*1300);closeModal();update();toast(`<b>${v.type} logged</b><span>${km} km</span>`,'move')}});
