/* state, sample data, quests and XP. Everything is saved on this device only for now. */
const KEY='pentad.v1';
/* Backend seam: replace this object with API calls (accounts, sync) later; nothing else touches localStorage. */
const Store={
 load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}},
 save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}},
 clear(){try{localStorage.removeItem(KEY)}catch(e){}}
};
const uid=()=>Math.random().toString(36).slice(2,9);
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};

const PL={move:{n:'Move',sec:'build',ic:'move',d:'Train, walk, run'},fuel:{n:'Fuel',sec:'build',ic:'fuel',d:'Food and water'},rest:{n:'Rest',sec:'build',ic:'rest',d:'Sleep and recovery'},mind:{n:'Mind',sec:'build',ic:'mind',d:'Mood, breath, journal'},plan:{n:'Plan',sec:'plan',ic:'plan',d:'Goals and calendar'}};
const PK=['move','fuel','rest','mind','plan'];
const RANKS=['Initiate','Pilgrim','Hoplite','Strategos','Olympian','Titan'];

const WORKOUTS={
 push:{name:'Push Day',est:52,ex:[
  {n:'Bench press',pr:80,sets:[[82.5,8],[82.5,8],[82.5,6],[80,8]]},
  {n:'Overhead press',pr:50,sets:[[50,8],[50,8],[50,6]]},
  {n:'Incline dumbbell press',pr:28,sets:[[28,10],[28,10],[28,8]]},
  {n:'Lateral raise',pr:12,sets:[[10,15],[10,15],[10,12]]},
  {n:'Triceps pushdown',pr:35,sets:[[32.5,12],[32.5,12],[32.5,10]]}]},
 pull:{name:'Pull Day',est:50,ex:[
  {n:'Deadlift',pr:140,sets:[[140,5],[140,5],[140,5]]},
  {n:'Pull-up',sets:[['BW',8],['BW',8],['BW',6]]},
  {n:'Barbell row',pr:70,sets:[[70,8],[70,8],[70,8]]},
  {n:'Face pull',sets:[[25,15],[25,15],[25,15]]},
  {n:'Biceps curl',pr:16,sets:[[16,12],[16,12],[16,10]]}]},
 legs:{name:'Leg Day',est:58,ex:[
  {n:'Back squat',pr:110,sets:[[110,6],[110,6],[110,6],[100,8]]},
  {n:'Romanian deadlift',pr:90,sets:[[90,8],[90,8],[90,8]]},
  {n:'Leg press',pr:200,sets:[[200,12],[200,12],[200,10]]},
  {n:'Walking lunge',sets:[[20,12],[20,12],[20,12]]},
  {n:'Calf raise',sets:[[60,15],[60,15],[60,15]]}]},
 rec:{name:'Active recovery',est:25,ex:[
  {n:'Cat-cow',sets:[[null,60,'s']]},
  {n:'Hip flexor stretch',sets:[[null,45,'s'],[null,45,'s']]},
  {n:'Thoracic rotation',sets:[[null,10,' reps'],[null,10,' reps']]},
  {n:'Child’s pose',sets:[[null,60,'s']]}]}
};
const WK=['push','pull','legs','push','pull','legs','rec'];
const pickWorkout=d=>JSON.parse(JSON.stringify(WORKOUTS[WK[d]]));

const ROUTES=[[[6,48],[18,40],[26,48],[40,38],[48,24],[62,20],[72,30],[88,22]],[[8,30],[22,16],[40,18],[48,34],[60,44],[76,38],[90,46]],[[10,42],[24,30],[34,42],[52,40],[64,26],[78,18],[90,28]]];
const FOODQ=[['Protein shake',160,30,6,2],['Banana',105,1,27,0],['Chicken and rice',640,48,70,12],['Greek yoghurt',150,15,8,5],['Eggs on toast',380,22,30,18]];

function freshDay(){return{
 sets:{},prs:{},steps:5420,water:3,
 meals:{breakfast:[{id:uid(),n:'Greek yoghurt, oats and honey',k:520,p:34,c:62,f:14}],lunch:[],dinner:[],snacks:[]},
 mood:0,breaths:0,journal:false,
 wind:{phone:false,lights:false,stretch:false,read:false},
 man:{mobility:false,screens:false,review:false},
 pri:[{t:'Finish pitch deck outline',d:false},{t:'Book dentist',d:false},{t:'Meal-prep for Monday',d:false}],
 bumped:false
}}
function mkEvents(set){const E=[];const T=['Push Day','Pull Day','Leg Day','Push Day','Pull Day','Leg Day','Active recovery'];
 for(let d=0;d<7;d++){const a=(s,du,t,p,k)=>E.push({id:uid(),day:d,start:s,dur:du,title:t,p,k});
  a(7*60,40,d===5?'Long run':'Morning walk','move');
  a(8*60+15,30,'Breakfast','fuel');
  d<5?a(9*60+30,120,'Deep work','plan'):a(10*60,60,'Plan the week','plan');
  a(13*60,45,'Lunch','fuel');
  a(15*60+30,10,'Breathing break','mind');
  a(18*60,60,T[d],'move');
  a(19*60+30,45,'Dinner','fuel');
  a(mins(set.bed)-30,30,'Wind-down','rest','wind')}
 return E}
function defaults(){const d=dow();const set={name:'Alex',kcal:2600,p:160,c:300,f:75,bed:'23:00',wake:'06:45',water:8,steps:8000,sync:true};
 return{v:1,day:todayStr(),name:'Alex',xp:1240,streak:12,freezes:2,frozen:false,railOn:true,set,
  workout:pickWorkout(d),d:freshDay(),paid:{},
  hist:{sleep:[6.4,7.1,5.9,7.6,7.2,6.8,7.2],move:[45,60,0,50,40,70,0],mood:[3,4,2,3,4,4,0],score:[9,12,7,11,13,10,0]},
  acts:[{id:uid(),type:'Run',km:7.2,min:41,when:'Yesterday',route:0,kudos:12},{id:uid(),type:'Ride',km:18.4,min:52,when:'Thursday',route:1,kudos:8}],
  journal:[{date:'Yesterday',text:'Slow start but the evening walk reset my head.'}],
  goals:[
   {id:uid(),t:'Run a 10K',p:'move',prog:60,st:'track',due:'31 Jan'},
   {id:uid(),t:'Bench press 100 kg',p:'move',prog:70,st:'track',due:'28 Feb'},
   {id:uid(),t:'Cook dinner five nights a week',p:'fuel',prog:80,st:'track',due:'Ongoing'},
   {id:uid(),t:'Average 7.5 hours of sleep',p:'rest',prog:45,st:'risk',due:'31 Dec'},
   {id:uid(),t:'Meditate 20 days in a row',p:'mind',prog:35,st:'risk',due:'20 Dec'},
   {id:uid(),t:'Read 12 books this year',p:'mind',prog:100,st:'done',due:'31 Dec'},
   {id:uid(),t:'Launch the side project',p:'plan',prog:30,st:'risk',due:'31 Mar'},
   {id:uid(),t:'Save for the Lisbon trip',p:'plan',prog:0,st:'ns',due:'1 Jun'}],
  events:mkEvents(set),railDay:d,calDay:d,chat:[]}}

let S=(()=>{const s=Store.load();return s&&s.v===1?s:defaults()})();
const save=()=>Store.save(S);

/* ---------- derived numbers ---------- */
const setsTotal=()=>S.workout.ex.reduce((n,e)=>n+e.sets.length,0);
const setsDone=()=>Object.keys(S.d.sets).filter(k=>S.d.sets[k]).length;
const fuelTot=()=>{const t={k:0,p:0,c:0,f:0};Object.values(S.d.meals).flat().forEach(i=>{t.k+=i.k;t.p+=i.p;t.c+=i.c;t.f+=i.f});return t};
const mealCount=()=>Object.values(S.d.meals).filter(a=>a.length).length;
const sleepTarget=()=>{let d=mins(S.set.wake)-mins(S.set.bed);if(d<=0)d+=1440;return d/60};
const lastSleep=()=>S.hist.sleep[6];
const priDone=()=>S.d.pri.filter(x=>x.d).length;
const moveMins=()=>Math.round(S.workout.est*setsDone()/Math.max(1,setsTotal()))+S.acts.filter(a=>a.when==='Today').reduce((n,a)=>n+a.min,0);
const moodNames=['','Low','Meh','Okay','Good','Great'];

/* quests: derived ones tick themselves from what you log; manual ones are tapped */
const ACTS=[
 {id:'workout',p:'move',t:'Finish today’s workout',xp:20,r:'move',f:()=>setsTotal()>0&&setsDone()===setsTotal()},
 {id:'steps',p:'move',t:'Reach your step goal',xp:15,r:'move',f:()=>S.d.steps>=S.set.steps},
 {id:'mobility',p:'move',t:'10 minutes of mobility',xp:10,man:1,f:()=>S.d.man.mobility},
 {id:'protein',p:'fuel',t:'Hit your protein goal',xp:20,r:'fuel',f:()=>fuelTot().p>=S.set.p},
 {id:'water',p:'fuel',t:'Drink all your water',xp:15,r:'fuel',f:()=>S.d.water>=S.set.water},
 {id:'meals',p:'fuel',t:'Log three meals',xp:10,r:'fuel',f:()=>mealCount()>=3},
 {id:'winddown',p:'rest',t:'Finish your wind-down',xp:20,r:'rest',f:()=>Object.values(S.d.wind).every(Boolean)},
 {id:'screens',p:'rest',t:'Screens off 30 min before bed',xp:15,man:1,f:()=>S.d.man.screens},
 {id:'sleep',p:'rest',t:'Sleep logged for last night',xp:10,f:()=>true},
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

/* award XP once per quest per day; show a toast and a burst */
function settle(src){const before=level().lvl;let gain=0,names=[],pill=null;
 ACTS.forEach(a=>{const k=S.day+':'+a.id;if(a.f()&&!S.paid[k]){S.paid[k]=1;S.xp+=a.xp;gain+=a.xp;names.push(a.t);pill=a.p}});
 PK.forEach(p=>{const k=S.day+':full:'+p;if(prog(p).pct===1&&!S.paid[k]){S.paid[k]=1;S.xp+=25;gain+=25;names.push(PL[p].n+' complete');pill=p}});
 const all=S.day+':all';let dayDone=false;if(dayScore()===ACTS.length&&!S.paid[all]){S.paid[all]=1;S.xp+=100;gain+=100;dayDone=true}
 if(gain){burst(src,pill);const l=level();toast(`<b>+${gain} XP</b><span>${esc(names[0])}${names.length>1?' +'+(names.length-1)+' more':''}</span>`,pill);
  if(l.lvl>before)setTimeout(()=>toast(`<b>Level ${l.lvl}</b><span>${l.rank}</span>`,'plan'),2800)}
 if(dayDone)setTimeout(dayComplete,900);
 save()}
function dayComplete(){openModal(`<div class="dayov"><div class="eb p-plan" style="justify-content:center">Day complete</div><h2 style="justify-content:center;font-size:26px">Five pillars standing</h2>${colsHTML()}<p class="mut">Every pillar full today. +100 XP.</p><div class="acts" style="justify-content:center"><button class="btn pri p-move" data-a="mclose">Nice</button></div></div>`)}

/* streak rollover when the date changes between visits */
(function(){if(S.day===todayStr())return;const q=PK.filter(p=>prog(p).d>0).length;
 if(q>=3)S.streak++;else if(S.freezes>0){S.freezes--;S.frozen=true}else S.streak=0;
 S.hist.sleep=[...S.hist.sleep.slice(1),6.5+Math.random()*1.5];S.hist.move=[...S.hist.move.slice(1),moveMins(),0].slice(-7);
 S.hist.mood=[...S.hist.mood.slice(1),S.d.mood,0].slice(-7);S.hist.score=[...S.hist.score.slice(1),dayScore(),0].slice(-7);
 S.hist.sleep=S.hist.sleep.map(x=>Math.round(x*10)/10);
 S.day=todayStr();S.d=freshDay();S.workout=pickWorkout(dow());S.paid={};S.railDay=dow();S.calDay=dow();
 S.acts.forEach(a=>{if(a.when==='Today')a.when='Yesterday'});save()})();

/* events */
const eventsOn=d=>S.events.filter(e=>e.day===d).sort((a,b)=>a.start-b.start);
function nextEvent(){const n=nowMin(),d=dow();const t=eventsOn(d).find(e=>e.start+e.dur>n);if(t)return{e:t,now:t.start<=n,mins:t.start-n,day:d};
 const tm=eventsOn((d+1)%7)[0];return tm?{e:tm,tomorrow:true,day:(d+1)%7}:null}
function untilLabel(n){if(!n)return'';if(n.tomorrow)return'Tomorrow '+hm(n.e.start);if(n.now)return'Now';const m=n.mins;return m<60?'in '+m+' min':'in '+Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')}
