// Renders the pieces the design critics judge, at phone width, in light skin, with a realistic mid-day state.
// Run: NODE_PATH=/opt/node22/lib/node_modules node tests/pieces.js <outDir>
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const file='file://'+path.join(__dirname,'..','index.html');
(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3}),p=await ctx.newPage();
 p.on('pageerror',e=>{console.log('pageerror',e.message);process.exitCode=1});
 await p.goto(file+'#/home');await p.evaluate(()=>localStorage.clear());await p.reload();
 /* a realistic state: trained this morning, fuelled, checked in; rest and plan still to do */
 await p.evaluate(()=>{const t=todayStr();S.lift.sessions.push({id:'x1',date:t,at:Date.now()-36e5*6,name:'Push Day',tpl:'push',dur:57,vol:Math.round(80*8+80*8+82.5*6+47.5*8+47.5*7),prs:['bench'],ex:[{id:'bench',sets:[{w:80,r:8,done:1},{w:80,r:8,done:1},{w:82.5,r:6,done:1}]},{id:'ohp',sets:[{w:47.5,r:8,done:1},{w:47.5,r:7,done:1}]}]});
  S.d.meals.lunch.push({id:'l',n:'Chicken and rice',k:640,p:48,c:70,f:12},{id:'s',n:'Shake',k:160,p:30,c:6,f:2},{id:'d',n:'Salmon',k:520,p:46,c:30,f:22},{id:'e',n:'Shake',k:160,p:40,c:6,f:2});S.d.mood=4;S.d.wind.phone=true;S.d.pri[0].d=true;S.d.pri[0].t='Finish pitch deck outline';save()});
 const shots=async name=>{const h=await p.evaluate(()=>document.documentElement.scrollHeight);let n=0;for(let y=0;y<h&&n<5;y+=700,n++){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120);await p.screenshot({path:path.join(out,name+'-'+(n+1)+'.png')})}await p.evaluate(()=>scrollTo(0,0))};
 for(const r of ['home','move','history','progress']){await p.goto(file+'#/'+r);await p.reload();await p.waitForTimeout(400);await shots(r)}
 /* the logger mid-workout: five sets logged, a record, rest timer running */
 await p.evaluate(()=>{S.lift.sessions=S.lift.sessions.filter(s=>s.id!=='x1');S.lift.week[dow()]='push';save()});
 await p.goto(file+'#/home');await p.reload();await p.evaluate(()=>ACT.startToday());await p.waitForSelector('.sess');
 for(let i=0;i<3;i++)await p.locator('.sck').nth(i).click();
 await p.locator('.sin[data-e="0"][data-i="3"][data-f="w"]').fill('85');await p.locator('.sin[data-e="0"][data-i="3"][data-f="r"]').fill('6');await p.locator('.sck[data-e="0"][data-i="3"]').click();
 await p.locator('.sck[data-e="1"][data-i="0"]').click();await p.waitForTimeout(300);
 await shots('session');
 await b.close()})();
