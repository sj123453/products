/* Mind: mood, breathing, journal */
const BRT={box:{n:'Box',p:[['Breathe in',4],['Hold',4],['Breathe out',4],['Hold',4]]},s478:{n:'4-7-8',p:[['Breathe in',4],['Hold',7],['Breathe out',8]]},calm:{n:'Calm',p:[['Breathe in',5],['Breathe out',5]]}};
const PROMPTS=['What is one thing that went better than expected today?','What would make tomorrow feel easy?','Who or what are you grateful for right now?','What are you carrying that you can put down tonight?','What did your body ask for today?'];
const BR={on:false,tech:'box',t0:0,timer:0};
const promptToday=()=>PROMPTS[Math.floor(Date.now()/864e5)%PROMPTS.length];

PAGES.mind=()=>{const m=S.d.mood,wm=[...S.hist.mood.slice(0,6),m],td=dow();
 return `${pageHead('mind','Mind','Check in, breathe, write one line.',railBtn())}
 <div class="grid g2"><div class="stack">
  <section class="card neon"><i class="mean top"></i><h2>How are you feeling?<small>${m?moodNames[m]:'Tap one'}</small></h2><div class="moods">${[1,2,3,4,5].map(k=>`<button class="mood ${m===k?'on':''}" data-a="mood" data-k="${k}" aria-pressed="${m===k}">${face(k)}${moodNames[k]}</button>`).join('')}</div>
   <div class="wk7" style="margin-top:18px">${wm.map((v,i)=>`<div class="d ${i===6?'today':''}" style="color:${v?'var(--mind)':'var(--dim)'}">${v?face(v).replace('width="34" height="34"','width="26" height="26"'):'<span style="height:26px;display:grid;place-items:center">·</span>'}${DAYS[(td-(6-i)+7)%7].slice(0,2)}</div>`).join('')}</div></section>
  <section class="card"><h2>Journal<small>${S.d.journal?'Written today':'One line is enough'}</small></h2><p class="mut" style="margin-bottom:10px">${promptToday()}</p><form data-f="jr"><textarea class="inp" name="t" placeholder="Write here" aria-label="Journal entry" required></textarea><div class="acts" style="margin-top:12px"><button class="btn pri p-mind" type="submit">Save entry</button></div></form>
   ${S.journal.slice(0,3).map(j=>`<div class="jr"><small>${esc(j.date)}</small>${esc(j.text)}</div>`).join('')}</section>
 </div><div class="stack">
  <section class="card neon"><h2>Breathe<small class="num">${S.d.breaths} min today</small></h2><div class="seg" style="margin-bottom:6px;max-width:100%;overflow:auto">${Object.entries(BRT).map(([k,v])=>`<button class="${BR.tech===k?'on':''}" data-a="tech" data-k="${k}" ${BR.on?'disabled':''}>${v.n}</button>`).join('')}</div>
   <div class="breath"><div class="orb" id="orb"><i style="${BR.on?'':'transform:scale(.75)'}"></i><b id="orbt">${BR.on?'':'2 min'}</b><small id="orbs">${BR.on?'':'Ready'}</small></div><button class="btn pri p-mind" data-a="breath">${ico(BR.on?'pause':'play',17)}${BR.on?'Stop':'Start'}</button></div></section>
 </div></div>`};

function stopBreath(){clearInterval(BR.timer);BR.on=false}
function tickBreath(){const o=$('#orb i');if(!o){stopBreath();return}const t=(Date.now()-BR.t0)/1000,ph=BRT[BR.tech].p,cyc=ph.reduce((a,x)=>a+x[1],0);
 if(t>=120){stopBreath();S.d.breaths+=2;update();toast('<b>Nice breathing</b><span>2 minutes logged</span>','mind');return}
 let c=t%cyc,i=0;while(c>=ph[i][1]){c-=ph[i][1];i++}const f=c/ph[i][1],nm=ph[i][0];
 const sc=nm==='Breathe in'?.55+.45*f:nm==='Breathe out'?1-.45*f:(i>0&&ph[i-1][0]==='Breathe in'?1:.55);
 o.style.transform=`scale(${sc})`;rtime($('#orbt'),nm);rtime($('#orbs'),Math.max(0,Math.ceil(ph[i][1]-c))+'s · '+Math.ceil(120-t)+'s left')}
Object.assign(ACT,{
 mood(d,t){S.d.mood=+d.k;S.hist.mood[6]=+d.k;update(t)},
 tech(d){BR.tech=d.k;paint()},
 breath(){if(BR.on){stopBreath();paint();return}BR.on=true;BR.t0=Date.now();paint();BR.timer=setInterval(tickBreath,100);tickBreath()}
});
Object.assign(FORM,{jr(f){const t=new FormData(f).get('t').trim();if(!t)return;S.journal.unshift({date:'Today',text:t});S.d.journal=true;update()}});
