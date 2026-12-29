/* Auto re-plan: when something in your calendar changes (an event added, moved or removed, bedtime changed), any workout that now clashes is moved to the nearest free gap, or to a free day if the day is full. It tells you what it moved and why, and Undo puts it back. Moving a workout yourself is never undone by this. */
const rpOn=()=>S.set.autoplan!==false;
const rpOver=(d,s,l)=>S.events.filter(e=>e.day===d&&e.k!=='lift'&&e.start<s+l+5&&e.start+e.dur>s-5).pop();
function rpSlot(d,len,around,cap){const c=[];for(let s=360;s+len<=1305;s+=15)if(!rpOver(d,s,len))c.push({s,dist:Math.abs(s-around)});const by=(a,b)=>a.dist-b.dist,later=c.filter(x=>x.s>=around).sort(by)[0],earlier=c.filter(x=>x.s<around).sort(by)[0];return later&&later.dist<=cap?later:earlier&&earlier.dist<=cap?earlier:null}
const rpSig=()=>S.events.filter(e=>e.k!=='lift').map(e=>[e.day,e.start,e.dur].join(':')).sort().join('|');
function autoFit(){try{const sig=rpSig();if(S.lift.sig==null){S.lift.sig=sig;return}if(sig===S.lift.sig)return;S.lift.sig=sig;if(!rpOn())return;
 const prev={week:[...S.lift.week],at:{...(S.lift.at||{})}},moves=[],stuck=[],t=dow();
 S.events.filter(e=>e.k==='lift').sort((a,b)=>a.day-b.day).forEach(le=>{const d=le.day,k=S.lift.week[d];if(!k)return;if(d===t&&(trainedToday()||le.start+le.dur<nowMin()))return;const clash=rpOver(d,le.start,le.dur);if(!clash)return;
  const name=le.title,w=S.lift.week;let s=rpSlot(d,le.dur,le.start,240);
  if(s){S.lift.at=S.lift.at||{};S.lift.at[d]=s.s;moves.push({name,d,from:le.start,to:s.s,d2:d,why:clash.title});return}
  const free=[0,1,2,3,4,5,6].filter(x=>x!==d&&!w[x]).filter(x=>{const n=[x-1,x+1].filter(y=>y>=0&&y<7&&w[y]).length;return n<2}).sort((a,b)=>((a<t)*10+Math.abs(a-d))-((b<t)*10+Math.abs(b-d)));
  for(const x of free){const s2=rpSlot(x,le.dur,le.start,300);if(s2){w[x]=k;w[d]=null;S.lift.at=S.lift.at||{};delete S.lift.at[d];S.lift.at[x]=s2.s;moves.push({name,d,from:le.start,to:s2.s,d2:x,why:clash.title});return}}
  stuck.push({name,d,why:clash.title})});
 if(moves.length||stuck.length){if(moves.length){syncLift();S.lift.rp={date:todayStr(),prev,moves,stuck}}else S.lift.rp={date:todayStr(),prev:null,moves:[],stuck}}save()}catch(e){}}
const rpMsg=(L)=>[...L.moves.map(m=>m.d===m.d2?`Moved ${m.name} on ${DAYL[m.d]} from ${hm(m.from)} to ${hm(m.to)}, because ${m.why} is then.`:`Moved ${m.name} from ${DAYL[m.d]} to ${DAYL[m.d2]} at ${hm(m.to)}, because ${m.why} left no gap.`),...L.stuck.map(m=>`${m.name} on ${DAYL[m.d]} clashes with ${m.why} and there is no free gap this week.`)].join(' ');
function replanNote(){const L=S.lift.rp;if(!L||L.date!==todayStr()||S.lift.active)return '';return `<section class="card rpn p-move" role="status"><span class="hic">${ico('cal',22)}</span><span class="hmid"><b>Your plan was updated</b><small>${esc(rpMsg(L))}</small></span><span class="rpb">${L.prev?'<button class="btn sm" data-a="rpundo">Undo</button>':''}<button class="btn sm ghost" data-a="rpok">Got it</button></span></section>`}
Object.assign(ACT,{
 rpundo(){const L=S.lift.rp;if(!L||!L.prev)return;S.lift.week=L.prev.week;S.lift.at=L.prev.at;syncLift();S.lift.sig=rpSig();S.lift.rp=null;save();paint();toast('<b>Plan put back</b>','move')},
 rpok(){S.lift.rp=null;save();paint()},
 apt(){S.set.autoplan=!rpOn();save();paint()}});
