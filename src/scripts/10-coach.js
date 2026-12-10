/* Coach: chat UI + the AI seam.
   PentadAI.reply(text, ctx, tools) is the ONLY place the model plugs in (see src/scripts/12-assistant.js for ctx, tools and the panel).
   Return {text, actions:[{label, do:"go"|"event"|"start"|"tool", args|name}]}. The rules below are a stand-in so the screen works. */
const ctxNow=()=>{const ft=fuelTot(),n=nextEvent(),L=level();return{
 name:S.set.name,level:L.lvl,rank:L.rank,streak:S.streak,quests:{done:dayScore(),total:ACTS.length},
 move:{workout:plannedKey()?S.lift.tpl[plannedKey()].name:'Rest day',trained:trainedToday(),week:[weekCount(),weekTarget()],recovery:Object.fromEntries(Object.entries(recovery()).map(([m,x])=>[m,Math.round(x.pct*100)])),lastSessions:[...S.lift.sessions].sort((a,b)=>a.date<b.date?1:-1).slice(0,3).map(s=>({name:s.name,date:s.date,volKg:s.vol,prs:s.prs}))},
 fuel:{kcal:ft.k,kcalGoal:S.set.kcal,protein:ft.p,proteinGoal:S.set.p,water:S.d.water,waterGoal:S.set.water},
 rest:{lastNightH:lastSleep(),goalH:sleepTarget(),bed:S.set.bed,wake:S.set.wake,week:S.hist.sleep},
 mind:{mood:S.d.mood,breathMin:S.d.breaths,journaled:S.d.journal},
 plan:{top3:S.d.pri,goals:S.goals.map(g=>({t:g.t,p:g.p,st:g.st,prog:g.prog,due:g.due})),next:n?{title:n.e.title,at:hm(n.e.start),when:untilLabel(n)}:null,
  today:eventsOn(dow()).map(e=>({t:e.title,at:hm(e.start),p:e.p}))},
 where:aiWhere(),session:aiSession(),week:aiWeek()}};

const PentadAI={async reply(text,c){const pre=aiRules(text,c);if(pre)return pre;const q=text.toLowerCase(),wd=mins(c.rest.bed)-30,short=Math.round((c.rest.goalH-c.rest.lastNightH)*60),pl=c.fuel.proteinGoal-c.fuel.protein;
 const risk=c.plan.goals.filter(g=>g.st==='risk'),wind={label:`Add wind-down at ${hm(wd)}`,do:'event',args:{title:'Wind-down',p:'rest',start:wd,dur:30,k:'wind'}};
 if(/sleep|tired|rest|slept|energy/.test(q))return{text:short>10?`You slept ${hrs(c.rest.lastNightH)} last night, ${short} minutes under your ${hrs(c.rest.goalH)} goal. I’d keep today’s ${c.move.workout.toLowerCase()} at a steady effort and start winding down at ${hm(wd)}.`:`You’re right on your sleep goal (${hrs(c.rest.lastNightH)}). Keep bed and wake times steady and it stays easy.`,actions:[wind,{label:'Open Rest',do:'go',args:'rest'}]};
 if(/eat|food|protein|hungry|calor|meal|lunch|dinner/.test(q))return{text:pl>0?`You’ve had ${c.fuel.protein} g of protein, so ${pl} g to go, and ${c.fuel.kcalGoal-c.fuel.kcal} kcal left. Greek yoghurt plus a protein shake gets you about 45 g without much effort.`:`Protein is done for the day (${c.fuel.protein} g). You have ${Math.max(0,c.fuel.kcalGoal-c.fuel.kcal)} kcal left, so eat to appetite.`,actions:[{label:'Open Fuel',do:'go',args:'fuel'}]};
 if(/train|workout|gym|lift|exercise|run|session|sore|recover/.test(q)){const low=Object.entries(c.move.recovery).sort((a,b)=>a[1]-b[1]).slice(0,2).map(x=>MNAME[x[0]].toLowerCase()+' ('+x[1]+'%)');return{text:c.move.trained?`You’ve already trained today (${c.move.week[0]} of ${c.move.week[1]} sessions this week). Slowest to recover: ${low.join(' and ')}.`:`Today is ${c.move.workout}. ${c.move.week[0]} of ${c.move.week[1]} sessions done this week. Slowest to recover: ${low.join(' and ')}.${short>30?' You’re a little short on sleep, so hold the weights where they are and skip adding load.':''}`,actions:[{label:c.move.trained?'Open Move':'Start workout',do:c.move.trained?'go':'start',args:'move'}]}}
 if(/stress|anx|calm|overwhelm|mind|mood|worr|breath/.test(q))return{text:`Let’s slow things down. Two minutes of box breathing is enough to reset${c.mind.mood&&c.mind.mood<3?'. You marked today as '+moodNames[c.mind.mood].toLowerCase()+', so be kind to yourself':''}.`,actions:[{label:'Start breathing',do:'go',args:'mind'}]};
 if(/evening|tonight|plan|tomorrow|week|goal|schedule|calendar/.test(q)){const ev=c.plan.today.filter(e=>mins(e.at)>=nowMin()).slice(0,4).map(e=>e.at+' '+e.t).join(', ');return{text:`${ev?'Still to come today: '+ev+'. ':'Nothing else is scheduled today. '}${risk.length?`${risk.length} goal${risk.length>1?'s are':' is'} at risk, starting with “${risk[0].t}”.`:'All your goals are on track.'}`,actions:[{label:'Open Plan',do:'go',args:'plan'},{label:'Open calendar',do:'go',args:'calendar'}]}}
 if(/^(hi|hey|hello|yo)\b/.test(q))return{text:`Hi ${c.name}. You’re on level ${c.level} with a ${c.streak}-day streak and ${c.quests.done} of ${c.quests.total} quests done. What do you want to work on?`,actions:[]};
 const w=PK.map(p=>[p,prog(p).pct]).sort((a,b)=>a[1]-b[1])[0][0];
 return{text:`Today so far: ${c.quests.done} of ${c.quests.total} quests. ${PL[w].n} has the most left, so that’s the easiest place to gain ground.`,actions:[{label:`Open ${PL[w].n}`,do:'go',args:w}]}}};

const AIX=new WeakMap(),AIA=[];const aix=x=>{if(!AIX.has(x)){AIA.push(x);AIX.set(x,AIA.length-1)}return AIX.get(x)};
const msgHTML=m=>{const a=(m.actions||[]).map(x=>`<button class="btn sm" data-a="cact" data-i="${aix(x)}">${esc(x.label)}</button>`).join('');return `<div class="msg ${m.r}">${esc(m.t)}${a?`<div class="a">${a}</div>`:''}</div>`};
const SUGG=['Plan my evening','How did I sleep?','What should I eat?','I feel stressed','Should I train today?'];

PAGES.coach=()=>{const c=ctxNow();
 if(!S.chat.length)S.chat=[{r:'ai',t:`${insight().t}. ${insight().d}`,actions:[]}];
 return `${head('coach','Coach','Sees all five pillars, so answers use your real day.',railBtn())}
 <div class="ctx"><span class="chip p-move">${ico('move',14)}${esc(c.move.workout)} · ${c.move.week[0]}/${c.move.week[1]}</span><span class="chip p-fuel">${ico('fuel',14)}${c.fuel.kcal} kcal · ${c.fuel.protein} g P</span><span class="chip p-rest">${ico('rest',14)}${(c.rest.lastNightH?hrs(c.rest.lastNightH):'No sleep logged')}</span><span class="chip p-mind">${ico('mind',14)}${c.mind.mood?moodNames[c.mind.mood]:'No check-in'}</span><span class="chip p-plan">${ico('plan',14)}${c.plan.next?esc(c.plan.next.title)+' '+c.plan.next.at:'Clear day'}</span></div>
 <div class="coach"><div class="chat" id="chat" aria-live="polite">${S.chat.map(msgHTML).join('')}</div>
  <div class="sug">${SUGG.map(s=>`<button class="chip n" data-a="csug" data-t="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <form class="cin" data-f="chat"><input name="t" placeholder="Message your coach" aria-label="Message your coach" autocomplete="off"><button class="btn pri" type="submit" aria-label="Send">${ico('send',18)}</button></form>
  <p class="dim" style="text-align:center;font-size:12px;margin-top:10px">${PentadAI.live?'Answers come from Claude using only what is in this app.':'Demo coach: simple rules answer, and Claude takes over where your viewer offers it.'}</p></div>`};

/* the same conversation shows on the Coach page (#chat) and in the app-wide panel (#aichat) */
const chats=()=>$$('#chat,#aichat');
const toEnd=()=>{const a=$('#aichat');if(a)a.scrollTop=a.scrollHeight;if($('#chat'))scrollTo({top:document.body.scrollHeight,behavior:'smooth'})};
async function ask(text){if(!chats().length)return;const me={r:'me',t:text};S.chat.push(me);chats().forEach(c=>c.insertAdjacentHTML('beforeend',msgHTML(me)));
 chats().forEach(c=>c.insertAdjacentHTML('beforeend','<div class="msg ai typing" data-typ="1"><i></i><i></i><i></i></div>'));toEnd();
 let r;try{r=await PentadAI.reply(text,ctxNow(),PentadTools)}catch(e){r={text:'The assistant could not answer just now.',actions:[]}}
 await new Promise(z=>setTimeout(z,550));$$('[data-typ]').forEach(x=>x.remove());
 const m={r:'ai',t:r.text,actions:r.actions||[]};S.chat.push(m);S.chat=S.chat.slice(-40);save();chats().forEach(c=>c.insertAdjacentHTML('beforeend',msgHTML(m)));toEnd()}
Object.assign(ACT,{
 csug(d){ask(d.t)},
 cact(d){const x=AIA[+d.i];if(!x)return;if(x.do==='tool'){const r=PentadTools.run(x.name,x.args);toast(`<b>${esc(r.msg)}</b>`,r.p||'build');if(r.ok){update();aiRefresh()}return}if(x.do==='go')location.hash='#/'+x.args;else if(x.do==='start')ACT.startToday();else if(x.do==='event'){if(S.events.some(e=>e.day===dow()&&e.title===x.args.title&&e.start===x.args.start)){toast('<b>Already in your calendar</b>','plan');return}addEvent(Object.assign({day:dow()},x.args));toast(`<b>Added</b><span>${esc(x.args.title)} ${hm(x.args.start)}</span>`,x.args.p);renderRail();renderUpn()}}
});
Object.assign(FORM,{chat(f){const i=f.elements.t,t=i.value.trim();if(!t)return;i.value='';ask(t)}});
