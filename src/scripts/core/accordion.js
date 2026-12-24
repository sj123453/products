/* Long pages fold their secondary cards into one-line sections (open or closed is remembered). Add a title to ACC_CLOSED to fold a card by default. */
const ACC_CLOSED={progress:['Lift ranks','Bodyweight','Muscle balance','Trophies','Sleep and your lifts','Consistency'],settings:['Your pillars','Calendar panel','Chat AI','Your data','Coming soon'],review:['How you earned them','Balance this week','Trophies','You','Your best week','90-day focus'],challenges:['Skill ladders','12 milestones'],workout:['Cardio and sport'],protein:['Shake builder','Protein-rich foods']};
function accordion(page,html){const closed=ACC_CLOSED[page];if(!closed)return html;const t=document.createElement('template');t.innerHTML=html;
 t.content.querySelectorAll('section.card').forEach(c=>{if(c.parentElement&&c.parentElement.closest('.card'))return;const h=c.querySelector(':scope > h2');if(!h)return;const title=h.firstChild?h.firstChild.textContent.trim():'';if(!closed.includes(title))return;
  const key=page+'/'+title,pref=(S.set.acc||{})[key],d=document.createElement('details');d.className='acc';d.dataset.k=key;d.open=pref==null?false:!!pref;
  const s=document.createElement('summary');s.appendChild(h);d.appendChild(s);while(c.firstChild)d.appendChild(c.firstChild);c.appendChild(d);c.classList.add('accc')});
 return t.innerHTML}
Object.keys(ACC_CLOSED).forEach(p=>{const f=PAGES[p];if(f)PAGES[p]=(...a)=>accordion(p,f(...a))});
document.addEventListener('toggle',e=>{const d=e.target;if(d.classList&&d.classList.contains('acc')&&d.dataset.k){(S.set.acc||(S.set.acc={}))[d.dataset.k]=d.open;save()}},true);
