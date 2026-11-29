// Clicks through the main flows and checks the state changed. Run: NODE_PATH=/opt/node22/lib/node_modules node tests/flows.js
const {chromium}=require('playwright'),path=require('path');
const file='file://'+path.join(__dirname,'..','index.html');
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
(async()=>{const b=await chromium.launch();
 for(const [name,w,h] of [['laptop',1280,860],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}}),p=await ctx.newPage();
  p.on('pageerror',e=>fails.push(name+' pageerror: '+e.message));
  const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pentad.v1')));
  await p.goto(file+'#/home');await p.evaluate(()=>localStorage.clear());await p.reload();
  // Move: tap every set -> workout quest completes, XP goes up
  await p.goto(file+'#/move');const xp0=(await S()||{xp:1240}).xp;
  const n=await p.locator('.set').count();for(let i=0;i<n;i++)await p.locator('.set').nth(i).click();
  let s=await S();ok(Object.keys(s.d.sets).length===n,name+': all sets logged');ok(s.xp>xp0,name+': XP awarded for workout');
  // Fuel: quick add + water
  await p.goto(file+'#/fuel');await p.locator('.qa .chip').first().click();await p.locator('.drop').nth(7).click();
  s=await S();ok(Object.values(s.d.meals).flat().length===2,name+': food added');ok(s.d.water===8,name+': water set to 8');
  // Fuel: add-food modal
  await p.locator('[data-a=mealnew]').click();await p.fill('#m-n','Test bowl');await p.locator('.mdl button[type=submit]').click();
  s=await S();ok(Object.values(s.d.meals).flat().some(x=>x.n==='Test bowl'),name+': modal food saved');
  // Rest: change bedtime moves wind-down events
  await p.goto(file+'#/rest');await p.fill('#bed','22:00');await p.dispatchEvent('#bed','change');
  s=await S();ok(s.events.filter(e=>e.k==='wind').every(e=>e.start===21*60+30),name+': wind-down follows bedtime');
  // Mind: mood + journal
  await p.goto(file+'#/mind');await p.locator('.mood').nth(3).click();await p.fill('textarea','Good day');await p.locator('form[data-f=jr] button').click();
  s=await S();ok(s.d.mood===4&&s.d.journal,name+': mood and journal saved');
  // Plan: priority, goal progress, new goal
  await p.goto(file+'#/plan');await p.locator('[data-a=pri]').first().click();await p.locator('[data-a=gprog]').first().click();
  await p.locator('[data-a=gnew]').click();await p.fill('#g-t','Test goal');await p.locator('.mdl button[type=submit]').click();
  s=await S();ok(s.d.pri[0].d,name+': priority ticked');ok(s.d.bumped,name+': goal bumped');ok(s.goals.some(g=>g.t==='Test goal'),name+': goal added');
  // Calendar: add event
  await p.goto(file+'#/calendar');await p.locator('[data-a=evnew]').first().click();await p.fill('#f-t','Test event');await p.locator('.mdl button[type=submit]').click();
  s=await S();ok(s.events.some(e=>e.title==='Test event'),name+': event added');
  if(name==='phone'){await p.goto(file+'#/home');await p.locator('.upn button').click();ok(await p.locator('#sheet .rsc').count()===1,'phone: Up next opens the day sheet');await p.keyboard.press('Escape');ok(await p.locator('#sheet .rsc').count()===0,'phone: Escape closes sheet')}
  else{await p.goto(file+'#/move');ok(await p.locator('#rail .rsc').isVisible(),'laptop: rail visible on Move');await p.locator('[data-a=rail]').click();ok(!(await p.locator('#rail').isVisible()),'laptop: rail hides when toggled off');
   await p.goto(file+'#/plan');ok(await p.locator('#rail').isVisible(),'laptop: rail always on in Plan');await p.goto(file+'#/move');await p.locator('[data-a=rail]').click()}
  // Coach
  await p.goto(file+'#/coach');await p.fill('.cin input','how did I sleep');await p.locator('.cin button').click();await p.waitForSelector('.msg.ai:not(.typing) .a',{timeout:4000}).catch(()=>fails.push(name+': coach reply timed out'));
  ok((await p.locator('.msg.ai').count())>=2,name+': coach replied');
  await ctx.close()}
 await b.close();if(fails.length){console.log('FAIL\n'+fails.join('\n'));process.exit(1)}console.log('ok: all flows pass')})();
