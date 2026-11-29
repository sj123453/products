/* Rest: sleep, schedule, wind-down */
const WIND=[['phone','Phone on charge, out of the bedroom'],['lights','Lights dimmed'],['stretch','Five minutes of stretching'],['read','Read a few pages']];
const sleepBars=()=>{const td=dow();return S.hist.sleep.map((h,i)=>({h,l:i===6?'Last':DAYS[(td-(6-i)+7)%7].slice(0,2),hi:i===6}))};
const syncWind=()=>{S.events.filter(e=>e.k==='wind').forEach(e=>{e.start=mins(S.set.bed)-30})};

PAGES.rest=()=>{const ls=lastSleep(),tg=sleepTarget(),sb=sleepBars(),avg=S.hist.sleep.reduce((a,b)=>a+b,0)/7,debt=S.hist.sleep.reduce((a,h)=>a+Math.max(0,tg-h),0),wd=mins(S.set.bed)-30;
 return `${pageHead('rest','Rest','Sleep on a schedule, wind down on purpose.',railBtn())}
 <section class="card neon"><i class="mean top"></i><div class="sleeph"><div class="ring">${ringSvg(Math.min(1,ls/tg),150,14)}<div class="rt"><b class="num">${hrs(ls)}</b><small>last night</small></div></div>
  <div style="flex:1;min-width:230px"><div class="stats"><div class="stat"><b class="num">${Math.round(ls/tg*100)}%</b><small>of your goal</small></div><div class="stat"><b class="num">${hrs(avg)}</b><small>7-night average</small></div><div class="stat"><b class="num">${hrs(debt)}</b><small>short this week</small></div></div></div></div></section>
 <div class="grid g21 mt"><div class="stack">
  <section class="card"><h2>Last seven nights<small>Goal ${hrs(tg)}</small></h2><div class="bars" style="margin-top:22px"><i class="tg" style="--p:${Math.min(1,tg/10)}"><span>Goal</span></i>${sb.map(b=>`<div class="b ${b.hi?'hi':''}"><div class="pl"><i style="height:${Math.min(100,b.h/10*100)}%"></i></div><span class="lb num">${b.l}</span></div>`).join('')}</div></section>
  <section class="card"><h2>Wind-down<small class="num">starts ${hm(wd)}</small></h2>${WIND.map(([k,n])=>`<button class="chk p-rest ${S.d.wind[k]?'on':''}" data-a="wind" data-k="${k}" aria-pressed="${S.d.wind[k]}"><span class="bx">${ico('check',16)}</span><span class="t">${n}</span></button>`).join('')}<button class="chk p-rest ${S.d.man.screens?'on':''}" data-a="man" data-id="screens" aria-pressed="${!!S.d.man.screens}"><span class="bx">${ico('check',16)}</span><span class="t">Screens off 30 minutes before bed</span></button></section>
 </div><div class="stack">
  <section class="card"><h2>Sleep schedule</h2><div class="tinp"><div class="fld"><label for="bed">Bedtime</label><input class="inp" id="bed" type="time" value="${S.set.bed}" data-i="bed"></div><div class="fld"><label for="wake">Wake up</label><input class="inp" id="wake" type="time" value="${S.set.wake}" data-i="wake"></div></div>
   <p class="mut" style="margin-bottom:10px">That’s <b style="color:var(--ink)" class="num">${hrs(tg)}</b> in bed. Wind-down starts at <b style="color:var(--ink)" class="num">${hm(wd)}</b>.</p>
   <button class="swr p-rest" data-a="wsync" aria-pressed="${S.set.sync}"><span>Show wind-down in my calendar</span><i class="sw ${S.set.sync?'on':''}"></i></button></section>
 </div></div>`};

Object.assign(ACT,{
 wind(d,t){S.d.wind[d.k]=!S.d.wind[d.k];update(t)},
 wsync(){S.set.sync=!S.set.sync;if(S.set.sync){if(!S.events.some(e=>e.k==='wind'))for(let i=0;i<7;i++)S.events.push({id:uid(),day:i,start:mins(S.set.bed)-30,dur:30,title:'Wind-down',p:'rest',k:'wind'});else syncWind()}else S.events=S.events.filter(e=>e.k!=='wind');save();paint()}
});
