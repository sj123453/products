/* shared page pieces, the two marks (hexagon day markers, tally streaks), keep-cards, and Home (Today) */
const railBtn=()=>`<button class="ib deskonly ${S.railOn?'on':''}" data-a="rail" aria-pressed="${S.railOn}" aria-label="${S.railOn?'Hide':'Show'} calendar side panel" title="${S.railOn?'Hide':'Show'} calendar panel">${ico('cal',20)}</button>`;
const statusPills=()=>`<div class="stp deskonly"><span class="chip p-plan" title="Day streak">${ico('flame',14)}<span class="num">${S.streak}</span></span><span class="chip p-move num" title="Total XP">${S.xp.toLocaleString()} XP</span></div>`;
const head=(ic,title,sub,right='')=>`<header class="ph"><div class="pht"><div class="pic">${ico(ic,26)}</div><div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div></div><div class="phr">${statusPills()}${right}</div></header>`;
const pageHead=(p,title,sub,right='',ic)=>head(ic||PL[p].ic,title,sub,right);
const colsHTML=()=>`<div class="cols">${PK.map(p=>{const g=prog(p);return `<a class="col p-${p}${g.pct===1?' full':''}" href="#/${p}" aria-label="${PL[p].n}: ${g.d} of ${g.n} done"><i class="cap"></i><div class="shaft"><i style="height:${g.pct*100}%"></i></div><i class="base"></i><b>${PL[p].n}</b><small class="num">${g.d}/${g.n}</small></a>`}).join('')}</div>`;

/* the two marks. Hexagon: filled = kept, double ring = today, small dot = nothing. Tally: strokes in fives with a gate. */
const HEX='12,1.5 21.2,6.75 21.2,17.25 12,22.5 2.8,17.25 2.8,6.75';
const hexMark=(kind,s=24)=>{const a=`<svg class="hx-s" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round">`;
 if(kind==='kept')return a+`<polygon points="${HEX}" fill="var(--c)" stroke="var(--c)" stroke-width="2"/></svg>`;
 if(kind==='today-kept')return a+`<polygon points="${HEX}" fill="none" stroke="var(--c)" stroke-width="1.6"/><polygon points="12,6 17,9 17,15 12,18 7,15 7,9" fill="var(--c)" stroke="var(--c)" stroke-width="1.6"/></svg>`;
 if(kind==='today')return a+`<polygon points="${HEX}" fill="none" stroke="var(--dim)" stroke-width="1.6"/><polygon points="12,7 16,9.5 16,14.5 12,17 8,14.5 8,9.5" fill="none" stroke="var(--dim)" stroke-width="1.4"/></svg>`;
 return a+`<polygon points="12,8 15.5,10 15.5,14 12,16 8.5,14 8.5,10" fill="var(--line2)" stroke="var(--line2)" stroke-width="1.5"/></svg>`};
const hexRow=p=>`<div class="hexrow" role="img" aria-label="Last 7 days: ${last7().filter(x=>keptOn(p,x.date)).length} kept">${last7().map(x=>{const k=keptOn(p,x.date);const kind=x.today?(k?'today-kept':'today'):(k?'kept':'none');return `<div class="hx ${x.today?'td':''}">${hexMark(kind)}<small>${DAYS[x.i][0].toLowerCase()}</small></div>`}).join('')}</div>`;
function tally(n,groups=2){const W=groups*30,k=Math.min(n,groups*5);let s=`<svg class="tally" width="${W}" height="30" viewBox="0 0 ${W} 30" aria-hidden="true" stroke-linecap="round">`;
 for(let g=0;g<groups;g++){const x0=g*30+3,inG=Math.max(0,Math.min(5,k-g*5));for(let i=0;i<4;i++)s+=`<line x1="${x0+i*6}" y1="4" x2="${x0+i*6}" y2="26" stroke="${i<inG?'var(--ink)':'var(--line2)'}" stroke-width="${i<inG?3:2.4}"/>`;
  s+=`<line x1="${x0-3}" y1="23" x2="${x0+25}" y2="7" stroke="${inG>=5?'var(--ink)':'transparent'}" stroke-width="3"/>`}
 return s+'</svg>'}

/* one card per pillar, always the same anatomy: icon tile + name + one line | state control | seven markers | tally, middle text, numeral and unit */
function keepInfo(p){const done=keptToday(p);
 if(p==='move'){const k=plannedKey(),t=S.lift.tpl[k],tn=trainedToday()?sessionsOn(todayStr())[0]:null;
  return{done,sub:tn?`${tn.name} · ${tn.dur} min`:k&&t?`${t.name} · ${t.ex.length} exercises`:'Rest day',mid:`${weekCount()} of ${weekTarget()} this week`,n:weekCount(),num:weekStreak(),unit:weekStreak()===1?'week':'weeks',ctl:S.lift.active?'resume':'start'}}
 const st=streakOf(p),u=st===1?'day':'days';
 if(p==='fuel')return{done,sub:`Protein goal ${S.set.p} g`,mid:`${Math.round(fuelTot().p)} of ${S.set.p} g`,n:st,num:st,unit:u};
 if(p==='rest')return{done,sub:`Goal ${hrs(sleepTarget())}`,mid:lastSleep()?`${hrs(lastSleep())} last night`:'Not logged',n:st,num:st,unit:u};
 if(p==='mind')return{done,sub:'Mood, breath, journal',mid:S.d.mood?moodNames[S.d.mood]:'Not checked in',n:st,num:st,unit:u};
 return{done,sub:'Your top three',mid:`${priDone()} of 3 done`,n:st,num:st,unit:u}}
function keepCard(p){const i=keepInfo(p),ctl=i.done?`<span class="kck on" aria-hidden="true">${ico('check',26)}</span>`:i.ctl?`<button class="kck" data-a="${i.ctl==='resume'?'resume':'startToday'}" aria-label="${i.ctl==='resume'?'Resume workout':'Start workout'}">${ico(i.ctl==='resume'?'play':'plus',26)}</button>`:`<a class="kck" href="#/${p}" aria-label="Open ${PL[p].n}">${ico('plus',26)}</a>`;
 return `<article class="kc ${i.done?'done':'pend'} p-${p}"><div class="kh"><div class="kic">${ico(PL[p].ic,26)}</div><div class="kt"><h3><a href="#/${p}">${PL[p].n}</a></h3><p>${esc(i.sub)}</p></div>${ctl}</div>${hexRow(p)}<div class="kf">${tally(i.n)}<span class="km num">${esc(i.mid)}</span><span class="kn"><b class="num">${i.num}</b><small>${i.unit}</small></span></div></article>`}

function insight(){const ls=lastSleep(),tg=sleepTarget(),ft=fuelTot(),pl=S.set.p-ft.p,wd=hm(mins(S.set.bed)-30);
 if(ls&&ls<tg-.5)return{p:'rest',t:`You slept ${hrs(ls)}, ${Math.round((tg-ls)*60)} min under your goal`,d:`I’d keep today’s session steady and start your wind-down at ${wd} tonight.`,a:[['Open Rest','go','rest'],['Ask Coach','go','coach']]};
 if(!trainedToday()&&plannedKey())return{p:'move',t:`${S.lift.tpl[plannedKey()].name} is on the plan today`,d:`${S.lift.tpl[plannedKey()].ex.length} exercises. Your previous numbers are filled in for you.`,a:[['Open Move','go','move']]};
 if(pl>40)return{p:'fuel',t:`${pl} g of protein still to go`,d:'A Greek yoghurt and a shake would close most of the gap.',a:[['Open Fuel','go','fuel']]};
 return{p:'plan',t:'You’re on track today',d:`${PK.filter(keptToday).length} of 5 pillars kept. Take a look at tomorrow before you finish.`,a:[['Open Plan','go','plan']]}}

PAGES.home=()=>{const n=new Date(),kept=PK.filter(keptToday).length,pct=kept/5,ins=insight(),L=level();
 const wk=Math.ceil(((n-new Date(n.getFullYear(),0,1))/864e5+new Date(n.getFullYear(),0,1).getDay()+1)/7);
 return `<header class="dh p-move" style="--c:var(--build)"><div class="dtop"><span class="dwd">${DAYL[dow()]}</span><span class="dtr"><span class="chip p-plan" title="Day streak">${ico('flame',14)}<span class="num">${S.streak}</span></span><span class="chip n num" title="Level ${L.lvl}">Lv ${L.lvl} · ${L.rank}</span></span></div>
  <div class="dbig"><h1>${n.getDate()} ${MONL[n.getMonth()]}</h1><span class="dkept num">${kept} of 5 kept</span></div>
  <div class="dbar"><div class="bar" role="progressbar" aria-valuenow="${Math.round(pct*100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Pillars kept today"><i style="width:${pct*100}%"></i></div><b class="num">${Math.round(pct*100)}%</b></div></header>
 ${S.sample?`<section class="note"><div><b>This is sample data.</b><p>Start fresh to track your own training. Your routine stays, the history and goals are cleared.</p></div><div class="a"><button class="btn pri sm" data-a="fresh">Start fresh</button></div></section>`:''}
 <div class="kcs">${PK.map(keepCard).join('')}</div>
 <section class="card p-${ins.p} tint mt"><div class="ins"><div class="ic">${ico('coach',22)}</div><div><b>${esc(ins.t)}</b><p>${esc(ins.d)}</p><div class="a">${ins.a.map(x=>`<button class="btn sm ${x[2]==='coach'?'':'pri'}" data-a="${x[1]}" data-r="${x[2]}">${x[0]}</button>`).join('')}</div></div></div></section>`};

Object.assign(ACT,{
 go(d){location.hash='#/'+d.r},
 man(d,t){S.d.man[d.id]=!S.d.man[d.id];update(t)},
 rail(){S.railOn=!S.railOn;save();paint()},
 mclose(d,t,e){if(d.bg&&e.target!==t)return;closeModal()},
 fresh(){openModal(`<h2>Start fresh<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="fresh"><div class="fld"><label for="n-n">Your name</label><input class="inp" id="n-n" name="name" required value="${esc(S.sample?'':S.set.name)}" placeholder="e.g. Sam"></div><div class="frow"><div class="fld"><label for="n-w">Bodyweight</label><input class="inp" id="n-w" name="bw" type="number" step="0.1" min="30" max="300" required value="${S.lift.unit==='lb'?Math.round(S.lift.bw*2.2046):S.lift.bw}"></div><div class="fld"><label for="n-u">Unit</label><select class="inp" id="n-u" name="unit"><option value="kg">kg</option><option value="lb" ${S.lift.unit==='lb'?'selected':''}>lb</option></select></div></div><p class="mut" style="margin-bottom:14px;font-size:13px">Clears the sample sessions, goals and logs. Your weekly routine stays so you can edit it.</p><div class="acts"><button class="btn ghost" type="button" data-a="mclose">Cancel</button><button class="btn pri" type="submit">Start tracking</button></div></form>`)}
});
Object.assign(FORM,{fresh(f){const v=Object.fromEntries(new FormData(f)),keep=S.lift.tpl,wk=S.lift.week,ev=S.set;S=defaults(false);S.set.name=v.name.trim()||'You';S.lift.unit=v.unit;S.lift.bw=v.unit==='lb'?Math.round(+v.bw/2.2046*10)/10:+v.bw;S.lift.tpl=keep;S.lift.week=wk;syncLift();save();closeModal();location.hash='#/home';paint();toast('<b>Fresh start</b><span>Your routine is ready</span>')}});
