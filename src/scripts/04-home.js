/* shared page pieces, the two marks (hexagon day markers, tally streaks), keep-cards, day header, and Home (Today) */
const railBtn=()=>modeOf(route())==='plan'?'':`<button class="ib deskonly ${S.railOn?'on':''}" data-a="rail" aria-pressed="${S.railOn}" aria-label="${S.railOn?'Hide':'Show'} calendar side panel" title="${S.railOn?'Hide':'Show'} calendar panel">${ico('cal',20)}</button>`;
const sampleChip=()=>S.sample?'<span class="chip n">Sample data</span>':'';
const head=(ic,title,sub,right='')=>`<header class="ph"><div class="pht"><div class="pic">${ico(ic,26)}</div><div><div class="pht1"><h1>${title}</h1>${sampleChip()}</div>${sub?`<p>${sub}</p>`:''}</div></div>${right?`<div class="phr">${right}</div>`:''}</header>`;
const pageHead=(p,title,sub,right='',ic)=>head(ic||PL[p].ic,title,sub,right);
/* the day header: a small kicker, ONE display line, one status line, a hairline and a slim progress bar (used by Today, Move, History, Progress) */
/* the calendar-panel toggle sits up beside the chips, never on a row of its own */
const dayHead=o=>{const rb=railBtn(),nv=(o.nav||'').replace(rb,''),has=rb&&(o.nav||'').includes(rb);o={...o,nav:nv};return dayHead0(o,has?rb:'')};
const dayHead0=(o,rb)=>`<header class="dh ${o.cls||''}"><div class="dtop"><span class="dwd">${o.k}</span><span class="dtr">${o.chips||''}${sampleChip()}${rb}</span></div><div class="dbig"><h1>${o.big}</h1><span class="dkept num">${o.status||''}</span></div>${o.pct!=null?`<div class="dbar"><div class="bar" role="progressbar" aria-valuenow="${Math.round(o.pct*100)}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(o.label||'Progress')}"><i style="width:${Math.max(0,Math.min(1,o.pct))*100}%"></i></div><b class="num">${o.pl||Math.round(o.pct*100)+'%'}</b></div>`:''}${o.note?`<div class="dnote">${o.note}</div>`:''}${o.nav?`<div class="dnav">${o.nav}</div>`:''}</header>`;
const colsHTML=()=>`<div class="cols">${PK.map(p=>{const g=prog(p);return `<a class="col p-${p}${g.pct===1?' full':''}" href="#/${p}" aria-label="${PL[p].n}: ${g.d} of ${g.n} done"><i class="cap"></i><div class="shaft"><i style="height:${g.pct*100}%"></i></div><i class="base"></i><b>${PL[p].n}</b><small class="num">${g.d}/${g.n}</small></a>`}).join('')}</div>`;

/* the two marks. Hexagon: filled = kept, double ring = today, hollow = planned, small dot = nothing. Tally: strokes in fives with a gate. */
const HEX='12,1.5 21.2,6.75 21.2,17.25 12,22.5 2.8,17.25 2.8,6.75';
const hexMark=(kind,s=24,col='var(--ink)')=>{const a=`<svg class="hx-s" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round">`;
 if(kind==='kept')return a+`<polygon points="${HEX}" fill="${col}" stroke="${col}" stroke-width="2"/></svg>`;
 if(kind==='today-kept')return a+`<polygon points="${HEX}" fill="none" stroke="${col}" stroke-width="1.6"/><polygon points="12,6 17,9 17,15 12,18 7,15 7,9" fill="${col}" stroke="${col}" stroke-width="1.6"/></svg>`;
 if(kind==='today')return a+`<polygon points="${HEX}" fill="none" stroke="${col}" stroke-width="1.6"/><polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5" fill="none" stroke="${col}" stroke-width="1.4"/></svg>`;
 if(kind==='planned')return a+`<polygon points="${HEX}" fill="none" stroke="var(--mut)" stroke-width="1.6" stroke-dasharray="3 2.4"/></svg>`;
 return a+`<circle cx="12" cy="12" r="3.6" fill="var(--dim)" fill-opacity=".55"/></svg>`};
const hexRow=p=>`<div class="hexrow" role="img" aria-label="Last 7 days: ${last7().filter(x=>keptOn(p,x.date)).length} kept">${last7().map(x=>{const k=keptOn(p,x.date);const kind=x.today?(k?'today-kept':'today'):(k?'kept':'none');return `<div class="hx ${x.today?'td':''}">${hexMark(kind,26)}<small>${x.today?'Today':DAYS[x.i]}</small></div>`}).join('')}</div>`;
function tally(n,groups=2){const W=groups*32,k=Math.min(n,groups*5);let s=`<svg class="tally" width="${W}" height="34" viewBox="0 0 ${W} 34" role="img" aria-label="${n} in a row" stroke-linecap="round">`;
 for(let g=0;g<groups;g++){const x0=g*32+4,inG=Math.max(0,Math.min(5,k-g*5));for(let i=0;i<4;i++)s+=`<line x1="${x0+i*6.5}" y1="4" x2="${x0+i*6.5}" y2="30" stroke="${i<inG?'var(--ink)':'var(--line2)'}" stroke-width="${i<inG?4:3}"/>`;
  s+=`<line x1="${x0-3}" y1="27" x2="${x0+25}" y2="8" stroke="${inG>=5?'var(--ink)':'transparent'}" stroke-width="4"/>`}
 return s+'</svg>'}

/* one card per pillar, always the same anatomy: icon tile + name + one line | state control | seven markers | tally, middle text, numeral and unit */
function nextWorkout(){const t=dow();for(let k=trainedToday()||!plannedKey()?1:0;k<8;k++){const i=(t+k)%7,key=S.lift.week[i];if(key&&S.lift.tpl[key])return{k:key,T:S.lift.tpl[key],when:k===0?'today':k===1?'tomorrow':DAYL[i]}}return null}
function keepInfo(p){const done=keptToday(p);
 if(p==='move'){const k=plannedKey(),t=S.lift.tpl[k],tn=trainedToday()?sessionsOn(todayStr())[0]:null,ws=weekStreak();
  return{done,sub:tn?`Done: ${tn.name} · ${tn.dur} min`:k&&t?`${t.name} · ${t.ex.length} exercises`:missed()?'Catch up: '+S.lift.tpl[missed().k].name:'Rest day',mid:tn&&nextWorkout()?`Start ${nextWorkout().T.name} ›`:`${weekCount()} of ${weekTarget()} this week`,nx:tn?nextWorkout():null,n:ws,num:ws,unit:ws===1?'week':'weeks',ctl:S.lift.active?'resume':'start'}}
 const st=streakOf(p),u=st===1?'day':'days';
 if(p==='fuel')return{done,sub:`Protein goal ${needP()} g`,mid:`${Math.round(fuelTot().p)} of ${needP()} g`,n:st,num:st,unit:u};
 if(p==='rest')return{done,sub:`Goal ${hrs(sleepTarget())}`,mid:lastSleep()?`${hrs(lastSleep())} last night`:'Not logged',n:st,num:st,unit:u};
 if(p==='mind')return{done,sub:'Mood, breath, journal',mid:S.d.mood?moodNames[S.d.mood]:'Not checked in',n:st,num:st,unit:u};
 return{done,sub:'Your top three',mid:`${priDone()} of ${needPri()} done`,n:st,num:st,unit:u}}
function keepCard(p){const i=keepInfo(p),ctl=i.done?`<span class="kck on" role="img" aria-label="Kept today">${ico('check',26)}</span>`:i.ctl?`<button class="kck go" data-a="${i.ctl==='resume'?'resume':'startToday'}" aria-label="${i.ctl==='resume'?'Resume workout':'Start workout'}">${ico('play',18)}<span>${i.ctl==='resume'?'Resume':'Start'}</span></button>`:`<a class="kck" href="#/${p}" aria-label="Open ${PL[p].n}">${ico('plus',26)}</a>`;
 return `<article class="kc ${i.done?'done':'pend'} p-${p}"><div class="kh"><div class="kic">${ico(PL[p].ic,26)}</div><div class="kt"><h3><a href="#/${p}">${PL[p].n}</a></h3><p>${esc(i.sub)}</p></div>${ctl}</div>${hexRow(p)}<div class="kf">${tally(i.n)}${i.nx?`<button class="km lk2" data-a="startTpl" data-k="${i.nx.k}">${esc(i.mid)}</button>`:`<span class="km num">${esc(i.mid)}</span>`}<span class="kn"><b class="num">${i.num}</b><small>${i.unit}</small></span></div></article>`}

function insight(){const ls=lastSleep(),tg=sleepTarget(),ft=fuelTot(),pl=S.set.p-ft.p,wd=hm(mins(S.set.bed)-30);
 if(PK.includes('rest')&&ls&&ls<tg-.5)return{p:'rest',t:`You slept ${hrs(ls)}, ${Math.round((tg-ls)*60)} min under your goal`,d:`I’d keep today’s session steady and start your wind-down at ${wd} tonight.`,a:[['Open Sleep','go','sleep'],['Ask Coach','go','coach']]};
 if(!trainedToday()&&plannedKey())return{p:'move',t:`${S.lift.tpl[plannedKey()].name} is on the plan today`,d:`${S.lift.tpl[plannedKey()].ex.length} exercises. Your previous numbers are filled in for you.`,a:[['Open workout','go','workout']]};
 if(PK.includes('fuel')&&pl>40)return{p:'fuel',t:`${pl} g of protein still to go`,d:'A Greek yoghurt and a shake would close most of the gap.',a:[['Open food log','go','log']]};
 return{p:'plan',t:'You’re on track today',d:`${PK.filter(keptToday).length} of ${PK.length} pillars done. Take a look at tomorrow before you finish.`,a:[['Open Today','go','today']]}}

const pstrip=()=>`<div class="pstrip" role="list">${PK.map(p=>{const k=keptToday(p);return `<a class="ps ${k?'on':''}" role="listitem" href="#/${p}" aria-label="${PL[p].n}: ${k?'kept':'not yet'}"><span>${ico(PL[p].ic,22)}</span><small>${PL[p].n}</small></a>`}).join('')}</div>`;
/* Home: the same page in every mode. One "today" card (the workout and what is next on the calendar), one row per pillar, one coach tip. */
function homeHero(){const A=S.lift.active,k=plannedKey(),T=S.lift.tpl[k],tn=trainedToday()?sessionsOn(todayStr()).slice(-1)[0]:null,nw=nextWorkout();let t,sub,btn,tag='';
 if(A){const tot=A.ex.reduce((x,e)=>x+e.sets.length,0),dn=A.ex.reduce((x,e)=>x+e.sets.filter(s=>s.done).length,0);t=esc(A.name);sub=`In progress · ${dn} of ${tot} sets`;btn=`<button class="btn pri" data-a="resume">${ico('play',16)}Resume</button>`}
 else if(tn){t='Done: '+esc(tn.name);sub=`${tn.dur} min · ${volTxt(tn.vol)}${tn.prs.length?' · '+tn.prs.length+' PR':''}${nw?' · next: '+esc(nw.T.name)+' '+nw.when:''}`;btn=`<a class="btn" href="#/history">See workout</a>`}
 else if(T){const m=lowOn()?'min':S.d.len||'full',ex=lenEx(T,m);t=esc(T.name);sub=`${ex.length} ${ex.length===1?'exercise':'exercises'} · about ${estMin({ex})} min${m==='full'?'':' · '+LENS[m][0].toLowerCase()+' version'}`;btn=`<button class="btn pri" data-a="startToday">${ico('play',16)}Start workout</button><button class="btn" data-a="lenpick">Short on time</button>`}
 else if(missed()){const m=missed(),M=S.lift.tpl[m.k];t='Catch up: '+esc(M.name);tag=`<span class="chip n">Rescheduled from ${DAYS[m.i]}</span>`;sub=`You missed it on ${DAYL[m.i]}. Today is free, so it fits here.`;btn=`<button class="btn pri" data-a="misstart" data-k="${m.k}">${ico('play',16)}Start ${esc(M.name)}</button><button class="btn" data-a="missoff">Skip it this week</button>`}
 else{t='Rest day';sub=`Recovery is part of the plan${nw?' · next: '+esc(nw.T.name)+' '+nw.when:''}`;btn=`<button class="btn" data-a="build">Build a workout</button>`}
 return `<section class="card focus p-move hhero"><div class="tk">Today’s workout${lowOn()?' · low-battery day':''}</div>${tag}<h2 class="hht">${t}</h2><p class="hhs">${sub}</p><div class="phr">${btn}</div>

</section>`}
const hrowHTML=p=>{const i=keepInfo(p),k=keptToday(p);return `<a class="hrw p-${p} ${k?'on':''}" href="#/${p==='plan'?'today':hubOf(p)}"><span class="hic">${ico(PL[p].ic,22)}</span><span class="hmid"><b>${PL[p].n}</b><small>${esc(p==='move'?i.sub:i.mid)}</small>${hbadge(p)}</span><span class="hst num" title="${i.num} ${i.unit} in a row">${i.num}<small>${i.unit}</small></span><span class="hck" role="img" aria-label="${k?'Kept today':'Not kept yet'}">${k?ico('check',16):''}</span></a>`};
function bkTxt(){const d=S.set.bk;if(!d)return 'Not backed up yet.';const n=Math.round((fromIso(todayStr())-fromIso(d))/864e5);return 'Backed up '+(n<1?'today':n===1?'yesterday':n+' days ago')+'.'}
function homeCards(){const c=(nowMin()>=1020?[shutCard(),lookCard(),briefCard()]:[shutCard(),briefCard(),lookCard()]).filter(Boolean);return c[0]||''}
let HMORE=false;
function wkStrip(){if(lifter())return '';const A=S.lift.active,k=plannedKey(),T=S.lift.tpl[k];if(!A&&(trainedToday()||!T))return '';const m=lowOn()?'min':S.d.len||'full',ex=A?null:lenEx(T,m);
 return `<section class="card hwk p-move"><span class="hic">${ico(PL.move.ic,22)}</span><span class="hmid"><b>${esc(A?A.name:T.name)}</b><small>${A?'In progress':ex.length+(ex.length===1?' exercise':' exercises')+' · about '+estMin({ex})+' min'}</small></span><button class="btn pri sm" data-a="${A?'resume':'startToday'}">${ico('play',16)}${A?'Resume':'Start'}</button></section>`}
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('hmore'))HMORE=e.target.open},true);
PAGES.home=()=>{const n=new Date(),kept=PK.filter(keptToday).length,ins=insight(),L=level();
 return `${dayHead({k:DAYL[dow()],big:n.getDate()+' '+MONL[n.getMonth()],status:kept?kept+' of '+PK.length+' done':'A fresh day',pct:kept?kept/PK.length:null,label:'Pillars kept today',cls:'p-move',note:kept===PK.length?'Every pillar done today':kept?'Still to do: '+PK.filter(p=>!keptToday(p)).map(p=>PL[p].n).join(', '):gainLine()||'Start with whichever one suits you.',chips:gameOn()?`<button class="chip n num" data-a="stars" title="This week's workouts. Tap for levels and stars">${weekTarget()?weekCount()+' of '+weekTarget()+' workouts':'Lv '+L.lvl}</button>`:''})}
 <div class="hgrid">${lifter()?homeHero():''}<div class="hbrief">${wkStrip()}${homeCards()}</div>
 <section class="card hlist"><h2>Your day<span class="hact"><button class="ib" data-a="dump" aria-label="Brain dump" title="Brain dump: say or type anything and it is filed">${ico('mic',20)}</button><button class="ib ${lowOn()?'on':''}" data-a="low" aria-pressed="${lowOn()}" aria-label="Low-battery mode" title="Low-battery mode: smaller goals for a rough day">${ico('battery',20)}</button><a class="lk" href="#/settings">Edit pillars</a></span></h2>${lowOn()?'<p class="lowb">Low-battery mode is on. Every pillar is kept at a smaller bar today.</p>':''}${PK.map(hrowHTML).join('')}</section>
 </div>
 <p class="hfoot">${weekCount()} of ${weekTarget()} workouts this week · Works offline · ${bkTxt()} <a href="#/settings">Back up</a>${lifter()?'':` · <button class="lk" data-a="liftonly">Lifting only</button>`}</p>
${S.sample?`<p class="hfoot sdn">Sample data · <button class="lk" data-a="fresh">Start fresh with your own</button></p>`:''}`};

Object.assign(ACT,{
 go(d){location.hash='#/'+d.r},
 liftonly(){S.set.off=['fuel','rest','mind'];ensureState();chromeInit();builtMode='';save();paint();toast('<b>Lifting only</b><span>Bring the others back with Edit pillars</span>')},
 man(d,t){S.d.man[d.id]=!S.d.man[d.id];update(t)},
 rail(){S.railOn=!S.railOn;save();paint()},
 mclose(d,t,e){if(d.bg&&e.target!==t)return;closeModal()},
 fresh(){openModal(`<h2>Start fresh<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="fresh"><div class="fld"><label for="n-n">Your name</label><input class="inp" id="n-n" name="name" required value="${esc(S.sample?'':S.set.name)}" placeholder="e.g. Sam"></div><div class="frow"><div class="fld"><label for="n-w">Bodyweight</label><input class="inp" id="n-w" name="bw" type="number" step="0.1" min="30" max="300" required value="${S.lift.unit==='lb'?Math.round(S.lift.bw*2.2046):S.lift.bw}"></div><div class="fld"><label for="n-u">Unit</label><select class="inp" id="n-u" name="unit"><option value="kg">kg</option><option value="lb" ${S.lift.unit==='lb'?'selected':''}>lb</option></select></div></div><div class="fld"><label for="n-t">What do you want to track?</label><select class="inp" id="n-t" name="track"><option value="all">All five: Move, Fuel, Rest, Mind, Plan</option><option value="lift">Just lifting: Move and Plan</option></select></div><div class="fld"><label for="n-g">Levels and stars</label><select class="inp" id="n-g" name="game"><option value="on">Show them (a little game on top)</option><option value="off">Hide them, just show my numbers</option></select></div><p class="mut" style="margin-bottom:14px;font-size:13px">Clears the sample sessions, goals and logs. Your weekly routine stays so you can edit it.</p><div class="acts"><button class="btn ghost" type="button" data-a="mclose">Cancel</button><button class="btn pri" type="submit">Start tracking</button></div></form>`)}
});
Object.assign(FORM,{fresh(f){const v=Object.fromEntries(new FormData(f)),keep=S.lift.tpl,wk=S.lift.week;S=defaults(false);S.set.name=v.name.trim()||'You';S.lift.unit=v.unit;S.lift.bw=v.unit==='lb'?Math.round(+v.bw/2.2046*10)/10:+v.bw;S.lift.tpl=keep;S.lift.week=wk;S.set.off=v.track==='lift'?['fuel','rest','mind']:[];S.set.game=v.game!=='off';syncLift();ensureState();chromeInit();builtMode='';save();closeModal();location.hash='#/home';paint();toast('<b>Fresh start</b><span>Your routine is ready</span>')}});
