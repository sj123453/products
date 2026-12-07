/* state, sample data, quests and XP. Everything is saved on this device only (a personal tracker). */
const KEY='pentad.v2';
/* Backend seam: replace this object with API calls (accounts, sync) later; nothing else touches localStorage. */
const Store={
 load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},
 save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}},
 clear(){try{localStorage.removeItem(KEY)}catch(e){}}
};
const uid=()=>Math.random().toString(36).slice(2,9);
const todayStr=()=>iso(new Date());

const PL={move:{n:'Move',sec:'build',ic:'move',d:'Train and recover'},fuel:{n:'Fuel',sec:'build',ic:'fuel',d:'Food and water'},rest:{n:'Rest',sec:'build',ic:'rest',d:'Sleep and wind-down'},mind:{n:'Mind',sec:'build',ic:'mind',d:'Mood, breath, journal'},plan:{n:'Plan',sec:'plan',ic:'plan',d:'Goals and calendar'}};
const PK=['move','fuel','rest','mind','plan'];
const RANKS=['Initiate','Pilgrim','Hoplite','Strategos','Olympian','Titan'];
const FOODQ=[['Protein shake',160,30,6,2],['Banana',105,1,27,0],['Chicken and rice',640,48,70,12],['Greek yoghurt',150,15,8,5],['Eggs on toast',380,22,30,18]];

function freshDay(sample){return{
 water:sample?3:0,
 meals:{breakfast:sample?[{id:uid(),n:'Greek yoghurt, oats and honey',k:520,p:34,c:62,f:14}]:[],lunch:[],dinner:[],snacks:[]},
 mood:0,breaths:0,journal:false,
 wind:{phone:false,lights:false,stretch:false,read:false},
 man:{mobility:false,screens:false,review:false,steps:false},
 pri:sample?[{t:'Finish pitch deck outline',d:false},{t:'Book dentist',d:false},{t:'Meal-prep for Monday',d:false}]:[{t:'',d:false},{t:'',d:false},{t:'',d:false}],
 bumped:false
}}
/* calendar events: the training days come from the routine (k:'lift') and follow it when it changes */
function mkEvents(set){const E=[];
 for(let d=0;d<7;d++){const a=(s,du,t,p,k)=>E.push({id:uid(),day:d,start:s,dur:du,title:t,p,k});
  a(8*60+15,30,'Breakfast','fuel');
  d<5?a(9*60+30,120,'Deep work','plan'):a(10*60,60,'Plan the week','plan');
  a(13*60,45,'Lunch','fuel');
  a(15*60+30,10,'Breathing break','mind');
  a(19*60+30,45,'Dinner','fuel');
  a(mins(set.bed)-30,30,'Wind-down','rest','wind')}
 return E}
function syncLift(){S.events=S.events.filter(e=>e.k!=='lift');S.lift.week.forEach((k,d)=>{if(k&&S.lift.tpl[k])S.events.push({id:uid(),day:d,start:18*60,dur:60,title:S.lift.tpl[k].name,p:'move',k:'lift'})})}

function defaults(sample=true){const d=dow(),today=new Date(),set={name:sample?'Alex':'You',kcal:2600,p:160,c:300,f:75,bed:'23:00',wake:'06:45',water:8,steps:8000,sync:true};
 const s={v:2,day:todayStr(),xp:sample?1240:0,streak:sample?12:0,freezes:sample?2:0,frozen:false,railOn:true,skin:'light',sample,set,
  d:freshDay(sample),paid:{},
  lift:{unit:'kg',bw:78,tpl:TPL_DEF(),week:WEEK_DEF(),sessions:sample?seedSessions(today):[],active:null,body:sample?seedBody(today):[]},
  days:sample?seedDays(today):{},
  hist:{sleep:sample?[6.4,7.1,5.9,7.6,7.2,6.8,7.2]:[0,0,0,0,0,0,0],mood:sample?[3,4,2,3,4,4,0]:[0,0,0,0,0,0,0]},
  journal:sample?[{date:'Yesterday',text:'Slow start but the evening walk reset my head.'}]:[],
  goals:sample?[
   {id:uid(),t:'Run a 10K',p:'move',prog:60,st:'track',due:'31 Jan'},
   {id:uid(),t:'Bench press 100 kg',p:'move',prog:70,st:'track',due:'28 Feb'},
   {id:uid(),t:'Cook dinner five nights a week',p:'fuel',prog:80,st:'track',due:'Ongoing'},
   {id:uid(),t:'Average 7.5 hours of sleep',p:'rest',prog:45,st:'risk',due:'31 Dec'},
   {id:uid(),t:'Meditate 20 days in a row',p:'mind',prog:35,st:'risk',due:'20 Dec'},
   {id:uid(),t:'Read 12 books this year',p:'mind',prog:100,st:'done',due:'31 Dec'},
   {id:uid(),t:'Launch the side project',p:'plan',prog:30,st:'risk',due:'31 Mar'},
   {id:uid(),t:'Save for the Lisbon trip',p:'plan',prog:0,st:'ns',due:'1 Jun'}]:[],
  events:mkEvents(set),railDay:d,calDay:d,chat:[]};
 S=s;syncLift();return s}

let S=(()=>{const s=Store.load();return s&&s.v===2?s:null})();
if(!S){S=null;S=defaults(true)}
const save=()=>Store.save(S);

/* ---------- derived numbers ---------- */
const fuelTot=()=>{const t={k:0,p:0,c:0,f:0};Object.values(S.d.meals).flat().forEach(i=>{t.k+=i.k;t.p+=i.p;t.c+=i.c;t.f+=i.f});return t};
const mealCount=()=>Object.values(S.d.meals).filter(a=>a.length).length;
const sleepTarget=()=>{let d=mins(S.set.wake)-mins(S.set.bed);if(d<=0)d+=1440;return d/60};
const lastSleep=()=>S.hist.sleep[6];
const priDone=()=>S.d.pri.filter(x=>x.d).length;
const moodNames=['','Low','Meh','Okay','Good','Great'];
const sessionsOn=date=>S.lift.sessions.filter(s=>s.date===date);
const trainedToday=()=>sessionsOn(todayStr()).length>0;
const plannedKey=(d=dow())=>S.lift.week[d];
const weekTarget=()=>S.lift.week.filter(Boolean).length;

/* quests: derived ones tick themselves from what you log; manual ones are tapped */
const ACTS=[
 {id:'workout',p:'move',t:'Train today',xp:20,r:'move',f:()=>trainedToday()||!plannedKey()},
 {id:'steps',p:'move',t:'Reach your step goal',xp:15,man:1,f:()=>S.d.man.steps},
 {id:'mobility',p:'move',t:'10 minutes of mobility',xp:10,man:1,f:()=>S.d.man.mobility},
 {id:'protein',p:'fuel',t:'Hit your protein goal',xp:20,r:'fuel',f:()=>fuelTot().p>=S.set.p},
 {id:'water',p:'fuel',t:'Drink all your water',xp:15,r:'fuel',f:()=>S.d.water>=S.set.water},
 {id:'meals',p:'fuel',t:'Log three meals',xp:10,r:'fuel',f:()=>mealCount()>=3},
 {id:'winddown',p:'rest',t:'Finish your wind-down',xp:20,r:'rest',f:()=>Object.values(S.d.wind).every(Boolean)},
 {id:'screens',p:'rest',t:'Screens off 30 min before bed',xp:15,man:1,f:()=>S.d.man.screens},
 {id:'sleep',p:'rest',t:'Sleep logged for last night',xp:10,r:'rest',f:()=>lastSleep()>0},
 {id:'mood',p:'mind',t:'Mood check-in',xp:10,r:'mind',f:()=>S.d.mood>0},
 {id:'breath',p:'mind',t:'Two minutes of breathing',xp:15,r:'mind',f:()=>S.d.breaths>=2},
 {id:'journal',p:'mind',t:'Write one line in your journal',xp:15,r:'mind',f:()=>S.d.journal},
 {id:'top3',p:'plan',t:'Finish your top three',xp:20,r:'plan',f:()=>priDone()===3},
 {id:'review',p:'plan',t:'Look over tomorrow',xp:10,man:1,f:()=>S.d.man.review},
 {id:'goal',p:'plan',t:'Move a goal forward',xp:15,r:'plan',f:()=>S.d.bumped}
];
const prog=p=>{const a=ACTS.filter(x=>x.p===p),d=a.filter(x=>x.f()).length;return{d,n:a.length,pct:d/a.length}};
const dayScore=()=>ACTS.filter(a=>a.f()).length;
const xpAt=l=>50*l*(l-1);
function level(xp=S.xp){let l=1;while(xp>=xpAt(l+1))l++;const a=xpAt(l),b=xpAt(l+1);return{lvl:l,rank:RANKS[Math.min(5,Math.floor((l-1)/2))],into:xp-a,need:b-a,pct:(xp-a)/(b-a)}}

/* "kept": the one yes/no per pillar per day that fills a hexagon. Move is kept by training on a training day (rest days are kept). */
const KEPT={move:()=>trainedToday()||!plannedKey(),fuel:()=>fuelTot().p>=S.set.p,rest:()=>Object.values(S.d.wind).every(Boolean),mind:()=>S.d.mood>0,plan:()=>priDone()===3};
const keptToday=p=>!!KEPT[p]();
function keptOn(p,date){if(date===todayStr())return keptToday(p);if(p==='move')return sessionsOn(date).length>0;return !!(S.days[date]&&S.days[date][p])}
function streakOf(p){let n=0,d=new Date();if(!keptToday(p))d=addD(d,-1);for(let i=0;i<400;i++,d=addD(d,-1)){if(keptOn(p,iso(d)))n++;else break}return n}
function weekDays(){const t0=weekStart();return DAYS.map((x,i)=>{const d=addD(t0,i);return{i,d,date:iso(d),today:iso(d)===todayStr(),future:iso(d)>todayStr()}})}
function last7(){return Array.from({length:7},(_,i)=>{const d=addD(new Date(),i-6);return{i:dIdx(d),d,date:iso(d),today:i===6}})}
const weekCount=()=>weekDays().filter(x=>sessionsOn(x.date).length).length;
function weekStreak(){const tg=Math.max(1,weekTarget());let n=0,t0=weekStart();const cnt=t0=>Array.from({length:7},(_,i)=>iso(addD(t0,i))).filter(d=>sessionsOn(d).length).length;if(cnt(t0)>=tg)n++;t0=addD(t0,-7);for(let i=0;i<60;i++,t0=addD(t0,-7)){if(cnt(t0)>=tg)n++;else break}return n}

/* award XP once per quest per day; show a toast and a burst */
function settle(src){const before=level().lvl;let gain=0,names=[],pill=null;
 ACTS.forEach(a=>{const k=S.day+':'+a.id;if(a.f()&&!S.paid[k]){S.paid[k]=1;S.xp+=a.xp;gain+=a.xp;names.push(a.t);pill=a.p}});
 PK.forEach(p=>{const k=S.day+':full:'+p;if(prog(p).pct===1&&!S.paid[k]){S.paid[k]=1;S.xp+=25;gain+=25;names.push(PL[p].n+' complete');pill=p}});
 const all=S.day+':all';let dayDone=false;if(dayScore()===ACTS.length&&!S.paid[all]){S.paid[all]=1;S.xp+=100;gain+=100;dayDone=true}
 if(gain){burst(src,pill);const l=level();toast(`<b>+${gain} XP</b><span>${esc(names[0])}${names.length>1?' +'+(names.length-1)+' more':''}</span>`,pill);
  if(l.lvl>before)setTimeout(()=>toast(`<b>Level ${l.lvl}</b><span>${l.rank}</span>`,'plan'),2800)}
 if(dayDone)setTimeout(dayComplete,900);
 save()}
function dayComplete(){openModal(`<div class="dayov"><h2 style="justify-content:center;font-size:26px">Every pillar kept</h2>${colsHTML()}<p class="mut">All five done today. +100 XP.</p><div class="acts" style="justify-content:center"><button class="btn pri" data-a="mclose">Nice</button></div></div>`)}

/* streak rollover when the date changes between visits */
(function(){if(S.day===todayStr())return;const q=PK.filter(p=>prog(p).d>0).length,prev=S.day;
 S.days[prev]={fuel:+KEPT.fuel(),rest:+KEPT.rest(),mind:+KEPT.mind(),plan:+KEPT.plan()};
 if(q>=3)S.streak++;else if(S.freezes>0){S.freezes--;S.frozen=true}else S.streak=0;
 S.hist.sleep=[...S.hist.sleep.slice(1),S.sample?Math.round((6.5+Math.random()*1.5)*10)/10:0];
 S.hist.mood=[...S.hist.mood.slice(1),S.d.mood,0].slice(-7);
 S.day=todayStr();S.d=freshDay(false);S.d.pri=S.d.pri.map(x=>({t:x.t,d:false}));S.paid={};S.railDay=dow();S.calDay=dow();save()})();

/* events */
const eventsOn=d=>S.events.filter(e=>e.day===d).sort((a,b)=>a.start-b.start);
function nextEvent(){const n=nowMin(),d=dow();const t=eventsOn(d).find(e=>e.start+e.dur>n);if(t)return{e:t,now:t.start<=n,mins:t.start-n,day:d};
 const tm=eventsOn((d+1)%7)[0];return tm?{e:tm,tomorrow:true,day:(d+1)%7}:null}
function untilLabel(n){if(!n)return'';if(n.tomorrow)return'Tomorrow '+hm(n.e.start);if(n.now)return'Now';const m=n.mins;return m<60?'in '+m+' min':'in '+Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')}
