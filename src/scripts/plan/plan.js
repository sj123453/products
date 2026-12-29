/* Plan: top three, goals board (Monday-style), weekly review. Calendar page. */
const planSeg=()=>'';
const ST={ns:['Not started','ns'],track:['On track','track'],risk:['At risk','risk'],done:['Done','done']};
const STK=['ns','track','risk','done'];

PAGES.plan=()=>{const gs=S.goals;
 return `${pageHead('plan','Goals','What you are working towards, in every pillar.','<button class="btn pri p-plan" data-a="gnew">'+ico('plus',16)+'New goal</button>','flag')}
 <section class="card focus"><h2>Goals<small>${gs.length} total</small></h2><div class="board"><div class="gh grow" style="background:none;border:0;min-height:0;padding:0 12px 6px 16px"><span>Goal</span><span>Status</span><span>Progress</span><span>Due</span><span></span></div>
   ${PK.map(p=>{const a=gs.filter(g=>g.p===p);return a.length?`<div class="grp p-${p}"><h3>${PL[p].n}</h3>${a.map(g=>`<div class="grow p-${g.p}"><b>${esc(g.t)}</b><button class="pill st-${ST[g.st][1]}" data-a="gst" data-id="${g.id}" aria-label="Status: ${ST[g.st][0]}. Tap to change">${ST[g.st][0]}</button><button class="gp" data-a="gprog" data-id="${g.id}" aria-label="${g.prog} percent. Tap to add 10 percent">${bar(g.prog/100)}<small class="num">${g.prog}%</small></button><span class="gd">${esc(g.due)}</span><button class="ib" data-a="gedit" data-id="${g.id}" aria-label="Edit ${esc(g.t)}" style="border:0;background:none">${ico('edit',17)}</button></div>`).join('')}</div>`:''}).join('')}</div></section>
 <div class="mt">${premCard()}</div>`};

PAGES.calendar=()=>`${pageHead('plan','Calendar',S.calView==='month'?'The month at a glance: what you kept and when you train.':'Your week in one place. Tap a slot to add something.',`<div class="seg" role="group" aria-label="View">${[['week','Week'],['month','Month']].map(([k,n])=>`<button class="${(S.calView||'week')===k?'on':''}" data-a="calv" data-k="${k}" aria-pressed="${(S.calView||'week')===k}">${n}</button>`).join('')}</div><button class="btn p-plan" data-a="wbopen">${ico('cal',16)}Plan my week</button><button class="btn pri p-plan" data-a="evnew">${ico('plus',16)}New event</button>`,'cal')}${replanNote()}${missHTML()}${S.calView==='month'?monthHTML():weekHTML()+dayHTML()}`;

const goalForm=g=>`<form data-f="goal" data-id="${g?g.id:''}"><div class="fld"><label for="g-t">Goal</label><input class="inp" id="g-t" name="t" required value="${esc(g?g.t:'')}" placeholder="e.g. Run a half marathon"></div>
 <div class="frow"><div class="fld"><label for="g-p">Pillar</label><select class="inp" id="g-p" name="p">${PK.map(k=>`<option value="${k}" ${g&&g.p===k?'selected':''}>${PL[k].n}</option>`).join('')}</select></div><div class="fld"><label for="g-d">Due</label><input class="inp" id="g-d" name="due" value="${esc(g?g.due:'')}" placeholder="e.g. 30 Jun"></div></div>
 <div class="frow"><div class="fld"><label for="g-s">Status</label><select class="inp" id="g-s" name="st">${STK.map(k=>`<option value="${k}" ${g&&g.st===k?'selected':''}>${ST[k][0]}</option>`).join('')}</select></div><div class="fld"><label for="g-r">Progress (%)</label><input class="inp" id="g-r" name="prog" type="number" min="0" max="100" value="${g?g.prog:0}"></div></div>
 <div class="acts">${g?`<button type="button" class="btn ghost" data-a="gdel" data-id="${g.id}">${ico('trash',17)}Delete</button>`:''}<button class="btn pri p-plan" type="submit">Save</button></div></form>`;

Object.assign(ACT,{
 pri(d,t){const x=S.d.pri[+d.i];x.d=!x.d;update(t)},
 prinew(){openModal(`<h2>Top three<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2><form data-f="pri">${S.d.pri.map((x,i)=>`<div class="fld"><label for="p${i}">Priority ${i+1}</label><input class="inp" id="p${i}" name="p${i}" value="${esc(x.t)}" required></div>`).join('')}<div class="acts"><button class="btn pri p-plan" type="submit">Save</button></div></form>`)},
 gst(d,t){const g=S.goals.find(x=>x.id===d.id);g.st=STK[(STK.indexOf(g.st)+1)%4];if(g.st==='done')g.prog=100;save();paint()},
 gprog(d,t){const g=S.goals.find(x=>x.id===d.id);g.prog=Math.min(100,g.prog+10);if(g.prog===100)g.st='done';else if(g.st==='ns')g.st='track';S.d.bumped=true;update(t)},
 gnew(){openModal(`<h2>New goal<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>${goalForm()}`)},
 gedit(d){openModal(`<h2>Edit goal<button class="ib" data-a="mclose" aria-label="Close">${ico('x',18)}</button></h2>${goalForm(S.goals.find(x=>x.id===d.id))}`)},
 gdel(d){S.goals=S.goals.filter(x=>x.id!==d.id);closeModal();update()}
});
Object.assign(FORM,{
 goal(f,d){const v=Object.fromEntries(new FormData(f)),o={t:v.t.trim(),p:v.p,due:v.due.trim()||'Ongoing',st:v.st,prog:clamp(+v.prog||0,0,100)};if(o.st==='done')o.prog=100;
  if(d.id)Object.assign(S.goals.find(x=>x.id===d.id),o);else S.goals.push(Object.assign({id:uid()},o));closeModal();update()},
 pri(f){const v=Object.fromEntries(new FormData(f));S.d.pri.forEach((x,i)=>{x.t=v['p'+i].trim()||x.t});closeModal();update()}
});
