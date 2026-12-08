// Clicks through the main flows and checks the state changed. Run: NODE_PATH=/opt/node22/lib/node_modules node tests/flows.js
const {chromium}=require('playwright'),path=require('path');
const file='file://'+path.join(__dirname,'..','index.html');
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
(async()=>{const b=await chromium.launch();
 for(const [name,w,h] of [['laptop',1280,860],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}}),p=await ctx.newPage();
  p.on('pageerror',e=>fails.push(name+' pageerror: '+e.message));
  const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pentad.v2')));
  const go=async h=>{await p.goto(file+'#/'+h);await p.reload();await p.waitForTimeout(150)};
  await p.goto(file+'#/home');await p.evaluate(()=>localStorage.clear());await p.reload();
  // Home: five keep-cards, hexagon rows, tallies, sample note
  ok(await p.locator('.kc').count()===5,name+': five keep-cards');
  ok(await p.locator('.kc .hexrow .hx').count()===35,name+': seven hexagon markers on every card');
  ok(await p.locator('.kc .tally').count()===5,name+': tally on every card');
  ok(await p.locator('.kc.pend').count()+await p.locator('.kc.done').count()===5,name+': every card is solid or dashed');
  ok(await p.locator('.snote').count()===1,name+': sample-data note shown');
  // Logger: start, log a prefilled set, beat a record, rest timer, add set, finish, save
  await p.evaluate(()=>{S.lift.week[dow()]='push';save()});await go('move');
  await p.locator('[data-a=startToday]').first().click();await p.waitForSelector('.sess');
  ok(await p.locator('.sx').count()>=4,name+': workout opens with the template exercises');
  ok((await p.locator('.sp').first().innerText()).includes('×'),name+': previous performance shown beside the set');
  await p.locator('.sck').first().click();
  let s=await S();ok(s.lift.active.ex[0].sets[0].done===1,name+': one tap logs a set from the previous numbers');
  ok(await p.locator('#rbar:not([hidden])').count()===1,name+': rest timer shows after a set');
  await p.locator('.sin[data-e="0"][data-i="1"][data-f="w"]').fill('200');await p.locator('.sin[data-e="0"][data-i="1"][data-f="r"]').fill('5');await p.locator('.sck[data-e="0"][data-i="1"]').click();
  ok(await p.locator('.prb').count()>=1,name+': a record is flagged inline');
  await p.locator('[data-a=sadd][data-e="0"]').click();ok((await S()).lift.active.ex[0].sets.length===5,name+': add set');
  const n0=s.lift.sessions.length;
  await p.locator('[data-a=finish]').click();await p.locator('[data-a=finish2]').click();await p.waitForTimeout(200);
  s=await S();ok(s.lift.sessions.length===n0+1&&!s.lift.active,name+': workout saved to history');
  ok(await p.evaluate(()=>location.hash)==='#/workout','phone/laptop: back on Workout after saving');
  await go('history');ok(await p.locator('.hs').count()===n0+1,name+': history lists the new workout');
  await go('progress');ok(await p.locator('.rkt').count()===4&&await p.locator('.lc').count()===1,name+': ranks and exercise chart render');
  // Builder
  await go('move');await p.locator('[data-a=build]').first().click();await p.locator('.chip[data-k=legs]').click();await p.locator('[data-a=bgo]').click();await p.waitForSelector('.sess');
  ok((await S()).lift.active.ex.some(e=>['squat','leg_press','goblet','rdl','leg_curl','lunge','leg_ext','hip_thrust','calf','glute_bridge'].includes(e.id)),name+': builder makes a legs session');
  await p.evaluate(()=>{S.lift.active=null;save()});
  // Routine: set today to rest
  await go('move');await p.locator('.wc.td').click();await p.locator('.opt',{hasText:'Rest day'}).click();
  ok((await S()).lift.week[(await p.evaluate(()=>dow()))]===null,name+': routine day changed to rest');
  // Fuel, Rest, Mind, Plan, Calendar (unchanged flows)
  await go('fuel');await p.locator('.qa .chip').first().click();await p.locator('.drop').nth(7).click();
  s=await S();ok(Object.values(s.d.meals).flat().length===2,name+': food added');ok(s.d.water===8,name+': water set to 8');
  await go('log');await p.locator('[data-a=mealnew]').click();await p.fill('#m-n','Test bowl');await p.locator('.mdl button[type=submit]').click();
  ok(Object.values((await S()).d.meals).flat().some(x=>x.n==='Test bowl'),name+': modal food saved');
  await go('sleep');await p.fill('#bed','22:00');await p.dispatchEvent('#bed','change');
  ok((await S()).events.filter(e=>e.k==='wind').every(e=>e.start===21*60+30),name+': wind-down follows bedtime');
  await p.locator('[data-a=slog]').click();await p.fill('#sl-h','7.5');await p.locator('.mdl button[type=submit]').click();ok((await S()).hist.sleep[6]===7.5,name+': last night logged');
  await go('mind');await p.locator('.mood').nth(3).click();await go('journal');await p.fill('textarea','Good day');await p.locator('form[data-f=jr] button').click();
  s=await S();ok(s.d.mood===4&&s.d.journal,name+': mood and journal saved');
  await go('today');await p.locator('[data-a=pri]').first().click();await go('plan');await p.locator('[data-a=gprog]').first().click();
  await p.locator('[data-a=gnew]').click();await p.fill('#g-t','Test goal');await p.locator('.mdl button[type=submit]').click();
  s=await S();ok(s.d.pri[0].d,name+': priority ticked');ok(s.goals.some(g=>g.t==='Test goal'),name+': goal added');
  await go('calendar');await p.locator('[data-a=evnew]').first().click();await p.fill('#f-t','Test event');await p.locator('.mdl button[type=submit]').click();
  ok((await S()).events.some(e=>e.title==='Test event'),name+': event added');
  // Calendar rail rules and phone sheet
  if(name==='phone'){await go('home');await p.locator('.upn button').click();ok(await p.locator('#sheet .rsc').count()===1,'phone: Up next opens the day sheet');await p.keyboard.press('Escape')}
  else{await go('workout');ok(!(await p.locator('#rail').isVisible()),'laptop: calendar panel off by default on Workout');await p.locator('[data-a=rail]').first().click();ok(await p.locator('#rail .rsc').isVisible(),'laptop: calendar panel shows when toggled on');
   await go('plan');ok(await p.locator('#rail').isVisible(),'laptop: rail always on in Plan');await go('workout');await p.locator('[data-a=rail]').first().click()}
  // Mode bar: picks the mode, theme and page set; the bottom bar (phone) or left nav (laptop) shows that mode's Home + 4 pages
  await go('home');ok(await p.evaluate(()=>document.documentElement.dataset.mode)==='plan','opens in Plan mode');
  await p.locator('.md[data-m=fuel]').click();await p.waitForTimeout(200);ok(await p.evaluate(()=>location.hash)==='#/log'&&await p.evaluate(()=>document.documentElement.dataset.mode)==='fuel',name+': Fuel mode opens the food log');
  await p.locator('[data-n=protein]:visible').first().click();await p.waitForTimeout(150);await p.locator('[data-n=home]:visible').first().click();await p.waitForTimeout(150);ok(await p.evaluate(()=>location.hash==='#/home'&&document.documentElement.dataset.mode==='fuel'),name+': Home keeps the Fuel theme and tab bar');
  await p.locator('.md[data-m=move]').click();await p.waitForTimeout(150);await p.locator('.md[data-m=fuel]').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>location.hash)==='#/protein',name+': Fuel pill returns to the last Fuel page');
  ok(await p.locator((w<1000?'#tabs':'#nav')+' [data-n=kitchen]').count()===1,name+': Fuel pages listed');
  await p.locator('.md[data-m=move]').click();await p.waitForTimeout(200);ok(await p.evaluate(()=>document.documentElement.dataset.skin)==='dark',name+': Move mode is dark (orange on black)');
  if(w<1000){await p.locator('.tab[data-n=cardio]').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('tabs').style.getPropertyValue('--ti'))==='2','phone: tab indicator moves to Cardio')}
  else{await p.locator('#nav [data-n=challenges]').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>location.hash)==='#/challenges','laptop: nav opens Challenges')}
  await go('history');ok(await p.locator('[data-n=progress].on').count()>=1,name+': History keeps Stats lit');
  // Smart log: type a food, say how much, add it
  await go('log');await p.fill('#slq','chicken breast');await p.locator('.slp').first().click();await p.fill('#slamt','2');await p.waitForTimeout(100);
  ok(/300 g/.test(await p.locator('#slpv').innerText()),name+': smart log reads "2" as two breasts');
  await p.locator('[data-a=sladd]').click();
  ok(Object.values((await S()).d.meals).flat().some(x=>/Chicken breast/.test(x.n)),name+': smart log adds the food');
  // Stars follow what was kept
  ok(await p.evaluate(()=>starsTotal()===starBreak().kept+starBreak().perfect*2+starBreak().prs),name+': stars add up');
  // Coach
  await go('coach');await p.fill('.cin input','how did I sleep');await p.locator('.cin button').click();await p.waitForSelector('.msg.ai:not(.typing) .a',{timeout:4000}).catch(()=>fails.push(name+': coach reply timed out'));
  ok((await p.locator('.msg.ai').count())>=2,name+': coach replied');
  // Assistant: opens on every page, schedules from plain words, logs a set mid-workout, closes with Escape
  await go('home');const open=()=>p.locator('.top [data-a=aiopen]').click();
  await open();await p.waitForSelector('#ai .aip');ok((await p.locator('#ai .chip',{hasText:'Demo'}).count())===1,name+': assistant is labelled demo');
  await p.fill('#ai .cin input','schedule legs at 6pm tomorrow');await p.press('#ai .cin input','Enter');await p.waitForSelector('#aichat .msg.ai:last-child .a .btn',{timeout:4000}).catch(()=>fails.push(name+': assistant proposed no action'));
  const before=(await S()).events.length;await p.locator('#aichat .msg.ai .a .btn').last().click();await p.waitForTimeout(200);
  s=await S();ok(s.events.length===before+1&&s.events.some(e=>e.title==='Legs'&&e.start===1080&&e.day===(((new Date().getDay()+6)%7)+1)%7),name+': assistant added the event after a tap');
  await p.keyboard.press('Escape');ok((await p.locator('#ai .aip').count())===0,name+': Escape closes the assistant');
  await p.evaluate(()=>{const k=Object.keys(S.lift.tpl)[0];newSession(S.lift.tpl[k].name,k,S.lift.tpl[k].ex)});await p.waitForTimeout(300);
  await p.locator(w<1000?'.sh1 .phonly':'#aifab').click();await p.fill('#ai .cin input',"what's my next set");await p.press('#ai .cin input','Enter');await p.waitForSelector('#aichat .msg.ai:last-child .a .btn',{timeout:4000}).catch(()=>fails.push(name+': no next-set reply'));
  const ctx1=await p.evaluate(()=>ctxNow().session);ok(ctx1&&ctx1.next&&ctx1.setsTotal>0,name+': assistant context includes the workout in progress');
  await p.locator('#aichat .msg.ai .a .btn').last().click();await p.waitForTimeout(250);
  ok((await S()).lift.active.ex[0].sets.filter(x=>x.done).length===1,name+': assistant logged the next set mid-workout');
  await p.keyboard.press('Escape');await p.evaluate(()=>{S.lift.active=null;REST.end=0;save()});
  // Start fresh: clears the sample, keeps the routine
  await go('home');await p.locator('[data-a=fresh]').first().click();await p.fill('#n-n','Sam');await p.locator('.mdl button[type=submit]').click();await p.waitForTimeout(200);
  s=await S();ok(!s.sample&&s.set.name==='Sam'&&s.lift.sessions.length===0&&Object.keys(s.lift.tpl).length>=4,name+': start fresh clears sample data and keeps the routine');
  ok(await p.locator('.snote').count()===0,name+': sample note gone after starting fresh');
  await go('history');ok(await p.locator('.card h2',{hasText:'No workouts yet'}).count()===1,name+': empty history has a helpful empty state');
  await ctx.close()}
 await b.close();if(fails.length){console.log('FAIL\n'+fails.join('\n'));process.exit(1)}console.log('ok: all flows pass')})();
