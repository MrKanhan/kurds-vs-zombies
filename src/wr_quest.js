/* ---------- walking: tasks of the walk, as rules. The words are in wk_quest.js; here is only where, what and how much ----------
   Three lines run side by side: b = first steps, s = the story, c = one contract from a notice board.
   WS.q: b, s = number of the step (bn, sn = counted so far), c = the contract {b: board, p: half hour, i: place on the board, s: step, n: counted}, dn = contracts already done, v = towns seen today.
   A step is {k: kind, at: place, r: how near, n: how many, p: what lies there}. Kinds: go, hide, find, car, give, light are asked for by the phone and checked here;
   loot, kill, home are counted from the other rules; hold and night grow by one for every half minute the server sees you there. */
const wm_new=()=>({b:0,bn:0,s:0,sn:0,c:null,dn:[],v:{d:0,l:[]}}),wm_best=()=>({far:0,kill:0,goods:0,trips:0,jobs:0});
wkSave('q',wm_new);wkSave('best',wm_best);WS.q=wm_new();WS.best=wm_best();
wm_has=k=>k=='drop'||k=='build'?Object.hasOwn(WKACT,k):k=='wood'||k=='rock'?Object.hasOwn(WKACT,'gather'):k=='ride'?ON:true;
const WM_M=1.35,WM_HALF=18e5,WM_BEAT=28e3;/* metres in one unit, how long one set of contracts hangs, the shortest time between two counted half minutes */
const wm_town=n=>wkTowns().find(t=>t.n==n)||wkTowns()[0];
let wm_nr=null;function wm_near(x,z){const k=Math.round(x)+','+Math.round(z);if(wm_nr?.k!=k)wm_nr={k,l:wkTowns().map(t=>[Math.hypot(t.x-x,t.z-z),t]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])};return wm_nr.l}
const wm_memo=new Map(),wm_mem=(k,f)=>{k+='|'+PINS.length;let q=wm_memo.get(k);if(!q){if(wm_memo.size>500)wm_memo.clear();wm_memo.set(k,q=f())}return q};
/* a ruined house in a town, chosen by a word: always the same one. The thing lies on the ground floor, one step before a container of that house, because a player can surely walk there */
const wm_house=(t,s)=>wm_mem('h'+t.n+'|'+s,()=>{const r=rng(wkSeed(t.n+'|'+s));for(let m=0;m<60;m++){const a=r()*6.283,d=Math.sqrt(r())*t.r*.8,p=wkPlan(Math.floor((t.x+Math.cos(a)*d)/WKC),Math.floor((t.z+Math.sin(a)*d)/WKC)),L=p.c.filter(c=>c.h!=null&&!c.y),c=L[r()*L.length|0],h=c&&(p.h.find(h=>h.id==c.h)||p.h[c.h]);if(!h||Math.hypot(h.x-t.x,h.z-t.z)>t.r||wkPinNear(h.x,h.z,50))continue;const[u,v]=c.a!=null?[[0,1],[1,0],[0,-1],[-1,0]][c.a&3]:(q=>[(h.x-c.x)/q,(h.z-c.z)/q])(Math.hypot(h.x-c.x,h.z-c.z)||1);return{x:c.x+u*1.15,z:c.z+v*1.15,t:t.n}}return{x:t.x+8,z:t.z+8,t:t.n}});
/* is this spot free of houses? m = room around it */
const wm_free=(x,z,m)=>{const i=Math.floor(x/WKC),j=Math.floor(z/WKC);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const h of wkPlan(i+a,j+b).h)if(Math.hypot(h.x-x,h.z-z)<Math.max(h.w,h.d)*.72+m)return 0;return!wkPinNear(x,z,32)};
/* notice boards: number 0 stands before your own gate, the others in the middle of every town */
const wm_board=b=>!b?{x:wkHomeX()-2.6,z:wkHomeZ()+14.6,t:'',b:0}:wm_mem('b'+b,()=>{const t=wkTowns()[b-1];/* towns with streets: on the pavement next to the middle */if(typeof wcAt=='function')for(const o of[2,0])for(let k=0;k<150;k++){const a=k*2.4,d=4+k*.35,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(wcAt(x,z,o?0:.9)==o&&wcAt(x+.5,z+.5)==o&&wcAt(x-.5,z-.5)==o&&!wkPinNear(x,z,32))return{x,z,t:t.n,b}}for(let k=0;k<60;k++){const a=k*2.4,d=5+k*1.1,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(wm_free(x,z,1.6))return{x,z,t:t.n,b}}return{x:t.x+5,z:t.z,t:t.n,b}});
const wm_boardAt=(x,z,r=0)=>{if(Math.hypot(x-wkHomeX(),z-wkHomeZ())<(r||45))return 0;const i=wkTowns().findIndex(t=>Math.hypot(t.x-x,t.z-z)<90);if(i<0)return-1;const q=wm_board(i+1);return Math.hypot(q.x-x,q.z-z)<(r||14)?i+1:-1};
/* a box near your base, for the first steps */
const wm_crate=()=>wm_mem('k'+HOMEPIN.x+','+HOMEPIN.y,()=>{for(const[a,b]of[[36,34],[-36,34],[38,-6],[-38,-6],[34,-36],[-34,-36]]){const x=wkHomeX()+a,z=wkHomeZ()+b;if(!PINS.some(p=>{const d=Math.hypot(p.x*WKK-x,p.y*WKK-z);return d<34&&Math.hypot(p.x-HOMEPIN.x,p.y-HOMEPIN.y)>.5}))return{x,z,t:''}}return{x:wkHomeX()+36,z:wkHomeZ()+34,t:''}});
const wm_hood=i=>wm_near(wkHomeX(),wkHomeZ())[i],wm_mid=(t,r)=>({x:t.x,z:t.z,t:t.n,r});
/* ---- first steps ---- */
const WM_B=[()=>({k:'go',at:wm_board(0),r:4.5}),()=>({k:'hide'}),()=>({k:'find',at:wm_crate(),p:'crate'}),()=>({k:'car',n:250}),()=>{const t=wm_hood(0);return{k:'go',at:wm_mid(t),r:t.r}},()=>({k:'loot',n:1,at:wm_mid(wm_hood(0)),r:1e9}),()=>({k:'home',at:wm_mid({x:wkHomeX(),z:wkHomeZ(),n:''}),n:1,r:1e9})];
const WM_BL=[[['coins',50]],[['coins',50]],[['food',20],['med',1]],[['coins',50],['fuel',1]],[['coins',100]],[['coins',100]],[['coins',300],['med',2],['chest1',1]]];
/* ---- the story. [first step of the chapter, reward at its end] ---- */
const WM_C=[[0,[['coins',500],['xp',3],['chest1',1]]],[6,[['coins',900],['fuel',3],['chest2',1]]],[12,[['coins',1200],['gear',6],['chest2',1]]],[17,[['coins',1500],['med',4],['steel',4],['chest2',1]]],[23,[['coins',3000],['torch',3],['xp',10],['chest3',1]]]];
const wm_hs=(n,s)=>wm_house(wm_town(n),'story'+s),wm_hh=(i,s)=>wm_house(wm_hood(i),'story'+s),wm_go=n=>{const t=wm_town(n);return{k:'go',at:wm_mid(t),r:t.r*.8}},wm_hill=()=>{const t=wm_town('Akre');return{x:t.x+180,z:t.z-180,t:t.n}};
const WM_S=[()=>({k:'go',at:wm_board(0),r:4.5}),()=>({k:'find',at:wm_hh(0,1),p:'radio'}),()=>({k:'kill',at:wm_hh(0,1),r:90,n:8}),()=>({k:'find',at:wm_hh(0,2),p:'note'}),()=>({k:'find',at:wm_hh(1,3),p:'note'}),()=>({k:'home',at:wm_mid({x:wkHomeX(),z:wkHomeZ(),n:''}),r:1e9,n:1}),
  ()=>wm_go('Duhok'),()=>({k:'find',at:wm_hs('Duhok',4),p:'note'}),()=>({k:'loot',at:wm_mid(wm_town('Duhok')),r:480,n:3}),()=>({k:'find',at:wm_hs('Duhok',5),p:'note'}),()=>({k:'kill',at:wm_hs('Duhok',5),r:110,n:12}),()=>({k:'find',at:wm_hs('Atrush',6),p:'note'}),
  ()=>wm_go('Erbil'),()=>({k:'find',at:wm_hs('Erbil',7),p:'radio'}),()=>({k:'give',at:wm_hs('Erbil',7),L:[['scrap',100]],p:'radio'}),()=>({k:'hold',at:wm_hs('Erbil',7),r:45,n:6,p:'radio'}),()=>({k:'find',at:wm_hs('Erbil',8),p:'note'}),
  ()=>({k:'find',at:wm_hs('Chamchamal',9),p:'note'}),()=>wm_go('Sulaymaniyah'),()=>({k:'find',at:wm_hs('Sulaymaniyah',10),p:'note'}),()=>({k:'kill',at:wm_hs('Sulaymaniyah',10),r:110,n:15}),()=>({k:'find',at:wm_hs('Sulaymaniyah',11),p:'lamp0'}),()=>({k:'find',at:wm_hs('Piramagrun',12),p:'lamp'}),
  ()=>wm_go('Akre'),()=>({k:'find',at:wm_hs('Akre',13),p:'note'}),()=>({k:'give',at:wm_hill(),L:Object.hasOwn(WKACT,'gather')?[['wood',20]]:[['fuel',1],['cloth',2]],p:'pile'}),()=>({k:'light',at:wm_hill(),p:'pile'})];
/* ---- contracts. Four hang on every board, new ones every half hour. All of it comes from three numbers ---- */
const WM_K=['radio','clear','supply','trail','night','deliver','scout','hunt'],WM_G=[['med',2],['gear',3],['steel',2],['xp',2],['cloth',2],['fuel',2],['battery',1],['chest1',1]];
const wm_job=(b,p,i)=>wm_mem('j'+(b||HOMEPIN.x+','+HOMEPIN.y)+'|'+b+'|'+p+'|'+i,()=>{const o=wm_board(b),w=b||'home'+HOMEPIN.x+','+HOMEPIN.y,k=WM_K[((rng(wkSeed('kind|'+w+'|'+p))()*8|0)+i*3)%8],r=rng(wkSeed('job|'+w+'|'+p+'|'+i)),N=wm_near(o.x,o.z),t=N[r()*3|0],s=p%997+'.'+i+'.',H=(t,m)=>wm_house(t,s+m),back={k:'go',at:o,r:7,b:1};let S_,from=-1,T_=t.n;
  if(k=='radio'){S_=[{k:'find',at:H(t,1),p:'radio'},back];from=0}
  else if(k=='clear')S_=[{k:'kill',at:H(t,1),r:70,n:6+(r()*7|0)}];
  else if(k=='supply'){S_=[1,2,3].map(m=>({k:'find',at:H(t,m),p:'crate'}));S_.push(back);from=0}
  else if(k=='trail'){const u=N[1+(r()*3|0)];S_=[1,2,3].map(m=>({k:'find',at:H(t,m),p:'note',blind:m>1?1:0}));S_.push({k:'find',at:H(u,4),p:'crate'});T_=u.n}
  else if(k=='night'){S_=[{k:'night',n:14}];T_=''}
  else if(k=='deliver'){const F=N.filter(q=>q.s>1&&Math.hypot(q.x-o.x,q.z-o.z)>2500).slice(0,5),u=F[r()*F.length|0];S_=[{k:'find',at:o,p:'parcel'},{k:'go',at:wm_board(wkTowns().indexOf(u)+1),r:7,b:1}];from=0;T_=u.n}
  else if(k=='scout')S_=[1+(r()*2|0),3+(r()*2|0),5+(r()*2|0)].map(m=>({k:'go',at:wm_mid(N[m]),r:N[m].r}));
  else S_=[{k:'kill',at:wm_mid(t),r:t.r+40,n:14+(r()*11|0)}];
  /* pay for the way (about 11 units a second), for shots and for searching */
  let D=0,q=o,kills=0,find=0;for(const e of S_){if(e.at){D+=Math.hypot(e.at.x-q.x,e.at.z-q.z);q=e.at}if(e.k=='kill')kills+=e.n;if(e.k=='find')find++}
  const min=D/660+kills*.14+find*.5+(k=='night'?8:0),L=[['coins',Math.min(1500,Math.round((80+min*70)/10)*10)],[...WM_G[r()*WM_G.length|0]]];if(min>8)L.push(['chest1',1]);return{b,p,i,k,t:T_,o,st:S_,L,D:Math.round(D*WM_M),from}});
/* ---- which step a line is at: {st, n counted, i number, of how many}, or null when there is nothing ---- */
function wm_step(l){const q=WS.q;if(l=='b')return q.b<WM_B.length?{st:WM_B[q.b](),n:q.bn,i:q.b,of:WM_B.length}:null;if(l=='s')return q.b>=WM_B.length&&q.s<WM_S.length?{st:WM_S[q.s](),n:q.sn,i:q.s,of:WM_S.length}:null;if(!q.c)return null;const j=wm_job(q.c.b,q.c.p,q.c.i),st=j.st[q.c.s];return st?{st,n:q.c.n,i:q.c.s,of:j.st.length,j}:null}
const wm_in=(e,p,r)=>Math.hypot(p.x-e.x,p.z-e.z)<=r,wm_yard=()=>[wkHomeX()+4,wkHomeZ()+12.5],wm_got=(k,n)=>(WS.run.bag[k]||0)+(have(k)||0)>=n;
/* may this step end now? */
function wm_ok(w,e){const s=w.st,r=WS.run;if(!r)return 0;switch(s.k){case'go':return wm_in(e,s.at,s.r);case'hide':return 1;case'find':return wm_in(e,s.at,6);case'car':{const y=wm_yard();return r.car&&Math.hypot(r.car[0]-y[0],r.car[1]-y[1])*WM_M>=s.n}
  case'give':return wm_in(e,s.at,7)&&s.L.every(([k,n])=>wm_got(k,n));case'light':return wm_in(e,s.at,12)&&isNight();default:return w.n>=s.n}}
/* a step is done: count on, and pay at the end. It goes straight to the stores: the pay is sent to your base */
function wm_next(l){const q=WS.q;if(l=='b'){gain(WM_BL[q.b]);q.b++;q.bn=0}else if(l=='s'){q.s++;q.sn=0;const c=WM_C.findIndex((c,i)=>(WM_C[i+1]?.[0]??WM_S.length)==q.s);if(c>=0)gain(WM_C[c][1])}
  else{q.c.s++;q.c.n=0;const j=wm_job(q.c.b,q.c.p,q.c.i);if(q.c.s>=j.st.length){gain(j.L);q.dn=[...q.dn,j.b+'.'+j.p+'.'+j.i].slice(-24);q.c=null;WS.best.jobs++;track('job')}}}
/* something was counted by another rule */
function wm_hit(kind,m,e){for(const l of['b','s','c']){const w=wm_step(l);if(!w||w.st.k!=kind||w.st.at&&!wm_in(e,w.st.at,w.st.r))continue;const n=Math.min(w.st.n,w.n+m);if(l=='c')WS.q.c.n=n;else WS.q[l+'n']=n;if(n>=w.st.n)wm_next(l)}}
/* what would change if the phone said "I am here" now: a town not seen today, a long way by car, half a minute of watching. do_ = really do it */
function wm_here(e,do_){const r=WS.run,q=WS.q;let hit=0;if(!r)return 0;
  const T_=wkTowns(),i=T_.findIndex(t=>wm_in(e,t,t.r)),v=q.v.d==e.day?q.v.l:[];if(i>=0&&!v.includes(i)&&v.length<60){hit=1;if(do_){q.v={d:e.day,l:[...v,i]};track('town')}}
  /* the car is where the server last saw it, so its way is real; asked every few hundred metres */
  if(r.car){const a=r.qa||wm_yard(),d=Math.hypot(r.car[0]-a[0],r.car[1]-a[1]);if(d>300){hit=1;if(do_){r.qa=[r.car[0],r.car[1]];track('drive',Math.round(Math.min(d,(e.t-r.t0)/1000*34)*WM_M))}}}
  for(const l of['s','c']){const w=wm_step(l);if(!w||w.st.k!='hold'&&w.st.k!='night')continue;const ok=w.st.k=='hold'?wm_in(e,w.st.at,w.st.r):isNight()&&Math.hypot(e.x-wkHomeX(),e.z-wkHomeZ())>90,t=r['q'+l]||0;
    if(!ok)continue;if(e.t-t>75e3){hit=1;if(do_)r['q'+l]=e.t}else if(e.t-t>=WM_BEAT){hit=1;if(do_){r['q'+l]=e.t;const n=w.n+1;if(l=='c')q.c.n=n;else q.sn=n;if(n>=w.st.n)wm_next(l)}}}return hit}
Object.assign(WKACT,{quest(e,op,x){const q=WS.q,r=WS.run;if(!r)throw 'You are not outside';
  if(op=='step'){const w=['b','s','c'].includes(x)?wm_step(x):null;if(!w)return 0;if(!wm_ok(w,e))throw 'Not finished yet';if(w.st.k=='give')for(const[k,n]of w.st.L){const a=Math.min(n,r.bag[k]||0);r.bag[k]=(r.bag[k]||0)-a;if(!r.bag[k])delete r.bag[k];if(n>a)give(k,a-n)}wm_next(x);return 1}
  if(op=='here')return wm_here(e,1);
  if(op=='skip'){if(q.b<WM_B.length)q.b=WM_B.length;return 1}
  if(op=='drop'){q.c=null;return 1}
  if(op=='take'){const m=/^(\d{1,3})\.(\d{1,8})\.([0-3])$/.exec(String(x)),P=Math.floor(e.t/WM_HALF);if(!m||+m[1]>wkTowns().length||P-m[2]<0||P-m[2]>1)throw 'This contract is gone';if(q.dn.includes(x))throw 'This contract is gone';if(q.c)throw 'Finish your contract first';if(wm_boardAt(e.x,e.z)!=+m[1])throw 'Go to a notice board';q.c={b:+m[1],p:+m[2],i:+m[3],s:0,n:0};return 1}
  throw 'Not allowed'}});
/* every action of a walk passes here once: what the other rules did is counted by comparing before and after, so it does not matter how they work inside */
{const act=wkAct,sum=(b,...k)=>k.reduce((a,k)=>a+(b?.[k]||0),0);wkAct=function(n,a,e){const run=WS.run,b0=run&&{...run.bag},k0=S.kills,r=act(n,a,e),b1=WS.run?.bag,B_=WS.best;
  if(run&&Math.abs(e.x)<1e6)B_.far=Math.max(B_.far,Math.round(Math.hypot(e.x-wkHomeX(),e.z-wkHomeZ())*WM_M));
  if(n=='loot'){track('box');wm_hit('loot',1,e)}
  else if(n=='kill'){const m=S.kills-k0;if(m>0){track('okill',m);if(isNight())track('nkill',m);B_.kill=Math.max(B_.kill,WS.run?.k||0);wm_hit('kill',m,e)}}
  else if(n=='gather'){const w=sum(b1,'wood')-sum(b0,'wood'),s=sum(b1,'stone','ore')-sum(b0,'stone','ore');if(w>0)track('wood',w);if(s>0)track('rock',s)}
  else if(n=='drop'){/* one crate counts once, also when it is emptied in two goes */const q=WS.q,id=String(a[0]).slice(0,24);if(r&&(r.L?r.L.length:1)&&q.dr!=id){q.dr=id;track('drop')}}
  else if(n=='build'){if(r&&a[0]=='put')track('build')}
  else if(n=='home'&&run&&!WS.run){const g=wkLoad(b0);B_.trips++;B_.goods=Math.max(B_.goods,g);if(g>=3)track('goods');wm_hit('home',1,e)}
  /* killed outside (by the dead here, or by a player in another server part): what you carried for a contract is gone, and a watch starts again. q.t = the walk that is not finished yet; it is wiped by going home */
  const q=WS.q;if(run&&!WS.run&&n!='home'||n=='go'&&q.t&&q.t!=WS.run?.t0)wm_lost();q.t=WS.run?.t0||0;return r}}
function wm_lost(){const q=WS.q;if(wm_step('s')?.st.k=='hold')q.sn=0;if(q.c){const j=wm_job(q.c.b,q.c.p,q.c.i);if(j.from>=0)q.c.s=Math.min(q.c.s,j.from);if(j.k=='night')q.c.n=0}}
WKSV.quest={job:wm_job,step:wm_step,board:wm_board,B:WM_B,S:WM_S,C:WM_C,tasks:wm_tasks,TASK,DAY};
