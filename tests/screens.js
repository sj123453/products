// Opens every page at laptop (1280) and phone (390) width, fails on any page error, saves screenshots.
// Run: NODE_PATH=/opt/node22/lib/node_modules node tests/screens.js [outDir]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
const file='file://'+path.join(__dirname,'..','index.html');
const pages=['home','today','plan','calendar','review','move','workout','cardio','challenges','progress','history','session','fuel','log','protein','diet','kitchen','rest','sleep','wind','recover','mobility','mind','mood','breathe','journal','focus','coach','settings'];
(async()=>{const b=await chromium.launch(),errs=[];
 for(const skin of ['light','dark'])for(const [name0,w,h] of [['laptop',1280,860],['phone',390,844]]){const name=skin==='light'?name0:name0+'-dark';
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(name+' pageerror: '+e.message));pg.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|ERR_|Failed to load/.test(m.text()))errs.push(name+' console: '+m.text())});
  await pg.goto(file+'#/home');await pg.evaluate(k=>{S.skin=k;save()},skin);
  for(const p of pages){await pg.goto(file+'#/'+p);await pg.reload();
   if(p==='session'){await pg.evaluate(()=>{S.lift.week[dow()]='push';save();ACT.startToday()});await pg.waitForSelector('.sess');for(let i=0;i<4;i++)await pg.locator('.sck').nth(i).click({timeout:3000}).catch(()=>{})}await pg.waitForTimeout(350);
   const ov=await pg.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)errs.push(`${name} ${p}: horizontal overflow ${ov}px`);
   const bad=await pg.evaluate(()=>/NaN|undefined|\[object/.test(document.body.innerText));if(bad)errs.push(`${name} ${p}: page text contains NaN/undefined`);
   const wide=await pg.evaluate(()=>{const m=document.querySelector('#main').getBoundingClientRect().right;return [...document.querySelectorAll('#main *')].filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().right>m+1&&!e.closest('.scroll')).slice(0,3).map(e=>e.tagName+'.'+e.className)});if(wide.length)errs.push(`${name} ${p}: content past main edge: ${wide.join(', ')}`);
   await pg.screenshot({path:path.join(out,`${name}-${p}.png`),fullPage:p!=='coach'})}
  await ctx.close()}
 await b.close();if(errs.length){console.log(errs.join('\n'));process.exit(1)}console.log('ok: '+pages.length*4+' screens (light and dark), no errors')})();
