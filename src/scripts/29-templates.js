/* Template workouts: start one now, or save it to Your workouts. "Till failure" is the special one: every set to absolute failure, last set a drop set. */
const TPL=[
 {k:'tf',n:'Till failure',d:'Full body. Every set to absolute failure; the last set of each exercise is a drop set.',sp:1,ex:[['incline_db',3],['lat_pd',3],['db_press',3],['leg_press',3],['db_curl',3],['pushdown',3]].map(([id,s])=>({id,s,r:'to failure',tf:1}))},
 {k:'push',n:'Push',d:'Chest, shoulders and triceps.',ex:[['bench',4,'6-8'],['incline_db',3,'8-10'],['ohp',3,'8-10'],['lat_raise',3,'12-15'],['pushdown',3,'10-12'],['oh_ext',3,'10-12']]},
 {k:'pull',n:'Pull',d:'Back and biceps.',ex:[['pullup',4,'6-10'],['row',4,'6-8'],['lat_pd',3,'8-12'],['cable_row',3,'10-12'],['face_pull',3,'12-15'],['curl',3,'8-12'],['hammer',3,'10-12']]},
 {k:'legs',n:'Legs',d:'Quads, hamstrings, glutes and calves.',ex:[['squat',4,'5-8'],['rdl',3,'8-10'],['leg_press',3,'10-12'],['leg_curl',3,'10-12'],['leg_ext',3,'12-15'],['calf',4,'10-15']]},
 {k:'upper',n:'Upper body',d:'Press, pull and arms in one session.',ex:[['bench',4,'6-8'],['row',4,'6-8'],['ohp',3,'8-10'],['lat_pd',3,'8-12'],['curl',3,'10-12'],['pushdown',3,'10-12']]},
 {k:'lower',n:'Lower body',d:'Heavy squat and hinge, then accessories.',ex:[['squat',4,'5-8'],['rdl',3,'8-10'],['lunge',3,'10-12'],['leg_curl',3,'10-12'],['calf',4,'10-15']]},
 {k:'full',n:'Full body',d:'One big lift for each part of you. Three days a week.',ex:[['squat',3,'5-8'],['bench',3,'6-8'],['row',3,'6-8'],['ohp',3,'8-10'],['rdl',3,'8-10'],['plank',3,'30-60']]},
 {k:'arms',n:'Arms and shoulders',d:'The pump session.',ex:[['ohp',3,'8-10'],['lat_raise',4,'12-15'],['face_pull',3,'12-15'],['curl',3,'8-12'],['hammer',3,'10-12'],['skull',3,'10-12'],['pushdown',3,'10-12']]},
 {k:'core',n:'Core in 15',d:'Short and hard.',ex:[['plank',3,'30-60'],['hang_raise',3,'8-12'],['cable_crunch',3,'12-15']]},
 {k:'new',n:'Beginner full body',d:'Easy to learn, light on kit.',ex:[['goblet',3,'8-12'],['db_press',3,'8-12'],['db_row',3,'8-12'],['glute_bridge',3,'10-15'],['plank',3,'20-40']]},
 {k:'bw',n:'No kit',d:'Bodyweight only, at home or in a hotel.',ex:[['pushup',4,'8-15'],['bw_squat',4,'15-20'],['lunge',3,'10-12'],['dip',3,'6-12'],['glute_bridge',3,'15-20'],['plank',3,'30-60']]}
].map(t=>({...t,ex:t.ex.map(e=>Array.isArray(e)?{id:e[0],s:e[1],r:e[2]}:e).filter(e=>EXI[e.id])}));
const tplMus=t=>{const c={};t.ex.forEach(e=>{const m=EXI[e.id].m;c[m]=(c[m]||0)+e.s});return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])};
function templatesCard(){return `<section class="card p-move"><h2>Templates<small>${TPL.length}</small></h2><div class="tcar" tabindex="0" aria-label="Template workouts. Scroll sideways.">${TPL.map(t=>`<article class="tc${t.sp?' sp':''}"><div class="tcm">${tplMus(t).map(mIcon).join('')}</div><h3>${esc(t.n)}${t.sp?' <span class="chip tfc">Special</span>':''}</h3><p>${esc(t.d)}</p><small class="num">${t.ex.length} exercises · about ${estMin(t)} min</small><div class="tpa"><button class="btn sm pri" data-a="tplgo" data-k="${t.k}" aria-label="Start ${esc(t.n)}">${ico('play',16)}Start</button><button class="btn sm ghost" data-a="tplsave" data-k="${t.k}" aria-label="Add ${esc(t.n)} to my workouts">Save</button></div></article>`).join('')}</div></section>`}
Object.assign(ACT,{
 tplgo(d){const t=TPL.find(x=>x.k===d.k);if(t)newSession(t.n,null,t.ex)},
 tplsave(d){const t=TPL.find(x=>x.k===d.k);if(!t)return;const k='t'+t.k+uid().slice(0,3);S.lift.tpl[k]={name:t.n,ex:t.ex.map(e=>({...e}))};save();paint();toast(`<b>Saved</b><span>${esc(t.n)} is in Your workouts</span>`,'move')}});
