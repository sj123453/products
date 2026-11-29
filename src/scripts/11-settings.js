/* Settings */
PAGES.settings=()=>{const L=level();
 return `${head('user','Settings','Your profile and targets.')}
 <div class="grid g2"><div class="stack">
  <section class="card"><h2>You</h2><div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">${lauBadge(L.lvl)}<div><b>${L.rank}</b><div class="mut num" style="font-size:13px">${S.xp.toLocaleString()} XP · ${S.streak}-day streak · ${S.freezes} freezes</div></div></div>
   <form data-f="set"><div class="fld"><label for="s-n">Name</label><input class="inp" id="s-n" name="name" value="${esc(S.set.name)}" required></div>
   <div class="frow"><div class="fld"><label for="s-k">Calories (kcal)</label><input class="inp" id="s-k" name="kcal" type="number" min="1000" value="${S.set.kcal}"></div><div class="fld"><label for="s-p">Protein (g)</label><input class="inp" id="s-p" name="p" type="number" min="20" value="${S.set.p}"></div></div>
   <div class="frow"><div class="fld"><label for="s-s">Step goal</label><input class="inp" id="s-s" name="steps" type="number" min="1000" step="500" value="${S.set.steps}"></div><div class="fld"><label for="s-w">Water (glasses)</label><input class="inp" id="s-w" name="water" type="number" min="1" max="12" value="${S.set.water}"></div></div>
   <div class="acts"><button class="btn pri" type="submit">Save changes</button></div></form></section>
 </div><div class="stack">
  <section class="card"><h2>Appearance</h2><div class="seg" role="group" aria-label="Appearance">${[['light','Light'],['dark','Dark'],['auto','Auto']].map(([k,n])=>`<button class="${(S.skin||'light')===k?'on':''}" data-a="skin" data-k="${k}" aria-pressed="${(S.skin||'light')===k}">${n}</button>`).join('')}</div></section>
  <section class="card"><h2>Calendar panel</h2><div class="setl"><button class="swr" data-a="rail" aria-pressed="${S.railOn}"><span><b>Show the calendar on every page</b><div class="mut" style="font-size:13px">Always on in Plan. Optional in Move, Fuel, Rest, Mind and Coach.</div></span><i class="sw ${S.railOn?'on':''}"></i></button></div></section>
  <section class="card"><h2>Your data</h2><p class="mut" style="margin-bottom:12px">This is a preview with sample data. Everything is saved on this device only. Accounts and sync come with the backend.</p><button class="btn" data-a="reset">Reset sample data</button></section>
 </div></div>`};
Object.assign(ACT,{skin(d){S.skin=d.k;save();applySkin();paint()},reset(){openModal(`<h2>Reset sample data?</h2><p class="mut" style="margin-bottom:16px">Your logs, goals and events go back to the starting sample.</p><div class="acts"><button class="btn" data-a="mclose">Cancel</button><button class="btn pri" data-a="reset2">Reset</button></div>`)},reset2(){Store.clear();location.hash='#/home';location.reload()}});
Object.assign(FORM,{set(f){const v=Object.fromEntries(new FormData(f));Object.assign(S.set,{name:v.name.trim()||S.set.name,kcal:+v.kcal||S.set.kcal,p:+v.p||S.set.p,steps:+v.steps||S.set.steps,water:clamp(+v.water||S.set.water,1,12)});S.d.water=Math.min(S.d.water,S.set.water);update();toast('<b>Saved</b>')}});
