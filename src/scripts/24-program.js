/* Paste a program: type or paste a coach's plan as text and turn it into workouts (names matched to the library) */
let PGM=null;
const pgNorm=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/(\w{3,})s\b/g,'$1').replace(/\b(the|a|an|with|of)\b/g,' ').replace(/\s+/g,' ').trim();
function pgMatch(q){const n=pgNorm(q);if(!n)return null;let best=null,bs=0;LIB.forEach(e=>{const m=pgNorm(e.n);let s=0;if(m===n)s=1;else if(m.includes(n)||n.includes(m))s=.8;else{const a=new Set(m.split(' ')),b=n.split(' ');s=b.filter(w=>a.has(w)).length/Math.max(a.size,b.length)}if(s>bs){bs=s;best=e}});return bs>=.5?best:null}
function pgParse(txt){const W=[],miss=[];let cur=null;
 txt.split(/\r?\n/).map(l=>l.replace(/^\s*[-*•\d.)]+\s+(?=\D)/,'').trim()).filter(Boolean).forEach(l=>{const m=l.match(/^(.*?)[\s:,\-–]*(\d{1,2})\s*(?:x|×|\*|sets? of)\s*(\d{1,3}(?:\s*[-–]\s*\d{1,3})?)/i);
  if(!m){cur={name:l.replace(/[:\-–]+$/,'').slice(0,40),ex:[]};W.push(cur);return}
  if(!cur){cur={name:'My program',ex:[]};W.push(cur)}
  const e=pgMatch(m[1]);if(e&&!cur.ex.some(x=>x.id===e.id))cur.ex.push({id:e.id,s:Math.min(8,+m[2]),r:m[3].replace(/\s/g,'').replace('–','-')});else if(!e)miss.push(m[1].trim()||l)});
 return{W:W.filter(w=>w.ex.length),miss}}
function pgModal(){const P=PGM;openModal(`<h2>Paste a program<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>
 <p class="mut" style="margin-bottom:10px">Type or paste your coach's plan. A line with no sets is a workout name; a line like <b>Bench press 4x6-8</b> is an exercise.</p>
 <textarea class="inp" id="pg-t" rows="8" style="width:100%;min-height:150px" placeholder="Push day&#10;Bench press 4x6&#10;Overhead press 3x8&#10;Triceps pushdown 3x12" aria-label="Program text">${esc(P?P.txt:'')}</textarea>
 ${P&&P.res?`<div class="pgres"><p><b>${P.res.W.length}</b> workout${P.res.W.length===1?'':'s'} found: ${P.res.W.map(w=>esc(w.name)+' ('+w.ex.length+')').join(', ')||'none yet'}.</p>${P.res.miss.length?`<p class="mut">Not in the library, so left out: ${P.res.miss.map(esc).join(', ')}. You can add them by hand afterwards.</p>`:''}<p class="mut">Weights are not imported: your last numbers fill in as you train.</p></div>`:''}
 <div class="acts"><button class="btn" data-a="pgread">Check it</button>${P&&P.res&&P.res.W.length?'<button class="btn pri" data-a="pgsave">Save workouts</button>':''}</div>`)}
Object.assign(ACT,{pgopen(){PGM={txt:'',res:null};pgModal()},
 pgread(){const t=($('#pg-t')||{}).value||'';PGM={txt:t,res:pgParse(t)};pgModal()},
 pgsave(){const r=PGM&&PGM.res;if(!r||!r.W.length)return;r.W.forEach(w=>{S.lift.tpl['p'+uid().slice(0,4)]={name:w.name,ex:w.ex}});save();closeModal();update(0,1);toast(`<b>${r.W.length} workout${r.W.length===1?'':'s'} saved</b><span>Find ${r.W.length===1?'it':'them'} under Your workouts</span>`,'move')}});
