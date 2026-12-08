/* Mind: Home, Mood, Breathe, Journal, Focus */
const BRT={box:{n:'Box',p:[['Breathe in',4],['Hold',4],['Breathe out',4],['Hold',4]]},s478:{n:'4-7-8',p:[['Breathe in',4],['Hold',7],['Breathe out',8]]},calm:{n:'Calm',p:[['Breathe in',5],['Breathe out',5]]}};
const PROMPTS=['What is one thing that went better than expected today?','What would make tomorrow feel easy?','Who or what are you grateful for right now?','What are you carrying that you can put down tonight?','What did your body ask for today?'];
const BR={on:false,tech:'box',t0:0,timer:0};
const promptToday=()=>PROMPTS[Math.floor(Date.now()/864e5)%PROMPTS.length];
const moodWeek=()=>{const td=dow();return [...S.hist.mood.slice(0,6),S.d.mood].map((v,i)=>({v,l:DAYS[(td-(6-i)+7)%7].slice(0,2),today:i===6}))};
const moodPick=()=>{const m=S.d.mood;return `<div class="moods">${[1,2,3,4,5].map(k=>`<button class="mood ${m===k?'on':''}" data-a="mood" data-k="${k}" aria-pressed="${m===k}">${face(k)}${moodNames[k]}</button>`).join('')}</div>`};
const moodRow=()=>`<div class="wk7" style="margin-top:18px">${moodWeek().map(x=>`<div class="d ${x.today?'today':''}" style="color:${x.v?'var(--mind-x)':'var(--dim)'}">${x.v?face(x.v).replace('width="34" height="34"','width="26" height="26"'):'<span style="height:26px;display:grid;place-items:center">·</span>'}${x.l}</div>`).join('')}</div>`;
const focusWeek=()=>{const o=Array.from({length:7},(_,i)=>{const d=addD(new Date(),i-6),k=iso(d);return{k,l:i===6?'Today':DAYS[dIdx(d)].slice(0,2),m:i===6?S.d.focus:(S.focus.log.find(x=>x.date===k)||{}).min||0,today:i===6}});return o};

PAGES.mind=()=>{const m=S.d.mood,fw7=focusWeek().reduce((n,x)=>n+x.m,0);
 return `${pageHead('mind','Mind','Check in, breathe, write one line.',railBtn())}
 <section class="card focus"><h2>How are you feeling?<small>${m?moodNames[m]:'Tap one'}</small></h2>${moodPick()}${moodRow()}</section>
 <div class="grid g3 mt"><a class="card tile" href="#/breathe"><h2>Breathe<small class="num">${S.d.breaths} min today</small></h2><p class="mut">Two minutes of slow breathing. Box, 4-7-8 or calm.</p></a>
  <a class="card tile" href="#/journal"><h2>Journal<small>${S.d.journal?'Written today':'Not yet'}</small></h2><p class="mut">${esc(promptToday())}</p></a>
  <a class="card tile" href="#/focus"><h2>Focus<small class="num">${S.d.focus} min today</small></h2><p class="mut">${fw7} minutes of deep work in the last 7 days.</p></a></div>`};

PAGES.mood=()=>{const W=moodWeek(),got=W.filter(x=>x.v),avg=got.length?got.reduce((n,x)=>n+x.v,0)/got.length:0;
 return `${pageHead('mind','Mood','A quick check-in, once a day.',railBtn())}
 <div class="grid g21"><section class="card focus"><h2>How are you feeling?<small>${S.d.mood?moodNames[S.d.mood]:'Tap one'}</small></h2>${moodPick()}${moodRow()}</section>
 <section class="card"><h2>Last seven days</h2><div class="stats"><div class="stat"><b class="num">${got.length}</b><small>check-ins</small></div><div class="stat"><b>${avg?moodNames[Math.round(avg)]:'None'}</b><small>on average</small></div></div><p class="hint" style="margin-top:12px">${S.d.mood&&S.d.mood<=2?'A low day. A walk, a glass of water and an early night help more than you’d think.':'Patterns show after a week or two. Compare with your sleep on the Rest pages.'}</p></section></div>`};

PAGES.breathe=()=>`${pageHead('mind','Breathe','Two minutes, eyes soft, shoulders down.',railBtn())}
 <section class="card focus"><h2>Breathe<small class="num">${S.d.breaths} min today</small></h2><div class="seg" style="margin-bottom:6px;max-width:100%;overflow:auto">${Object.entries(BRT).map(([k,v])=>`<button class="${BR.tech===k?'on':''}" data-a="tech" data-k="${k}" ${BR.on?'disabled':''}>${v.n}</button>`).join('')}</div>
  <div class="breath"><div class="orb" id="orb"><i style="${BR.on?'':'transform:scale(.75)'}"></i><b id="orbt">${BR.on?'':'2 min'}</b><small id="orbs">${BR.on?'':'Ready'}</small></div><button class="btn pri p-mind" data-a="breath">${ico(BR.on?'pause':'play',17)}${BR.on?'Stop':'Start'}</button></div></section>`;

PAGES.journal=()=>`${pageHead('mind','Journal','One line is enough.',railBtn())}
 <div class="grid g21"><section class="card focus"><h2>Today<small>${S.d.journal?'Written today':'One line is enough'}</small></h2><p class="mut" style="margin-bottom:10px">${esc(promptToday())}</p><form data-f="jr"><textarea class="inp" name="t" placeholder="Write here" aria-label="Journal entry" required></textarea><div class="acts" style="margin-top:12px"><button class="btn pri p-mind" type="submit">Save entry</button></div></form></section>
 <section class="card"><h2>Earlier<small>${S.journal.length} entries</small></h2>${S.journal.length?S.journal.slice(0,12).map(j=>`<div class="jr"><small>${esc(j.date)}</small>${esc(j.text)}</div>`).join(''):'<p class="mut">Your entries show up here.</p>'}</section></div>`;

/* focus timer: deep-work blocks, minutes logged per day */
const FO={on:false,len:25,t0:0,timer:0};
function logFocus(m){if(m<1)return;S.d.focus+=m;save()}
function stopFocus(){if(!FO.on)return;clearInterval(FO.timer);FO.on=false;logFocus(Math.floor((Date.now()-FO.t0)/60000))}
function tickFocus(){const left=FO.len*60-(Date.now()-FO.t0)/1000;if(left<=0){clearInterval(FO.timer);FO.on=false;logFocus(FO.len);update();toast(`<b>Focus block done</b><span>${FO.len} minutes logged</span>`,'mind');return}rtime($('#fot'),Math.floor(left/60)+':'+pad(Math.floor(left%60)))}
PAGES.focus=()=>{const W=focusWeek(),mx=Math.max(60,...W.map(x=>x.m));
 return `${pageHead('mind','Focus','One thing at a time, phone away.',railBtn())}
 <div class="grid g21"><section class="card focus"><h2>Focus block<small class="num">${S.d.focus} min today</small></h2><div class="seg" style="margin-bottom:16px">${[25,50,90].map(m=>`<button class="${FO.len===m?'on':''}" data-a="flen" data-m="${m}" ${FO.on?'disabled':''}>${m} min</button>`).join('')}</div>
  <div class="breath"><div class="orb"><i style="transform:scale(${FO.on?1:.75})"></i><b id="fot" class="num">${FO.on?'':FO.len+':00'}</b><small>${FO.on?'Focusing':'Ready'}</small></div><button class="btn pri p-mind" data-a="ftog">${ico(FO.on?'pause':'play',17)}${FO.on?'Stop and log':'Start'}</button></div></section>
 <section class="card"><h2>Last seven days<small class="num">${W.reduce((n,x)=>n+x.m,0)} min</small></h2><div class="bars" style="margin-top:22px">${W.map(x=>`<div class="b ${x.today?'hi':''}"><div class="pl"><em class="num">${x.m||''}</em><i style="height:${x.m/mx*100}%"></i></div><span class="lb num">${x.l}</span></div>`).join('')}</div></section></div>`};

function stopBreath(){clearInterval(BR.timer);BR.on=false}
function tickBreath(){const o=$('#orb i');if(!o){stopBreath();return}const t=(Date.now()-BR.t0)/1000,ph=BRT[BR.tech].p,cyc=ph.reduce((a,x)=>a+x[1],0);
 if(t>=120){stopBreath();S.d.breaths+=2;update();toast('<b>Nice breathing</b><span>2 minutes logged</span>','mind');return}
 let c=t%cyc,i=0;while(c>=ph[i][1]){c-=ph[i][1];i++}const f=c/ph[i][1],nm=ph[i][0];
 const sc=nm==='Breathe in'?.55+.45*f:nm==='Breathe out'?1-.45*f:(i>0&&ph[i-1][0]==='Breathe in'?1:.55);
 o.style.transform=`scale(${sc})`;rtime($('#orbt'),nm);rtime($('#orbs'),Math.max(0,Math.ceil(ph[i][1]-c))+'s · '+Math.ceil(120-t)+'s left')}
Object.assign(ACT,{
 mood(d,t){S.d.mood=+d.k;S.hist.mood[6]=+d.k;update(t)},
 tech(d){BR.tech=d.k;paint()},
 breath(){if(BR.on){stopBreath();paint();return}BR.on=true;BR.t0=Date.now();paint();BR.timer=setInterval(tickBreath,100);tickBreath()},
 flen(d){FO.len=+d.m;paint()},
 ftog(){if(FO.on){stopFocus();update();return}FO.on=true;FO.t0=Date.now();paint();FO.timer=setInterval(tickFocus,500);tickFocus()}
});
Object.assign(FORM,{jr(f){const t=new FormData(f).get('t').trim();if(!t)return;S.journal.unshift({date:'Today',text:t});S.d.journal=true;update()}});
