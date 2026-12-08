/* Fuel: Home, Food log (smart log), Protein, Diet, Kitchen (recipes, week plan, shopping list) */
const MEALS=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snacks','Snacks']];
const defMeal=()=>{const h=new Date().getHours();return h<11?'breakfast':h<15?'lunch':h<21?'dinner':'snacks'};
const macroRow=(n,v,g,c)=>`<div class="r"><span>${n}</span>${bar(v/g,c)}<em class="num">${Math.round(v)} / ${g} g</em></div>`;
const MC={p:'var(--c)',c:'color-mix(in srgb,var(--c) 55%,var(--card))',f:'var(--dim)'};
const addFood=(m,x)=>{S.d.meals[m].push({id:uid(),n:x[0],k:x[1],p:x[2],c:x[3],f:x[4]})};
const mealsCard=(title,link)=>`<section class="card"><h2>${title}<button class="btn sm pri" data-a="mealnew">${ico('plus',16)}Add food</button></h2>
   ${MEALS.map(([k,n])=>{const it=S.d.meals[k];return `<div class="meal"><h3>${n}<small class="num">${it.reduce((a,x)=>a+x.k,0)} kcal</small></h3>${it.length?it.map(x=>`<div class="it"><span>${esc(x.n)}</span><small class="num">${x.k} kcal · ${x.p} g P</small><button class="ib" style="width:44px;height:44px;border:0;background:none" data-a="fdel" data-m="${k}" data-id="${x.id}" aria-label="Remove ${esc(x.n)}">${ico('x',16)}</button></div>`).join(''):'<div class="it dim"><span>Nothing logged yet</span></div>'}</div>`}).join('')}</section>`;

/* ---------- Home ---------- */
PAGES.fuel=()=>{const t=fuelTot(),left=S.set.kcal-t.k,pl=Math.max(0,S.set.p-t.p);
 return `${pageHead('fuel','Fuel','Food and water, kept simple.',railBtn())}
 <section class="card focus"><div class="fuelh"><div class="ring">${ringSvg(t.k/S.set.kcal,160,14)}<div class="rt"><b class="num">${Math.max(0,left).toLocaleString()}</b><small>kcal left</small></div></div>
  <div class="mac">${macroRow('Protein',t.p,S.set.p,MC.p)}${macroRow('Carbs',t.c,S.set.c,MC.c)}${macroRow('Fat',t.f,S.set.f,MC.f)}<p class="mut num" style="font-size:13px">${t.k.toLocaleString()} of ${S.set.kcal.toLocaleString()} kcal eaten</p></div></div></section>
 <div class="grid g2 mt"><div class="stack">
  <section class="card"><h2>Log a meal<a class="lk" href="#/log">Open food log</a></h2><div class="qa">${FOODQ.map((f,i)=>`<button class="chip" data-a="qadd" data-i="${i}">+ ${f[0]} · ${f[1]}</button>`).join('')}</div><p class="hint" style="margin-top:12px">${mealCount()} of 4 meals logged today. The food log understands “2 eggs” or “1 cup of rice”.</p></section>
  <section class="card p-fuel"><h2>Next best bite</h2>${pl>0?`<p class="mut" style="margin-bottom:12px">${pl} g of protein left today. Greek yoghurt plus a shake gives about 45 g.</p><button class="btn sm pri" data-a="combo">${ico('plus',16)}Add both</button>`:`<p class="mut">Protein goal reached. Keep the rest of the day light and steady.</p>`}</section></div>
 <div class="stack"><section class="card"><h2>Water<small class="num">${S.d.water} / ${S.set.water} glasses</small></h2><div class="drops">${[...Array(S.set.water)].map((_,i)=>`<button class="drop ${i<S.d.water?'on':''}" data-a="water" data-n="${i+1}" aria-label="${i+1} glasses" aria-pressed="${i<S.d.water}">${ico('drop',18)}</button>`).join('')}</div></section>
  <section class="card"><h2>Today so far<a class="lk" href="#/log">Details</a></h2>${MEALS.map(([k,n])=>{const it=S.d.meals[k],kc=it.reduce((a,x)=>a+x.k,0);return `<div class="rs"><div><b>${n}</b><small>${it.length?it.map(x=>esc(x.n)).join(', '):'Nothing logged'}</small></div><span class="num">${kc?kc+' kcal':''}</span></div>`}).join('')}</section></div></div>`};

/* ---------- smart log: type a food, say roughly how much (ported from Areviax) ---------- */
const SL={q:'',f:null,amt:'',meal:null};
const AMW={palm:85,palms:85,fist:150,fists:150,handful:50,handfuls:50,cup:150,cups:150,thumb:15,tbsp:15,tablespoon:15,tablespoons:15,tsp:5,teaspoon:5,teaspoons:5,slice:30,slices:30,scoop:30,scoops:30,bowl:250,bowls:250,plate:300,plates:300,mug:250,mugs:250,glass:250,glasses:250,can:330,cans:330,bottle:500,bottles:500,shot:25,shots:25,pint:568,pints:568,rasher:15,rashers:15,egg:50,eggs:50,piece:30,pieces:30,portion:120,portions:120,small:100,medium:150,large:200,pack:50,packs:50,packet:50,packets:50};
const FRW={whole:1,half:.5,quarter:.25,'three quarters':.75,third:1/3,'two thirds':2/3},FRA={whole:'whole',wholes:'whole',half:'half',halves:'half',quarter:'quarter',quarters:'quarter','three quarters':'three quarters','three quarter':'three quarters',third:'third',thirds:'third','two thirds':'two thirds','two third':'two thirds'},CNW={one:1,two:2,three:3,four:4,five:5,six:6};
const PALMU=['breast','thigh','fillet','steak','chop'],plu=u=>/[^aeiou]y$/i.test(u)?u.slice(0,-1)+'ies':u+'s';
function parseAmt(text,f){if(!text)return null;text=text.trim().toLowerCase();
 const sf=text.match(/^(\d+)\s*\/\s*(\d+)\b(.*)$/);if(sf&&+sf[2]>0){const r=sf[3].replace(/\b(a|an|of|the)\b/g,'').replace(/\s+/g,' ').trim();text=(+sf[1]/+sf[2])+(r?' '+r:'')}
 const bn=text.match(/^(\d+(?:\.\d+)?)$/);if(bn&&f&&f.unitGrams)return parseFloat(bn[1])*f.unitGrams;
 if(f&&f.unitGrams){const st=text.replace(/\b(a|an|of|the)\b/g,'').replace(/\s+/g,' ').trim(),core=f.name.toLowerCase().replace(/\s*\([^)]*\)\s*/g,'').trim();
  for(const c of [st.replace(f.unitName,'').trim(),st.replace(core,'').trim(),st]){const m=c.match(/^(?:(\d+(?:\.\d+)?)\s*|([a-z]+)\s+)?(whole|wholes|half|halves|quarters?|three quarters?|thirds?|two thirds?)$/);if(m){const n=m[1]?parseFloat(m[1]):(m[2]&&CNW[m[2]]!==undefined?CNW[m[2]]:1),k=FRA[m[3]];if(k!==undefined)return n*FRW[k]*f.unitGrams}}}
 let m=text.match(/^(\d+(?:\.\d+)?)\s*(g|grams?|ml)?$/);if(m)return parseFloat(m[1]);
 m=text.match(/^(\d+(?:\.\d+)?)?\s*([a-z ]+)$/);if(m){const n=m[1]?parseFloat(m[1]):1,w=m[2].trim().replace(/\s+/g,' ');if(f&&f.unitName&&(w===f.unitName||w===plu(f.unitName)))return n*f.unitGrams;if(AMW[w]!==undefined)return n*AMW[w]}
 return null}
function readAs(raw,f){const t=raw.trim().toLowerCase();if(f.unitGrams){const b=t.match(/^(\d+(?:\.\d+)?)$/);if(b){const n=+b[1];return n===1?'1 whole '+f.unitName:n+' '+plu(f.unitName)}if(/\b(whole|wholes|half|halves|quarters?|thirds?)\b/.test(t))return raw.trim()}
 return /^\d+(\.\d+)?$/.test(t)?t+(f.isLiquid?' ml':' g'):''}
function slFind(q){q=q.toLowerCase().trim();if(q.length<2)return[];const tk=q.split(/\s+/);return FOODS.map((f,i)=>({f,i,n:f.name.toLowerCase()})).filter(x=>tk.every(t=>x.n.includes(t))).sort((a,b)=>(b.n.startsWith(q)-a.n.startsWith(q))||a.n.length-b.n.length).slice(0,8)}
const fIdx=n=>FOODS.findIndex(f=>f.name===n);
function slQuick(f){const c=(l,s,v)=>`<button type="button" class="chip" data-a="slamt" data-v="${esc(v)}">${l}<small class="dim"> ${s}</small></button>`;
 if(f.unitName&&PALMU.includes(f.unitName))return c('Small','palm','palm')+c('1 '+f.unitName,f.unitGrams+' g','1')+c('2 '+plu(f.unitName),f.unitGrams*2+' g','2');
 if(f.unitName)return c('½ '+f.unitName,Math.round(f.unitGrams/2)+' g','half')+c('1 '+f.unitName,f.unitGrams+' g','1')+c('2 '+plu(f.unitName),f.unitGrams*2+' g','2');
 if(f.isSpoonable)return c('1 tsp','5 g','tsp')+c('1 tbsp','15 g','tbsp')+c('2 tbsp','30 g','2 tbsp');
 if(f.isLiquid)return c('Glass','250 ml','250ml')+c('Can','330 ml','330ml')+c('Bottle','500 ml','500ml');
 return c('Palm','85 g','palm')+c('Handful','50 g','handful')+c('Cup','150 g','cup')}
function slRes(){if(SL.q.trim().length>=2){const r=slFind(SL.q);return r.length?`<div class="slr">${r.map(x=>`<div class="slx"><button class="slf ${S.fu.fav.includes(x.f.name)?'on':''}" data-a="slfav" data-i="${x.i}" aria-label="${S.fu.fav.includes(x.f.name)?'Remove from favourites':'Favourite'} ${esc(x.f.name)}" aria-pressed="${S.fu.fav.includes(x.f.name)}">${S.fu.fav.includes(x.f.name)?'★':'☆'}</button><button class="slp" data-a="slpick" data-i="${x.i}"><span>${esc(x.f.name)}</span><small class="num">${x.f.cals} kcal · ${x.f.prot} g P / 100${x.f.isLiquid?' ml':' g'}</small></button></div>`).join('')}</div>`:'<p class="hint">No match. Try a simpler word, or use Add food below.</p>'}
 const fv=S.fu.fav.map(fIdx).filter(i=>i>=0),rc=S.fu.recent.map(fIdx).filter(i=>i>=0&&!fv.includes(i)).slice(0,6);
 return (fv.length?`<div class="sll"><small>Favourites</small><div class="qa">${fv.map(i=>`<button class="chip" data-a="slpick" data-i="${i}">★ ${esc(FOODS[i].name)}</button>`).join('')}</div></div>`:'')+(rc.length?`<div class="sll"><small>Recent</small><div class="qa">${rc.map(i=>`<button class="chip" data-a="slpick" data-i="${i}">${esc(FOODS[i].name)}</button>`).join('')}</div></div>`:'')+(!fv.length&&!rc.length?'<p class="hint">Start typing a food. Say how much in plain words: “2 eggs”, “1 cup”, “a handful”, or “200 g”.</p>':'')}
function slMacros(){const f=SL.f,g=parseAmt(SL.amt,f);if(g==null)return null;const r=g/100,x=v=>Math.round(v*r*10)/10;return{g,k:Math.round(f.cals*r),p:x(f.prot),c:x(f.carbs),f:x(f.fats)}}
function slPv(){const f=SL.f;if(!f)return'';if(!SL.amt)return `<p class="hint">How much? Tap one above or type it.</p>`;const m=slMacros();if(!m)return `<p class="hint">Didn’t catch that. Try a number and g, or a word like cup, handful, palm or slice.</p>`;
 const ra=readAs(SL.amt,f);return `<div class="slm"><div class="num"><b>~${Math.round(m.g)} ${f.isLiquid?'ml':'g'}</b>${ra?` <small class="dim">read as ${esc(ra)}</small>`:''}</div><div class="sln"><div><b class="num">${m.k}</b><small>kcal</small></div><div><b class="num">${m.p}</b><small>protein g</small></div><div><b class="num">${m.c}</b><small>carbs g</small></div><div><b class="num">${m.f}</b><small>fat g</small></div></div></div>
 <button class="btn pri" style="width:100%" data-a="sladd">${ico('plus',16)}Add to ${MEALS.find(x=>x[0]===(SL.meal||defMeal()))[1].toLowerCase()}</button>`}
function slSel(){const f=SL.f;if(!f)return'';const lb=f.unitName?'Just the number is fine: one '+f.unitName+' is about '+f.unitGrams+' g. “half” or “40 g” work too.':f.isSpoonable?'Type a weight (15 g) or tsp, tbsp.':f.isLiquid?'Type a volume (250 ml) or glass, mug, can, bottle.':'Type a weight (200 g) or cup, handful, palm, slice, bowl.';
 return `<div class="sls"><div class="slh"><b>${esc(f.name)}</b><button class="ib" style="width:36px;height:36px" data-a="slx" aria-label="Clear">${ico('x',16)}</button></div><div class="fld"><label for="slamt">How much?</label><input class="inp" id="slamt" autocomplete="off" placeholder="${f.unitName?'e.g. 2':'e.g. 200 g, 1 cup, 2 handfuls'}" value="${esc(SL.amt)}"></div><p class="hint">${lb}</p><div class="qa" id="slqa">${slQuick(f)}</div>
 <div class="chips" role="group" aria-label="Meal">${MEALS.map(([k,n])=>`<button class="chip n ${(SL.meal||defMeal())===k?'on':''}" data-a="slmeal" data-m="${k}" aria-pressed="${(SL.meal||defMeal())===k}">${n}</button>`).join('')}</div><div id="slpv">${slPv()}</div></div>`}
PAGES.log=()=>{const t=fuelTot(),left=S.set.kcal-t.k;
 return `${dayHead({k:'Fuel · Food log',big:`${Math.max(0,left).toLocaleString()} kcal left`,status:`${Math.round(t.p)} of ${S.set.p} g protein`,pct:Math.min(1,t.k/S.set.kcal),label:'Calories eaten today',cls:'p-fuel',nav:railBtn()})}
 <div class="grid g21"><div class="stack"><section class="card focus p-fuel"><h2>Smart log<small>Type a food, say how much</small></h2><div class="fld"><label for="slq" class="vh">Search foods</label><input class="inp" id="slq" type="search" autocomplete="off" placeholder="Search ${FOODS.length} foods" value="${esc(SL.q)}"></div><div id="slres">${slRes()}</div><div id="slsel">${slSel()}</div></section>
  ${mealsCard('Today’s meals')}</div>
 <div class="stack"><section class="card"><h2>Quick add</h2><div class="qa">${FOODQ.map((f,i)=>`<button class="chip" data-a="qadd" data-i="${i}">+ ${f[0]} · ${f[1]}</button>`).join('')}</div></section>
  <section class="card p-fuel"><h2>Today’s macros</h2><div class="mac">${macroRow('Protein',t.p,S.set.p,MC.p)}${macroRow('Carbs',t.c,S.set.c,MC.c)}${macroRow('Fat',t.f,S.set.f,MC.f)}</div></section></div></div>`};
document.addEventListener('input',e=>{const t=e.target;if(t.id==='slq'){SL.q=t.value;$('#slres').innerHTML=slRes()}else if(t.id==='slamt'){SL.amt=t.value;$('#slpv').innerHTML=slPv()}});

/* ---------- Protein ---------- */
const SHK=[['Whey protein, 1 scoop',120,24,3,1.5],['Semi-skimmed milk, 250 ml',125,8.5,12,4.5],['Banana',105,1,27,0],['Peanut butter, 1 tbsp',95,3.5,3,8],['Rolled oats, 40 g',150,5,27,3],['Greek yoghurt, 150 g',90,15,5,.5],['Frozen berries, 80 g',40,.5,9,.3],['Creatine, 5 g',0,0,0,0]];
const SHP={Classic:[0,1,2],Mass:[0,1,2,3,4],Light:[0,5,6]};
let SHON=new Set([0,1,2]);
const protHist=()=>Array.from({length:7},(_,i)=>{const d=addD(new Date(),i-6),k=iso(d),today=i===6;return{k,l:today?'Today':DAYS[dIdx(d)].slice(0,2),p:today?Math.round(fuelTot().p):Math.round((S.days[k]&&S.days[k].p)||0),today}});
const shkTot=()=>[...SHON].reduce((t,i)=>{const x=SHK[i];return{k:t.k+x[1],p:t.p+x[2],c:t.c+x[3],f:t.f+x[4]}},{k:0,p:0,c:0,f:0});
PAGES.protein=()=>{const t=fuelTot(),H=protHist(),mx=Math.max(S.set.p,...H.map(x=>x.p)),hit=H.filter(x=>x.p>=S.set.p).length,sh=shkTot(),per=Math.round(S.set.p/4);
 const top=FOODS.filter(f=>f.prot>=18&&f.cals<=260&&!f.isLiquid).sort((a,b)=>b.prot/b.cals-a.prot/a.cals).slice(0,6);
 return `${dayHead({k:'Fuel · Protein',big:`${Math.round(t.p)} of ${S.set.p} g`,status:t.p>=S.set.p?'Goal reached':`${Math.round(S.set.p-t.p)} g to go`,pct:Math.min(1,t.p/S.set.p),label:'Protein today',cls:'p-fuel',note:`${hit} of 7 days on target. Spread it out: about ${per} g a meal.`,nav:railBtn()})}
 <div class="grid g21"><div class="stack"><section class="card focus p-fuel"><h2>Last seven days<small>Goal ${S.set.p} g</small></h2><div class="bars" style="margin-top:22px"><i class="tg" style="--p:${S.set.p/mx}"><span>Goal</span></i>${H.map(x=>`<div class="b ${x.today?'hi':''}"><div class="pl"><em class="num">${x.p||''}</em><i style="height:${x.p/mx*100}%"></i></div><span class="lb num">${x.l}</span></div>`).join('')}</div></section>
  <section class="card p-fuel"><h2>Shake builder<small>Tap what goes in</small></h2><div class="chips" style="margin-bottom:12px">${Object.keys(SHP).map(k=>`<button class="chip n" data-a="shkp" data-k="${k}">${k}</button>`).join('')}</div>
   <div class="shk">${SHK.map((x,i)=>`<button class="chk p-fuel ${SHON.has(i)?'on':''}" data-a="shk" data-i="${i}" aria-pressed="${SHON.has(i)}"><span class="bx">${ico('check',16)}</span><span class="t">${x[0]}</span><small class="num dim">${x[2]} g P</small></button>`).join('')}</div>
   <div class="stats" style="margin:14px 0"><div class="stat"><b class="num">${Math.round(sh.p)}</b><small>protein g</small></div><div class="stat"><b class="num">${Math.round(sh.k)}</b><small>kcal</small></div><div class="stat"><b class="num">${Math.round(sh.c)}</b><small>carbs g</small></div></div>
   <button class="btn pri" data-a="shkadd" ${SHON.size?'':'disabled'}>${ico('plus',16)}Add shake to snacks</button></section></div>
 <div class="stack"><section class="card"><h2>By meal today</h2>${MEALS.map(([k,n])=>{const p=S.d.meals[k].reduce((a,x)=>a+x.p,0);return `<div class="rk"><div><b>${n}</b><small class="num">${Math.round(p)} g · aim for ${per} g</small></div>${bar(p/per,'var(--c)')}</div>`}).join('')}</section>
  <section class="card"><h2>Protein-rich foods<small>per 100 g</small></h2>${top.map(f=>`<div class="rs"><div><b>${esc(f.name)}</b><small class="num">${f.prot} g protein · ${f.cals} kcal</small></div><button class="btn sm" data-a="slgo" data-i="${FOODS.indexOf(f)}">Log</button></div>`).join('')}</section></div></div>`};
Object.assign(ACT,{
 shk(d){const i=+d.i;SHON.has(i)?SHON.delete(i):SHON.add(i);paint()},
 shkp(d){SHON=new Set(SHP[d.k]);paint()},
 shkadd(d,t){const s=shkTot();addFood('snacks',['Protein shake',Math.round(s.k),Math.round(s.p),Math.round(s.c),Math.round(s.f)]);update(t);toast(`<b>Shake added</b><span>${Math.round(s.p)} g protein</span>`,'fuel')},
 slgo(d){SL.f=FOODS[+d.i];SL.amt='';SL.q='';nav('log')}
});

/* ---------- Diet ---------- */
const GOALS={cut:['Cut','Lose fat slowly and keep your muscle',-.15],maintain:['Maintain','Stay where you are',0],bulk:['Lean bulk','Gain muscle with little fat',.1]};
const dietCalc=()=>{const g=S.fu.goal,m=S.fu.maint||S.set.kcal,k=Math.round(m*(1+GOALS[g][2])/10)*10,p=Math.round(S.lift.bw*(g==='cut'?2.2:2)),f=Math.round(k*.25/9),c=Math.max(0,Math.round((k-p*4-f*9)/4));return{k,p,c,f}};
PAGES.diet=()=>{const g=S.fu.goal,D=dietCalc(),B=S.lift.body||[],last=B[B.length-1],first=B[0],same=D.k===S.set.kcal&&D.p===S.set.p&&D.c===S.set.c&&D.f===S.set.f;
 return `${pageHead('fuel','Diet','Pick a goal and get daily targets.',railBtn())}
 <div class="grid g21"><div class="stack"><section class="card focus p-fuel"><h2>Your goal</h2><div class="opts">${Object.entries(GOALS).map(([k,v])=>`<button class="opt ${g===k?'on':''}" data-a="dgoal" data-k="${k}" aria-pressed="${g===k}"><b>${v[0]}</b><small>${v[1]}${v[2]?' · '+(v[2]>0?'+':'')+Math.round(v[2]*100)+'% calories':''}</small></button>`).join('')}</div>
  <form data-f="maint" style="margin-top:18px"><div class="fld"><label for="d-m">Calories you burn on a normal day (maintenance)</label><div style="display:flex;gap:8px"><input class="inp" id="d-m" name="m" type="number" min="1200" max="6000" step="10" value="${S.fu.maint||S.set.kcal}" inputmode="numeric"><button class="btn" type="submit">Update</button></div></div><p class="hint">Not sure? Eat at one level for two weeks while you weigh yourself. If your weight is flat, that is your maintenance.</p></form></section>
  <section class="card p-fuel"><h2>Suggested daily targets<small>${GOALS[g][0]}</small></h2><div class="stats"><div class="stat"><b class="num">${D.k.toLocaleString()}</b><small>kcal</small></div><div class="stat"><b class="num">${D.p}</b><small>protein g</small></div><div class="stat"><b class="num">${D.c}</b><small>carbs g</small></div><div class="stat"><b class="num">${D.f}</b><small>fat g</small></div></div><p class="hint" style="margin:14px 0">Protein is ${g==='cut'?'2.2':'2'} g for every kg you weigh. Fat is a quarter of your calories. Carbs fill the rest.</p><button class="btn pri" data-a="dapply" ${same?'disabled':''}>${same?'These are your targets':'Use these targets'}</button></section></div>
 <div class="stack"><section class="card"><h2>Your targets now</h2><div class="stats"><div class="stat"><b class="num">${S.set.kcal.toLocaleString()}</b><small>kcal</small></div><div class="stat"><b class="num">${S.set.p}</b><small>protein g</small></div><div class="stat"><b class="num">${S.set.c}</b><small>carbs g</small></div><div class="stat"><b class="num">${S.set.f}</b><small>fat g</small></div></div></section>
  <section class="card p-fuel"><h2>Bodyweight<button class="btn sm" data-a="bodyl">${ico('plus',16)}Log</button></h2>${last?`<div class="stats"><div class="stat"><b class="num">${fw(last.kg)}</b><small>latest</small></div>${B.length>1?`<div class="stat"><b class="num">${last.kg-first.kg>=0?'+':'-'}${dw(Math.abs(Math.round((last.kg-first.kg)*10)/10))}</b><small>${U()} over ${B.length} weeks</small></div>`:''}</div><p class="hint" style="margin-top:12px">${g==='cut'?'On a cut, about 0.25 to 0.5 kg a week down is steady.':g==='bulk'?'On a lean bulk, about 0.1 to 0.25 kg a week up is steady.':'Holding steady is the goal.'}</p>`:'<p class="mut">Log your weight each week and the trend shows here.</p>'}</section></div></div>`};
Object.assign(ACT,{dgoal(d){S.fu.goal=d.k;save();paint()},dapply(d,t){const D=dietCalc();Object.assign(S.set,{kcal:D.k,p:D.p,c:D.c,f:D.f});update(t);toast('<b>Targets updated</b><span>'+D.k+' kcal · '+D.p+' g protein</span>','fuel')}});
Object.assign(FORM,{maint(f){const v=+new FormData(f).get('m');if(v>=1200&&v<=6000){S.fu.maint=Math.round(v);save();paint()}}});

/* ---------- Kitchen: recipes, a week plan and a shopping list ---------- */
const RCP=[
 {id:'oats',n:'Overnight protein oats',t:'Breakfast',m:5,k:480,p:38,c:55,f:12,i:[['Rolled oats','Pantry'],['Greek yoghurt','Dairy'],['Whey protein','Pantry'],['Frozen berries','Fruit and veg']]},
 {id:'omelette',n:'Veggie omelette and toast',t:'Breakfast',m:10,k:420,p:30,c:28,f:20,i:[['Eggs, 12','Dairy'],['Spinach','Fruit and veg'],['Peppers','Fruit and veg'],['Wholemeal bread','Pantry']]},
 {id:'yog',n:'Greek yoghurt power bowl',t:'Breakfast',m:3,k:350,p:32,c:38,f:7,i:[['Greek yoghurt','Dairy'],['Granola','Pantry'],['Bananas','Fruit and veg']]},
 {id:'pbshake',n:'Banana peanut butter shake',t:'Snack',m:3,k:480,p:36,c:52,f:14,i:[['Bananas','Fruit and veg'],['Whey protein','Pantry'],['Peanut butter','Pantry'],['Milk','Dairy']]},
 {id:'cottage',n:'Cottage cheese and fruit',t:'Snack',m:2,k:220,p:24,c:22,f:3,i:[['Cottage cheese','Dairy'],['Berries','Fruit and veg']]},
 {id:'chickrice',n:'Chicken rice bowl',t:'Lunch',m:25,k:640,p:48,c:70,f:12,i:[['Chicken breast','Protein'],['Brown rice','Pantry'],['Broccoli','Fruit and veg'],['Soy sauce','Pantry']]},
 {id:'tuna',n:'Tuna pasta salad',t:'Lunch',m:15,k:560,p:42,c:64,f:14,i:[['Tuna, tinned','Protein'],['Pasta','Pantry'],['Sweetcorn','Pantry'],['Cherry tomatoes','Fruit and veg']]},
 {id:'wrap',n:'Chicken burrito wrap',t:'Lunch',m:15,k:590,p:44,c:60,f:16,i:[['Chicken breast','Protein'],['Tortilla wraps','Pantry'],['Black beans','Pantry'],['Salsa','Pantry']]},
 {id:'chilli',n:'Turkey chilli',t:'Dinner',m:40,k:520,p:44,c:48,f:14,i:[['Turkey mince','Protein'],['Kidney beans','Pantry'],['Chopped tomatoes','Pantry'],['Onion','Fruit and veg']]},
 {id:'salmon',n:'Salmon, potatoes and greens',t:'Dinner',m:30,k:640,p:42,c:48,f:30,i:[['Salmon fillets','Protein'],['New potatoes','Fruit and veg'],['Green beans','Fruit and veg']]},
 {id:'stir',n:'Beef stir fry with noodles',t:'Dinner',m:20,k:610,p:45,c:62,f:18,i:[['Lean beef strips','Protein'],['Egg noodles','Pantry'],['Stir fry vegetables','Fruit and veg'],['Soy sauce','Pantry']]},
 {id:'curry',n:'Lentil and spinach curry',t:'Dinner',m:35,k:520,p:26,c:70,f:12,i:[['Red lentils','Pantry'],['Spinach','Fruit and veg'],['Coconut milk','Pantry'],['Curry paste','Pantry']]},
 {id:'cod',n:'Baked cod, rice and peas',t:'Dinner',m:25,k:480,p:44,c:56,f:6,i:[['Cod fillets','Protein'],['Brown rice','Pantry'],['Peas','Fruit and veg']]},
 {id:'eggrice',n:'Egg fried rice',t:'Dinner',m:15,k:540,p:28,c:70,f:16,i:[['Eggs, 12','Dairy'],['Brown rice','Pantry'],['Peas','Fruit and veg'],['Soy sauce','Pantry']]}
];
const rcp=id=>RCP.find(r=>r.id===id);
const SLOTS=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner']],SHC=['Protein','Dairy','Fruit and veg','Pantry','Other'];
let KIT={t:'recipes'};
const planDay=d=>S.fu.plan[d]||{};
const dayTot=d=>Object.values(planDay(d)).map(rcp).filter(Boolean).reduce((t,r)=>({k:t.k+r.k,p:t.p+r.p}),{k:0,p:0});
function addShop(items){let n=0;items.forEach(([t,c])=>{if(!S.fu.shop.some(x=>x.t.toLowerCase()===t.toLowerCase())){S.fu.shop.push({id:uid(),t,c,d:false});n++}});return n}
const kitSeg=()=>`<div class="seg p-fuel" role="group" aria-label="Kitchen">${[['recipes','Recipes'],['plan','Week plan'],['list','Shopping list'+(S.fu.shop.filter(x=>!x.d).length?' · '+S.fu.shop.filter(x=>!x.d).length:'')]].map(([k,n])=>`<button class="${KIT.t===k?'on':''}" data-a="ktab" data-k="${k}" aria-pressed="${KIT.t===k}">${n}</button>`).join('')}</div>`;
function kRecipes(){return `<div class="grid g2">${RCP.map(r=>`<article class="card p-fuel rcp"><div class="rch"><b>${esc(r.n)}</b><span class="chip n">${r.t}</span></div><p class="mut num" style="font-size:13px;margin:6px 0 12px">${r.m} min · ${r.k} kcal · ${r.p} g protein · ${r.c} g carbs · ${r.f} g fat</p><p class="hint" style="margin:0 0 14px">${r.i.map(x=>esc(x[0])).join(', ')}</p><div class="phr"><button class="btn sm pri" data-a="rlog" data-id="${r.id}">${ico('plus',16)}Log</button><button class="btn sm" data-a="rplan" data-id="${r.id}">${ico('cal',16)}Plan</button><button class="btn sm" data-a="rshop" data-id="${r.id}">${ico('cart',16)}Shop</button></div></article>`).join('')}</div><p class="hint" style="margin-top:14px">Sample recipes with rounded numbers for one serving.</p>`}
function kPlan(){const td=dow();return `<div class="kwk">${DAYS.map((dn,d)=>{const pd=planDay(d),T=dayTot(d);return `<section class="card ${d===td?'focus p-fuel':''}"><h2>${DAYL[d]}<small class="num">${T.k?T.k+' kcal · '+T.p+' g P':''}</small></h2>${SLOTS.map(([k,n])=>{const r=rcp(pd[k]);return `<button class="kslot ${r?'on':''}" data-a="kslot" data-d="${d}" data-m="${k}"><small>${n}</small><b>${r?esc(r.n):'Add a meal'}</b></button>`}).join('')}</section>`}).join('')}</div><div class="phr" style="margin-top:16px"><button class="btn pri" data-a="kshopall">${ico('cart',16)}Add the week’s ingredients to my list</button><button class="btn ghost" data-a="kclear">Clear the week</button></div>`}
function kList(){const L=S.fu.shop,left=L.filter(x=>!x.d).length;return `<section class="card p-fuel"><h2>Shopping list<small class="num">${left} to buy</small></h2><form data-f="shop" class="shf"><input class="inp" name="t" required placeholder="Add an item" aria-label="Item"><select class="inp" name="c" aria-label="Aisle">${SHC.map(c=>`<option>${c}</option>`).join('')}</select><button class="btn pri" type="submit">${ico('plus',16)}Add</button></form>
 ${L.length?SHC.map(c=>{const a=L.filter(x=>x.c===c);return a.length?`<div class="meal"><h3>${c}</h3>${a.map(x=>`<button class="chk p-fuel ${x.d?'on':''}" data-a="shopt" data-id="${x.id}" aria-pressed="${x.d}"><span class="bx">${ico('check',16)}</span><span class="t" style="${x.d?'text-decoration:line-through;color:var(--dim)':''}">${esc(x.t)}</span></button>`).join('')}</div>`:''}).join(''):'<p class="mut" style="margin-top:12px">Your list is empty. Add items, or tap Shop on a recipe.</p>'}
 ${L.some(x=>x.d)?`<div class="phr" style="margin-top:14px"><button class="btn ghost" data-a="shopclr">Remove ticked items</button></div>`:''}</section>`}
PAGES.kitchen=()=>`${pageHead('fuel','Kitchen','Recipes, the week’s meals and your shopping list.',railBtn())}<div style="margin-bottom:20px">${kitSeg()}</div>${KIT.t==='recipes'?kRecipes():KIT.t==='plan'?kPlan():kList()}`;
Object.assign(ACT,{
 ktab(d){KIT.t=d.k;paint()},
 rlog(d,t){const r=rcp(d.id);addFood(r.t==='Snack'?'snacks':r.t.toLowerCase(),[r.n,r.k,r.p,r.c,r.f]);update(t);toast(`<b>Logged</b><span>${esc(r.n)}</span>`,'fuel')},
 rshop(d){const r=rcp(d.id),n=addShop(r.i);save();paint();toast(`<b>${n?n+' added to your list':'Already on your list'}</b><span>${esc(r.n)}</span>`,'fuel')},
 rplan(d){const r=rcp(d.id),m=r.t==='Snack'?'dinner':r.t.toLowerCase();openModal(`<h2>Plan ${esc(r.n)}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><p class="mut" style="margin-bottom:12px">Which day?</p><div class="opts">${DAYL.map((n,i)=>`<button class="opt" data-a="kset" data-d="${i}" data-m="${m}" data-id="${r.id}"><b>${n}</b><small>${esc(SLOTS.find(s=>s[0]===m)[1])}${planDay(i)[m]?' · replaces '+esc(rcp(planDay(i)[m]).n):''}</small></button>`).join('')}</div>`)},
 kslot(d){const cur=planDay(+d.d)[d.m];openModal(`<h2>${DAYL[+d.d]} ${d.m}<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><div class="opts">${RCP.filter(r=>d.m==='dinner'||r.t.toLowerCase()===d.m||r.t==='Snack').map(r=>`<button class="opt ${cur===r.id?'on':''}" data-a="kset" data-d="${d.d}" data-m="${d.m}" data-id="${r.id}"><b>${esc(r.n)}</b><small>${r.k} kcal · ${r.p} g protein</small></button>`).join('')}${cur?`<button class="opt" data-a="kset" data-d="${d.d}" data-m="${d.m}" data-id=""><b>Clear this slot</b></button>`:''}</div>`)},
 kset(d){const p=S.fu.plan[d.d]=S.fu.plan[d.d]||{};if(d.id)p[d.m]=d.id;else delete p[d.m];KIT.t='plan';save();closeModal();paint()},
 kshopall(){const ids=new Set();Object.values(S.fu.plan).forEach(p=>Object.values(p).forEach(i=>ids.add(i)));const n=addShop([...ids].map(rcp).filter(Boolean).flatMap(r=>r.i));KIT.t='list';save();paint();toast(`<b>${n?n+' items added':'Nothing new to add'}</b><span>Shopping list</span>`,'fuel')},
 kclear(){S.fu.plan={};save();paint()},
 shopt(d){const x=S.fu.shop.find(i=>i.id===d.id);x.d=!x.d;save();paint()},
 shopclr(){S.fu.shop=S.fu.shop.filter(x=>!x.d);save();paint()}
});
Object.assign(FORM,{shop(f){const v=Object.fromEntries(new FormData(f)),t=v.t.trim();if(t){addShop([[t,v.c]]);save();paint()}}});

/* ---------- shared actions ---------- */
Object.assign(ACT,{
 water(d,t){const n=+d.n;S.d.water=S.d.water===n?n-1:n;update(t)},
 qadd(d,t){const x=FOODQ[+d.i];addFood(defMeal(),x);update(t);toast(`<b>Added</b><span>${esc(x[0])}</span>`,'fuel')},
 combo(d,t){addFood('snacks',FOODQ[3]);addFood('snacks',FOODQ[0]);update(t)},
 fdel(d){S.d.meals[d.m]=S.d.meals[d.m].filter(x=>x.id!==d.id);update()},
 slpick(d){SL.f=FOODS[+d.i];SL.amt='';SL.q=SL.f.name;paint();const a=$('#slamt');a&&a.focus()},
 slx(){SL.f=null;SL.amt='';SL.q='';paint()},
 slamt(d){SL.amt=d.v;const a=$('#slamt');a&&(a.value=d.v);$('#slpv').innerHTML=slPv()},
 slmeal(d){SL.meal=d.m;$('#slsel').innerHTML=slSel();const a=$('#slamt');a&&a.focus()},
 slfav(d){const n=FOODS[+d.i].name,a=S.fu.fav,k=a.indexOf(n);k>=0?a.splice(k,1):a.push(n);save();$('#slres').innerHTML=slRes()},
 sladd(d,t){const m=slMacros();if(!m)return;const f=SL.f,r=S.fu.recent;S.fu.recent=[f.name,...r.filter(n=>n!==f.name)].slice(0,8);addFood(SL.meal||defMeal(),[f.name+' (~'+Math.round(m.g)+(f.isLiquid?' ml':' g')+')',m.k,m.p,m.c,m.f]);SL.f=null;SL.amt='';SL.q='';SL.meal=null;update(t);toast(`<b>Added</b><span>${esc(f.name)} · ${m.k} kcal</span>`,'fuel')},
 mealnew(){openModal(`<h2>Add food<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="meal"><div class="frow"><div class="fld"><label for="m-m">Meal</label><select class="inp" id="m-m" name="m">${MEALS.map(([k,n])=>`<option value="${k}" ${k===defMeal()?'selected':''}>${n}</option>`).join('')}</select></div><div class="fld"><label for="m-n">Food</label><input class="inp" id="m-n" name="n" required placeholder="e.g. Chicken wrap"></div></div><div class="frow f4"><div class="fld"><label for="m-k">kcal</label><input class="inp" id="m-k" name="k" type="number" min="0" required value="400"></div><div class="fld"><label for="m-p">Protein g</label><input class="inp" id="m-p" name="p" type="number" min="0" value="25"></div><div class="fld"><label for="m-c">Carbs g</label><input class="inp" id="m-c" name="c" type="number" min="0" value="40"></div><div class="fld"><label for="m-f">Fat g</label><input class="inp" id="m-f" name="f" type="number" min="0" value="12"></div></div><div class="acts"><button class="btn pri p-fuel" type="submit">Add</button></div></form>`)}
});
Object.assign(FORM,{meal(f){const v=Object.fromEntries(new FormData(f));addFood(v.m,[v.n.trim(),+v.k||0,+v.p||0,+v.c||0,+v.f||0]);closeModal();update()}});
