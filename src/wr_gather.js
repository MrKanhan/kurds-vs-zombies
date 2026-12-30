/* ---------- gathering: the rules of trees, rocks and bushes. The phone and the server run the same lines ----------
   Saved part WS.gat: ax = hatchet, pk = pickaxe (0 bare hands, 1 stone, 2 iron, 3 steel, 4 master), g = what you took away {id: minute}, n = how much you gathered in all {good: amount},
   tk, t = how many blows you may report now, and when that was counted */
wkSave('gat',()=>({ax:1,pk:1,g:{},n:{},tk:14,t:0}));
/* things to build with are bulk goods: cheap on the market, needed in piles */
for(const[k,v]of[['wood',2],['stone',2],['ore',7],['fiber',2]])ITEM[k].v=v;
const WB_TOP=4;
/* one kind of thing: life, which tool, damage of one blow by tool level, what it holds at size 1, minutes until it is back */
const WB_K={tree:{hp:100,t:'ax',d:[7,16,24,34,51],g:[['wood',5.4]],back:240},dead:{hp:70,t:'ax',d:[8,18,28,36,71],g:[['wood',3.2]],back:240},
  rock:{hp:110,t:'pk',d:[6,16,24,37,56],g:[['stone',7]],back:360},ore:{hp:140,t:'pk',d:[4,14,24,36,47],g:[['ore',5.5],['stone',2.5]],back:480},bush:{hp:30,t:0,d:[16],g:[['fiber',4]],back:120}};
/* better tools waste less */
const WB_M=[.35,1,1.35,1.7,2.1];
/* trees: v 0 oak, 1 pine, 2 poplar, 3 olive, 4 dead. Rocks: v 0 to 2 limestone, 3 dark ore. Bushes: v 0 leafy, 1 thorny */
const wb_kd=c=>c.k=='rock'?c.v==3?'ore':'rock':c.k=='tree'?c.v==4?'dead':'tree':'bush';
const wb_lv=c=>{const t=WB_K[wb_kd(c)].t;return t?Math.max(0,Math.min(WB_TOP,WS.gat[t]|0)):0};
const wb_dmg=(c,l=wb_lv(c))=>{const K=WB_K[wb_kd(c)];return(K.d[l]??K.d[0])/K.hp};
/* what falls out between two amounts of damage (0 to 1) */
function wb_out(c,a,b,l=wb_lv(c)){const K=WB_K[wb_kd(c)],m=K.t?WB_M[l]:1,L=[];for(const[k,n]of K.g){const T=Math.max(1,Math.round(n*c.s*m)),q=Math.floor(T*Math.min(1,b)+1e-6)-Math.floor(T*Math.min(1,a)+1e-6);if(q>0)L.push([k,q])}return L}
/* what everybody shares while the world runs: {id: {x,z,d: damage 0 to 1,t: when,g: the minute it was taken away, or 0}}. The server keeps one for all, a phone keeps what it knows */
let wb_map=new Map();const WB_CAP=4000;
const wb_min=t=>Math.floor(t/6e4),wb_far=(c,g,t)=>g>0&&wb_min(t)-g<WB_K[wb_kd(c)].back&&wb_min(t)-g>-60;
const wb_gone=(c,t)=>wb_far(c,WS.gat.g[c.id],t)||wb_far(c,wb_map.get(c.id)?.g,t);
/* damage heals after ten minutes */
const wb_hurt=(c,t)=>{const q=wb_map.get(c.id);return q&&!q.g&&t-q.t<6e5?q.d:0};
function wb_note(c,d,g,t){wb_map.delete(c.id);wb_map.set(c.id,{x:c.x,z:c.z,d,g,t});if(wb_map.size>WB_CAP)wb_map.delete(wb_map.keys().next().value)}
/* n blows on one thing. Everything is checked before anything is changed */
WKACT.gather=function(e,id,n){const r=WS.run,G_=WS.gat,m=/^(-?\d{1,5}),(-?\d{1,5})n\d{1,3}$/.exec(String(id));if(!r)throw 'You are not outside';if(!m||!Number.isInteger(n)||n<1||n>14)throw 'Not allowed';
  if(!(Math.hypot((+m[1]+.5)*WKC-e.x,(+m[2]+.5)*WKC-e.z)<60))throw 'Too far away';const c=wkNode(String(id));if(!c)throw 'Nothing is here';if(!(Math.hypot(c.x-e.x,c.z-e.z)<6.5))throw 'Too far away';if(wb_gone(c,e.t))throw 'Nothing is here';
  const tk=Math.min(14,(+G_.tk||0)+Math.max(0,e.t-(+G_.t||0))/480);if(tk<n)throw 'Too fast. Wait a moment.';if(wkLoad(r.bag)>wkSlots())throw 'Your bag is full';
  const a=wb_hurt(c,e.t),b=Math.min(1,a+wb_dmg(c)*n+1e-6),L=wb_out(c,a,b),done=b>=1,B={...r.bag};for(const[k,q]of L)B[k]=(B[k]||0)+q;if(wkLoad(B)>wkSlots()+1)throw 'Your bag is full';
  r.bag=B;G_.tk=r2(tk-n);G_.t=e.t;for(const[k,q]of L)G_.n[k]=(G_.n[k]||0)+q;wb_note(c,b,done?wb_min(e.t):0,e.t);
  if(done){const now=wb_min(e.t),g={};let K=Object.keys(G_.g).filter(k=>now-G_.g[k]<480);if(K.length>89)K=K.slice(-89);for(const k of K)g[k]=G_.g[k];g[c.id]=now;G_.g=g}return{l:L,x:done?1:0}};
/* for the server part (server/wo_gather.js) and for the workshop: tool('ax') raises a tool by one */
Object.assign(WKSV,{gatUse(m){wb_map=m},gatGone:wb_gone,gatMin:wb_min,gatNote:wb_note,gatAlive:(c,g,t)=>wb_far(c,g,t),tool(k){if(k!='ax'&&k!='pk'||WS.gat[k]>=WB_TOP)throw 'Not possible now';return WS.gat[k]=(WS.gat[k]|0)+1}});
/* ---- where things grow and lie: called by wkPlan (walkplan.js). p = the plan with its houses, t = the town here.
   Every number is drawn before anything is left out, and nothing depends on the height, so places and ids are the same everywhere ---- */
function wb_nodes(i,j,key_,t,p){const r=rng(i*31337+j*7177),cx_=(i+.5)*WKC,cz=(j+.5)*WKC,wood=wkVn(i*.31+5,j*.31),pine=wkVn(i*.17+40,j*.17+9),iron=wkVn(i*.23+70,j*.23+3),edge=t?0:wkTownAt(cx_,cz,170)?1:0,out=[];let no=0,px=0,pz=0;
  const free=(x,z,m)=>!p.h.some(h=>Math.abs(h.x-x)<h.w*.5+m&&Math.abs(h.z-z)<h.d*.5+m||Math.abs(h.x-x)<h.d*.5+m&&Math.abs(h.z-z)<h.w*.5+m)&&!wkPinNear(x,z,30),
    put=(k,v,x,z,s,a,q,rr,m)=>{const id=key_+'n'+no++;if(x<i*WKC+.3||x>(i+1)*WKC-.3||z<j*WKC+.3||z>(j+1)*WKC-.3||!free(x,z,m)||out.some(o=>Math.hypot(o.x-x,o.z-z)<rr+o.r+.55))return;out.push({id,k,v,x,z,s,a,q,r:rr})};
  /* trees stand in groups: more than half of them near the one before */
  for(let m=0,n=t?3:Math.round(wood*wood*30+(1-wood)*4+edge*3);m<n;m++){let x=(i+r())*WKC,z=(j+r())*WKC;const u=r(),w=r(),f=r(),a=r()*6.283,q=r(),d=2.2+r()*5;if(m&&!t&&w<.62){x=px+Math.cos(f*6.283)*d;z=pz+Math.sin(f*6.283)*d}else{px=x;pz=z}
    const v=t?u<.5?4:u<.78?3:2:edge?u<.3?2:u<.6?3:u<.95?0:4:u<Math.max(0,(pine-.5)*3.4)?1:u<.92?0:u<.96?3:4,s=[2.75,2.5,2.45,2.5,2.4][v]*(.72+r()*.62);put('tree',v,x,z,s,a,q,(v==0||v==3?.085:.06)*s,t?1.6:1)}
  for(let m=0,n=t?2:3+(r()*4|0);m<n;m++){const x=(i+r())*WKC,z=(j+r())*WKC,u=r(),b=r(),s=(1+r()*1.5)*(b>.9&&!t?1.7:1),a=r()*6.283,q=r();put('rock',u<(iron>.6?.5:.13)?3:(u*97|0)%3,x,z,s,a,q,.42*s,1.2)}
  for(let m=0,n=t?5:9+(r()*8|0);m<n;m++){const x=(i+r())*WKC,z=(j+r())*WKC,u=r(),s=1.15*(.75+r()*.65),a=r()*6.283,q=r();put('bush',u<.62?0:1,x,z,s,a,q,.3,1)}
  return out}
