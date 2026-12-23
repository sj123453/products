/* Plan, part 3: scheduling ideas from Nimbus and Areviax. Today's events can be marked done or skipped (Start for a workout),
   a workout you missed earlier in the week can be moved to today, and the calendar has a month view. Workout placement is syncLift in 02-state. */
const evState=e=>{const s=(S.d.evs||{})[e.id];return s==='done'||(e.k==='lift'&&trainedToday())?'dn':s==='skip'?'sk':''};
function evStatHTML(e){const st=evState(e);
 if(e.k==='lift')return `<div class="evst">${st==='dn'?'<span class="chip n">Done today</span>':`<button class="btn pri sm p-move" data-a="evstart">${ico('play',16)}Start workout</button><button class="btn sm ${st==='sk'?'on':''}" data-a="evset" data-id="${e.id}" data-s="skip" aria-pressed="${st==='sk'}">Skip today</button>`}</div>`;
 return `<div class="evst"><button class="btn sm ${st==='dn'?'on':''}" data-a="evset" data-id="${e.id}" data-s="done" aria-pressed="${st==='dn'}">${ico('check',16)}Done</button><button class="btn sm ${st==='sk'?'on':''}" data-a="evset" data-id="${e.id}" data-s="skip" aria-pressed="${st==='sk'}">Skip</button></div>`}

/* a workout planned earlier this week that never happened (and was not made up on another day) */
function missed(){if(trainedToday()||S.lift.active||S.d.missOff||plannedKey())return null;const t=dow(),w0=weekStart();let plan=0,done=0,last=null;
 for(let i=0;i<t;i++){const k=S.lift.week[i];if(k&&S.lift.tpl[k]){plan++;if(!sessionsOn(iso(addD(w0,i))).length)last={k,i}}if(sessionsOn(iso(addD(w0,i))).length)done++}
 return last&&done<plan?last:null}
const missHTML=()=>{const m=missed();if(!m)return '';const M=S.lift.tpl[m.k];return `<section class="card miss p-move"><div><b>Catch up: ${esc(M.name)}</b><small>You missed it on ${DAYL[m.i]}. Today is free, so it fits here.</small></div><div class="phr"><button class="btn pri sm" data-a="misstart" data-k="${m.k}">${ico('play',16)}Start it</button><button class="btn sm ghost" data-a="missoff">Skip it this week</button></div></section>`};

/* month view: one cell per day, a dot per pillar kept, and the workout planned on days still to come */
function monthHTML(){const n=new Date(),y=n.getFullYear(),mo=n.getMonth(),first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),lead=dIdx(first),td=todayStr();let c='';
 for(let i=0;i<lead;i++)c+='<div class="mc e"></div>';
 for(let d=1;d<=days;d++){const dt=iso(new Date(y,mo,d)),fut=dt>td,k=S.lift.week[dIdx(new Date(y,mo,d))],T=k&&S.lift.tpl[k],kp=fut?[]:PK.filter(p=>keptOn(p,dt)),tr=!fut&&sessionsOn(dt).length;
  c+=`<div class="mc${dt===td?' td':''}${fut?' fu':''}${!fut&&kp.length===PK.length?' all':''}"><b class="num">${d}</b>${fut?(T?`<small>${esc(T.name.replace(/ Day$/,''))}</small>`:''):`<span class="mdots">${kp.map(p=>`<i class="p-${p}"></i>`).join('')}</span>${tr?`<small class="tr">${esc(sessionsOn(dt)[0].name.replace(/ Day$/,'').replace(/ ·.*/,''))}</small>`:''}`}</div>`}
 return `<section class="card mon"><h2>${MONL[mo]} ${y}<small>${PK.map(p=>`<span class="mlg p-${p}"><i></i>${PL[p].n}</span>`).join('')}</small></h2><div class="mgrid">${DAYS.map(x=>`<div class="mh">${x.slice(0,1)}</div>`).join('')}${c}</div><p class="hint">A dot for each pillar you kept. Days still to come show the workout on your routine.</p></section>`}

Object.assign(ACT,{
 evset(d){S.d.evs=S.d.evs||{};S.d.evs[d.id]=S.d.evs[d.id]===d.s?undefined:d.s;closeModal();update(0,1)},
 evstart(){closeModal();ACT.startToday()},
 missgo(d){S.lift.ovr={d:todayStr(),k:d.k};closeModal();update();toast(`<b>${esc(S.lift.tpl[d.k].name)} moved to today</b>`,'move')},
 missoff(){S.d.missOff=true;update()},
 misstart(d){const T=S.lift.tpl[d.k];if(!T)return;S.lift.ovr={d:todayStr(),k:d.k};closeModal();newSession(T.name,d.k,T.ex)},
 calv(d){S.calView=d.k;save();paint()}
});
