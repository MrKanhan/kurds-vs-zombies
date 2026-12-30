/* ---------- air drops: where, when and what. Made from the clock and the id only, so every phone and the server know the same drops and nobody has to store them ----------
   The map is cut into parts of WO.cell units; each city has two parts of its own. In every part one crate is dropped per WO.per, and lives exactly WO.life from the moment it leaves the plane.
   id = part_part_number, for example 4_2_1500123 or c_3_1500123. t0 = when it leaves the plane, in ms of the shared clock. All places in world units */
const WO={life:9e5,fall:45e3,lead:15e3,per:12e5,cell:5000,hold:6e3,near:4.5};
/* the six qualities: name, colour, chance, guards */
const woQ=[{n:'Common',c:'#f4f1e6',w:38},{n:'Good',c:'#35d455',w:27},{n:'Rare',c:'#2f8dff',w:18},{n:'Epic',c:'#a94bff',w:10},{n:'Royal',c:'#ffc015',w:5},{n:'Legend',c:'#ff3323',w:1.6}];
/* only the bases of the map file and the fixed places of computer castles count: castles that are added later may reach a phone later than the server */
let wo_pg=null;const wo_pinN=()=>ON?WV0+WVP.reduce((n,s)=>n+s.length/4,0):PINS.length;
function wo_pins(){const n=wo_pinN(),k=n+'|'+(ON?0:HOMEPIN.x);if(wo_pg?.k!=k){wo_pg=new Map();wo_pg.k=k;wo_C.clear();const add=(x,z)=>{const q=wkFk(x,z);wo_pg.get(q)?.push([x,z])||wo_pg.set(q,[[x,z]])};for(let i=0;i<n;i++)add(PINS[i].x*WKK,PINS[i].y*WKK);if(!ON)add(wkHomeX(),wkHomeZ())}return wo_pg}
/* how far it is to the next base, up to 768 units */
function wo_pinD(x,z){const G_=wo_pins();let b=768;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const L=G_.get(wkFk(x+i*256,z+j*256));if(L)for(const p of L)b=Math.min(b,Math.hypot(p[0]-x,p[1]-z))}return b}
/* is a house here? */
const wo_house=(x,z)=>{const I_=Math.floor(x/WKC),J=Math.floor(z/WKC);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const h of wkPlan(I_+i,J+j).h)if(Math.hypot(h.x-x,h.z-z)<Math.max(h.w,h.d)*.75+3)return 1;return 0};
/* all parts of the map: [name, name] */
const wo_parts=(()=>{let L;return()=>L??=(()=>{const l=[];for(let c=0;c<6;c++)l.push(['c',c]);for(let i=0;i<5;i++)for(let j=0;j<5;j++)l.push([i,j]);return l})()})();
/* start times are spread evenly, neighbours far apart in time */
const wo_off=(a,b)=>a=='c'?(b&1)*WO.per/2+(b>>1)*WO.per/7:Math.floor(((a*5+b)*.618034+.21)%1*WO.per);
/* what can be inside: [key, least, most]. One place in the bag holds 20 of a kind, so crates hold few but good things. A key with ':' is not a good: shard:hero, gun:kind, car:part */
const woL={a:[['ammo',20,40],['food',20,40],['scrap',20,40]],b:[['med',1,2],['fuel',1,3],['gear',2,3],['cloth',1,2],['pom',1,3],['grenade',1,2]],c:[['steel',2,3],['battery',1,2],['molotov',2,3],['torch',1,1],['honey',1,3],['kilim',1,1],['xp',2,4],['chest1',1,1]],
  d:[['chest2',1,1],['key',1,2],['hour',1,2],['strike',1,2],['silver',1,1],['saffron',1,2],['shard',5,8]],e:[['chest3',1,1],['shard',10,18],['key',2,3]]};
/* how many of each list a quality gets, and coins */
const woR=[['aab',20,40],['aabb',20,40],['aabcc',30,60],['abccd',40,60],['abccdde',50,80],['accddee',50,80]];
function wo_roll(q,r){const L=[],put=(k,n)=>{const o=L.find(e=>e[0]==k);o?o[1]+=n:L.push([k,n])},pk=l=>l[r()*l.length|0],[s,c0,c1]=woR[q];put('coins',c0+(r()*(c1-c0+1)|0));for(const c of s){let e=pk(woL[c]);if(L.some(o=>o[0]==e[0]))e=pk(woL[c]);const n=e[1]+(r()*(e[2]-e[1]+1)|0);put(e[0]=='shard'?'shard:'+pk(Object.keys(HERO)):e[0],n)}
  const g=r(),h=r(),P=['eng','tank','arm','trunk','gun'][r()*5|0];if(q==5||q==4&&g<.35){const K=Object.keys(GUN).filter(k=>GUN[k].c>=2e3);let t=0;for(const k of K)t+=1/GUN[k].c;t*=h;let k=K[0];for(k of K)if((t-=1/GUN[k].c)<=0)break;put('gun:'+k,1)}if(q>=4&&g>=.35||q==3&&g<.25)put('car:'+P,1);return L}
/* one drop by its two part names and its number, or nothing where that part has no fitting place */
const wo_C=new Map();
function wo_make(a,b,k){const id=a+'_'+b+'_'+k;wo_pins();let d=wo_C.get(id);if(d!==undefined)return d;if(wo_C.size>600)wo_C.clear();const r=rng(wkSeed('drop|'+id)),T_=wkTowns(),t0=Math.round(wo_off(a,b)+k*WO.per+WO.lead+r()*(WO.per-WO.life-WO.lead)),ct=a=='c'?T_[b>>1]:null;d=null;
  const mine=ct?null:T_.filter(t=>t.x>=a*WO.cell&&t.x<(a+1)*WO.cell&&t.z>=b*WO.cell&&t.z<(b+1)*WO.cell);
  for(let i=0;i<70&&!d;i++){const u=r(),v=r(),w=r(),g=r();let x,z;if(ct){x=ct.x+Math.cos(u*6.2832)*Math.sqrt(v)*ct.r*.95;z=ct.z+Math.sin(u*6.2832)*Math.sqrt(v)*ct.r*.95}else if(i<30&&mine.length&&w<.45){const t=mine[g*mine.length|0],R=t.r*(.2+v*1.4)+20;x=t.x+Math.cos(u*6.2832)*R;z=t.z+Math.sin(u*6.2832)*R}else{x=(a+u)*WO.cell;z=(b+v)*WO.cell}
    x=Math.round(x*2)/2;z=Math.round(z*2)/2;const p=wo_pinD(x,z);if(p<(ct?60:95)||!ct&&p>460||wo_house(x,z))continue;d={id,x,z,t0}}
  if(d){/* better ones in cities, far from every town, and in the dark */let far=1e9,tn=null;for(const t of T_){const e=Math.hypot(t.x-d.x,t.z-d.z)-t.r;if(e<far){far=e;tn=t}}const night=(t0/6e4*12/DAYMIN)%24>=12?1:0,luck=(far<0?[0,.2,.5,1.1][tn.s]:Math.min(.9,far/1600))+night*.7;
    const W_=woQ.map((o,i)=>o.w*Math.pow(1+.25*luck,i));let s=r()*W_.reduce((p,c)=>p+c,0),q=0;while(q<5&&(s-=W_[q])>0)q++;Object.assign(d,{q,c:woQ[q].c,n:woQ[q].n,night,a:r()*6.2832,L:wo_roll(q,r)})}
  wo_C.set(id,d);return d}
/* a drop by its id. Only the one right way to write an id is taken */
function wo_of(id){const m=/^(c|\d)_(\d)_(\d{1,8})$/.exec(id);if(!m)return;const a=m[1]=='c'?'c':+m[1],b=+m[2];if(a=='c'?b>5:a>4||b>4)return;const d=wo_make(a,b,+m[3]);return d&&d.id===id?d:undefined}
/* every drop that is in the air or on the ground at the time t. lead: also those whose plane is on its way */
function wo_live(t,lead=0){const L=[];for(const[a,b]of wo_parts()){const d=wo_make(a,b,Math.floor((t-wo_off(a,b))/WO.per));if(d&&t>=d.t0-lead&&t<d.t0+WO.life)L.push(d)}return L}
/* ---- opening. WS.drp: o = the crate you are opening [id, since, x, z], got = what is still inside the crates you opened {id: [[key, number]]}. Guns, shards and car parts wait in WS.run.drp until you are home: they are lost with the trip */
wkSave('drp',()=>({o:null,got:{}}));
const wo_fit=(b,k,n)=>{let lo=0,hi=n;const c=b[k]||0;while(lo<hi){const m=(lo+hi+1)>>1;wkLoad({...b,[k]:c+m})<=wkSlots()?lo=m:hi=m-1}return lo};
/* a gun you have already comes as parts */
const wo_mine=L=>L.map(([k,n])=>k.startsWith('gun:')&&guns[k.slice(4)]?.own?['gear',8]:[k,n]);
/* step 0: begin, step 1: it is open, take what fits. Gives {L: what you got, rest: what stays inside, q} */
WKACT.drop=(e,id,s)=>{const r=WS.run,D=WS.drp,d=wo_of(String(id));if(!r)throw 'You are not outside';if(!d||e.t<d.t0||e.t>=d.t0+WO.life)throw 'Nothing is here';if(e.t<d.t0+WO.fall)throw 'It is still falling';if(!(Math.hypot(d.x-e.x,d.z-e.z)<=WO.near))throw 'Too far away';const old=Object.hasOwn(D.got,d.id)?D.got[d.id]:null;if(old&&!old.length)throw 'It is empty';
  if(!s){D.o=[d.id,e.t,e.x,e.z];return 1}const o=D.o;if(!old&&(!Array.isArray(o)||o[0]!==d.id||e.t-o[1]<WO.hold-600||e.t-o[1]>3e4||Math.hypot(o[2]-e.x,o[3]-e.z)>1.5))throw 'Hold still until it is open';
  const b={...r.bag},L=[],rest=[],sp=[];for(const[k,n]of old||wo_mine(d.L)){if(k.includes(':')){sp.push([k,n]);L.push([k,n]);continue}const m=wo_fit(b,k,n);if(m){b[k]=(b[k]||0)+m;L.push([k,m])}if(m<n)rest.push([k,n-m])}
  if(old&&!L.length)throw 'Your bag is full';const got={};for(const k in D.got){const q=wo_of(k);if(q&&e.t<q.t0+WO.life)got[k]=D.got[k]}got[d.id]=rest;D.got=got;D.o=null;r.bag=b;if(sp.length)r.drp=[...(r.drp||[]),...sp].slice(-40);return{L,rest,q:d.q}};
/* at home the special things become yours */
{const h=WKACT.home;WKACT.home=function(e,...a){const s=WS.run?.drp,L=h.call(this,e,...a);if(Array.isArray(s)&&!WS.run)for(const[k,n]of s){const[t,v]=k.split(':');if(t=='shard'&&HS[v]){HS[v].sh+=n;if(Array.isArray(L))L.push([k,n])}
  else if(t=='gun'&&guns[v]){if(guns[v].own)give('gear',8);else{guns[v].own=1;toast(`New gun: ${GUN[v].n}`)}}else if(t=='car'&&v in WS.car){/* never takes a level away */if((WS.car[v]|0)>=5){give('gear',6);continue}WS.car[v]=(WS.car[v]|0)+1;toast(`New for your car: ${wo_nm(k)}`)}}return L}}
const woCar={eng:'Engine part',tank:'Bigger fuel tank',arm:'Steel plates',trunk:'Bigger trunk',gun:'Gun mount'};
const wo_nm=k=>{const[t,v]=k.split(':');return t=='shard'?HERO[v].n+' shards':t=='gun'?GUN[v].n:t=='car'?woCar[v]:ITEM[k]?.n||{coins:'Coins'}[k]||k};
Object.assign(WKSV,{dropOf:wo_of,dropLive:wo_live,WO,woQ});
