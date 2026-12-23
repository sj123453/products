/* Whole-life mode: what you want most (picked once, changeable in Settings), "Today in 3" on Home, and Move that opens on walking. */
const LIFEG=[['energy','More energy','Move, Fuel, Rest',['mind']],['sleep','Sleep better','Rest, Mind, Move',['fuel']],['calm','A calmer mind','Mind, Rest, Move',['fuel']],['tidy','Get organised','Plan, Mind, Move',['fuel','rest']],['move','Move more','Move, Fuel, Rest',['mind']],['lift','Build strength','Lifting only',['fuel','rest','mind']],['all','A bit of everything','All five',[]]];
function life(){try{return !lifter()&&S.set.goal!=='lift'}catch(e){return false}}
const cardioMin=()=>(S.cardio||[]).filter(c=>c.date===todayStr()).reduce((n,c)=>n+c.min,0);
{const k=KEPT.move;KEPT.move=()=>k()||cardioMin()>=20}
function moveTabs(){const H=['challenges','Challenges','flag'],P=['progress','Stats','chart',['history']];return life()?[['cardio','Walk & move','pulse'],['workout','Strength','move',['session']],H,P]:[['workout','Workout','move',['session']],['cardio','Cardio','pulse'],H,P]}
const t3d=()=>S.d.t3||(S.d.t3={});
const T3={
 walk:()=>{const m=cardioMin();return{t:'Walk for 20 minutes',s:m?m+' min so far today. Any pace counts':'Any pace counts. A lap round the block is fine',done:m>=20,need:'move',act:'<button class="btn sm" data-a="walk" data-m="20">Log 20 min</button>'}},
 bed:()=>{const ls=lastSleep(),tg=sleepTarget(),wd=hm(mins(S.set.bed)-30),sh=ls&&tg-ls>=.5;return{t:'Be in bed by '+S.set.bed,s:sh?`You slept ${hrs(ls)}, ${Math.round((tg-ls)*60)} min under your goal. Wind down from ${wd}`:'Wind down from '+wd+' so you fall asleep easily',tick:'bed',need:'rest',act:'<a class="btn sm" href="#/wind">Wind-down</a>'}},
 meal:()=>{const pl=Math.round(S.set.p-fuelTot().p);return{t:pl>0?'Have a protein-rich meal or snack':'Protein is covered',s:pl>0?pl+' g to go: eggs, yoghurt, beans or fish':'Nice. Keep drinking water too',done:pl<=0,need:'fuel',act:'<a class="btn sm" href="#/log">Log food</a>'}},
 calm:()=>({t:'Take 2 minutes to breathe',s:'Slow breaths calm your body down',tick:'calm',need:'mind',act:'<a class="btn sm" href="#/breathe">Breathe</a>'}),
 dump:()=>({t:'Empty your head',s:'Say or type anything and it is filed for you',tick:'dump',act:`<button class="btn sm" data-a="dump">${ico('mic',16)}Say it</button>`}),
 top:()=>({t:'Do your top '+needPri()+(needPri()===1?' task':' tasks'),s:priDone()+' of '+needPri()+' done',done:priDone()>=needPri(),act:'<a class="btn sm" href="#/today">Open</a>'}),
 stretch:()=>({t:'Stretch for 5 minutes',s:'Loosen up your back, hips and shoulders',tick:'stretch',act:'<a class="btn sm" href="#/mobility">Stretch</a>'})};
const T3G={energy:['walk','meal','bed'],sleep:['bed','calm','walk'],calm:['calm','walk','dump'],tidy:['top','dump','bed'],move:['walk','stretch','meal']},T3F=['walk','meal','bed','calm','top','dump','stretch'];
function t3Keys(){const g=T3G[S.set.goal]||T3G.energy,o=[];[...g,...T3F].forEach(k=>{const n=T3[k]().need;if(o.length<3&&!o.includes(k)&&(!n||PK.includes(n)))o.push(k)});return o}
function t3Card(){const it=t3Keys().map(k=>({k,...T3[k]()})).map(x=>({...x,done:x.done||!!t3d()[x.k]})),n=it.filter(x=>x.done).length;
 return `<section class="card focus t3 hhero p-move" aria-label="Today in 3"><div class="tk">Today in 3${n===3?' · all done':''}</div><h2 class="hht">${n===3?'That’s today. Nice work.':'Three things for a better day'}</h2><div class="t3l">${it.map(x=>`<div class="t3r ${x.done?'on':''}"><button class="t3c" data-a="t3tick" data-k="${x.k}" aria-pressed="${x.done}" aria-label="${esc(x.t)}: ${x.done?'done':'not done'}">${x.done?ico('check',18):''}</button><span class="t3m"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${x.act}</div>`).join('')}</div>
 <div class="t3f"><button class="btn sm" data-a="dump">${ico('mic',16)}Brain dump</button><button class="btn sm ${lowOn()?'on':''}" data-a="low" aria-pressed="${lowOn()}" title="Smaller goals for a rough day">${ico('battery',16)}Easy day</button></div></section>`}
function goalChips(cur,ask){return `<div class="gch" role="group" aria-label="${ask}">${LIFEG.map(([k,n,d])=>`<button class="chip ${cur===k?'on':''}" data-a="goal" data-g="${k}" aria-pressed="${cur===k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`}
function goalCard(){if(S.set.goal||lifter())return '';return `<section class="card gcard p-plan" aria-label="What do you want most"><h2>What do you want most?</h2><p class="mut">Pick one and Pentad shows only what helps. You can change it any time in Settings.</p>${goalChips('','Your main goal')}<button class="lk" data-a="goalskip">Skip, show me everything</button></section>`}
const focusCard=()=>`<section class="card"><h2>What you want most</h2><p class="mut" style="margin-bottom:12px;font-size:14px">Home and the areas follow this. You can still switch any area on or off below.</p>${goalChips(S.set.goal||'','Your main goal')}</section>`;
function walkCard(){const m=cardioMin();return `<section class="card walkc p-move"><h2>Move today<small>${m?m+' min so far':'Nothing logged yet'}</small></h2><div class="chips">${[10,20,30,45].map(x=>`<button class="chip" data-a="walk" data-m="${x}">+ ${x} min walk</button>`).join('')}</div></section>`}
Object.assign(ACT,{
 goal(d){const g=LIFEG.find(x=>x[0]===d.g);if(!g)return;S.set.goal=d.g;S.set.off=[...g[3]];ensureState();chromeInit();builtMode='';save();paint();toast('<b>'+g[1]+'</b><span>Change it any time in Settings</span>')},
 goalskip(){S.set.goal='all';save();paint()},
 t3tick(d){const o=t3d();o[d.k]=!o[d.k];save();paint()},
 walk(d){const m=+d.m||20;S.cardio.push({id:uid(),date:todayStr(),type:'walk',km:Math.round(m*.083*10)/10,min:m});save();paint();toast('<b>Walk logged</b><span>'+m+' min · '+cardioMin()+' min today</span>','move')}});
