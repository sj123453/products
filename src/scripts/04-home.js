/* shared page pieces + Home */
const railBtn=()=>`<button class="ib deskonly ${S.railOn?'on':''}" data-a="rail" aria-pressed="${S.railOn}" aria-label="${S.railOn?'Hide':'Show'} calendar side panel" title="${S.railOn?'Hide':'Show'} calendar panel">${ico('cal',20)}</button>`;
const statusPills=()=>`<div class="stp deskonly"><span class="chip p-plan" title="Day streak">${ico('flame',14)}<span class="num">${S.streak}</span></span><span class="chip p-move num" title="Total XP">${S.xp.toLocaleString()} XP</span></div>`;
const head=(ic,title,sub,right='')=>`<header class="ph"><div class="pht"><div class="pic">${ico(ic,26)}</div><div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div></div><div class="phr">${statusPills()}${right}</div></header>`;
const pageHead=(p,title,sub,right='',ic)=>head(ic||PL[p].ic,title,sub,right);
const colsHTML=()=>`<div class="cols">${PK.map(p=>{const g=prog(p);return `<a class="col p-${p}${g.pct===1?' full':''}" href="#/${p}" aria-label="${PL[p].n}: ${g.d} of ${g.n} done"><i class="cap"></i><div class="shaft"><i style="height:${g.pct*100}%"></i></div><i class="base"></i><b>${PL[p].n}</b><small class="num">${g.d}/${g.n}</small></a>`}).join('')}</div>`;
const qrow=a=>{const done=a.f(),at=a.man?`data-a="man" data-id="${a.id}"`:`data-a="go" data-r="${a.r||a.p}"`;
 return `<div class="q p-${a.p}"><button class="chk ${done?'on':''}" ${at} aria-label="${esc(a.t)}${done?', done':''}"><span class="bx">${ico('check',16)}</span><span class="t">${esc(a.t)}</span><span class="xp num">+${a.xp}</span></button></div>`};

function insight(){const ls=lastSleep(),tg=sleepTarget(),ft=fuelTot(),pl=S.set.p-ft.p,wd=hm(mins(S.set.bed)-30);
 if(ls<tg-.5)return{p:'rest',t:`You slept ${hrs(ls)}, ${Math.round((tg-ls)*60)} min under your goal`,d:`I’d keep today’s session steady and start your wind-down at ${wd} tonight.`,a:[['Open Rest','go','rest'],['Ask Coach','go','coach']]};
 if(pl>40)return{p:'fuel',t:`${pl} g of protein still to go`,d:'A Greek yoghurt and a shake would close most of the gap.',a:[['Open Fuel','go','fuel']]};
 if(setsDone()===0)return{p:'move',t:`${S.workout.name} is on the plan today`,d:`${setsTotal()} sets, about ${S.workout.est} minutes.`,a:[['Open Move','go','move']]};
 return{p:'plan',t:'You’re on track today',d:`${dayScore()} of ${ACTS.length} quests done. Take a look at tomorrow before you finish.`,a:[['Open Plan','go','plan']]}}

const trophies=()=>[['Reach 1,000 XP','bolt',S.xp>=1000],['Seven-day streak','flame',S.streak>=7],['Fill a pillar','plan',PK.some(p=>prog(p).pct===1)],['Hydration hero','drop',S.d.water>=S.set.water],['Beat a PR','move',Object.keys(S.d.prs).length>0]];

PAGES.home=()=>{const L=level(),h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',td=dow(),ins=insight();
 const qs=[...ACTS].sort((a,b)=>a.f()-b.f()).slice(0,8);
 return `<section class="hero p-plan" style="--c:var(--build)"><div class="hl"><div class="hd">${DAYL[td]} ${new Date().getDate()} ${MONL[new Date().getMonth()]}</div><h1>${g}, ${esc(S.set.name)}</h1><p>${dayScore()===0?'Fresh day. Pick a pillar to start.':`${dayScore()} of ${ACTS.length} quests done today.`}</p></div>
  <div class="hr"><div class="stk" title="${S.freezes} streak freezes left">${ico('flame',20)}<span class="num">${S.streak}</span><small>day streak · ${S.freezes} freezes</small></div>
  <div style="display:flex;gap:12px;align-items:center">${lauBadge(L.lvl)}<div class="xpb"><b>${L.rank}</b><small class="num">${L.into} / ${L.need} XP to level ${L.lvl+1}</small>${bar(L.pct,'var(--build)')}</div></div></div></section>
 <div class="grid g21 mt">
  <div class="stack">
   <section class="card"><h2>Your five pillars<small>${dayScore()}/${ACTS.length} today</small></h2>${colsHTML()}<div class="dscore"><span class="num">Day</span>${bar(dayScore()/ACTS.length,'var(--plan)')}<span class="num">${Math.round(dayScore()/ACTS.length*100)}%</span></div></section>
   <section class="card"><h2>Today’s quests<small>${ACTS.filter(a=>a.f()).length} done</small></h2>${qs.map(qrow).join('')}</section>
  </div>
  <div class="stack">
   <section class="card p-${ins.p} tint"><div class="ins"><div class="ic">${ico('coach',22)}</div><div><b>${esc(ins.t)}</b><p>${esc(ins.d)}</p><div class="a">${ins.a.map(x=>`<button class="btn sm ${x[2]==='coach'?'':'pri'}" data-a="${x[1]}" data-r="${x[2]}">${x[0]}</button>`).join('')}</div></div></div></section>
   <section class="card p-plan"><h2>This week</h2><div class="wk7">${DAYS.map((d,i)=>{const o=td-i,v=o===0?dayScore():o>0?S.hist.score[6-o]:0;return `<div class="d ${i===td?'today':''}"><div class="ring p-plan">${ringSvg(v/ACTS.length,30,5)}</div>${d.slice(0,2)}</div>`}).join('')}</div></section>
   <section class="card"><h2>Trophies<small>${trophies().filter(t=>t[2]).length}/5</small></h2><div class="trs">${trophies().map(t=>`<div class="tr ${t[2]?'on':''}"><div class="lau">${laurel()}<b>${ico(t[1],20)}</b></div>${t[0]}</div>`).join('')}</div></section>
  </div></div>`};

Object.assign(ACT,{
 go(d){location.hash='#/'+d.r},
 man(d,t){S.d.man[d.id]=!S.d.man[d.id];update(t)},
 rail(){S.railOn=!S.railOn;save();paint()},
 mclose(d,t,e){if(d.bg&&e.target!==t)return;closeModal()}
});
