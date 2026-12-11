/* Your data: backup, CSV export of every set, and CSV import from Strong or Hevy. All on this device. */
async function saveFile(name,text,mime){let d=null;try{d=window.claude&&claude.use?await claude.use('downloads'):null}catch(e){}
 if(d&&d.save){try{await d.save({filename:name,data:text});return true}catch(e){}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;document.body.appendChild(a);a.click();a.remove();return true}
const csvEsc=v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
function csvParse(t){const R=[];let r=[],c='',q=false;t=t.replace(/^﻿/,'');const l1=t.split(/\r?\n/)[0]||'',D=(l1.match(/;/g)||[]).length>(l1.match(/,/g)||[]).length?';':',';
 for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
  else if(ch==='"')q=true;else if(ch===D){r.push(c);c=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(c);c='';if(r.some(x=>x!==''))R.push(r);r=[]}else c+=ch}
 r.push(c);if(r.some(x=>x!==''))R.push(r);return R}
const exCSV=()=>{const u=S.lift.unit,L=['Date,Workout Name,Duration (min),Exercise Name,Set Order,Weight ('+u+'),Reps'];
 S.lift.sessions.slice().sort((a,b)=>a.date<b.date?-1:1).forEach(s=>s.ex.forEach(e=>(e.sets||[]).forEach((x,i)=>{const n=(EXI[e.id]||{n:e.id}).n;L.push([s.date,s.name,s.dur||'',n,i+1,dw(x.w||0),x.r||0].map(csvEsc).join(','))})));return L.join('\n')};
const nrm=n=>String(n||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().replace(/s$/,'');
const guessM=n=>{n=n.toLowerCase();return /calf/.test(n)?'calves':/glute|hip thrust|bridge/.test(n)?'glutes':/hamstring|leg curl|romanian|rdl|good morning/.test(n)?'hamstrings':/squat|leg press|lunge|leg ext|split/.test(n)?'quads':/tricep|pushdown|skull|dip|close.?grip/.test(n)?'triceps':/curl|bicep|hammer/.test(n)?'biceps':/shoulder|overhead|ohp|lateral|military|face pull|rear delt|arnold/.test(n)?'shoulders':/bench|chest|fly|push.?up|pec/.test(n)?'chest':/row|pull|lat |deadlift|shrug|back|chin/.test(n)?'back':'core'};
function exFor(name){const k=nrm(name);let e=LIB.find(x=>nrm(x.n)===k)||LIB.find(x=>{const a=nrm(x.n);return a&&(k.includes(a)||a.includes(k))&&Math.min(a.length,k.length)>=5});if(e)return e.id;
 const id='x_'+k.replace(/ /g,'_').slice(0,30);if(!EXI[id]){const o={id,n:String(name).replace(/\s*\(.*?\)\s*/g,' ').trim(),m:guessM(name),s:[],eq:'other',t:'w',r:'8-12',cue:'Imported from your CSV.'};(S.lift.cx=S.lift.cx||[]).push(o);LIB.push(o);EXI[id]=o}return id}
function regCx(){(S.lift.cx||[]).forEach(o=>{if(!EXI[o.id]){LIB.push(o);EXI[o.id]=o}})}
/* Hevy writes dates like "29 Aug 2023, 18:40", which not every browser reads */
const hvTs=d=>{const m=String(d).match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4}),?\s*(\d{1,2}):(\d{2})/);if(!m)return 0;const mo='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m[2].toLowerCase());return mo<0?0:new Date(+m[3],mo,+m[1],+m[4],+m[5]).getTime()};
let IMPSETS=0,IMPNEW=0;
function importCSV(text){const R=csvParse(text);if(R.length<2)throw 0;const H=R[0].map(h=>h.trim().toLowerCase()),ix=(...n)=>H.findIndex(h=>n.includes(h)),
 cD=ix('date','start_time','start time'),cW=ix('workout name','title','workout'),cE=ix('exercise name','exercise_title','exercise'),cS=ix('set order','set_index','set'),cK=ix('weight','weight (kg)','weight_kg','weight (lb)','weight (lbs)'),cR=ix('reps'),cT=ix('duration','duration (min)'),cEnd=ix('end_time','end time'),cSt=ix('set_type','set type');
 if(cD<0||cE<0||cR<0)throw 0;
 const kgCol=/kg/.test(H[cK]||'')||(cK<0),lbCol=/lb/.test(H[cK]||''),toKg=v=>{v=+v||0;return lbCol||(!kgCol&&S.lift.unit==='lb')?Math.round(v/2.2046*10)/10:v};
 const G={};R.slice(1).forEach(r=>{const ds=String(r[cD]||'').trim();if(!ds)return;const ts=Date.parse(ds.replace(' ','T'))||Date.parse(ds)||hvTs(ds);if(!ts)return;const date=iso(new Date(ts)),nm=(r[cW]||'Workout').trim()||'Workout',key=date+'|'+nm,so=String(r[cS]||'').toUpperCase();if(so==='W'||(cSt>=0&&/warm/i.test(r[cSt]||'')))return;
  const w=toKg(r[cK]),rp=+r[cR]||0;if(!rp&&!w)return;const g=G[key]=G[key]||{date,name:nm,ts,min:0,ex:{},ord:[]};if(cT>=0){const m=String(r[cT]||'').match(/(\d+)\s*h/),mm=String(r[cT]||'').match(/(\d+)\s*m/);const v=m||mm?(m?+m[1]*60:0)+(mm?+mm[1]:0):+r[cT]||0;if(v)g.min=v}else if(cEnd>=0&&!g.min){const e=Date.parse(String(r[cEnd]||'').replace(' ','T'))||hvTs(String(r[cEnd]||''));if(e&&e>ts)g.min=Math.round((e-ts)/60000)}
  const id=exFor(r[cE]);if(!g.ex[id]){g.ex[id]=[];g.ord.push(id)}g.ex[id].push({w,r:rp,done:1})});
 if(S.sample){const keep=S.lift.tpl,wk=S.lift.week;S=defaults(false);S.set.name='You';S.lift.tpl=keep;S.lift.week=wk;syncLift();ensureState()}
 const nx0=(S.lift.cx||[]).length;let n=0;IMPSETS=0;Object.values(G).forEach(g=>{if(S.lift.sessions.some(s=>s.date===g.date&&s.name===g.name))return;const ex=g.ord.map(id=>({id,sets:g.ex[id]})),vol=ex.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+x.w*x.r,0),0);
  S.lift.sessions.push({id:uid(),date:g.date,at:g.ts,name:g.name,tpl:null,dur:g.min||Math.max(20,ex.reduce((a,e)=>a+e.sets.length,0)*3),ex,vol:Math.round(vol),prs:[],imp:1});n++;IMPSETS+=ex.reduce((a,e)=>a+e.sets.length,0)});IMPNEW=(S.lift.cx||[]).length-nx0;
 S.lift.sessions.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.at||0)-(b.at||0));save();return n}
Object.assign(ACT,{
 export(){saveFile('pentad-backup-'+todayStr()+'.json',JSON.stringify(S,null,1),'application/json').then(()=>{S.set.bk=todayStr();save();toast('<b>Backup exported</b><span>Keep the file somewhere safe</span>')})},
 excsv(){if(!S.lift.sessions.length){toast('<b>No workouts to export yet</b>','move');return}saveFile('pentad-sets-'+todayStr()+'.csv',exCSV(),'text/csv').then(()=>toast('<b>Spreadsheet exported</b><span>Every set, one per row</span>','move'))}
});
document.addEventListener('change',e=>{if(e.target.id!=='impc'||!e.target.files[0])return;const f=e.target.files[0],r=new FileReader();r.onload=()=>{try{const n=importCSV(r.result);paint();toast(`<b>${n} workout${n===1?'':'s'} imported</b><span>${n?IMPSETS+' working sets'+(IMPNEW?', '+IMPNEW+' new exercise'+(IMPNEW===1?'':'s')+' added':'')+'. Warm-ups skipped. Records updated.':'Nothing new in that file'}</span>`,'move')}catch(x){toast('<b>That does not look like a Strong or Hevy export</b><span>It needs Date, Exercise, Weight and Reps columns</span>')}e.target.value=''};r.readAsText(f)});
