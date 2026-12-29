// Clicks through the main flows and checks the state changed. Run: NODE_PATH=/opt/node22/lib/node_modules node tests/flows.js
const {chromium}=require('playwright'),path=require('path');
const file='file://'+path.join(__dirname,'..','index.html');
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m)};
(async()=>{const b=await chromium.launch();
 for(const [name,w,h] of [['laptop',1280,860],['phone',390,844]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}}),p=await ctx.newPage();
  p.on('pageerror',e=>fails.push(name+' pageerror: '+e.message));
  const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pentad.v2')));
  const go=async h=>{await p.goto(file+'#/'+h);await p.reload();await p.waitForTimeout(150);await p.evaluate(()=>document.querySelectorAll('details.acc').forEach(d=>d.open=true))};
  await p.goto(file+'#/home');await p.evaluate(()=>localStorage.clear());await p.reload();
  ok(await p.evaluate(()=>S.set.off.join()==='fuel,mind')&&await p.locator('.hrw').count()===3&&await p.locator('.addon').count()===2,name+': Fuel and Mind start as optional add-ons');await p.locator('.addon[data-p=fuel]').dispatchEvent('click');await p.waitForTimeout(150);ok(await p.locator('.hrw').count()===4&&await p.locator('.addon').count()===1,name+': one tap adds Fuel');
  await p.evaluate(()=>{S.set.off=[];save()});await p.reload();
  // Home: one today card, one row per pillar (each with a kept mark), one coach tip, sample note
  ok(await p.locator('.brief,.rib,.shut').count()>=1&&await p.locator('.hrw').count()===5,name+': one main card under Today in 3, then five pillar rows');
  ok(await p.locator('.hrw').count()===5&&await p.locator('.hrw .hck').count()===5,name+': five pillar rows with kept marks');
  ok(await p.locator('.card.focus').count()===1&&await p.locator('.t3').count()===1,name+': Today in 3 is the one main card on Home');
  ok(await p.locator('.sdn').count()===1,name+': sample-data note shown');
  // Logger: start, log a prefilled set, beat a record, rest timer, add set, finish, save
  await p.evaluate(()=>{S.lift.week[dow()]='push';save()});await go('workout');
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
  await go('workout');await p.locator('[data-a=build]').first().click();await p.locator('.chip[data-k=legs]').click();ok(await p.locator('.dzr').count()>=3,name+': designer builds a leg session');ok(await p.locator('.mdl .mtg .mtile').count()===10&&await p.locator('.mdl .rng').count()===1&&await p.locator('.mdl .eqg .eq').count()===7,name+': designer has muscle tiles, a time slider and kit tiles');await p.locator('[data-a=dzmus][data-m=biceps]').click();ok(await p.locator('.dzr').count()>=2,name+': designer follows picked muscles');await p.locator('.chip[data-k=legs]').click();await p.locator('[data-a=dzgo]').click();await p.waitForSelector('.sess');
  ok((await S()).lift.active.ex.some(e=>['squat','leg_press','goblet','rdl','leg_curl','lunge','leg_ext','hip_thrust','calf','glute_bridge'].includes(e.id)),name+': builder makes a legs session');
  await p.evaluate(()=>{S.lift.active=null;save()});
  await go('workout');ok(await p.locator('.tc').count()>=10,name+': templates listed');ok(await p.locator('.mtg .mtile').count()===10,name+': Ready to train shows ten muscles');{const n0=await p.evaluate(()=>S.cardio.length);await p.evaluate(()=>{ACT.cqs({k:'tennis'})});await p.locator('[data-a=cqlog]').click();ok(await p.evaluate(x=>S.cardio.length===x+1&&S.cardio[S.cardio.length-1].type==='tennis',n0),name+': a sport logs from the Workout page')}await p.evaluate(()=>ACT.tplgo({k:'tf'}));await p.waitForSelector('.sess');ok((await S()).lift.active.ex.every(e=>e.tf&&e.sets[e.sets.length-1].dp),name+': Till failure is all failure sets with a drop set last');ok(await p.locator('.sr.dpr').count()>=5,name+': drop rows shown');await p.evaluate(()=>{S.lift.active=null;save()});
  await p.evaluate(()=>openPicker(()=>{},'Add exercise'));await p.fill('#pk-q','pull ups');ok((await p.locator('#pk-l .pk b').allInnerTexts()).includes('Pull-up'),name+': searching "pull ups" finds Pull-up');await p.fill('#pk-q','assisted dips');ok((await p.locator('#pk-l .pk b').allInnerTexts()).includes('Assisted dip'),name+': searching "assisted dips" finds Assisted dip');await p.evaluate(()=>closeModal());
  await p.evaluate(()=>newSession('T',null,[{id:'assist_dip',s:2,r:'8-12'},{id:'dip',s:2,r:'6-12'}]));await p.waitForSelector('.sess');await p.locator('.sx').nth(0).locator('.sin[data-f=w]').nth(0).fill('20');await p.locator('.sx').nth(1).locator('.sin[data-f=w]').nth(0).fill('10');await p.locator('.sx').nth(1).locator('[data-a=sgn]').nth(0).click();ok(await p.evaluate(()=>{const e=S.lift.active.ex;return e[0].sets[0].w===-20&&e[1].sets[0].w===-10}),name+': assisted lifts log as minus, and + / − switches a bodyweight set');await p.evaluate(()=>{S.lift.active=null;save()});
  await go('workout');{const o=await p.evaluate(()=>JSON.stringify([S.lift.week,S.lift.at||{}]));await p.locator('[data-a=wbopen]').first().click();ok(await p.locator('.wbr.on').count()===await p.evaluate(()=>WB.n),name+': Plan my week shows a row for every training day');await p.evaluate(()=>{WB.n=3;wbDraw()});ok(await p.locator('.wbr.on').count()===3,name+': the week builder follows days a week');await p.locator('[data-a=wbapply]').click();ok(await p.evaluate(()=>S.lift.week.filter(Boolean).length===3&&S.events.filter(e=>e.k==='lift').length===3),name+': Apply sets three training days with times');await p.evaluate(x=>{const [w,a]=JSON.parse(x);S.lift.week=w;S.lift.at=a;syncLift();save()},o)}
  await go('workout');{const o=await p.evaluate(()=>JSON.stringify([S.lift.week,S.lift.at||{},S.lift.rp||null]));await p.evaluate(()=>{paint();const e=S.events.find(e=>e.k==='lift'&&e.day!==dow()),s=e.start;addEvent({title:'Dentist',day:e.day,start:s,dur:60,p:'plan'});window.__rd=e.day;paint()});ok(await p.evaluate(()=>{const d=window.__rd,l=S.events.find(e=>e.k==='lift'&&e.day===d);return !l||!S.events.some(e=>e.day===d&&e.k!=='lift'&&e.start<l.start+l.dur&&e.start+e.dur>l.start)}),name+': a clashing event moves the workout to a free gap');ok(await p.locator('.rpn').count()===1,name+': it says what it moved');await p.locator('[data-a=rpundo]').click();ok(await p.locator('.rpn').count()===0,name+': Undo clears the note');await p.evaluate(x=>{const [w,a]=JSON.parse(x);S.lift.week=w;S.lift.at=a;S.events=S.events.filter(e=>e.title!=='Dentist');S.lift.rp=null;syncLift();S.lift.sig=rpSig();save()},o)}
  // Routine: set today to rest
  await go('workout');await p.locator('.wc.td').click();await p.locator('.opt',{hasText:'Rest day'}).click();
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
  if(name==='phone'){await go('today');await p.locator('.upn button').click();ok(await p.locator('#sheet .rsc').count()===1,'phone: Up next opens the day sheet');await p.keyboard.press('Escape')}
  else{await go('workout');ok(!(await p.locator('#rail').isVisible()),'laptop: calendar panel off by default on Workout');await p.locator('[data-a=rail]').first().click();ok(await p.locator('#rail .rsc').isVisible(),'laptop: calendar panel shows when toggled on');
   await go('plan');ok(await p.locator('#rail').isVisible(),'laptop: rail always on in Plan');await go('workout');await p.locator('[data-a=rail]').first().click()}
  // Mode bar: picks the mode, theme and page set; the bottom bar (phone) or left nav (laptop) shows that mode's Home + 4 pages
  await go('home');ok(await p.evaluate(()=>document.documentElement.dataset.mode)==='plan','opens on Home with Home lit in the mode bar');ok(await p.locator('.md[data-m=home].on').count()===1,'Home pill is lit on Home');ok(w>=1000||await p.locator('#tabs .tab').count()===6,'phone: one bottom bar with Home and five modes');
  await p.locator('.md[data-m=fuel]:visible,#tabs .tab[data-m=fuel]:visible').click();await p.waitForTimeout(200);ok(await p.evaluate(()=>location.hash)==='#/log'&&await p.evaluate(()=>document.documentElement.dataset.mode)==='fuel',name+': Fuel mode opens the food log');
  await p.locator('[data-n=protein]:visible').first().click();await p.waitForTimeout(150);ok(await p.locator('#tabs .tab[data-n=home],#nav .ni[data-n=home]').count()<=1&&await p.locator('#tabs [data-n=home]').count()===0,name+': no Home tab inside a mode');await p.locator('.md[data-m=home]:visible,#tabs .tab[data-m=home]:visible').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>location.hash==='#/home'),name+': Home pill goes Home');
  await p.locator('.md[data-m=move]:visible,#tabs .tab[data-m=move]:visible').click();await p.waitForTimeout(150);await p.locator('.md[data-m=fuel]:visible,#tabs .tab[data-m=fuel]:visible').click();await p.waitForTimeout(150);ok(await p.evaluate(()=>location.hash)==='#/protein',name+': Fuel pill returns to the last Fuel page');
  ok(await p.locator((w<1000?'#pgs':'#nav')+' [data-n=kitchen]').count()===1,name+': Fuel pages listed');
  await p.locator('.md[data-m=move]:visible,#tabs .tab[data-m=move]:visible').click();await p.waitForTimeout(200);ok(await p.evaluate(()=>document.documentElement.dataset.skin)==='dark',name+': Move mode is dark (orange on black)');
  if(w<1000){await p.locator('.pgl[data-n=cardio]').click();await p.waitForTimeout(150);ok(await p.locator('.pgl[data-n=cardio].on').count()===1,'phone: page row lights Cardio')}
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
  await open();await p.waitForSelector('#ai .aip');ok((await p.locator('#ai .chip',{hasText:'Demo'}).count())===0,name+': assistant carries no demo label');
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
  // From Areviax: how a lift felt sets the next weight, past workouts, rescue, plate calculator, ladders
  await p.evaluate(()=>{S.lift.active=null;const k=Object.keys(S.lift.tpl)[0];S.lift.tpl[k].ex[0]={id:'bench',s:2,r:'5'};newSession('T',k,S.lift.tpl[k].ex.slice(0,1))});await p.waitForTimeout(250);
  for(let i=0;i<2;i++){await p.locator('.sx .sck:not(.on)').first().click();await p.waitForTimeout(60)}
  await p.locator('[data-a=sfeel][data-k=up]').click();await p.locator('[data-a=finish]').click();await p.locator('[data-a=finish2]').click();await p.waitForTimeout(150);
  ok(await p.evaluate(()=>{const s=S.lift.sessions.slice(-1)[0],w=Math.max(...s.ex[0].sets.map(x=>x.w)),g=sugW('bench');return s.ex[0].feel==='up'&&g&&g.w>w}),name+': "could go heavier" suggests a heavier weight next time');
  await go('workout');await p.locator('[data-a=pastnew]').first().click();await p.locator('.mdl button[type=submit]').click();await p.waitForTimeout(200);
  await p.locator('.sx .sck').first().click();await p.locator('[data-a=finish]').click();await p.locator('[data-a=finish2]').click();await p.waitForTimeout(150);
  ok(await p.evaluate(()=>S.lift.sessions.slice(-1)[0].date===iso(addD(new Date(),-1))),name+': a past workout is saved to that day');
  await go('workout');await p.locator('[data-a=plate]').first().click();await p.fill('#pc-w','100');ok(/2 × 20 kg|1 × 25 kg, 1 × 15 kg/.test(await p.locator('#pc-r').textContent()),name+': plate calculator loads 100 kg');
  await go('workout');await p.locator('[data-a=rescue]').click();await p.locator('[data-a=rescue2]').click();ok(await p.evaluate(()=>trainedToday()),name+': 3-minute rescue keeps Move today');
  await go('challenges');await p.locator('[data-a=ladopen]').first().click();await p.locator('[data-a=ladset][data-k="2"]').click();ok((await S()).chal.sk.push===2,name+': skill ladder step saved');
  ok(await p.locator('.lb').count()===12,name+': twelve milestones listed');
  // Scheduling (Nimbus): workouts sit at the training time, events can be done or skipped, month view, missed workout moves to today
  ok(await p.evaluate(()=>S.events.filter(e=>e.k==='lift').every(e=>e.start>=mins(S.set.trainAt||'18:00'))),name+': workouts placed at the training time or later');
  await p.evaluate(()=>{const e=addEvent({day:dow(),start:23*60,dur:30,title:'Late',p:'plan'});S.d.evs={[e.id]:'done'};save()});ok(await p.evaluate(()=>{const n=nextEvent();return !n||n.e.title!=='Late'}),name+': a done event leaves Up next');
  await go('calendar');await p.locator('[data-a=calv][data-k=month]').click();ok(await p.locator('.mgrid .mc:not(.e)').count()>=28,name+': month view shows the month');await p.locator('[data-a=calv][data-k=week]').click();
  await p.evaluate(()=>{const t=dow()||1;S.lift.week=S.lift.week.map(()=>null);S.lift.week[t-1]=Object.keys(S.lift.tpl)[0];if(dow()===0)S.lift.week[0]=null;S.lift.sessions=S.lift.sessions.filter(s=>s.date<iso(weekStart()));S.d.missOff=false;syncLift();save()});
  if(await p.evaluate(()=>dow()>0)){await go('workout');ok(await p.locator('[data-a=misstart]').count()===1&&/^Catch up/.test(await p.locator('.dh h1').innerText()),name+': a missed workout is offered as a catch-up for today');await p.locator('[data-a=misstart]').click();ok(await p.evaluate(()=>!!plannedKey()&&!!S.lift.active),name+': catch-up starts the missed workout today');await p.evaluate(()=>{S.lift.active=null;save()})}
  // Workout page (Areviax-clear): three big ways to start; an empty workout opens the logger with nothing in it
  await go('workout');ok(await p.locator('.qt').count()===3,name+': three quick-start tiles');await p.locator('.qt[data-a=startEmpty]').click();ok(await p.evaluate(()=>!!S.lift.active&&S.lift.active.ex.length===0&&route()==='session'),name+': empty workout starts with no exercises');await p.evaluate(()=>{S.lift.active=null;save()});
  // Food log (Areviax-clear): add straight to a meal, one-tap water
  await go('log');await p.locator('[data-a=supt]').first().click();await p.fill('#sup-n','Krill oil');await p.locator('.supf button').click();ok(await p.evaluate(()=>S.d.sup.length===2&&S.fu.sup.includes('Krill oil')),name+': supplements tick off and a custom one is added');ok(await p.locator('.why').count()===1,name+': why these numbers is there');await p.locator('[data-a=mealadd][data-m=dinner]').click();await p.waitForTimeout(200);ok(/dinner/i.test(await p.locator('#slcard h2').innerText())&&await p.evaluate(()=>document.activeElement.id==='slq'),name+': Add dinner opens the search for dinner');
  await go('sleep');await p.waitForTimeout(100);ok(await p.evaluate(()=>document.documentElement.hasAttribute('data-rain')),name+': rain falls in Rest');await go('log');ok(await p.evaluate(()=>!document.documentElement.hasAttribute('data-rain')),name+': no rain outside Rest');
  {await p.evaluate(()=>{S.d.water=2;save();paint()});const w=2;await p.locator('[data-a=water]').nth(w).click();ok(await p.evaluate(x=>S.d.water===x+1,w),name+': a water drop adds a glass')}
  // Pillars you use: hiding Fuel takes it off the mode bar and Home
  await go('settings');await p.locator('[data-a=poff][data-p=fuel]').click();await go('home');
  ok(await p.locator('.md[data-m=fuel]').count()===0&&await p.locator('.hrw').count()===4,name+': hidden pillar leaves the mode bar and Home');
  await go('log');ok(await p.evaluate(()=>location.hash)==='#/home',name+': a hidden pillar page goes Home');
  await go('settings');await p.locator('[data-a=poff][data-p=fuel]').click();
  // Bars: scrolling down hides the top bar, the tab bar stays docked, the top of the page shows both
  await go('progress');await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(250);const bars=()=>p.evaluate(()=>[document.documentElement.hasAttribute('data-hidetop'),document.documentElement.hasAttribute('data-hidebot')].join());
  await p.evaluate(()=>scrollTo(0,800));await p.waitForTimeout(150);ok(await bars()==='true,false',name+': scrolling down hides the top bar only');
  await p.evaluate(()=>scrollTo(0,500));await p.waitForTimeout(150);ok(await bars()==='false,false',name+': scrolling up shows the top bar and the tab bar never moves');
  await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(150);ok(await bars()==='false,false',name+': top of the page shows both bars');
  // Start fresh: clears the sample, keeps the routine
  await go('home');await p.locator('[data-a=fresh]').first().click();await p.fill('#n-n','Sam');await p.locator('.mdl button[type=submit]').click();await p.waitForTimeout(200);
  s=await S();ok(!s.sample&&s.set.name==='Sam'&&s.lift.sessions.length===0&&Object.keys(s.lift.tpl).length>=4,name+': start fresh clears sample data and keeps the routine');
  ok(await p.locator('.snote').count()===0,name+': sample note gone after starting fresh');
  await go('history');ok(await p.locator('.card h2',{hasText:'No workouts yet'}).count()===1,name+': empty history has a helpful empty state');
  await ctx.close()}
 await b.close();if(fails.length){console.log('FAIL\n'+fails.join('\n'));process.exit(1)}console.log('ok: all flows pass')})();
