/* Exercise figures: one jointed mannequin (side view; a front view for raises and flys) that loops between the start and end of a movement.
   A pose is: hip x,y; torso angle t (0 down, 90 forward, 180 up, 270 backward); the arm as an angle aa and a reach ex (0..1 of the full arm) from the shoulder;
   the ankle fx,fy. Arms and legs are solved with two-bone IK so every pose is reachable. The working muscle is tinted in the pillar colour, kit is drawn at the hand.
   figSVG(id,t) returns markup for t in 0..1, figPlay(el,id) loops it. */
const FG={tor:38,ua:24,fa:22,th:33,sh:33},_GY=134;
const _r=a=>a*Math.PI/180,_v=(a,l)=>[Math.sin(_r(a))*l,Math.cos(_r(a))*l];
function _ik(p,t,l1,l2,s){const dx=t[0]-p[0],dy=t[1]-p[1],d=Math.hypot(dx,dy)||1,dd=Math.max(Math.abs(l1-l2)+.5,Math.min(l1+l2-.5,d)),ux=dx/d,uy=dy/d,a=(l1*l1-l2*l2+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 return{e:[p[0]+ux*a-uy*h*s,p[1]+uy*a+ux*h*s],t:[p[0]+ux*dd,p[1]+uy*dd]}}
const _P=(hx,hy,t,aa,ex,fx,fy,eb,kb)=>({hx,hy,t,aa,ex,fx,fy,eb:eb==null?1:eb,kb:kb==null?-1:kb});
const _lp=(a,b,k)=>{const o={};for(const x in a)o[x]=a[x]+(b[x]-a[x])*k;return o};
/* patterns: A = start, B = end. back: pad along the torso (bench, incline, seat); seat; bar: overhead bar y; bars: dip bars y; cable: [x,y] pulley; floor: lying on the floor; leg2: [x,y] rear ankle (lunge) */
const FPAT={
 press_flat:{A:_P(132,104,270,180,.42,162,_GY),B:_P(132,104,270,180,1,162,_GY),back:1},
 press_incl:{A:_P(124,106,232,150,.42,162,_GY),B:_P(124,106,232,172,1,162,_GY),back:1,post:1},
 ohp:{A:_P(100,68,180,112,.42,100,_GY),B:_P(100,68,180,180,.9,100,_GY)},
 ohp_s:{A:_P(92,104,180,112,.45,124,_GY),B:_P(92,104,180,180,1,124,_GY),back:1,seat:1},
 chest_s:{A:_P(90,104,184,96,.5,124,_GY),B:_P(90,104,184,92,1,124,_GY),back:1,seat:1},
 pushup:{A:_P(104,100,250,0,1,164,_GY),B:_P(106,116,262,0,.52,168,_GY)},
 dip:{A:_P(100,84,180,0,1,90,128,-1,1),B:_P(100,110,180,0,.46,86,130,-1,1),bars:94},
 row_bent:{A:_P(72,76,105,0,.98,100,_GY),B:_P(72,76,105,330,.42,100,_GY)},
 row_seated:{A:_P(84,104,184,92,1,126,_GY),B:_P(84,104,184,20,.42,126,_GY),back:1,seat:1,cable:[178,66]},
 pulldown:{A:_P(90,106,186,178,1,124,_GY),B:_P(90,106,186,34,.34,124,_GY),back:1,seat:1,cable:[98,4]},
 pullup:{A:_P(100,98,180,180,1,86,126,-1,1),B:_P(100,70,180,180,.44,86,98,-1,1),bar:16},
 curl:{A:_P(100,68,180,0,.98,100,_GY),B:_P(100,68,180,78,.42,100,_GY)},
 pushdown:{A:_P(100,68,180,70,.4,100,_GY),B:_P(100,68,180,0,1,100,_GY),cable:[110,4]},
 ohext:{A:_P(100,68,180,214,.38,100,_GY),B:_P(100,68,180,180,1,100,_GY)},
 skull:{A:_P(132,104,270,300,.4,162,_GY),B:_P(132,104,270,184,1,162,_GY),back:1},
 squat:{A:_P(100,68,180,250,.16,100,_GY,-1),B:_P(68,106,148,250,.16,102,_GY,-1)},
 lunge:{A:_P(96,68,180,0,.98,120,_GY),B:_P(96,106,180,0,.98,122,_GY),leg2:[66,_GY]},
 hinge:{A:_P(100,68,180,0,.98,100,_GY),B:_P(68,78,100,0,.98,100,_GY)},
 deadlift:{A:_P(72,100,122,0,.95,100,_GY),B:_P(100,68,180,0,.98,100,_GY)},
 swing:{A:_P(74,86,102,14,.88,102,_GY),B:_P(100,68,180,90,1,100,_GY)},
 legpress:{A:_P(76,108,216,100,.4,120,94),B:_P(76,108,216,100,.4,138,78),back:1,tilt:1},
 legext:{A:_P(88,104,184,40,.5,118,_GY),B:_P(88,104,184,40,.5,152,106),back:1,seat:1},
 legcurl:{A:_P(96,106,270,92,.98,162,110),B:_P(96,106,270,92,.98,122,70),back:1},
 bridge:{A:_P(92,126,270,92,.98,130,_GY),B:_P(98,104,303,92,.98,130,_GY),floor:1},
 thrust:{A:_P(92,122,252,72,.8,128,_GY),B:_P(98,98,289,108,.82,128,_GY),bench:1},
 calf:{A:_P(100,68,180,0,.98,100,_GY),B:_P(100,60,180,0,.98,104,126)},
 crunch:{A:_P(110,124,268,220,.3,146,_GY),B:_P(110,124,236,220,.3,146,_GY),floor:1},
 legraise:{A:_P(96,124,270,92,.98,162,128),B:_P(96,124,270,92,.98,98,60),floor:1},
 hangraise:{A:_P(100,92,180,180,1,106,138,-1,1),B:_P(100,92,180,180,1,140,84,-1,1),bar:6},
 plank:{A:_P(104,112,252,20,.78,164,_GY),B:_P(104,108,252,20,.78,164,_GY)},
 wallsit:{A:_P(86,100,180,40,.6,118,_GY),B:_P(86,100,180,40,.6,118,_GY),wall:1},
 carry:{A:_P(100,68,180,0,.98,94,_GY),B:_P(100,68,180,0,.98,106,_GY)},
 rollout:{A:_P(100,102,125,3,1,70,_GY),B:_P(106,106,108,36,1,70,_GY),wheel:1},
 lat:{front:1,A:{r:8},B:{r:84}},
 fly:{front:1,fl:1,A:{r:88},B:{r:20}},
 shrug:{front:1,A:{r:6,u:0},B:{r:6,u:8}}
};
const _gap='var(--fgap,#fff)',_tint='var(--c,var(--move))';
function figPoints(P){const hip=[P.hx,P.hy],t=_v(P.t,FG.tor),sho=[hip[0]+t[0],hip[1]+t[1]],h=_v(P.aa,(FG.ua+FG.fa)*P.ex),a=_ik(sho,[sho[0]+h[0],sho[1]+h[1]],FG.ua,FG.fa,P.eb),l=_ik(hip,[P.fx,P.fy],FG.th,FG.sh,P.kb);return{hip,sho,el:a.e,hand:a.t,kn:l.e,an:l.t}}
const _f=n=>n.toFixed(1);
const _ln=(a,b,w,c)=>`<path d="M${_f(a[0])} ${_f(a[1])}L${_f(b[0])} ${_f(b[1])}" stroke="${c||'currentColor'}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const _front_n=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return[dy/d,-dx/d]};
function _gear(pk,P,Q){/* floor, benches, bars: pale, drawn first */
 let s=`<path d="M14 ${_GY+5}H186" stroke-width="2.5"/>`,k='';
 if(pk.back){const d=[(Q.sho[0]-Q.hip[0])/FG.tor,(Q.sho[1]-Q.hip[1])/FG.tor],n=[d[1],-d[0]],a=[Q.hip[0]+n[0]*14-d[0]*8,Q.hip[1]+n[1]*14-d[1]*8],b=[Q.sho[0]+d[0]*24+n[0]*14,Q.sho[1]+d[1]*24+n[1]*14];
  s+=_ln(a,b,10).replace('stroke="currentColor" ','');
  if(pk.seat){const sy=Q.hip[1]+14;s+=`<path d="M${P.hx-22} ${sy}H${P.hx+24}" stroke-width="9"/><path d="M${P.hx-8} ${sy+4}V${_GY+5}" stroke-width="5"/>`}
  else if(pk.tilt)s+=`<path d="M${Q.hip[0]+8} ${Q.hip[1]+16}V${_GY+5}M${Q.sho[0]-6} ${Q.sho[1]+8}L${Q.sho[0]-14} ${_GY+5}" stroke-width="4"/><path d="M${P.fx+8} 50V${_GY+5}" stroke-width="7"/>`;
  else if(pk.post)s+=`<path d="M${Q.hip[0]+6} ${Q.hip[1]+16}V${_GY+5}M${a[0]-4} ${a[1]+4}L${a[0]-10} ${_GY+5}" stroke-width="4"/>`;
  else s+=`<path d="M${_f(Math.min(a[0],b[0])+6)} ${_f(a[1]+4)}V${_GY+5}M${_f(Math.max(a[0],b[0])-6)} ${_f(a[1]+4)}V${_GY+5}" stroke-width="4"/>`}
 if(pk.bench)s+=`<path d="M44 ${_f(Q.sho[1]+14)}H92" stroke-width="10"/><path d="M52 ${_f(Q.sho[1]+18)}V${_GY+5}M86 ${_f(Q.sho[1]+18)}V${_GY+5}" stroke-width="4"/>`;
 if(pk.wall)s+=`<path d="M${P.hx-24} 16V${_GY+5}" stroke-width="6"/>`;
 if(pk.cable)s+=`<path d="M${pk.cable[0]} ${pk.cable[1]}V${_GY+5}" stroke-width="7"/>`;
 if(pk.bar!=null)k+=`<path d="M64 ${pk.bar}H136" stroke-width="4"/>`,s+=`<path d="M68 ${pk.bar}V${_GY+5}M132 ${pk.bar}V${_GY+5}" stroke-width="2.5"/>`;
 if(pk.bars!=null)k+=`<path d="M70 ${pk.bars+4}H132" stroke-width="4"/>`,s+=`<path d="M74 ${pk.bars+4}V${_GY+5}M128 ${pk.bars+4}V${_GY+5}" stroke-width="3"/>`;
 return `<g stroke="currentColor" fill="none" stroke-linecap="round" opacity=".16">${s}</g>`+(k?`<g stroke="currentColor" fill="none" stroke-linecap="round" opacity=".42">${k}</g>`:'')}
function figSVG(id,t){const L=EXI[id],pk=FPAT[figPat(id)]||FPAT.squat;if(pk.front)return _front(pk,L,t);
 const P=_lp(pk.A,pk.B,t),Q=figPoints(P),cl=pk.cable?`<path d="M${pk.cable[0]} ${pk.cable[1]}L${_f(Q.hand[0])} ${_f(Q.hand[1])}" stroke="currentColor" stroke-width="1.8" opacity=".45" fill="none"/><circle cx="${pk.cable[0]}" cy="${pk.cable[1]}" r="4.5" fill="none" stroke="currentColor" stroke-width="2" opacity=".4"/>`:'';
 let o=_gear(pk,P,Q)+cl;
 const leg2=pk.leg2?_ik(Q.hip,pk.leg2,FG.th,FG.sh,P.kb):_ik(Q.hip,[P.fx+(pk.floor?0:-7),P.fy],FG.th,FG.sh,P.kb),foot=(a,dx)=>_ln(a,[a[0]+dx,a[1]+2],7);
 o+='<g opacity=".34">'+_ln(Q.hip,leg2.e,15)+_ln(leg2.e,leg2.t,11)+foot(leg2.t,pk.floor?-4:10)+_ln(Q.sho,[Q.el[0]+4,Q.el[1]],10)+_ln([Q.el[0]+4,Q.el[1]],[Q.hand[0]+4,Q.hand[1]],8.5)+'</g>';
 const d=[(Q.sho[0]-Q.hip[0])/FG.tor,(Q.sho[1]-Q.hip[1])/FG.tor],hc=[Q.sho[0]+d[0]*13+(d[1]<-.5?4:d[1]>.5?-4:0),Q.sho[1]+d[1]*13];
 o+=`<g>${_ln(Q.hip,Q.sho,22)}<circle cx="${_f(hc[0])}" cy="${_f(hc[1])}" r="9.5" fill="currentColor"/>${_ln(Q.hip,Q.kn,19,_gap)}${_ln(Q.hip,Q.kn,15)}${_ln(Q.kn,Q.an,11)}${foot(Q.an,pk.floor?-4:10)}${_ln(Q.sho,Q.el,14,_gap)}${_ln(Q.el,Q.hand,12.5,_gap)}${_ln(Q.sho,Q.el,10)}${_ln(Q.el,Q.hand,8.5)}<circle cx="${_f(Q.hand[0])}" cy="${_f(Q.hand[1])}" r="4.4" fill="currentColor"/></g>`;
 const m=L.m,nT=_front_n(Q.sho,Q.hip),nU=_front_n(Q.sho,Q.el),nTh=_front_n(Q.hip,Q.kn),nSh=_front_n(Q.kn,Q.an);
 const seg=(a,b,n,off,f1,f2,w)=>{const p=f=>[a[0]+(b[0]-a[0])*f+n[0]*off,a[1]+(b[1]-a[1])*f+n[1]*off];return _ln(p(f1),p(f2),w,_tint)};
 if(m==='chest')o+=seg(Q.sho,Q.hip,nT,5.5,.12,.5,10);
 else if(m==='back')o+=seg(Q.sho,Q.hip,nT,-5.5,.1,.62,11);
 else if(m==='shoulders')o+=`<circle cx="${_f(Q.sho[0])}" cy="${_f(Q.sho[1])}" r="8.5" fill="${_tint}"/>`;
 else if(m==='biceps'||m==='triceps')o+=seg(Q.sho,Q.el,nU,0,.14,.9,7.5);
 else if(m==='core')o+=seg(Q.sho,Q.hip,nT,5,.55,.95,9);
 else if(m==='quads')o+=seg(Q.hip,Q.kn,nTh,4,.1,.9,8);
 else if(m==='hamstrings')o+=seg(Q.hip,Q.kn,nTh,-4,.1,.9,8);
 else if(m==='glutes')o+=`<circle cx="${_f(Q.hip[0])}" cy="${_f(Q.hip[1])}" r="9.5" fill="${_tint}"/>`;
 else if(m==='calves')o+=seg(Q.kn,Q.an,nSh,-3,.1,.85,7);
 return `<svg viewBox="0 -22 200 172" role="img" aria-label="${esc(L.n)} movement">${o+_prop(L,Q,pk)}</svg>`}
function _prop(L,Q,pk){const h=Q.hand,e=L.eq,x=_f(h[0]),y=_f(h[1]),K='var(--mut,#667)',G=`stroke="${_gap}" stroke-width="1.6" paint-order="stroke"`;
 if(pk.wheel)return `<circle cx="${x}" cy="${y}" r="8" fill="${K}" ${G}/><circle cx="${x}" cy="${y}" r="2.6" fill="${_gap}"/>`;
 if(pk.cable)return `<circle cx="${x}" cy="${y}" r="3.2" fill="${K}" ${G}/>`;
 if(e==='barbell')return `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${_gap}" stroke-width="6.4"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${K}" stroke-width="3.4"/><circle cx="${x}" cy="${y}" r="3.4" fill="${K}"/>`;
 if(e==='dumbbell')return `<rect x="${_f(h[0]-6.5)}" y="${_f(h[1]-5.5)}" width="13" height="11" rx="3" fill="${K}" ${G}/>`;
 if(e==='kettlebell')return `<path d="M${_f(h[0]-4.5)} ${_f(h[1]-1)}a4.5 4.5 0 0 1 9 0" fill="none" stroke="${K}" stroke-width="2.8"/><circle cx="${x}" cy="${_f(h[1]+4)}" r="8" fill="${K}" ${G}/>`;
 if(e==='cable')return `<path d="M${x} ${y}q18 4 30 18" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".45"/><circle cx="${x}" cy="${y}" r="3.2" fill="${K}" ${G}/>`;
 if(e==='band')return `<path d="M${x} ${y}q14 8 30 -2t30 4" fill="none" stroke="${K}" stroke-width="2.6" stroke-dasharray="1 4.5" stroke-linecap="round"/>`;
 return ''}
function _front(pk,L,t){const r=pk.A.r+(pk.B.r-pk.A.r)*t,u=(pk.A.u||0)+((pk.B.u||0)-(pk.A.u||0))*t,m=L.m,cx=100,sy=48-u,fl=pk.fl;let o=`<path d="M14 ${_GY+5}H186" stroke="currentColor" stroke-opacity=".16" stroke-width="2.5" stroke-linecap="round"/>`;
 const arm=s=>{const a=_r(r),sx=cx+s*16;let ex=sx+s*Math.sin(a)*24,ey=sy+2+Math.cos(a)*24,hx=sx+s*Math.sin(a)*46,hy=sy+2+Math.cos(a)*46;if(fl){const k=Math.max(0,Math.min(1,(r-20)/68));ex=cx+s*(22+22*k);ey=sy+14+6*k;hx=cx+s*(6+36*k);hy=sy+26-8*k}return[[sx,sy+2],[ex,ey],[hx,hy]]};
 const A=[arm(-1),arm(1)];
 o+=`<g>${_ln([cx-7,76],[cx-9,_GY],15)}${_ln([cx+7,76],[cx+9,_GY],15)}<rect x="${cx-16}" y="${sy-4}" width="32" height="${76-sy+8}" rx="14" fill="currentColor"/><circle cx="${cx}" cy="${sy-17}" r="9.5" fill="currentColor"/>`;
 A.forEach(a=>{o+=_ln(a[0],a[1],10)+_ln(a[1],a[2],8.5)});o+='</g>';
 if(m==='chest')o+=`<rect x="${cx-13}" y="${sy+3}" width="26" height="14" rx="7" fill="${_tint}"/>`;
 if(m==='shoulders')A.forEach(a=>{o+=`<circle cx="${_f(a[0][0])}" cy="${_f(a[0][1])}" r="8.5" fill="${_tint}"/>`});
 if(m==='back')o+=`<path d="M${cx-15} ${sy+1}L${cx} ${sy-7}L${cx+15} ${sy+1}" stroke="${_tint}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 A.forEach(a=>{const h=a[2];if(L.eq==='dumbbell'||L.eq==='kettlebell')o+=`<rect x="${_f(h[0]-6.5)}" y="${_f(h[1]-5.5)}" width="13" height="11" rx="3" fill="var(--mut,#667)" stroke="${_gap}" stroke-width="1.6" paint-order="stroke"/>`;else if(L.eq==='cable')o+=`<circle cx="${_f(h[0])}" cy="${_f(h[1])}" r="3.4" fill="var(--mut,#667)"/>`;else o+=`<circle cx="${_f(h[0])}" cy="${_f(h[1])}" r="4.4" fill="currentColor"/>`});
 return `<svg viewBox="0 -22 200 172" role="img" aria-label="${esc(L.n)} movement">${o}</svg>`}
const FMAP={bench:'press_flat',db_bench:'press_flat',close_bench:'press_flat',kb_floor:'press_flat',band_press:'press_flat',incline_db:'press_incl',incline_bb:'press_incl',machine_chest:'chest_s',pec_deck:'chest_s',pushup:'pushup',incline_pu:'pushup',diamond_pu:'pushup',dip:'dip',bench_dip:'dip',deadlift:'deadlift',rack_pull:'deadlift',sumo:'deadlift',row:'row_bent',db_row:'row_bent',kb_row:'row_bent',band_row:'row_seated',cable_row:'row_seated',tbar:'row_bent',chest_row:'row_seated',inv_row:'row_seated',pullup:'pullup',chinup:'pullup',assist_pu:'pullup',weighted_pu:'pullup',neutral_pu:'pullup',band_pu:'pullup',assist_dip:'dip',weighted_dip:'dip',lat_pd:'pulldown',band_pd:'pulldown',straight_arm:'pulldown',ohp:'ohp',db_press:'ohp',arnold:'ohp',kb_press:'ohp',pike_pu:'ohp',mach_press:'ohp_s',lat_raise:'lat',cable_raise:'lat',band_raise:'lat',front_raise:'lat',rear_fly:'fly',rev_pec:'fly',cable_fly:'fly',cable_cross:'fly',shrug:'shrug',face_pull:'pulldown',curl:'curl',db_curl:'curl',hammer:'curl',cable_curl:'curl',band_curl:'curl',incline_curl:'curl',conc_curl:'curl',ez_curl:'curl',preacher:'curl',pushdown:'pushdown',band_pushdown:'pushdown',oh_ext:'ohext',cable_oh:'ohext',kickback:'ohext',skull:'skull',squat:'squat',front_squat:'squat',goblet:'squat',kb_goblet:'squat',bw_squat:'squat',band_sq:'squat',jump_sq:'squat',hack:'squat',leg_press:'legpress',lunge:'lunge',split_sq:'lunge',bulgarian:'lunge',step_up:'lunge',leg_ext:'legext',wall_sit:'wallsit',rdl:'hinge',db_rdl:'hinge',good_morn:'hinge',sl_rdl:'hinge',back_ext:'hinge',kb_swing:'swing',leg_curl:'legcurl',seat_curl:'legcurl',nordic:'legcurl',band_lcurl:'legcurl',hip_thrust:'thrust',db_thrust:'thrust',glute_bridge:'bridge',sl_bridge:'bridge',cable_kick:'bridge',abductor:'legext',band_walk:'squat',calf:'calf',seat_calf:'calf',db_calf:'calf',bw_calf:'calf',plank:'plank',side_plank:'plank',mtn_climb:'plank',hollow:'legraise',dead_bug:'legraise',leg_raise:'legraise',hang_raise:'hangraise',cable_crunch:'crunch',bike_crunch:'crunch',pallof:'ohp',woodchop:'ohp',ab_wheel:'rollout',kb_carry:'carry'};
const figPat=id=>FMAP[id]||{chest:'press_flat',back:'row_bent',shoulders:'ohp',biceps:'curl',triceps:'pushdown',quads:'squat',hamstrings:'hinge',glutes:'bridge',calves:'calf',core:'crunch'}[EXI[id].m];
/* a loop per element: ease in and out, ends when the element leaves the page; still frame when reduced motion is on */
const _FA=new WeakMap();
function figPlay(el,id){if(!el)return;const o=_FA.get(el);if(o)o();const pk=FPAT[figPat(id)]||{};if(matchMedia('(prefers-reduced-motion:reduce)').matches||(pk.A&&JSON.stringify(pk.A)===JSON.stringify(pk.B))){el.innerHTML=figSVG(id,1);return}
 el.innerHTML=figSVG(id,0);let t0=null,run=true,fr=-1;const f=ts=>{if(!run||!el.isConnected)return;if(t0==null)t0=ts;const k=((ts-t0)/3000)%1,w=k<.12?0:k<.5?(k-.12)/.38:k<.62?1:1-(k-.62)/.38,e=w<.5?2*w*w:1-Math.pow(-2*w+2,2)/2,n=Math.round(e*30);if(n!==fr){fr=n;el.innerHTML=figSVG(id,n/30)}requestAnimationFrame(f)};requestAnimationFrame(f);_FA.set(el,()=>{run=false})}

const figMark=id=>`<div class="fig p-move" data-fig="${id}" role="img" aria-label="${esc(EXI[id].n)}, how it moves"></div>`;
const figThumb=id=>`<span class="fgt p-move" aria-hidden="true">${figSVG(id,1)}</span>`;
/* any element with data-fig that appears on the page starts looping */
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;const l=n.matches&&n.matches('[data-fig]')?[n]:[],q=n.querySelectorAll?[...n.querySelectorAll('[data-fig]')]:[];for(const e of l.concat(q))if(!_FA.has(e)||!e.firstChild)figPlay(e,e.dataset.fig)}}).observe(document.documentElement,{childList:true,subtree:true});
