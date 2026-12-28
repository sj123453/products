/* The workout logger: previous values beside every set, one tap to log, live PRs, rest timer, finish summary. */
const REST={end:0,dur:90};
/* weights are stored in kg; shown and typed in the chosen unit */
const U=()=>S.lift.unit;
const dw=k=>{if(k===''||k==null)return'';const lb=U()==='lb',v=lb?k*2.20462:k,q=lb?2:4;return String(Math.round(v*q)/q)};
const kgOf=v=>{v=parseFloat(String(v).replace(',','.'));if(!(v>=0))return '';return U()==='lb'?Math.round(v/2.20462*100)/100:v};
const fw=k=>dw(k)+' '+U();
const isAs=id=>['assist_pu','assist_dip','band_pu'].includes(id),isNeg=s=>!!(s.neg||+s.w<0);
const bwIn=(X,s,ei,i,p)=>`<span class="wsg"><button type="button" class="sgn" data-a="sgn" data-e="${ei}" data-i="${i}" aria-label="${isNeg(s)?'Assisted: tap for added weight':'Added weight: tap for assisted'}">${isNeg(s)?'−':'+'}</button><input class="sin" data-e="${ei}" data-i="${i}" data-f="w" inputmode="decimal" aria-label="${isNeg(s)?'Assistance':'Added weight'} for set ${i+1}" placeholder="${p?dw(Math.abs(p.w)):'0'}" value="${s.w===''?'':dw(Math.abs(s.w))}"></span>`;
const logHint=(L,X)=>L.t==='time'?'Log how many seconds you held.':L.t==='bw'?(isAs(X.id)?'Assisted: type how much help you get. Less help next time is progress.':'Bodyweight: leave blank for just your body. Tap + to add a belt or vest, or − if a band or machine helps you.'):'Log the weight you lifted and your reps.';
const volTxt=k=>{const v=U()==='lb'?k*2.20462:k;return Math.round(v).toLocaleString()+' '+U()};
const fmtT=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)};

/* supersets: ss on an exercise links it with the next one; linked exercises alternate sets and skip the rest between them */
function ssGroups(ex){const g=[];let c=[];ex.forEach((x,i)=>{c.push(i);if(!(x.ss&&i<ex.length-1)){g.push(c);c=[]}});return g}
function ssLab(ex){const o=[];let n=0;ssGroups(ex).forEach(g=>{if(g.length>1){const l=String.fromCharCode(65+n++);g.forEach((e,k)=>o[e]=l+(k+1))}});return o}
function ssNext(A){for(const g of ssGroups(A.ex)){const mx=Math.max(...g.map(e=>A.ex[e].sets.length));for(let i=0;i<mx;i++)for(const e of g){const st=A.ex[e].sets[i];if(st&&!st.done)return{e,i}}}return null}
function newSession(name,tpl,ex){S.lift.active={id:uid(),name,tpl:tpl||null,start:Date.now(),ex:ex.map((e,i)=>({id:e.id,ss:e.ss&&i<ex.length-1?1:0,tf:e.tf?1:0,sets:Array.from({length:e.s||3},(_,j)=>({w:'',r:'',done:0,...(isAs(e.id)?{neg:1}:{}),...(e.tf?{f:1}:{}),...(e.tf&&j===(e.s||3)-1?{dp:1}:{})}))}))};save();nav('session')}
/* the Brief can lower today's loads: S.d.ld is a factor under 1; applied to suggested and last-time weights, rounded to the plate step */
const ldW=(w,id)=>{const f=S.d.ld;if(!f||f>=1||!(+w>0)||(id&&EXI[id].t!=='w'))return w;const i=INC();return Math.max(i,Math.round(+w*f/i)*i)};
const prevFor=(id,i)=>{const p=lastPerf(id);return p?(p[i]||p[p.length-1]):null};
const prevTxt=(L,p)=>!p?'-':L.t==='time'?p.r+'s':L.t==='bw'?(p.w>0?'+'+dw(p.w)+' × ':p.w<0?'−'+dw(-p.w)+' × ':'BW × ')+p.r:dw(p.w)+' × '+p.r;

let NEXT=null;
function exCard(X,ei){const sg=sugW(X.id),L=EXI[X.id],tgt=(S.lift.tpl[S.lift.active.tpl]||{ex:[]}).ex.find(e=>e.id===X.id),h=bestE1(X.id),WS=X.sets.filter(s=>!s.wu),dn=WS.filter(s=>s.done).length,cur=Math.max(0,...WS.filter(s=>s.done&&L.t==='w').map(s=>e1rm(s.w,s.r))),pr=X.sets.some(s=>s.pr);
 return `<section class="card sx p-move"><div class="sxh"><div><h3>${esc(L.n)}</h3><p>${ssLab(S.lift.active.ex)[ei]?`<span class="chip ssl">Superset ${ssLab(S.lift.active.ex)[ei]}</span>`:''}<span class="chip n">${MNAME[L.m]}</span><small class="num">${dn} of ${WS.length} sets · target ${X.tf?X.sets.length+' × to failure':tgt?tgt.s+' × '+tgt.r:L.r}</small></p></div><div class="sxa">${L.eq==='barbell'?`<button class="ib q" data-a="plate" data-w="${(()=>{const s=X.sets.find(x=>!x.done)||X.sets[X.sets.length-1],p=prevFor(X.id,0),w=s&&s.w!==''?s.w:sg?sg.w:p?p.w:'';return w===''?'':dw(w)})()}" aria-label="Plate calculator for ${esc(L.n)}">${ico('plates',18)}</button>`:''}${!dn?`<button class="ib q" data-a="sswap" data-e="${ei}" aria-label="Swap ${esc(L.n)} for another exercise">${ico('swap',18)}</button>`:''}<button class="ib q" data-a="scue" data-e="${ei}" aria-label="Form cue for ${esc(L.n)}" aria-pressed="${!!X.cue}">${ico('info',18)}</button><button class="ib q" data-a="sexdel" data-e="${ei}" aria-label="Remove ${esc(L.n)}">${ico('x',18)}</button></div></div>
 ${X.tf?`<p class="tfn"><b>Till failure.</b> Every set to absolute failure. On the last set, when you stop, drop the weight about a quarter and go again to failure.</p>`:''}${X.cue?`<div class="cuex">${figMark(X.id)}<div class="cuc"><p class="cue">${esc(L.cue)}</p>${tipFor(X.id)?`<p class="tip"><b>Tip</b> ${esc(tipFor(X.id))}</p>`:''}</div>${mImg(X.id)}</div>`:''}
 ${pr?`<p class="best pr"><span class="prb in">${hexMark('kept',26)}<b>PR</b></span><b>New best</b><span class="num"> · est 1RM ${fw(cur)}</span></p>`:h?`<p class="best num">Best estimated 1RM ${fw(h)}</p>`:`<p class="best">First time logged. Whatever you do is your baseline.</p>`}${sg&&!dn?`<p class="best sug">${sg.why}, so try <b class="num">${fw(ldW(sg.w,X.id))}</b>${S.d.ld&&S.d.ld<1?' <small>(lowered for today)</small>':''}</p>`:''}
 <p class="lgh">${logHint(L,X)}</p><div class="sg"><div class="sr sh2${L.t==='bw'?' bwrow':''}"><span>Set</span><span>Last</span><span>${L.t==='time'?'Sec':L.t==='bw'?(isAs(X.id)?'Assist ':'±')+U():U()}</span><span>${L.t==='time'?'':'Reps'}</span><span>Done</span></div>
 ${X.sets.map((s,i)=>{const wi=X.sets.slice(0,i).filter(x=>!x.wu).length,p=s.wu?null:prevFor(X.id,wi);return `<div class="sr ${s.done?'on':''}${s.wu?' wu':''}${L.t==='bw'?' bwrow':''}${NEXT&&NEXT.e===ei&&NEXT.i===i?' nx':''}"><span class="sn num">${s.pr?`<span class="prb in" title="Personal record">${hexMark('kept',28)}<b>PR</b></span>`:s.wu?'W':wi+1}</span><span class="sp num">${prevTxt(L,p)}</span>
  ${L.t==='time'?`<input class="sin" data-e="${ei}" data-i="${i}" data-f="r" inputmode="numeric" aria-label="Seconds for set ${i+1}" placeholder="${p?p.r:''}" value="${s.r}"><span></span>`:`${L.t==='bw'?bwIn(X,s,ei,i,p):`<input class="sin" data-e="${ei}" data-i="${i}" data-f="w" inputmode="decimal" aria-label="${L.t==='bw'?'Added weight':'Weight'} for set ${i+1}" placeholder="${sg?dw(ldW(sg.w,X.id)):p?dw(ldW(p.w,X.id)):L.t==='bw'?'0':''}" value="${s.w===''?'':dw(s.w)}">`}<input class="sin" data-e="${ei}" data-i="${i}" data-f="r" inputmode="numeric" aria-label="Reps for set ${i+1}" placeholder="${s.f?'fail':p?p.r:''}" value="${s.r}">`}
  <button class="sck ${s.done?'on':''}" data-a="sset" data-e="${ei}" data-i="${i}" aria-pressed="${!!s.done}" aria-label="${s.done?'Undo':'Log'} set ${i+1}">${ico('check',22)}</button></div>${s.dp?`<div class="sr dpr"><span class="sn">↓</span><span class="sp">Drop</span><input class="sin" data-e="${ei}" data-i="${i}" data-f="dw" inputmode="decimal" aria-label="Drop set weight" placeholder="${s.w!==''?dw(Math.round((+s.w||0)*.75/2.5)*2.5):''}" value="${s.dw===''||s.dw==null?'':dw(s.dw)}"><input class="sin" data-e="${ei}" data-i="${i}" data-f="dr" inputmode="numeric" aria-label="Drop set reps" placeholder="fail" value="${s.dr==null?'':s.dr}"><span></span></div>`:''}`}).join('')}</div>
 ${!X.cue&&tipFor(X.id)&&dn>=WS.length-1&&dn<WS.length?`<p class="tip"><b>Tip</b> ${esc(tipFor(X.id))}</p>`:''}${dn&&dn===WS.length&&L.t==='w'?feelHTML(X,ei):''}<div class="sfa"><button class="btn sm" data-a="sadd" data-e="${ei}">${ico('plus',16)}Add set</button>${ei<S.lift.active.ex.length-1?`<button class="btn sm ghost" data-a="sslink" data-e="${ei}" aria-pressed="${!!X.ss}">${X.ss?'Unlink superset':'Superset with next'}</button>`:''}${L.t==='w'&&(L.big||L.eq==='barbell')&&!dn&&!X.sets.some(x=>x.wu)?`<button class="btn sm ghost" data-a="swarm" data-e="${ei}">${ico('spark',16)}Warm-up sets</button>`:''}${X.sets.length>1&&!X.sets[X.sets.length-1].done?`<button class="btn sm ghost" data-a="sdel" data-e="${ei}">Remove empty set</button>`:''}</div></section>`}

PAGES.session=()=>{const A=S.lift.active;
 if(!A)return `${head('move','Workout','Nothing in progress.')}<section class="card"><h2>Start a workout</h2><p class="mut" style="margin-bottom:16px">Your last numbers are filled in for you, so logging a set is one tap.</p><div class="phr">${plannedKey()?`<button class="btn pri" data-a="startToday">Start ${esc(S.lift.tpl[plannedKey()].name)}</button>`:''}<button class="btn" data-a="build">Build a workout</button><button class="btn ghost" data-a="startEmpty">Empty workout</button></div></section>`;
 const tot=A.ex.reduce((n,e)=>n+e.sets.filter(s=>!s.wu).length,0),done=A.ex.reduce((n,e)=>n+e.sets.filter(s=>s.done&&!s.wu).length,0);
 NEXT=ssNext(A);
 return `<div class="sess"><header class="sh"><div class="sh1"><button class="ib" data-a="leave" aria-label="Leave workout">${ico('x',20)}</button><div class="sn2"><b>${esc(A.name)}</b>${A.past?`<small>Logging for ${relDay(A.past)}</small>`:`<small class="num" id="el">${fmtT((Date.now()-A.start)/1000)}</small>`}${S.sample?'<span class="chip n sm2">Sample data</span>':''}</div><button class="ib phonly" data-a="aiopen" aria-label="Assistant">${ico('coach',20)}</button><button class="btn pri sm" data-a="finish">Finish</button></div>
 ${S.d.ld&&S.d.ld<1?`<p class="ldn p-plan"><span><b>Lighter lifts −${Math.round((1-S.d.ld)*100)}% today</b> · ${esc(S.d.ldr||'short night')}</span><button class="lk" data-a="ldoff">Back to usual weights</button></p>`:''}
 <div class="spr"><div class="bar" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${tot}" aria-label="Sets done"><i style="width:${tot?done/tot*100:0}%"></i></div><small class="num">${done} of ${tot} sets</small></div>
 <div class="rbar" id="rbar" ${REST.end>Date.now()?'':'hidden'}><small class="rst">Rest${NEXT?`<em>Next: ${esc(EXI[A.ex[NEXT.e].id].n)}, set ${NEXT.i+1}</em>`:''}</small><span class="num" id="rtime">${fmtT((REST.end-Date.now())/1000)}</span><button class="btn sm" data-a="rminus">-15</button><button class="btn sm" data-a="rplus">+15</button><button class="btn sm pri" data-a="rskip">Skip</button></div></header>
 <div class="sxs">${A.ex.map(exCard).join('')}</div>
 <button class="btn adde" data-a="sadde">${ico('plus',18)}Add exercise</button><label class="snt"><span>Session notes</span><textarea id="sn-note" rows="2" placeholder="How it felt, what to change next time" aria-label="Session notes">${esc(A.note||'')}</textarea></label></div>`};

/* timers: called every second from the shell */
function restTick(){const A=S.lift.active,el=$('#el');if(A&&el)el.textContent=fmtT((Date.now()-A.start)/1000);
 const rb=$('#rbar');if(!rb)return;const left=(REST.end-Date.now())/1000;if(REST.end&&left<=0){REST.end=0;rb.hidden=true;toast('<b>Rest over</b><span>Next set</span>','move')}else if(REST.end){rb.hidden=false;$('#rtime').textContent=fmtT(left)}else rb.hidden=true}

/* typing in a set box only updates the model */
document.addEventListener('input',e=>{const t=e.target;if(!t.classList||!t.classList.contains('sin')||!S.lift.active)return;const s=S.lift.active.ex[+t.dataset.e].sets[+t.dataset.i];
 if(t.dataset.f==='w'){const a=kgOf(t.value);s.w=a===''?'':(EXI[S.lift.active.ex[+t.dataset.e].id].t==='bw'&&isNeg(s)?-a:a)}else if(t.dataset.f==='dw')s.dw=kgOf(t.value);else if(t.dataset.f==='dr')s.dr=t.value===''?'':Math.max(0,parseInt(t.value)||0);else s.r=t.value===''?'':Math.max(0,parseInt(t.value)||0)});
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('sin'))save()});

function summary(A){const sets=[],prs=[],mus={};let vol=0;A.ex.forEach(X=>{const L=EXI[X.id],ds=X.sets.filter(s=>s.done&&!s.wu);if(!ds.length)return;ds.forEach(s=>{vol+=Math.max(0,+s.w||0)*(+s.r||0)+(+s.dw||0)*(+s.dr||0)});if(ds.some(s=>s.pr))prs.push(X.id);sets.push(...ds);mus[L.m]=(mus[L.m]||0)+ds.length;L.s.slice(0,1).forEach(m=>{mus[m]=(mus[m]||0)+ds.length*.5})});
 return{n:sets.length,vol:Math.round(vol),prs,mus,dur:A.pdur||Math.max(1,Math.round((Date.now()-A.start)/60000))}}
const hits=m=>Object.entries(m).sort((a,b)=>b[1]-a[1]).map(x=>MNAME[x[0]]);

Object.assign(ACT,{
 ldoff(){S.d.ld=0;S.d.ldr='';save();paint();toast('Back to your usual loads')},
 startToday(){if(S.lift.active){nav('session');return}const k=plannedKey();if(!k){ACT.build();return}const T=S.lift.tpl[k],m=lowOn()?'min':S.d.len||'full';newSession(T.name+(m==='full'?'':' · '+LENS[m][0].toLowerCase()),k,lenEx(T,m))},
 resume(){nav('session')},
 startTpl(d){const T=S.lift.tpl[d.k];closeModal();newSession(T.name,d.k,T.ex)},
 startEmpty(){closeModal();newSession('Workout',null,[])},
 sset(d,t){const A=S.lift.active,X=A.ex[+d.e],s=X.sets[+d.i],L=EXI[X.id];
  if(!s.done){const wi=X.sets.slice(0,+d.i).filter(x=>!x.wu).length,p=s.wu?null:prevFor(X.id,wi);let w=s.w,r=s.r;if(r===''&&p)r=p.r;const sg=s.wu?null:sugW(X.id);if(w===''||w==null)w=sg?ldW(sg.w,X.id):p?ldW(p.w,X.id):(L.t==='w'?'':0);
   if(r===''||!(+r>0)||(L.t==='w'&&w==='')){toast(`<b>Add ${L.t==='w'?'weight and reps':L.t==='time'?'seconds':'reps'}</b>`,'move');const inp=$(`.sin[data-e="${d.e}"][data-i="${d.i}"]`);inp&&inp.focus();return}
   s.w=w===''?0:w;s.r=r;s.done=1;
   if(L.t==='w'&&!s.wu){const est=e1rm(s.w,s.r),prior=Math.max(bestE1(X.id),...X.sets.filter(x=>x.done&&x!==s&&!x.wu).map(x=>e1rm(x.w,x.r)),0);if(prior>0&&est>prior+.05)s.pr=1}
   const lk=X.ss&&!s.wu&&ssGroups(A.ex).some(g=>g.includes(+d.e)&&g.length>1),pt=lk?EXI[A.ex[+d.e+1].id].n:'';if(lk){REST.dur=0;REST.end=0}else{REST.dur=s.wu?45:L.big||X.tf?150:90;REST.end=Date.now()+REST.dur*1000}save();paint();if(lk&&!s.pr)toast(`<b>Superset</b><span>No rest, now ${esc(pt)}</span>`,'move');if(s.pr){burst($(`.sck[data-e="${d.e}"][data-i="${d.i}"]`),'move');toast(`<b>New best</b><span>${esc(L.n)} · ${fw(e1rm(s.w,s.r))}</span>`,'move')}const nx=$('.sr.nx');nx&&nx.scrollIntoView({block:'center',behavior:'smooth'})}
  else{s.done=0;delete s.pr;save();paint()}},
 sadd(d){const X=S.lift.active.ex[+d.e],l=X.sets[X.sets.length-1];X.sets.push({w:l&&l.done&&!l.wu?l.w:'',r:l&&l.done&&!l.wu?l.r:'',done:0,...(l&&isNeg(l)?{neg:1}:{})});save();paint()},
 sgn(d){const s=S.lift.active.ex[+d.e].sets[+d.i],cur=isNeg(s);s.neg=cur?0:1;if(s.w!==''&&s.w!=null)s.w=(s.neg?-1:1)*Math.abs(+s.w);save();paint()},
 sdel(d){const X=S.lift.active.ex[+d.e];if(X.sets.length>1)X.sets.pop();save();paint()},
 sslink(d){const A=S.lift.active,X=A.ex[+d.e];X.ss=X.ss?0:1;save();paint();toast(X.ss?`<b>Superset</b><span>${esc(EXI[X.id].n)} + ${esc(EXI[A.ex[+d.e+1].id].n)}</span>`:'<b>Unlinked</b>','move')},
 scue(d){const X=S.lift.active.ex[+d.e];X.cue=!X.cue;save();paint()},
 sexdel(d){const X=S.lift.active.ex[+d.e];if(X.sets.some(s=>s.done)){openModal(`<h2>Remove ${esc(EXI[X.id].n)}?</h2><p class="mut" style="margin-bottom:16px">Its logged sets will be lost.</p><div class="acts"><button class="btn ghost" data-a="mclose">Keep it</button><button class="btn pri" data-a="sexdel2" data-e="${d.e}">Remove</button></div>`);return}S.lift.active.ex.splice(+d.e,1);save();paint()},
 sexdel2(d){S.lift.active.ex.splice(+d.e,1);save();closeModal();paint()},
 sswap(d){const X=S.lift.active.ex[+d.e],L=EXI[X.id];openPicker(id=>{if(id===X.id)return closeModal();const n=X.sets.length;X.id=id;X.sets=Array.from({length:n},()=>({w:'',r:'',done:0}));delete X.cue;delete X.feel;save();closeModal();paint();toast(EXI[id].n+' swapped in')},'Swap '+L.n,L.m)},
 swarm(d){const X=S.lift.active.ex[+d.e],sg=sugW(X.id),f=X.sets.find(x=>!x.done&&x.w!==''),p=prevFor(X.id,0),w=f?+f.w:sg?ldW(sg.w,X.id):p?ldW(p.w,X.id):0;if(!w||w<30)return toast('Type a working weight first, then add warm-ups');const q=INC(),r=x=>Math.max(20,Math.round(x/q)*q);X.sets.unshift(...[[.5,8],[.7,5],[.85,3]].map(([a,b])=>({w:r(w*a),r:b,done:0,wu:1})));save();paint();toast('Warm-up sets added')},
 sadde(){openPicker(id=>{S.lift.active.ex.push({id,sets:Array.from({length:3},()=>({w:'',r:'',done:0}))});save();closeModal();paint()})},
 rplus(){REST.end+=15000;restTick()},rminus(){REST.end=Math.max(Date.now()+1000,REST.end-15000);restTick()},rskip(){REST.end=0;restTick()},
 leave(){openModal(`<h2>Leave workout?</h2><p class="mut" style="margin-bottom:16px">Your sets are saved. You can come back to this workout from Move.</p><div class="acts"><button class="btn ghost" data-a="discard">Discard workout</button><button class="btn pri" data-a="leave2">Leave it paused</button></div>`)},
 leave2(){closeModal();nav('workout')},
 discard(){S.lift.active=null;REST.end=0;save();closeModal();nav('workout')},
 finish(){const A=S.lift.active,m=summary(A);if(!m.n){toast('<b>Log at least one set first</b>','move');return}
  openModal(`<h2>Finish workout?<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="stats" style="margin-bottom:14px"><div class="stat"><b class="num">${m.dur}</b><small>minutes</small></div><div class="stat"><b class="num">${m.n}</b><small>sets</small></div><div class="stat"><b class="num">${volTxt(m.vol)}</b><small>volume</small></div></div>
  ${m.prs.length?`<div class="prl">${m.prs.map(id=>`<span class="chip p-plan">${hexMark('kept',14)}${esc(EXI[id].n)}</span>`).join('')}</div><p class="mut" style="margin:8px 0 14px">${m.prs.length} personal record${m.prs.length>1?'s':''}. Nice work.</p>`:''}
  <p class="mut" style="margin-bottom:16px">Worked: ${hits(m.mus).slice(0,5).join(', ')}</p><div class="acts"><button class="btn ghost" data-a="mclose">Keep going</button><button class="btn pri" data-a="finish2">Save workout</button></div>`)},
 finish2(){const A=S.lift.active,m=summary(A),ex=A.ex.map(X=>Object.assign({id:X.id,sets:X.sets.filter(s=>s.done&&!s.wu).map(s=>({w:+s.w||0,r:+s.r||0,done:1}))},X.feel?{feel:X.feel}:{})).filter(X=>X.sets.length),rec={id:A.id,date:A.past||todayStr(),at:Date.now(),name:A.name,tpl:A.tpl,dur:m.dur,ex,vol:m.vol,prs:m.prs};if(A.note&&A.note.trim())rec.note=A.note.trim();if(!A.past){const sl=lastSleep();if(sl>0)rec.sl=sl;if(S.d.ld&&S.d.ld<1)rec.ld=S.d.ld}
  S.lift.sessions.push(rec);S.lift.active=null;REST.end=0;save();closeModal();nav('workout');update();toast(`<b>Workout saved</b><span>${m.n} sets · ${volTxt(m.vol)}</span>`,'move')}
});

/* exercise picker: search plus muscle filter; calls back with the exercise id */
let PICK={cb:null,q:'',m:''};
function pickerList(){return PICK.q.trim()?exSearch(LIB,PICK.q):LIB.filter(e=>!PICK.m||e.m===PICK.m)}
function pickerHTML(){return pickerList().map(e=>`<button class="pk" data-a="pick" data-id="${e.id}">${figThumb(e.id)}<span><b>${esc(e.n)}</b><small>${MNAME[e.m]} · ${e.eq}</small></span>${bestE1(e.id)?`<small class="num">1RM ${fw(bestE1(e.id))}</small>`:''}</button>`).join('')||'<p class="mut" style="padding:16px 0">No exercise matches.</p>'}
function openPicker(cb,t,m){PICK={cb,q:'',m:m||''};openModal(`<h2>${t||'Add exercise'}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><input class="inp" id="pk-q" type="search" placeholder="Search exercises" aria-label="Search exercises" style="margin-bottom:12px"><div class="chips" id="pk-m">${['',...MUSCLES].map(m=>`<button class="chip n ${m===''?'on':''}" data-a="pkm" data-m="${m}">${m?MNAME[m]:'All'}</button>`).join('')}</div><div class="pkl" id="pk-l">${pickerHTML()}</div>`,'wide')}
document.addEventListener('input',e=>{if(e.target.id==='sn-note'&&S.lift.active){S.lift.active.note=e.target.value;save();return}if(e.target.id==='pk-q'){PICK.q=e.target.value;$('#pk-l').innerHTML=pickerHTML()}});
Object.assign(ACT,{pkm(d){PICK.m=d.m;$$('#pk-m .chip').forEach(c=>c.classList.toggle('on',c.dataset.m===d.m));$('#pk-l').innerHTML=pickerHTML()},pick(d){PICK.cb&&PICK.cb(d.id)}});
