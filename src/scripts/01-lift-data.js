/* Workout engine: exercise library, 1RM, lift ranks, muscle recovery, session builder, sample history.
   Ideas taken from Areviax (Epley/Brzycki blend capped at 15 reps, nine-tier lift ranks driven by 1RM / bodyweight,
   muscle-balanced session types, split patterns). Pure helpers: no DOM, and S is only read when a function runs. */
const MUSCLES=['chest','back','shoulders','biceps','triceps','core','quads','hamstrings','glutes','calves'];
const MUSCLE_H={chest:72,back:72,quads:72,hamstrings:72,glutes:72,shoulders:48,biceps:48,triceps:48,calves:48,core:48};
const MNAME={chest:'Chest',back:'Back',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',core:'Core',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves'};
/* t: w = weight x reps, bw = bodyweight (optional added weight), time = seconds. big = compound lift. */
const LIB=[
 {id:'bench',n:'Bench press',m:'chest',s:['triceps','shoulders'],eq:'barbell',big:1,t:'w',r:'6-8',cue:'Shoulder blades together, feet planted. Lower to the lower chest, press straight up.'},
 {id:'incline_db',n:'Incline dumbbell press',m:'chest',s:['shoulders','triceps'],eq:'dumbbell',big:1,t:'w',r:'8-10',cue:'Bench at about 30 degrees. Wrists over elbows, stretch at the bottom.'},
 {id:'machine_chest',n:'Machine chest press',m:'chest',s:['triceps'],eq:'machine',t:'w',r:'8-12',cue:'Handles level with mid-chest. Control the way back.'},
 {id:'cable_fly',n:'Cable fly',m:'chest',s:[],eq:'cable',t:'w',r:'10-15',cue:'Soft elbows. Hug a barrel, squeeze at the middle.'},
 {id:'pushup',n:'Push-up',m:'chest',s:['triceps','shoulders'],eq:'bodyweight',t:'bw',r:'10-20',cue:'Body in one line. Chest to the floor, elbows about 45 degrees.'},
 {id:'dip',n:'Dip',m:'chest',s:['triceps','shoulders'],eq:'bodyweight',big:1,t:'bw',r:'6-12',cue:'Lean slightly forward. Lower until the shoulders are just below the elbows.'},
 {id:'deadlift',n:'Deadlift',m:'back',s:['glutes','hamstrings'],eq:'barbell',big:1,t:'w',r:'4-6',cue:'Bar over mid-foot. Brace, push the floor away, lock out with the hips.'},
 {id:'row',n:'Barbell row',m:'back',s:['biceps'],eq:'barbell',big:1,t:'w',r:'6-10',cue:'Hinge to about 45 degrees. Pull to the lower ribs, keep the back flat.'},
 {id:'pullup',n:'Pull-up',m:'back',s:['biceps'],eq:'bodyweight',big:1,t:'bw',r:'5-10',cue:'Start from a dead hang. Chin over the bar, no kipping.'},
 {id:'lat_pd',n:'Lat pulldown',m:'back',s:['biceps'],eq:'cable',big:1,t:'w',r:'8-12',cue:'Pull the bar to the collarbone, elbows down and back.'},
 {id:'cable_row',n:'Seated cable row',m:'back',s:['biceps'],eq:'cable',t:'w',r:'8-12',cue:'Chest tall. Pull the handle to the stomach and pause.'},
 {id:'db_row',n:'One-arm dumbbell row',m:'back',s:['biceps'],eq:'dumbbell',t:'w',r:'8-12',cue:'Hand and knee on the bench. Row to the hip, do not twist.'},
 {id:'ohp',n:'Overhead press',m:'shoulders',s:['triceps'],eq:'barbell',big:1,t:'w',r:'5-8',cue:'Squeeze the glutes. Press in a straight line, head through at the top.'},
 {id:'db_press',n:'Dumbbell shoulder press',m:'shoulders',s:['triceps'],eq:'dumbbell',big:1,t:'w',r:'8-12',cue:'Start with the dumbbells at ear height. Press up and slightly in.'},
 {id:'lat_raise',n:'Lateral raise',m:'shoulders',s:[],eq:'dumbbell',t:'w',r:'12-15',cue:'Lead with the elbows to shoulder height. Do not swing.'},
 {id:'face_pull',n:'Face pull',m:'shoulders',s:['back'],eq:'cable',t:'w',r:'12-15',cue:'Rope to the forehead, hands apart at the end.'},
 {id:'curl',n:'Barbell curl',m:'biceps',s:[],eq:'barbell',t:'w',r:'8-12',cue:'Elbows pinned to the sides. Do not lean back.'},
 {id:'db_curl',n:'Dumbbell curl',m:'biceps',s:[],eq:'dumbbell',t:'w',r:'8-12',cue:'Turn the palm up as you curl, lower slowly.'},
 {id:'hammer',n:'Hammer curl',m:'biceps',s:[],eq:'dumbbell',t:'w',r:'10-12',cue:'Neutral grip. Keep the upper arm still.'},
 {id:'pushdown',n:'Triceps pushdown',m:'triceps',s:[],eq:'cable',t:'w',r:'10-12',cue:'Elbows fixed at the sides. Fully straighten, pause.'},
 {id:'skull',n:'Skull crusher',m:'triceps',s:[],eq:'barbell',t:'w',r:'8-12',cue:'Upper arms vertical. Lower to the forehead, extend without flaring.'},
 {id:'oh_ext',n:'Overhead triceps extension',m:'triceps',s:[],eq:'dumbbell',t:'w',r:'10-12',cue:'Elbows point forward. Get a deep stretch behind the head.'},
 {id:'squat',n:'Back squat',m:'quads',s:['glutes'],eq:'barbell',big:1,t:'w',r:'5-8',cue:'Brace, knees out, hips and chest rise together. Hit depth you can own.'},
 {id:'leg_press',n:'Leg press',m:'quads',s:['glutes'],eq:'machine',big:1,t:'w',r:'10-12',cue:'Feet shoulder-width. Lower until the knees are about 90 degrees, no bounce.'},
 {id:'goblet',n:'Goblet squat',m:'quads',s:['glutes'],eq:'dumbbell',big:1,t:'w',r:'10-12',cue:'Hold the weight at the chest. Sit between the heels.'},
 {id:'bw_squat',n:'Bodyweight squat',m:'quads',s:['glutes'],eq:'bodyweight',t:'bw',r:'15-20',cue:'Feet shoulder-width, sit back and down, knees track over the toes.'},
 {id:'lunge',n:'Walking lunge',m:'quads',s:['glutes'],eq:'dumbbell',t:'w',r:'10-12',cue:'Long step, back knee near the floor, torso upright.'},
 {id:'leg_ext',n:'Leg extension',m:'quads',s:[],eq:'machine',t:'w',r:'12-15',cue:'Squeeze at the top for a second. Slow on the way down.'},
 {id:'rdl',n:'Romanian deadlift',m:'hamstrings',s:['glutes','back'],eq:'barbell',big:1,t:'w',r:'6-10',cue:'Soft knees, hips back. Lower until the hamstrings are tight.'},
 {id:'leg_curl',n:'Lying leg curl',m:'hamstrings',s:[],eq:'machine',t:'w',r:'10-12',cue:'Hips down, curl through the whole range, slow return.'},
 {id:'hip_thrust',n:'Hip thrust',m:'glutes',s:['hamstrings'],eq:'barbell',big:1,t:'w',r:'8-12',cue:'Chin tucked. Drive through the heels, full lockout.'},
 {id:'glute_bridge',n:'Glute bridge',m:'glutes',s:['hamstrings'],eq:'bodyweight',t:'bw',r:'12-20',cue:'Ribs down. Squeeze the glutes hard at the top.'},
 {id:'calf',n:'Standing calf raise',m:'calves',s:[],eq:'machine',t:'w',r:'12-15',cue:'Full stretch at the bottom, pause at the top.'},
 {id:'plank',n:'Plank',m:'core',s:[],eq:'bodyweight',t:'time',r:'30-60',cue:'Ribs down, glutes tight. Stop when the hips sag.'},
 {id:'hang_raise',n:'Hanging knee raise',m:'core',s:[],eq:'bodyweight',t:'bw',r:'8-15',cue:'No swinging. Curl the pelvis up, not just the knees.'},
 {id:'cable_crunch',n:'Cable crunch',m:'core',s:[],eq:'cable',t:'w',r:'10-15',cue:'Round the spine down toward the hips. Hips stay still.'}
];
const EXI=Object.fromEntries(LIB.map(e=>[e.id,e]));
const EQ_GROUPS={gym:['barbell','dumbbell','machine','cable','bodyweight'],dumbbell:['dumbbell','bodyweight'],bodyweight:['bodyweight']};
const SESSION_TYPES={
 push:{n:'Push',mus:['chest','shoulders','triceps']},
 pull:{n:'Pull',mus:['back','biceps']},
 legs:{n:'Legs',mus:['quads','hamstrings','glutes','calves']},
 upper:{n:'Upper',mus:['chest','back','shoulders','biceps','triceps']},
 lower:{n:'Lower',mus:['quads','hamstrings','glutes','calves','core']},
 full:{n:'Full body',mus:['chest','back','shoulders','quads','hamstrings','glutes','core']},
 arms:{n:'Arms',mus:['biceps','triceps','shoulders']}
};

/* ---- 1RM and ranks ---- */
const e1rm=(w,r)=>{w=+w;r=Math.min(+r||0,15);if(!(w>0)||!(r>0))return 0;return Math.round(((w*(1+r/30))+(w*36/(37-r)))/2*10)/10};
const TIERS=['Wood','Bronze','Silver','Gold','Platinum','Elite','Champion','Titan','Olympian'];
const SUBS=['III','II','I'];
const BIG4=[
 {id:'bench',n:'Bench press',curve:[.3,.5,.75,1,1.25,1.5,1.75,2,2.25]},
 {id:'squat',n:'Back squat',curve:[.4,.65,1,1.35,1.65,2,2.3,2.6,3]},
 {id:'deadlift',n:'Deadlift',curve:[.5,.75,1.15,1.5,1.85,2.25,2.6,3,3.4]},
 {id:'ohp',n:'Overhead press',curve:[.2,.35,.5,.65,.8,.95,1.1,1.25,1.4]}
];
function rankOf(est,bw,curve){if(!est||!bw)return null;const ratio=est/bw;let ti=0;for(let i=curve.length-1;i>=0;i--)if(ratio>=curve[i]){ti=i;break}
 const a=curve[ti],b=ti<curve.length-1?curve[ti+1]:a*1.15,wt=Math.max(0,Math.min(1,(ratio-a)/(b-a))),si=Math.min(2,Math.floor(wt*3)),top=ti===curve.length-1&&si===2,nxt=a+(b-a)*((si+1)/3);
 return{ti,si,tier:TIERS[ti],sub:SUBS[si],ratio,pct:top?1:Math.min(1,wt*3-si),toNext:top?0:Math.max(0,Math.round(nxt*bw-est)),next:top?null:(si<2?TIERS[ti]+' '+SUBS[si+1]:TIERS[ti+1]+' III')}}

/* ---- dates ---- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fromIso=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const dIdx=d=>(d.getDay()+6)%7;
const weekStart=(d=new Date())=>addD(d,-dIdx(d));

/* ---- sample history (clearly sample; Settings can wipe it) ---- */
function prng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const lid=()=>Math.random().toString(36).slice(2,9);
const TPL_DEF=()=>({
 push:{name:'Push Day',ex:[{id:'bench',s:4,r:'6-8'},{id:'ohp',s:3,r:'8-10'},{id:'incline_db',s:3,r:'8-10'},{id:'lat_raise',s:3,r:'12-15'},{id:'pushdown',s:3,r:'10-12'}]},
 pull:{name:'Pull Day',ex:[{id:'row',s:4,r:'6-10'},{id:'pullup',s:3,r:'6-10'},{id:'lat_pd',s:3,r:'8-12'},{id:'face_pull',s:3,r:'12-15'},{id:'db_curl',s:3,r:'8-12'}]},
 legs:{name:'Leg Day',ex:[{id:'squat',s:4,r:'5-8'},{id:'rdl',s:3,r:'8-10'},{id:'leg_press',s:3,r:'10-12'},{id:'leg_curl',s:3,r:'10-12'},{id:'calf',s:4,r:'12-15'}]},
 upper:{name:'Upper Day',ex:[{id:'incline_db',s:3,r:'8-10'},{id:'cable_row',s:3,r:'8-12'},{id:'db_press',s:3,r:'8-12'},{id:'lat_pd',s:3,r:'8-12'},{id:'hammer',s:2,r:'10-12'},{id:'oh_ext',s:2,r:'10-12'}]}
});
const WEEK_DEF=()=>['push','pull',null,'legs','upper',null,null];
const BASE_W={bench:72.5,ohp:45,incline_db:24,lat_raise:9,pushdown:30,row:62.5,pullup:0,lat_pd:52.5,face_pull:22.5,db_curl:13,squat:95,rdl:85,leg_press:170,leg_curl:37.5,calf:65,cable_row:50,db_press:20,hammer:12,oh_ext:18};
function seedSessions(today){const rnd=prng(7),tpl=TPL_DEF(),wk=WEEK_DEF(),out=[],t0=weekStart(today);
 for(let w=-5;w<=0;w++)for(let d=0;d<7;d++){const day=addD(t0,w*7+d);if(iso(day)>=iso(today))continue;const key=wk[d];if(!key||rnd()<.14)continue;
  const T=tpl[key],prog=(w+5)*.6,sl=Math.round((5.2+((w+5)*7+d)*37%30/10)*10)/10,lo=sl<6.5?.96:1,ex=T.ex.map(e=>{const lib=EXI[e.id],base=BASE_W[e.id]||0,wt=lib.t==='bw'?0:Math.round((base+prog*(base>60?1.25:base>20?.6:.25))*lo/1.25)*1.25;
   return{id:e.id,sets:Array.from({length:e.s},(_,i)=>({w:lib.t==='bw'?0:Math.max(0,wt-(i>e.s-2&&base>40?2.5:0)),r:Math.max(5,(+e.r.split('-')[0])+(rnd()<.5?1:0)+(i===0?1:0)-(i>1?1:0)),done:1}))}});
  const vol=ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+s.w*s.r,0),0);
  out.push({id:lid(),date:iso(day),at:fromIso(iso(day)).setHours(18,0,0,0),name:T.name,tpl:key,dur:46+Math.round(rnd()*22),ex,vol:Math.round(vol),prs:[],sl})}
 /* mark PRs: best e1RM so far per exercise */
 const best={};out.forEach(s=>{s.prs=[];s.ex.forEach(e=>{const m=Math.max(0,...e.sets.map(x=>e1rm(x.w,x.r)));if(m>(best[e.id]||0)){if(best[e.id])s.prs.push(e.id);best[e.id]=m}})});
 return out}
function seedBody(today){const rnd=prng(3),out=[];for(let w=-5;w<=0;w++){const d=addD(weekStart(today),w*7+(w===0?0:0));if(w===0&&iso(d)>iso(today))continue;out.push({d:iso(d),kg:Math.round((77.2+(w+5)*.18+(rnd()-.5)*.5)*10)/10})}return out}
function seedDays(today){const rnd=prng(11),o={};for(let i=1;i<=28;i++){const d=iso(addD(today,-i));o[d]={p:Math.round(115+rnd()*65),k:Math.round(2150+rnd()*650),fuel:rnd()<.78?1:0,rest:rnd()<.62?1:0,mind:rnd()<.7?1:0,plan:rnd()<.66?1:0}}
 /* make the last three days kept for every pillar so streaks have something to show */
 for(let i=1;i<=3;i++){const d=iso(addD(today,-i));o[d]={p:Math.round(160+rnd()*20),k:Math.round(2450+rnd()*250),fuel:1,rest:i===2?0:1,mind:1,plan:1}}return o}

/* ---- session builder (muscle-balanced, compounds first) ---- */
function buildSession(type,mins,eq,seed){const T=SESSION_TYPES[type]||SESSION_TYPES.full,pool=LIB.filter(e=>(EQ_GROUPS[eq]||EQ_GROUPS.gym).includes(e.eq)),rnd=prng(seed||Date.now()%100000),
 pick=a=>a[Math.floor(rnd()*a.length)],budget=Math.max(6,Math.round(mins/4.3)),chosen=[];
 const per=m=>pool.filter(e=>e.m===m&&!chosen.includes(e));
 T.mus.forEach(m=>{const c=per(m).filter(e=>e.big),a=c.length?c:per(m);if(a.length)chosen.push(pick(a))});
 let k=0;while(chosen.reduce((a,e)=>a+(e.big?4:3),0)<budget&&k++<30){const m=T.mus[k%T.mus.length],a=per(m).filter(e=>!e.big).concat(per(m));if(a.length)chosen.push(pick(a))}
 let ex=chosen.sort((a,b)=>(b.big||0)-(a.big||0)||T.mus.indexOf(a.m)-T.mus.indexOf(b.m)).map(e=>({id:e.id,s:e.big?(budget<9?3:4):3,r:e.r}));
 while(ex.reduce((a,e)=>a+e.s,0)>budget+2&&ex.length>3)ex.pop();
 return{name:T.n+' ('+mins+' min)',ex}}

/* ---- queries over S.lift (called at runtime) ---- */
const liftS=()=>S.lift.sessions;
function historyOf(id){const o=[];S.lift.sessions.forEach(s=>s.ex.forEach(e=>{if(e.id===id&&e.sets.length)o.push({date:s.date,sets:e.sets,s})}));return o.sort((a,b)=>a.date<b.date?-1:1)}
const lastPerf=id=>{const h=historyOf(id);return h.length?h[h.length-1].sets:null};
const bestE1=id=>{let b=0;historyOf(id).forEach(h=>h.sets.forEach(s=>{b=Math.max(b,e1rm(s.w,s.r))}));return b};
function recovery(now=Date.now()){const last={};S.lift.sessions.forEach(s=>s.ex.forEach(e=>{const L=EXI[e.id];if(!L)return;[L.m,...L.s.slice(0,1)].forEach((m,i)=>{const t=s.at||fromIso(s.date).getTime();const w=i?.5:1;if(!last[m]||t>last[m].t)last[m]={t,w}})}));
 const o={};MUSCLES.forEach(m=>{const l=last[m];if(!l||now-l.t>10*864e5){o[m]={pct:1,days:null};return}const h=(now-l.t)/36e5,need=MUSCLE_H[m]*(l.w<1?.6:1);o[m]={pct:Math.max(0,Math.min(1,h/need)),days:Math.floor(h/24)}});return o}
