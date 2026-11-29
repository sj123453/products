/* Fuel: calories, macros, meals, water */
const MEALS=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snacks','Snacks']];
const defMeal=()=>{const h=new Date().getHours();return h<11?'breakfast':h<15?'lunch':h<21?'dinner':'snacks'};
const macroRow=(n,v,g,c)=>`<div class="r"><span>${n}</span>${bar(v/g,c)}<em class="num">${Math.round(v)} / ${g} g</em></div>`;

PAGES.fuel=()=>{const t=fuelTot(),left=S.set.kcal-t.k,pl=Math.max(0,S.set.p-t.p);
 return `${pageHead('fuel','Fuel','Food and water, kept simple.',railBtn())}
 <section class="card neon"><i class="mean top"></i><div class="fuelh"><div class="ring">${ringSvg(t.k/S.set.kcal,160,14)}<div class="rt"><b class="num">${Math.max(0,left).toLocaleString()}</b><small>kcal left</small></div></div>
  <div class="mac">${macroRow('Protein',t.p,S.set.p,'var(--move)')}${macroRow('Carbs',t.c,S.set.c,'var(--fuel)')}${macroRow('Fat',t.f,S.set.f,'var(--rest)')}<p class="mut num" style="font-size:13px">${t.k.toLocaleString()} of ${S.set.kcal.toLocaleString()} kcal eaten</p></div></div></section>
 <div class="grid g21 mt"><div class="stack">
  <section class="card"><h2>Today’s meals<button class="btn sm pri" data-a="mealnew">${ico('plus',16)}Add food</button></h2>
   <div class="qa">${FOODQ.map((f,i)=>`<button class="chip" data-a="qadd" data-i="${i}">+ ${f[0]} · ${f[1]}</button>`).join('')}</div>
   ${MEALS.map(([k,n])=>{const it=S.d.meals[k];return `<div class="meal"><h3>${n}<small class="num">${it.reduce((a,x)=>a+x.k,0)} kcal</small></h3>${it.length?it.map(x=>`<div class="it"><span>${esc(x.n)}</span><small class="num">${x.k} kcal · ${x.p} g P</small><button class="ib" style="width:44px;height:44px;border:0;background:none" data-a="fdel" data-m="${k}" data-id="${x.id}" aria-label="Remove ${esc(x.n)}">${ico('x',16)}</button></div>`).join(''):'<div class="it dim"><span>Nothing logged yet</span></div>'}</div>`}).join('')}</section>
 </div><div class="stack">
  <section class="card"><h2>Water<small class="num">${S.d.water} / ${S.set.water} glasses</small></h2><div class="drops">${[...Array(S.set.water)].map((_,i)=>`<button class="drop ${i<S.d.water?'on':''}" data-a="water" data-n="${i+1}" aria-label="${i+1} glasses" aria-pressed="${i<S.d.water}">${ico('drop',18)}</button>`).join('')}</div></section>
  <section class="card p-fuel"><h2>Next best bite</h2>${pl>0?`<p class="mut" style="margin-bottom:12px">${pl} g of protein left today. Greek yoghurt plus a shake gives about 45 g.</p><button class="btn sm pri" data-a="combo">${ico('plus',16)}Add both</button>`:`<p class="mut">Protein goal reached. Keep the rest of the day light and steady.</p>`}</section>
 </div></div>`};

const addFood=(m,x)=>{S.d.meals[m].push({id:uid(),n:x[0],k:x[1],p:x[2],c:x[3],f:x[4]})};
Object.assign(ACT,{
 water(d,t){const n=+d.n;S.d.water=S.d.water===n?n-1:n;update(t)},
 qadd(d,t){const x=FOODQ[+d.i];addFood(defMeal(),x);update(t);toast(`<b>Added</b><span>${esc(x[0])}</span>`,'fuel')},
 combo(d,t){addFood('snacks',FOODQ[3]);addFood('snacks',FOODQ[0]);update(t)},
 fdel(d){S.d.meals[d.m]=S.d.meals[d.m].filter(x=>x.id!==d.id);update()},
 mealnew(){openModal(`<h2>Add food<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="meal"><div class="frow"><div class="fld"><label for="m-m">Meal</label><select class="inp" id="m-m" name="m">${MEALS.map(([k,n])=>`<option value="${k}" ${k===defMeal()?'selected':''}>${n}</option>`).join('')}</select></div><div class="fld"><label for="m-n">Food</label><input class="inp" id="m-n" name="n" required placeholder="e.g. Chicken wrap"></div></div><div class="frow f4"><div class="fld"><label for="m-k">kcal</label><input class="inp" id="m-k" name="k" type="number" min="0" required value="400"></div><div class="fld"><label for="m-p">Protein g</label><input class="inp" id="m-p" name="p" type="number" min="0" value="25"></div><div class="fld"><label for="m-c">Carbs g</label><input class="inp" id="m-c" name="c" type="number" min="0" value="40"></div><div class="fld"><label for="m-f">Fat g</label><input class="inp" id="m-f" name="f" type="number" min="0" value="12"></div></div><div class="acts"><button class="btn pri p-fuel" type="submit">Add</button></div></form>`)}
});
Object.assign(FORM,{meal(f){const v=Object.fromEntries(new FormData(f));addFood(v.m,[v.n.trim(),+v.k||0,+v.p||0,+v.c||0,+v.f||0]);closeModal();update()}});
