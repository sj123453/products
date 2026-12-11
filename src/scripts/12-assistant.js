/* Assistant: the app-wide AI slot. A button on every page (including mid-workout) opens a panel that shares the Coach conversation.
   WHERE YOUR AI PLUGS IN: replace PentadAI.reply(text, ctx, tools) in 10-coach.js (or set window.PentadAI.reply from another script).
   - ctx   = plain JSON of everything: name/level/streak, move (routine, recovery, lastSessions), fuel, rest, mind, plan (goals, today),
             where (page the user is on), session (the workout in progress: sets, weights in kg, next set, rest timer) and week (whole calendar).
   - tools = PentadTools: tools.spec lists the actions with their arguments (feed it to your model as function definitions);
             tools.run(name,args) does one and returns {ok,msg}. Return buttons as {label,do:'tool',name,args}; nothing runs until the user taps it.
   The rules in aiRules() and in PentadAI are a stand-in so the panel works before the AI is connected. */
const PWHERE={home:'Home',move:'Move',history:'Move · History',progress:'Move · Progress',session:'Workout',fuel:'Fuel',rest:'Rest',mind:'Mind',plan:'Plan',calendar:'Plan · Calendar',coach:'Coach',settings:'Settings'};
function aiWhere(){const r=route();return{route:r,pillar:PK.includes(base(r))?base(r):null,label:PAGETITLE(r)}}
function aiWeek(){return DAYS.map((d,i)=>({day:d,today:i===dow(),events:eventsOn(i).map(e=>({t:e.title,at:hm(e.start),mins:e.dur,pillar:e.p}))}))}
function aiSession(){const A=S.lift.active;if(!A)return null;let cur=null;A.ex.some((X,e)=>X.sets.some((s,i)=>{if(!s.done){cur={e,i};return true}}));
 const ex=A.ex.map(X=>({id:X.id,name:EXI[X.id].n,done:X.sets.filter(s=>s.done).length,total:X.sets.length,sets:X.sets.map(s=>({kg:s.w===''?null:+s.w,reps:s.r===''?null:+s.r,done:!!s.done,pr:!!s.pr}))}));
 const c=cur?A.ex[cur.e]:null,p=c?prevFor(c.id,cur.i):null,left=REST.end>Date.now()?Math.ceil((REST.end-Date.now())/1000):0;
 return{name:A.name,minutes:Math.round((Date.now()-A.start)/60000),setsDone:ex.reduce((a,x)=>a+x.done,0),setsTotal:ex.reduce((a,x)=>a+x.total,0),exercises:ex,
  next:c?{exercise:EXI[c.id].n,exerciseIdx:cur.e,setIdx:cur.i,setNo:cur.i+1,of:c.sets.length,lastTime:p?{kg:+p.w||0,reps:+p.r||0}:null}:null,restLeftSec:left,unit:U()}}

/* things the assistant can do. Every one returns {ok,msg}. */
const TOOLS={
 go(a){if(!PAGES[a.route])return{ok:0,msg:'No such page'};location.hash='#/'+a.route;return{ok:1,msg:'Opened '+PAGETITLE(a.route)}},
 addEvent(a){const day=a.day??dow(),start=a.start??540;if(S.events.some(e=>e.day===day&&e.title===a.title&&e.start===start))return{ok:0,msg:'Already in your calendar',p:'plan'};
  addEvent({title:a.title,p:a.p||'plan',day,start,dur:a.dur||30,k:a.k,once:a.once||undefined});renderRail();renderUpn();return{ok:1,msg:`Added ${a.title} · ${DAYS[day]} ${hm(start)}`,p:a.p||'plan'}},
 startWorkout(a){if(S.lift.active){nav('session');return{ok:1,msg:'Workout resumed',p:'move'}}const k=a.key||plannedKey();if(!k||!S.lift.tpl[k])return{ok:0,msg:'No workout is planned today',p:'move'};const T=S.lift.tpl[k];newSession(T.name,k,T.ex);return{ok:1,msg:'Started '+T.name,p:'move'}},
 logSet(a){const A=S.lift.active;if(!A)return{ok:0,msg:'No workout in progress',p:'move'};const t=aiSession().next;if(!t)return{ok:0,msg:'Every set is already logged',p:'move'};
  const e=a.e??t.exerciseIdx,i=a.i??t.setIdx,s=A.ex[e]&&A.ex[e].sets[i];if(!s)return{ok:0,msg:'That set does not exist',p:'move'};if(s.done)return{ok:0,msg:'That set is already logged',p:'move'};
  s.w=+a.w>=0?+a.w:s.w;s.r=+a.r>0?+a.r:s.r;ACT.sset({e:String(e),i:String(i)});return s.done?{ok:1,msg:`Logged ${EXI[A.ex[e].id].n}: ${fw(s.w)} × ${s.r}`,p:'move'}:{ok:0,msg:'Needs reps first',p:'move'}},
 restTimer(a){const n=clamp(+a.sec||90,10,600);REST.dur=n;REST.end=Date.now()+n*1000;save();return{ok:1,msg:`Rest timer: ${fmtT(n)}`,p:'move'}},
 addWater(a){const n=clamp(+a.n||1,1,6);S.d.water=Math.min(20,S.d.water+n);return{ok:1,msg:`Water: ${S.d.water} / ${S.set.water} glasses`,p:'fuel'}},
 setMood(a){const v=clamp(Math.round(+a.value),1,5);S.d.mood=v;S.hist.mood[6]=v;return{ok:1,msg:'Mood: '+moodNames[v],p:'mind'}}};
const PentadTools={
 spec:[
  {name:'go',description:'Open a page',args:{route:'home|today|plan (goals)|calendar|review|workout|session|cardio|challenges|progress|history|log|protein|diet|kitchen|sleep|wind|recover|mobility|mood|breathe|journal|focus|coach|settings'}},
  {name:'addEvent',description:'Add a calendar event (repeats weekly unless once is set to a YYYY-MM-DD date, which makes it a one-off)',args:{title:'string',pillar:'move|fuel|rest|mind|plan',day:'0 Mon … 6 Sun',start:'minutes after midnight',once:'YYYY-MM-DD, optional, makes it a one-off',dur:'minutes'}},
  {name:'startWorkout',description:"Start today's planned workout, or resume the one in progress",args:{key:'optional routine key'}},
  {name:'logSet',description:'Log the next unfinished set of the workout in progress',args:{w:'weight in kg',r:'reps'}},
  {name:'restTimer',description:'Start the rest timer',args:{sec:'seconds'}},
  {name:'addWater',description:'Log glasses of water',args:{n:'glasses'}},
  {name:'setMood',description:"Set today's mood",args:{value:'1 low … 5 great'}}],
 run(name,args){const f=TOOLS[name];if(!f)return{ok:0,msg:'Unknown action'};try{return f(args||{})}catch(e){return{ok:0,msg:'That did not work'}}}};
window.PentadAI=PentadAI;window.PentadTools=PentadTools;

/* stand-in understanding: the workout in progress, scheduling, water. Returns null to fall through to the general rules. */
const AIPIL=[[/workout|gym|lift|legs?|push|pull|run|train|squat|bench|cardio/,'move',60],[/meal|lunch|dinner|breakfast|eat|prep|cook/,'fuel',30],[/sleep|bed|wind|nap/,'rest',30],[/meditat|breath|journal|therap|mind/,'mind',20]];
function aiWhen(q){const dn=['mon','tue','wed','thu','fri','sat','sun'];let day=dow();if(/tomorrow/.test(q))day=(dow()+1)%7;else{const k=dn.findIndex(d=>new RegExp('\\b'+d+'[a-z]*\\b').test(q));if(k>=0)day=k}
 const m=q.match(/(?:at|@)?\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/)||q.match(/(?:at|@)\s*(\d{1,2})(?::(\d{2}))?()\b/);if(!m)return null;let h=+m[1],mi=+(m[2]||0);if(h>23||mi>59)return null;
 if(m[3]==='pm'&&h<12)h+=12;else if(m[3]==='am'&&h===12)h=0;else if(!m[3]&&h>0&&h<7)h+=12;return{day,start:h*60+mi}}
const aiOnce=(q,day)=>{if(/\b(every|each|weekly|repeat)/.test(q))return '';const n=(day-dow()+7)%7,d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const aiDayLbl=(q,day)=>{const n=(day-dow()+7)%7,d=new Date();d.setDate(d.getDate()+n);return (n===0?'today':n===1?'tomorrow':DAYL[day])+' ('+d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).replace(',','')+')'};
function aiRules(text,c){const q=text.toLowerCase(),A=c.session,u=U();
 const nm=q.match(/(\d+(?:[.,]\d+)?)\s*(?:kg|lbs?|pounds)?\s*(?:x|×|for|by|@)\s*(\d+)/);
 if(A&&A.next&&nm&&(/\b(log|did|hit|got|done|lifted|set)\b/.test(q)||/^\s*\d/.test(q))){const w=kgOf(nm[1].replace(',','.')),r=+nm[2];return{text:`${A.next.exercise}, set ${A.next.setNo} of ${A.next.of}: ${nm[1]} ${u} for ${r}. Log it?`,actions:[{label:`Log ${nm[1]} ${u} × ${r}`,do:'tool',name:'logSet',args:{w,r}}]}}
 if(A){
  if(/next|which set|what do i|what now|what should i (lift|do)/.test(q)){if(!A.next)return{text:'Every set is logged. Open the workout and tap Finish to save it.',actions:[{label:'Open workout',do:'go',args:'session'}]};const l=A.next.lastTime,n=A.next;
   return{text:`Next: ${n.exercise}, set ${n.setNo} of ${n.of}.${l?` Last time you did ${fw(l.kg)} × ${l.reps}. Match it, or try one more rep.`:' You have no history on this one, so pick a weight you could lift for two more reps.'}`,actions:l?[{label:`Log ${fw(l.kg)} × ${l.reps}`,do:'tool',name:'logSet',args:{w:l.kg,r:l.reps}}]:[]}}
  if(/rest|timer|break|catch my breath/.test(q))return{text:A.restLeftSec?`Rest timer has ${A.restLeftSec} s left. Restart it?`:'How long do you want to rest? 90 s is usual for lighter work, 2 to 3 minutes after heavy sets.',actions:[60,90,120,180].map(s=>({label:fmtT(s),do:'tool',name:'restTimer',args:{sec:s}}))};
  if(/how (long|many|much)|left|remaining|progress|so far/.test(q))return{text:`${A.minutes} min in, ${A.setsDone} of ${A.setsTotal} sets done${A.next?`, next is ${A.next.exercise}`:'. That is all of them'}.`,actions:[]};
  if(/finish|done|end|wrap|save/.test(q))return{text:'Open the workout and tap Finish to save it. Your sets and any records are kept.',actions:[{label:'Open workout',do:'go',args:'session'}]}}
 else if(/\b(start|begin|resume)\b.*(workout|session|training|lift|gym)|let.?s (train|lift|go)|\bstart (my )?(workout|session)/.test(q))return{text:c.move.workout==='Rest day'?'Today is a rest day in your routine. I can start your next workout anyway from the Move page.':`Starting ${c.move.workout}. Your last numbers are filled in.`,actions:c.move.workout==='Rest day'?[{label:'Open Move',do:'go',args:'move'}]:[{label:'Start '+c.move.workout,do:'tool',name:'startWorkout',args:{}}]};
 if(/\b(drank|drink|had|add|log)\b.*\b(water|glass)/.test(q)){const n=+(q.match(/(\d+)/)||[0,1])[1]||1;return{text:`Water is at ${c.fuel.water} of ${c.fuel.waterGoal} glasses.`,actions:[{label:`Add ${n} glass${n>1?'es':''}`,do:'tool',name:'addWater',args:{n}}]}}
 if(/\b(schedule|book|add|put|set up|block|remind)\b/.test(q)){const w=aiWhen(q);if(w){const pl=AIPIL.find(x=>x[0].test(q))||[0,'plan',30];let t=text.replace(/\b(please|can you|could you|schedule|book|add|put|set up|block|remind me to|remind me|in my calendar|to my calendar|on my calendar|for me)\b/gi,' ').replace(/\b(at|@)\s*\d{1,2}(:\d{2})?\s*(am|pm)?/gi,' ').replace(/\d{1,2}(:\d{2})?\s*(am|pm)\b/gi,' ').replace(/\b(today|tomorrow|on|mon|tue|wed|thu|fri|sat|sun)[a-z]*\b/gi,' ').replace(/\s+/g,' ').trim();t=(t||'Event');t=t[0].toUpperCase()+t.slice(1);
   return{text:`${t} ${aiDayLbl(q,w.day)} at ${hm(w.start)}. ${aiOnce(q,w.day)?'Just this once; it drops off the calendar afterwards.':'Repeating every '+DAYL[w.day]+'.'} Add it?`,actions:[{label:`Add ${t} · ${DAYS[w.day]} ${hm(w.start)}`,do:'tool',name:'addEvent',args:{title:t,p:pl[1],day:w.day,start:w.start,dur:pl[2],once:aiOnce(q,w.day)}}]}}}
 return null}

/* panel */
const aiSugg=c=>{const r=c.where.route,A=c.session;return A?["What’s my next set?","Start a 2 minute rest","How long have I got left?"]:
 r==='fuel'?["What should I eat?","I drank a glass of water","Plan my evening"]:r==='rest'?["How did I sleep?","Plan my evening","Should I train today?"]:r==='mind'?["I feel stressed","Plan my evening","How did I sleep?"]:
 r==='plan'||r==='calendar'?["Plan my evening","Schedule a workout at 6pm tomorrow","Plan my week"]:["Should I train today?","Start my workout","How did I sleep?"]};
const aiLine=c=>{const w=c.where,A=c.session;return A?`Sees your workout: ${A.name}, ${A.setsDone}/${A.setsTotal} sets`:`Sees ${w.pillar?PL[w.pillar].n:w.label} and all five pillars`};
const aiSugHTML=c=>aiSugg(c).map(s=>`<button class="chip n" data-a="csug" data-t="${esc(s)}">${esc(s)}</button>`).join('');
function aiRefresh(){if(!$('#ai .aip'))return;const c=ctxNow();$('#aiw').textContent=aiLine(c);$('#aisug').innerHTML=aiSugHTML(c)}
let _aiRet=null;
function aiOpen(){const c=ctxNow();_aiRet=document.activeElement;if(!S.chat.length)S.chat=[{r:'ai',t:`${insight().t}. ${insight().d}`,actions:[]}];
 $('#ai').innerHTML=`<div class="aibg" data-a="aiclose"></div><section class="aip" role="dialog" aria-modal="true" aria-label="Assistant">
  <header class="aih"><div class="aht"><span class="aiic">${ico('coach',20)}</span><div><h2>Assistant <span class="chip n">${PentadAI.live?'Claude':'Demo'}</span></h2><p id="aiw">${esc(aiLine(c))}</p></div></div><div class="aihb"><button class="ib" data-a="aifull" aria-label="Open as a full page" title="Full page">${ico('route',18)}</button><button class="ib" data-a="aiclose" aria-label="Close assistant">${ico('x',20)}</button></div></header>
  <div class="chat" id="aichat" aria-live="polite">${S.chat.map(msgHTML).join('')}</div>
  <div class="sug" id="aisug">${aiSugHTML(c)}</div>
  <form class="cin" data-f="chat"><input name="t" placeholder="Ask or tell the assistant" aria-label="Message the assistant" autocomplete="off"><button class="btn pri" type="submit" aria-label="Send">${ico('send',18)}</button></form>
  <details class="aiacc"><summary>What it can see and do</summary><p>It sees your routine, recovery, history, the workout in progress (sets, weights, rest timer), food and water, sleep, mood, goals and your calendar. It can open pages, add calendar events, start a workout, log a set, start the rest timer and log water. It suggests each action as a button and nothing changes until you tap it.</p></details>
  <p class="aidemo">${PentadAI.live?'Answers come from Claude using only what is in this app. It suggests; you tap to confirm.':'Demo assistant: simple rules answer, and Claude takes over where your viewer offers it.'}</p></section>`;
 document.body.classList.add('aiopen');const a=$('#aichat');a.scrollTop=a.scrollHeight;setTimeout(()=>{const i=$('#ai .cin input');i&&i.focus({preventScroll:true})},60)}
function aiClose(){$('#ai').innerHTML='';document.body.classList.remove('aiopen');_aiRet&&_aiRet.focus&&_aiRet.focus({preventScroll:true});_aiRet=null}
document.body.insertAdjacentHTML('beforeend',`<div id="ai"></div><button class="aifab" id="aifab" data-a="aiopen" aria-label="Open assistant">${ico('coach',20)}<span>Assistant</span></button>`);
Object.assign(ACT,{aiopen(){aiOpen()},aiclose(){aiClose()},aifull(){aiClose();location.hash='#/coach'}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#ai .aip')&&!$('#modal').innerHTML)aiClose()});
/* tab trap inside the panel */
document.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const p=$('#ai .aip');if(!p)return;const f=$$('button,input,summary,a[href]',p).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});
addEventListener('hashchange',aiRefresh);
