/* modes: the top bar starts with Home (your whole day on one page), then the five modes. The bottom bar shows only the pages of the mode you are in; Home has no bottom bar.
   tab = [route, label, icon, extra routes that keep this tab lit] */
Object.assign(IC,{
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
 chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 cart:'<path d="M3 4h2.500l2 11h10l2-8H6.500"/><circle cx="9" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/>',
 book:'<path d="M4 5.500A2.500 2.500 0 0 1 6.500 3H20v15H6.500A2.500 2.500 0 0 0 4 20.500z"/><path d="M4 20.500A2.500 2.500 0 0 0 6.500 23H20"/>',
 timer:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 1.500M9.500 2.500h5"/>',
 pulse:'<path d="M2.500 12h4l2.500-6 4 12 2.500-6h6"/>',
 flag:'<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
 star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.800L12 16.800 6.800 19.600l1-5.800-4.300-4.100 5.900-.8z"/>',
 leaf:'<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14zM5 19l7-7"/>',
 stretch:'<circle cx="12" cy="4.500" r="1.800"/><path d="M12 7v6M12 13l-4 7M12 13l4 7M5 9.500l7-2.500 7 2.500"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14.500q4 3.500 8 0M9 9.500h.01M15 9.500h.01"/>',
 bowl:'<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M9 20h6"/>',
 swap:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
 apple:'<path d="M12 7c-2-2-6-1-6 4 0 4 2 9 4 9 1 0 1-.6 2-.6s1 .6 2 .6c2 0 4-5 4-9 0-5-4-6-6-4z"/><path d="M12 7c0-2 1-3 3-3"/>'
});
const MORD=['move','fuel','rest','mind','plan'],MALL=[...MORD];
/* hide the pillars you do not use: they leave the mode bar, Home, Today and the star maths. Move and Plan always stay. */
function applyOff(){const o=S.set.off||[],ord=(S.set.ord||[]).filter((p,i,a)=>PKALL.includes(p)&&a.indexOf(p)===i);PKALL.forEach(p=>{if(!ord.includes(p))ord.push(p)});S.set.ord=ord;const use=ord.filter(p=>!o.includes(p));PK.splice(0,PK.length,...use);MORD.splice(0,MORD.length,...use);if(!MORD.includes(lastMode))lastMode=MORD[0]||'plan';MODES.move.tabs=moveTabs();ALIAS.move=life()?'cardio':'workout'}
const MODES={
 move:{n:'Move',tabs:[['workout','Workout','move',['session']],['cardio','Cardio','pulse'],['challenges','Challenges','flag'],['progress','Stats','chart',['history']]]},
 fuel:{n:'Fuel',tabs:[['log','Food log','list'],['protein','Protein','chart'],['diet','Diet','plan'],['kitchen','Kitchen','cart']]},
 plan:{n:'Plan',tabs:[['today','Checklist','check'],['plan','Goals','flag'],['calendar','Calendar','cal'],['review','Review','star']]},
 rest:{n:'Rest',tabs:[['sleep','Sleep','rest'],['wind','Wind-down','clock'],['recover','Recovery','pulse'],['mobility','Mobility','stretch']]},
 mind:{n:'Mind',tabs:[['mood','Mood','smile'],['breathe','Breathe','leaf'],['journal','Journal','book'],['focus','Focus','timer']]}
};
/* the old per-mode home pages now open the mode's first page */
const ALIAS={move:'workout',fuel:'log',rest:'sleep',mind:'mood'};
let lastMode='plan';const MLAST={};
const modeOf=r=>{if(r==='home')return null;for(const m of MORD)if(MODES[m].tabs.some(t=>t[0]===r||(t[3]||[]).includes(r)))return m;return null};
const tabOf=r=>{if(r==='home')return 'home';const m=modeOf(r);if(!m)return null;const t=MODES[m].tabs.find(t=>t[0]===r||(t[3]||[]).includes(r));return t[0]};
const tabIdx=r=>{if(r==='home')return -1;const m=modeOf(r);return m?MODES[m].tabs.findIndex(t=>t[0]===r||(t[3]||[]).includes(r)):-1};
/* where a mode's pill lands: its first page */
const hubOf=m=>MODES[m].tabs[0][0];
const noteChip=t=>`<span class="chip n">${t}</span>`;

/* the things the new pages need on top of the first save format. Runs once at load and after "Start fresh". */
function seedCardio(){const t=new Date(),r=prng(5),o=[],ty=['run','run','ride','walk','run','row'];for(let i=1;i<=26;i+=3){const k=ty[i%ty.length],km=k==='ride'?+(14+r()*10).toFixed(1):k==='walk'?+(3+r()*3).toFixed(1):k==='row'?+(3+r()*2).toFixed(1):+(4+r()*3.5).toFixed(1),sp=k==='ride'?4:k==='walk'?11:k==='row'?5.2:5.6;o.push({id:uid(),date:iso(addD(t,-i)),type:k,km,min:Math.round(km*sp+r()*3)})}return o}
const SHOP0=[['Chicken breast','Protein'],['Greek yoghurt','Dairy'],['Eggs, 12','Dairy'],['Rolled oats','Pantry'],['Bananas','Fruit and veg'],['Spinach','Fruit and veg'],['Brown rice','Pantry'],['Whey protein','Pantry']];
function ensureState(){const sm=S.sample;S.set.off=S.set.off||[];S.set.ord=S.set.ord||[...PKALL];if(typeof regCx==='function')regCx();applyOff();
 S.cardio=S.cardio||(sm?seedCardio():[]);
 S.chal=S.chal||{tests:sm?{pushups:{v:32,date:iso(addD(new Date(),-9))},plank:{v:95,date:iso(addD(new Date(),-9))}}:{},joined:{},log:{}};
 S.fu=S.fu||{fav:[],recent:[],goal:'maintain',pace:0.25,shop:SHOP0.slice(0,sm?8:0).map(([t,c],i)=>({id:uid(),t,c,d:i<2&&sm})),plan:{},shakes:[]};
 if(!S.fu.plan||Array.isArray(S.fu.plan))S.fu.plan={};
 S.focus=S.focus||{log:sm?[{date:iso(addD(new Date(),-1)),min:50},{date:iso(addD(new Date(),-2)),min:75}]:[]};
 S.d.focus=S.d.focus||0;S.d.starred=S.d.starred||PK.filter(keptToday);
 S.d.wl=S.d.wl||[];S.lvSeen=S.lvSeen||level().lvl;
 /* the calendar panel is off by default outside Plan (laptop was too crowded); turned off once for older saves */
 if(!S.railV2){S.railOn=false;S.railV2=1}
 S.rec=S.rec||{mob:{}};
 /* workouts placed at the training time or the next free gap, with stable ids so done/skip sticks */
 if(!S.liftV2){S.lift.at=S.lift.at||{};syncLift();S.liftV2=1}}
