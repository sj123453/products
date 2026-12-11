/* the always-there calendar rail (laptop), the Up next bar + sheet (phone), and the week / day views */
const T0=6*60,T1=24*60;
function lay(ev){const s=[...ev].sort((a,b)=>a.start-b.start||b.dur-a.dur),res=[];let cl=[],end=0,ce=[];
 const flush=()=>{const n=Math.max(...cl.map(x=>x.c))+1;cl.forEach(x=>{x.n=n});res.push(...cl);cl=[]};
 s.forEach(e=>{if(cl.length&&e.start>=end){flush();ce=[]}let c=0;while(ce[c]>e.start)c++;ce[c]=e.start+e.dur;cl.push({e,c});end=Math.max(end,e.start+e.dur)});
 if(cl.length)flush();return res}
const evHTML=(x,hh,gut,isToday)=>{const e=x.e,st=isToday?evState(e):'',top=(clamp(e.start,T0,T1)-T0)/60*hh,h=Math.max(22,Math.min(e.dur,T1-e.start)/60*hh-2),past=isToday&&e.start+e.dur<nowMin();
 return `<button class="ev p-${e.p}${past?' past':''}${st?' '+st:''}" data-a="evedit" data-id="${e.id}" style="top:${top}px;height:${h}px;left:calc(${gut}px + (100% - ${gut}px) * ${x.c}/${x.n});width:calc((100% - ${gut}px) / ${x.n} - 3px)"><b>${esc(e.title)}</b>${h>=38?`<small>${hm(e.start)}–${hm(e.start+e.dur)}</small>`:''}</button>`};
function hourLines(hh,gut,labels){let h='';for(let t=T0;t<=T1;t+=60){const y=(t-T0)/60*hh;h+=labels?`<i class="hr" style="top:${y}px"></i><span class="hl" style="top:${y}px">${t===T1?'':pad(t/60)+':00'}</span>`:`<i class="hrl" style="top:${y}px"></i>`}return h}
const nowLine=hh=>{const n=nowMin();return n>=T0&&n<=T1?`<i class="nw" style="top:${(n-T0)/60*hh}px"></i>`:''};
function tlHTML(day,hh=46){const isT=day===dow();return `<div class="tl" style="height:${(T1-T0)/60*hh}px">${hourLines(hh,44,true)}${lay(eventsOn(day)).map(x=>evHTML(x,hh,48,isT)).join('')}${isT?nowLine(hh):''}</div>`}

function weekStrip(key){const wd=weekDates(),td=dow();return `<div class="ws">${wd.map((d,i)=>`<button class="${i===td?'td':''} ${i===S[key]?'sel':''}" data-a="rday" data-k="${key}" data-d="${i}" aria-label="${DAYL[i]} ${d.getDate()}">${DAYS[i].slice(0,3)}<b class="num">${d.getDate()}</b></button>`).join('')}</div>`}

function upCard(st=''){const n=nextEvent(),sa=st?` style="${st}"`:'';if(!n)return `<div class="upc"${sa}><div><small>Up next</small><b>Nothing planned</b></div></div>`;const e=n.e;
 return `<button class="upc p-${e.p}"${sa} data-a="evedit" data-id="${e.id}"><div><small>${n.now?'Happening now':'Up next'}</small><b>${esc(e.title)}</b></div><span class="t num">${hm(e.start)} · ${untilLabel(n)}</span></button>`}

function railBody(foot){const sel=S.railDay,d=weekDates()[sel];
 return `<div class="rh"><i class="mean"></i><div class="tt"><div><small>${sel===dow()?'Today':DAYL[sel]}</small><b class="num">${d.getDate()}</b><span>${sel===dow()?DAYL[sel]+', ':''}${MONL[d.getMonth()]} ${d.getFullYear()}</span></div><button class="ib on p-plan" data-a="evnew" aria-label="Add event">${ico('plus',20)}</button></div>${weekStrip('railDay')}</div>${upCard()}<div class="rsc" data-sc="${sel}">${tlHTML(sel)}</div>${foot?`<div class="rfoot"><a class="btn sm" href="#/calendar">${ico('cal',17)}Open calendar</a></div>`:''}`}

function renderRail(){const r=$('#rail');if(!r||getComputedStyle(r).display==='none')return;
 const sc=$('.rsc',r),keep=sc?sc.scrollTop:null,key=sc?sc.dataset.sc:null;
 r.innerHTML=railBody(route()!=='calendar');const n=$('.rsc',r);
 if(keep!=null&&key==String(S.railDay))n.scrollTop=keep;else n.scrollTop=S.railDay===dow()?Math.max(0,(nowMin()-T0-70)/60*46):(8*60-T0)/60*46}
function renderUpn(){const u=$('#upn'),n=nextEvent();if(!u)return;
 u.innerHTML=n?`<button data-a="sheet" class="p-${n.e.p}"><i class="dot"></i><b>${esc(n.e.title)}</b><small class="num">${hm(n.e.start)} · ${untilLabel(n)}</small>${ico('chev',16)}</button>`:`<button data-a="sheet"><i class="dot"></i><b>Nothing else planned</b>${ico('chev',16)}</button>`}
function openDaySheet(){openSheet(railBody(true));const sc=$('#sheet .rsc');if(sc)sc.scrollTop=S.railDay===dow()?Math.max(0,(nowMin()-T0-70)/60*46):0}

/* week grid (laptop and tablet) and day view (phone) */
function weekHTML(){const wd=weekDates(),td=dow(),hh=56,H=(T1-T0)/60*hh;
 return `<div class="card wkc"><div class="wkh"><div></div>${wd.map((d,i)=>`<div class="${i===td?'td':''}">${DAYS[i]}<b class="num">${d.getDate()}</b></div>`).join('')}</div><div class="wkb" style="height:${H}px"><div class="gut">${[...Array(T1/60-T0/60)].map((_,i)=>`<span style="top:${i*hh}px">${i?pad(T0/60+i)+':00':''}</span>`).join('')}</div>${DAYS.map((_,i)=>`<div class="dc ${i===td?'td':''}" data-a="evnew" data-day="${i}">${hourLines(hh,0,false)}${lay(eventsOn(i)).map(x=>evHTML(x,hh,2,i===td)).join('')}${i===td?nowLine(hh):''}</div>`).join('')}</div></div>`}
function dayHTML(){const sel=S.calDay;return `<div class="card dayv" style="padding:12px 10px">${weekStrip('calDay')}<div class="mt">${tlHTML(sel,60)}</div></div>`}

/* add / edit event */
function addEvent(o){const e={id:uid(),day:o.day??dow(),start:o.start??540,dur:o.dur??30,title:o.title||'Event',p:o.p||'plan',k:o.k};if(o.once)e.once=o.once;S.events.push(e);save();return e}
function evModal(id,pre){const e=id?S.events.find(x=>x.id===id):Object.assign({title:'',p:'plan',day:S.railDay,start:Math.min(22*60,Math.ceil((nowMin()+1)/30)*30),dur:30},pre||{});if(!e)return;
 if(e.k==='lift'){openModal(`<h2>${esc(e.title)}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>${e.day===dow()?evStatHTML(e):''}<p class="mut" style="margin-bottom:14px">${DAYL[e.day]} · about ${dur(e.dur)}. Training days come from your routine; a time you set here sticks for ${DAYL[e.day]}.</p><form data-f="evl" data-id="${e.id}"><div class="fld"><label for="f-s">Starts</label><input class="inp" id="f-s" type="time" name="start" value="${hm(e.start)}" required></div><div class="acts"><a class="btn ghost" href="#/workout" data-a="mclose">Change routine</a><button class="btn pri p-plan" type="submit">Save</button></div></form>`);return}
 openModal(`<h2>${id?'Edit event':'New event'}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>${id&&e.day===dow()?evStatHTML(e):''}<form data-f="ev" data-id="${id||''}">
 <div class="fld"><label for="f-t">Title</label><input class="inp" id="f-t" name="title" value="${esc(e.title)}" required placeholder="e.g. Gym with Sam"></div>
 <div class="frow"><div class="fld"><label for="f-p">Pillar</label><select class="inp" id="f-p" name="p">${PK.map(k=>`<option value="${k}" ${e.p===k?'selected':''}>${PL[k].n}</option>`).join('')}</select></div>
 <div class="fld"><label for="f-d">Day</label><select class="inp" id="f-d" name="day">${DAYL.map((n,i)=>`<option value="${i}" ${e.day===i?'selected':''}>${n}</option>`).join('')}</select></div></div>
 <div class="frow"><div class="fld"><label for="f-s">Starts</label><input class="inp" id="f-s" type="time" name="start" value="${hm(e.start)}" required></div>
 <div class="fld"><label for="f-l">Length</label><select class="inp" id="f-l" name="dur">${[10,15,30,45,60,90,120,180].map(m=>`<option value="${m}" ${e.dur===m?'selected':''}>${dur(m)}</option>`).join('')}</select></div></div>
 <div class="acts">${id?`<button type="button" class="btn ghost" data-a="evdel" data-id="${id}">${ico('trash',17)}Delete</button>`:''}<button class="btn pri p-plan" type="submit">Save</button></div></form>`)}

Object.assign(ACT,{
 rday(d,t){S[d.k]=+d.d;save();if(d.k==='railDay'){renderRail();const sh=$('#sheet .sheet');if(sh)openDaySheet()}else update(0,1)},
 evnew(d,t,e){let pre={day:d.day!=null?+d.day:S.railDay};if(t.classList.contains('dc')){const y=e.clientY-t.getBoundingClientRect().top;pre.start=clamp(Math.round((y/56*60+T0)/15)*15,T0,22*60)}evModal(null,pre)},
 evedit(d){evModal(d.id)},
 evdel(d){S.events=S.events.filter(e=>e.id!==d.id);save();closeModal();update(0,1);toast('<b>Event deleted</b>','plan')},
 sheet(){openDaySheet()},
 sclose(d,t,e){if(!d.bg||e.target===t)closeSheet()}
});
Object.assign(FORM,{
 evl(f,d){const ev=S.events.find(e=>e.id===d.id),v=new FormData(f).get('start');if(ev&&v){S.lift.at=S.lift.at||{};S.lift.at[ev.day]=mins(v);syncLift();save()}closeModal();update(0,1);toast('<b>Workout time saved</b>','plan')},
 ev(f,d){const v=Object.fromEntries(new FormData(f));const o={title:v.title.trim(),p:v.p,day:+v.day,start:mins(v.start),dur:+v.dur};
  if(d.id){const ev=S.events.find(e=>e.id===d.id);if(ev.k==='lift'){S.lift.at=S.lift.at||{};S.lift.at[ev.day]=o.start;syncLift()}else Object.assign(ev,o);toast('<b>Event updated</b>','plan')}else{addEvent(o);toast(`<b>Added</b><span>${esc(o.title)}</span>`,o.p)}
  save();closeModal();update(0,1)}
});
