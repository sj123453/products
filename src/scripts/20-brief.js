/* Home as the control room: Penta Brief, focus windows, Low-battery mode, Brain dump, Close your day.
   Everything here is rules over your own data on this device. No AI is connected yet, and the page says so. */
Object.assign(IC,{
 battery:'<rect x="2" y="7" width="17" height="10" rx="2.500"/><path d="M22 10.500v3M6 10v4M10 10v4"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 spark:'<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 moon:'<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>'
});
const r15=m=>Math.round(m/15)*15;

/* when you think best: an estimate from your wake time and how short last night was (not a measurement) */
function peakWin(){const w=mins(S.set.wake),ls=lastSleep(),debt=ls?Math.max(0,sleepTarget()-ls):0,s=r15(w+150+debt*30);return{s,e:s+150,c:r15(w+510+debt*20)}}
function focusFull(){const w=mins(S.set.wake),b=mins(S.set.bed)<=w?mins(S.set.bed)+1440:mins(S.set.bed),P=peakWin(),T=b-w,at=m=>clamp((m-w)/T*100,0,100),n=nowMin(),nn=n<w?n+1440:n,ev=nextEvent();
 return `<section class="card fstrip" aria-label="Energy and focus today"><h2>Energy and focus<small>Estimate</small></h2><div class="ftl" role="img" aria-label="Peak focus ${hm(P.s)} to ${hm(P.e)}, slump around ${hm(P.c)}"><i class="fzk" style="left:${at(P.s)}%;width:${at(P.e)-at(P.s)}%"></i><i class="fzs" style="left:${at(P.c-45)}%;width:${at(P.c+45)-at(P.c-45)}%"></i>${nn>=w&&nn<=b?`<i class="fzn" style="left:${at(nn)}%"><span>Now</span></i>`:''}</div>
 <div class="fleg"><span class="lk1"><i class="fzk"></i>Peak focus <b class="num">${hm(P.s)}–${hm(P.e)}</b></span><span class="lk1"><i class="fzs"></i>Likely slump <b class="num">${hm(P.c)}</b></span></div>
 <p class="fn2">${ev&&!ev.tomorrow?`${ev.now?'Now':'Next'}: <b>${esc(ev.e.title)}</b>${ev.now?'':' '+hm(ev.e.start)+' · '+untilLabel(ev)}`:'Nothing else on your calendar today'}. Worked out from your wake time and sleep, not measured.</p></section>`}

/* ---- the Penta Brief ---- */
function briefInfo(){const ls=lastSleep(),tg=sleepTarget(),debt=ls?tg-ls:0,en=S.d.energy||0,k=plannedKey(),T=k&&S.lift.tpl[k],P=peakWin(),n=nowMin(),A=[],L=[];
 const tired=(ls&&debt>=1)||en===1,dm=ls?'-'+Math.round(Math.max(0,debt)*60)+'m sleep':'low energy';
 if(T&&!trainedToday()&&!S.lift.active&&(tired||lowOn())){const ex=lenEx(T,lowOn()?'min':'short');A.push({id:'len',p:'move',t:`Trim ${T.name} to the big lifts, about ${estMin({ex})} min`,b:lowOn()?'Low-battery · one key lift':'Adjusted · '+dm})}
 if(T&&!trainedToday()&&!S.lift.active&&!lowOn()&&tired){const f=debt>=2?.9:.95;A.push({id:'ld',p:'move',f,t:`Lower today's loads about ${Math.round((1-f)*100)}% and keep the reps`,b:`Loads −${Math.round((1-f)*100)}% · ${dm}`,r:ls?`slept ${hrs(ls)}, ${hrs(tg)} is your goal`:'you said energy is low'})}
 const hard=sessionsOn(todayStr()).some(x=>x.ex.reduce((m,e)=>m+(['squat','deadlift','leg_press','rdl'].includes(e.id)?e.sets.length:0),0)>=6);
 if(PK.includes('rest')&&(debt>=.5||en===1||hard)&&eventsOn(dow()).some(e=>e.k==='wind'&&e.start-30>n))A.push({id:'wind',p:'rest',t:hard&&!(debt>=.5||en===1)?'Heavy leg session today: start wind-down 30 min earlier tonight':'Start wind-down 30 min earlier tonight',b:'Wind-down 30 min earlier'});
 const ft=fuelTot();if(PK.includes('fuel')&&n>=10*60&&n<17*60&&ft.p<needP()*.4&&!S.events.some(e=>e.day===dow()&&e.title==='Protein 30 g')){const at=Math.max(r15(n+15),12*60);A.push({id:'prot',p:'fuel',t:`Add 30 g of protein at ${hm(at)}, you are at ${Math.round(ft.p)} g`,b:`+30 g protein at ${hm(at)}`,at})}
 const dw=eventsOn(dow()).find(e=>e.title==='Deep work'&&!(S.d.evs||{})[e.id]);if(PK.includes('plan')&&dw&&Math.abs(dw.start-P.s)>=30&&P.s>n&&dw.start>n-30)A.push({id:'deep',p:'plan',t:`Move Deep work to ${hm(P.s)}, your likely peak`,b:`Deep work → ${hm(P.s)}`,at:P.s});
 const need=[];if(!ls)need.push('sleep');if(!en)need.push('energy');
 const head=ls?`Adjusted for ${hrs(ls)} sleep`:'Two quick taps';
 const say=A.length?(tired?`You’re running a bit low${ls?`, ${hrs(ls)} of sleep against a ${hrs(tg)} goal`:''}. I’d make these changes:`:'Here is what I’d change today:'):`${ls?hrs(ls)+' of sleep. ':''}Your plan holds as written. Peak focus is likely ${hm(P.s)}–${hm(P.e)}.`;
 return{head,say,A,need}}
const lifter=()=>!S.set.off.includes('move')&&['fuel','rest','mind'].every(p=>S.set.off.includes(p));
const rib=(k,ic,t,sub,p)=>`<button class="rib p-${p}" data-a="ribt" data-k="${k}" aria-expanded="false"><i class="bi">${ico(ic,18)}</i><span><b>${t}</b><small>${sub}</small></span>${ico('chev',16)}</button>`;
function focusStrip(){if(lifter())return '';return S.d.rib==='focus'?focusFull():rib('focus','battery','Energy and focus','Peak focus '+hm(peakWin().s)+'–'+hm(peakWin().e)+' · estimate','rest')}
function briefCard(){if(lifter())return '';const st=S.d.brief,B=S.d.bch||{};
 if(st==='apply')return `<div class="bstrip p-plan"><i class="bi">${ico('spark',18)}</i><span><b>Penta Brief applied</b> ${esc((S.d.bsum||[]).join(' · ')||'Plan holds as written')}</span><button class="lk" data-a="bundo">${(S.d.bsum||[]).length?'Undo':'Reopen'}</button></div>`;
 if(st==='keep')return `<div class="bstrip p-plan"><i class="bi">${ico('spark',18)}</i><span><b>Keeping your original plan</b> Nothing was changed</span><button class="lk" data-a="bundo">Reopen</button></div>`;
const I=briefInfo();
 if((S.d.rib||'brief')!=='brief')return rib('brief','spark','Penta Brief',I.need.length?'Two quick taps to tune today':S.sample?'Tap to see how it reshapes a rough night':I.A.length?I.A.length+(I.A.length===1?' change':' changes')+' suggested for today':'Today’s plan holds as written','plan');
 const asks=I.need.map(x=>x==='sleep'?`<div class="bask"><small>How did you sleep?</small><div class="chips">${[['Under 6 h',5.5],['6–7 h',6.5],['7–8 h',7.5],['8 h +',8.5]].map(([n,v])=>`<button class="chip" data-a="bsleep" data-v="${v}">${n}</button>`).join('')}</div></div>`:`<div class="bask"><small>How is your energy?</small><div class="chips">${[['Low',1],['Okay',2],['High',3]].map(([n,v])=>`<button class="chip" data-a="ben" data-v="${v}">${n}</button>`).join('')}</div></div>`).join('');
 return `<section class="card brief p-plan" aria-label="Penta Brief"><div class="bk"><span class="bi">${ico('spark',18)}</span><b>Penta Brief</b><span class="chip n">Rule-based preview</span></div><h2 class="bh">${esc(I.head)}</h2><p class="bs">${esc(I.say)}</p>
 ${I.A.length?`<ul class="bl">${I.A.map(a=>`<li class="p-${a.p}"><i class="dot"></i>${esc(a.t)}</li>`).join('')}</ul>`:''}${asks}
 ${S.sample&&!S.d.brief&&lastSleep()>5.5?`<p class="fn">Sample day. <button class="lk" data-a="bbad">Preview a rough night</button> to see the plan reshape.</p>`:''}<p class="fn">${HOWLINK('ready')}</p><div class="phr"><button class="btn pri" data-a="bapply">${I.A.length?'Apply plan':'Got it'}</button>${I.A.length?'<button class="btn ghost" data-a="bkeep">Keep original</button>':''}</div></section>`}
const hbadge=p=>{const b=(S.d.badge||{})[p];return b?`<em class="hbd">${esc(b)}</em>`:''};

Object.assign(ACT,{
 bbad(){S.hist.sleep[6]=5;S.d.rib='brief';save();update()},
 ribt(d){S.d.rib=(S.d.rib||'brief')===d.k?'none':d.k;save();paint()},
 bsleep(d){S.hist.sleep[6]=+d.v;update()},
 ben(d){S.d.energy=+d.v;update()},
 bkeep(){S.d.brief='keep';save();paint()},
 bapply(){const I=briefInfo(),U={},sum=[],bd={};
  I.A.forEach(a=>{bd[a.p]=a.b;
   if(a.id==='len'){U.len=S.d.len||'';S.d.len=lowOn()?'min':'short';sum.push('shorter workout')}
   if(a.id==='ld'){U.ld=S.d.ld||0;U.ldr=S.d.ldr||'';S.d.ld=a.f;S.d.ldr=a.r;sum.push('lighter loads')}
   if(a.id==='wind'){const e=eventsOn(dow()).find(x=>x.k==='wind');U.wind={id:e.id,s:e.start};e.start-=30;e.dur=Math.max(e.dur,30);sum.push('earlier wind-down')}
   if(a.id==='prot'){const e=addEvent({title:'Protein 30 g',p:'fuel',day:dow(),start:a.at,dur:15});U.prot=e.id;sum.push('protein snack')}
   if(a.id==='deep'){const e=eventsOn(dow()).find(x=>x.title==='Deep work');U.deep={id:e.id,s:e.start};e.start=a.at;sum.push('deep work at peak')}});
  S.d.brief='apply';S.d.bch=U;S.d.bsum=sum;S.d.badge=bd;save();paint();if(typeof renderRail==='function'){renderRail();renderUpn()}toast(`<b>Plan applied</b><span>${sum.length?sum.join(', '):'Nothing needed changing'}</span>`,'plan')},
 bundo(){const U=S.d.bch||{};if(U.len!==undefined)S.d.len=U.len;if(U.ld!==undefined){S.d.ld=U.ld||0;S.d.ldr=U.ldr||''}if(U.wind){const e=S.events.find(x=>x.id===U.wind.id);if(e)e.start=U.wind.s}if(U.prot)S.events=S.events.filter(x=>x.id!==U.prot);if(U.deep){const e=S.events.find(x=>x.id===U.deep.id);if(e)e.start=U.deep.s}
  S.d.brief='';S.d.bch={};S.d.bsum=[];S.d.badge={};save();paint();if(typeof renderRail==='function'){renderRail();renderUpn()}},
 low(){S.set.low=!S.set.low;if(S.set.low)S.d.len='min';else if(S.d.len==='min')S.d.len='';save();update();toast(S.set.low?'<b>Low-battery mode on</b><span>Every pillar is kept at a smaller bar today</span>':'<b>Low-battery mode off</b><span>Your normal goals are back</span>','plan')},
 stars(){const B=starBreak(),L=level();openModal(`<h2>How stars work<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:12px">Keep a pillar for the day and it earns a star. That is all it is for: a way to see your habit at a glance.</p><div class="rs"><div><b>Pillar kept</b><small>1 star each, once a day</small></div><span class="num">${B.kept}</span></div><div class="rs"><div><b>All five kept</b><small>2 extra</small></div><span class="num">${B.perfect*2}</span></div><div class="rs"><div><b>New personal record</b><small>1 star</small></div><span class="num">${B.prs}</span></div><p class="fn" style="margin:12px 0">You are level ${L.lvl} (${L.rank}) with ${L.stars} stars. Levels only go up. A missed day never takes one back.</p><div class="acts"><a class="btn" href="#/review" data-a="mclose">See the full review</a><button class="btn pri" data-a="mclose">Got it</button></div>`)}
});

/* ---- Brain dump: one messy note, sorted into Rest, Mind, Plan and Fuel by plain rules ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let _sr=null;
function dumpParse(t){const x=t.toLowerCase(),did=[],P={};const add=(p,s)=>{(P[p]=P[p]||[]).push(s)};
 let m=x.match(/(?:slept|sleep(?:t)?|got)\s*(?:for\s*|about\s*|only\s*)?(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours)?/)||x.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours)\s*(?:of\s*)?sleep/);
 if(m&&+m[1]>=2&&+m[1]<=14){S.hist.sleep[6]=+m[1];add('rest','slept '+hrs(+m[1]))}
 if(/\b(exhausted|knackered|shattered|wrecked|tired|drained|burn(?:ed|t)? out)\b/.test(x)){S.d.energy=1;add('rest','energy low')}
 const mood=/\b(awful|terrible|horrible|miserable|really low|depressed)\b/.test(x)?1:/\b(stress(?:ed)?|anxious|overwhelmed|low|down|rough|bad)\b/.test(x)?2:/\b(great|amazing|fantastic|brilliant|energi[sz]ed)\b/.test(x)?5:/\b(good|happy|fine|calm|positive)\b/.test(x)?4:0;
 if(mood&&!S.d.mood){S.d.mood=mood;S.hist.mood[6]=mood;add('mind','mood '+moodNames[mood].toLowerCase())}
 m=x.match(/(\d+)\s*(?:glass(?:es)?|cups?)\s*(?:of\s*)?water/);if(m){S.d.water=Math.min(20,S.d.water+ +m[1]);add('fuel',m[1]+' water')}
 m=x.match(/(\d{2,3})\s*g\s*(?:of\s*)?protein/);if(m&&+m[1]<=150){S.d.meals.snacks.push({id:uid(),n:'Protein (from your note)',k:+m[1]*4,p:+m[1],c:0,f:0});add('fuel',m[1]+' g protein')}
 const pr=S.d.pri;let tasks=0,full=[];t.split(/[.\n;!]|\band\b(?=\s+(?:i|then))/i).forEach(sn=>{sn=sn.trim();const mt=sn.match(/\b(?:need to|have to|must|got to|gotta|should|remember to)\s+(.{3,60})/i);
  if(mt){const w=mt[1].replace(/[,]+$/,'').trim(),i=pr.findIndex(q=>!q.t);if(i>=0){pr[i]={t:w[0].toUpperCase()+w.slice(1),d:false};tasks++}else full.push(w)}
  const ev=sn.match(/\b(meeting|call|appointment|dentist|doctor|interview|lunch|dinner)\b.*?\bat\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if(ev){let h=+ev[2];const mi=+(ev[3]||0),ap=(ev[4]||'').toLowerCase();if(ap==='pm'&&h<12)h+=12;if(ap==='am'&&h===12)h=0;if(!ap&&h<7)h+=12;if(h<24&&!S.events.some(e=>e.day===dow()&&e.start===h*60+mi&&e.title.toLowerCase()===ev[1].toLowerCase())){addEvent({title:ev[1][0].toUpperCase()+ev[1].slice(1),p:'plan',day:dow(),start:h*60+mi,dur:45});tasks++}}});
 if(tasks)add('plan',tasks+(tasks===1?' item':' items'));if(full.length)add('plan','top three is full, so “'+full[0]+'” is only in your journal');
 S.journal.unshift({date:'Today',text:t.trim().slice(0,400)});S.d.journal=true;add('mind','saved to your journal');
 return P}
Object.assign(ACT,{
 dump(){openModal(`<h2>Brain dump<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:10px">Say or type anything: how you slept, how you feel, what you need to do. I’ll file it under Rest, Mind, Plan and Fuel.</p><form data-f="dump"><textarea class="inp" id="dtx" name="t" rows="5" placeholder="Slept 6 hours, feeling stressed. Need to send the invoice. Call with Sam at 3pm." required></textarea><div class="acts" style="margin-top:12px">${SR?`<button class="btn" type="button" data-a="dmic" id="dmic">${ico('mic',16)}Speak</button>`:''}<button class="btn pri" type="submit">Sort it</button></div></form><p class="fn" style="margin-top:12px">Sorted by simple rules on this device. When the AI is connected it will understand much more.</p>`);setTimeout(()=>{const a=$('#dtx');a&&a.focus()},60)},
 dmic(){if(!SR)return;const b=$('#dmic');if(_sr){_sr.stop();return}const r=_sr=new SR();r.lang='en-GB';r.interimResults=true;r.continuous=true;const ta=$('#dtx'),base=ta.value?ta.value+' ':'';
  r.onresult=e=>{let s='';for(let i=0;i<e.results.length;i++)s+=e.results[i][0].transcript;ta.value=base+s};r.onend=()=>{_sr=null;if(b)b.classList.remove('on');if(b)b.lastChild.textContent='Speak'};r.onerror=()=>{_sr=null};
  b.classList.add('on');b.lastChild.textContent='Listening, tap to stop';try{r.start()}catch(e){_sr=null}},
 qfab(){const f=$('#qfab');f.classList.toggle('open');f.querySelector('.qm').hidden=!f.classList.contains('open');f.querySelector('.qb').setAttribute('aria-expanded',f.classList.contains('open'))},
 qfood(){location.hash='#/log';$('#qfab')&&$('#qfab').classList.remove('open')}
});
Object.assign(FORM,{dump(f){const t=new FormData(f).get('t').trim();if(!t)return;if(_sr){try{_sr.stop()}catch(e){}}const P=dumpParse(t);const parts=Object.entries(P).map(([p,a])=>`<div class="rs p-${p}"><div><b>${PL[p].n}</b><small>${esc(a.join(' · '))}</small></div></div>`).join('');
 save();paint();openModal(`<h2>Updated<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>${parts}<div class="acts" style="margin-top:14px"><button class="btn pri" data-a="mclose">Done</button></div>`);settle(null)}});
const qfabHTML=()=>`<div class="qfab" id="qfab"><div class="qm" hidden><button class="qi" data-a="dump">${ico('mic',18)}<span>Brain dump</span></button><button class="qi" data-a="qfood">${ico('plus',18)}<span>Log a meal</span></button></div><button class="qb" data-a="qfab" aria-label="Quick add" aria-expanded="false">${ico('plus',26)}</button></div>`;

/* ---- Close your day: shown from wind-down time ---- */
const GAVE=['Training','Food','Sleep','People','Focus','Outside'],DRAIN=['Meetings','Poor sleep','Stress','Screens','Skipped meals','Nothing'];
const shutDue=()=>{const ws=mins(S.set.bed)-30;return ws>12*60?nowMin()>=ws:nowMin()>=20*60};
function tomorrowLine(){const d=(dow()+1)%7,k=S.lift.week[d],T=k&&S.lift.tpl[k],ev=eventsOn(d).filter(e=>e.k!=='wind').slice(0,2).map(e=>esc(e.title)+' '+hm(e.start));return [T?esc(T.name)+' at '+hm((eventsOn(d).find(e=>e.k==='lift')||{start:mins(S.set.trainAt||'18:00')}).start):'Rest day',...ev.filter(x=>!T||!x.startsWith(esc(T.name))),'Bed by '+S.set.bed].join(' · ')}
function shutCard(){if(!shutDue()||lifter())return '';const sh=S.d.shut,K=PK.filter(keptToday).length;
 if(sh)return `<section class="card shut done p-rest"><div class="bk"><span class="bi">${ico('lock',18)}</span><b>Day closed</b><span class="chip n num">${K} of ${PK.length} kept</span></div><p class="bs">Energy from <b>${esc(sh.g)}</b>, drained by <b>${esc(sh.d)}</b>. Saved.</p><div class="tmr"><small>Tomorrow</small><b>${tomorrowLine()}</b></div></section>`;
 if(S.d.rib!=='shut')return rib('shut','moon','Close your day','30 seconds · unlocks tomorrow’s plan','rest');
 const g=S.d.sg,dr=S.d.sd;
 return `<section class="card shut p-rest" aria-label="Close your day"><div class="bk"><span class="bi">${ico('moon',18)}</span><b>Close your day</b><span class="chip n">30 seconds</span></div><div class="srings">${PK.map(p=>`<span class="p-${p}" title="${PL[p].n}">${hexMark(keptToday(p)?'kept':'planned',22,'var(--cx)')}<small>${PL[p].n}</small></span>`).join('')}</div>
 <div class="bask"><small>What gave you energy?</small><div class="chips">${GAVE.map(x=>`<button class="chip ${g===x?'on':''}" data-a="sg" data-v="${x}" aria-pressed="${g===x}">${x}</button>`).join('')}</div></div>
 <div class="bask"><small>What drained it?</small><div class="chips">${DRAIN.map(x=>`<button class="chip ${dr===x?'on':''}" data-a="sd" data-v="${x}" aria-pressed="${dr===x}">${x}</button>`).join('')}</div></div>
 <div class="phr"><button class="btn pri" data-a="sclose" ${g&&dr?'':'disabled'}>Close the day</button></div><p class="fn">Closing it unlocks tomorrow’s plan.</p></section>`}
Object.assign(ACT,{
 sg(d){S.d.sg=d.v;save();paint()},sd(d){S.d.sd=d.v;save();paint()},
 sclose(){if(!S.d.sg||!S.d.sd)return;S.d.shut={g:S.d.sg,d:S.d.sd,k:PK.filter(keptToday).length};(S.refl=S.refl||[]).push({date:todayStr(),g:S.d.sg,d:S.d.sd});save();paint();toast('<b>Day closed</b><span>Tomorrow’s plan is ready</span>','rest')}
});

/* ---- Plan > Review: Ghost you, the 90-day Season and its Chronicle ---- */
function weekKept(t0,upTo=6){let n=0;for(let i=0;i<=upTo;i++)n+=PK.filter(p=>keptOn(p,iso(addD(t0,i)))).length;return n}
function ghostCard(){const t0=weekStart(),di=dow();let best=null;for(let w=1;w<=12;w++){const s=addD(t0,-7*w),n=weekKept(s);if(!best||n>best.n)best={n,w,s}}
 if(!best||best.n===0)return `<section class="card p-plan"><h2>Ghost you</h2><p class="mut">Race your best week. It appears once you have a full week of history.</p></section>`;
 const now=weekKept(t0,di),gh=weekKept(best.s,di),mx=Math.max(best.n,now,gh,1),d=now-gh;
 return `<section class="card p-plan"><h2>Ghost you<small>vs your best week</small></h2><p class="mut" style="margin-bottom:12px">${d>0?`You are <b>${d} ahead</b> of your best week so far.`:d===0?'Level with your best week so far.':`You are <b>${-d} behind</b> your best week so far. Still time.`}</p>
 <div class="gz"><span>This week</span><div class="bar"><i style="width:${now/mx*100}%"></i></div><b class="num">${now}</b></div><div class="gz"><span>Ghost, same day</span><div class="bar g"><i style="width:${gh/mx*100}%"></i></div><b class="num">${gh}</b></div><div class="gz"><span>Ghost, full week</span><div class="bar g"><i style="width:${best.n/mx*100}%"></i></div><b class="num">${best.n}</b></div><p class="fn" style="margin-top:8px">Pillars kept across the week. Your ghost is the best of your last 12 weeks.</p></section>`}
const SEASON=90;
function seasonTick(){const c=S.seas&&S.seas.cur;if(!c)return;const n=Math.round((fromIso(todayStr())-fromIso(c.start))/864e5)+1;if(n>SEASON){let k=0,all=0;for(let i=0;i<SEASON;i++){const d=iso(addD(fromIso(c.start),i));if(keptOn(c.p,d))k++;all+=PK.filter(p=>keptOn(p,d)).length}S.seas.done.unshift({name:c.name,p:c.p,start:c.start,k,all});S.seas.cur=null;save()}}
function seasonCard(){S.seas=S.seas||{cur:null,done:[]};seasonTick();const c=S.seas.cur,D=S.seas.done;
 let body;if(c){const n=Math.min(SEASON,Math.round((fromIso(todayStr())-fromIso(c.start))/864e5)+1);let k=0;for(let i=0;i<n;i++)if(keptOn(c.p,iso(addD(fromIso(c.start),i))))k++;
  body=`<p class="mut" style="margin-bottom:10px"><b>${esc(c.name)}</b> · priority pillar <b>${PL[c.p].n}</b></p><div class="dbar"><div class="bar" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${SEASON}" aria-label="Season progress"><i style="width:${n/SEASON*100}%"></i></div><b class="num">Day ${n} of ${SEASON}</b></div><p class="fn" style="margin-top:10px">${PL[c.p].n} kept on <b class="num">${k}</b> of ${n} days so far. When the season ends it is saved to your Chronicle.</p>`}
 else body=`<p class="mut" style="margin-bottom:10px">Pick one pillar to put first for 90 days. Everything else keeps ticking along.</p><div class="chips">${PK.map(p=>`<button class="chip p-${p}" data-a="sstart" data-p="${p}">${PL[p].n}</button>`).join('')}</div>`;
 return `<section class="card p-plan"><h2>90-day Season<small>${D.length?D.length+' in your Chronicle':'Not started'}</small></h2>${body}${D.length?`<h3 class="sh2">Season Chronicle</h3>${D.map(s=>`<div class="rs"><div><b>${esc(s.name)}</b><small>${PL[s.p].n} first · ${s.start}</small></div><span class="num">${s.k}/${SEASON}</span></div>`).join('')}`:''}</section>`}
Object.assign(ACT,{sstart(d){S.seas=S.seas||{cur:null,done:[]};const N=S.seas.done.length+1;S.seas.cur={name:'Season '+N+' · '+PL[d.p].n,p:d.p,start:todayStr()};save();paint();toast('<b>Season started</b><span>'+PL[d.p].n+' comes first for 90 days</span>',d.p)}});

/* ---- Plan > Goals: Pre-mortem, "what could derail this week?" and the guardrail it puts in your calendar ---- */
const PREM={late:['Late work nights','Hard stop: close the laptop','plan',[0,1,2,3,4],18*60+30,15],trav:['Travel','Pack a 20-minute bodyweight session','move',[2],8*60,20],soc:['Social plans','Protein before going out','fuel',[4],17*60+30,15],slp:['Poor sleep','Phone away, lights down','rest',[0,1,2,3,4,5,6],null,15],mot:['Low motivation','Minimum lift is enough today','move',[],null,0],ill:['Getting ill','Sick-day plan: rest, water, nothing else','mind',[],null,0]};
function premCard(){const wk=iso(weekStart()),pm=S.pm&&S.pm.wk===wk?S.pm.on:[];
 return `<section class="card p-plan"><h2>Pre-mortem<small>this week</small></h2><p class="mut" style="margin-bottom:10px">Picture the week going wrong. What caused it? Pick what applies and I’ll put a guardrail in your calendar.</p><div class="chips">${Object.entries(PREM).map(([k,v])=>`<button class="chip ${pm.includes(k)?'on':''}" data-a="prem" data-k="${k}" aria-pressed="${pm.includes(k)}">${v[0]}</button>`).join('')}</div>${pm.length?`<div style="margin-top:12px">${pm.map(k=>`<div class="rs"><div><b>${PREM[k][1]}</b><small>${PREM[k][3].length?PREM[k][3].map(d=>DAYS[d]).join(', ')+(PREM[k][4]!=null?' · '+hm(PREM[k][4]):' · your wind-down'):'A rule for the hard days'}</small></div></div>`).join('')}</div>`:''}</section>`}
Object.assign(ACT,{prem(d){const wk=iso(weekStart());if(!S.pm||S.pm.wk!==wk)S.pm={wk,on:[]};const v=PREM[d.k],i=S.pm.on.indexOf(d.k);
 if(i>=0){S.pm.on.splice(i,1);S.events=S.events.filter(e=>e.gr!==d.k)}else{S.pm.on.push(d.k);v[3].forEach(day=>{const e=addEvent({title:v[1],p:v[2],day,start:v[4]!=null?v[4]:mins(S.set.bed)-45,dur:v[5]||15});e.gr=d.k});save()}
 save();paint();if(typeof renderRail==='function'){renderRail();renderUpn()}}});
