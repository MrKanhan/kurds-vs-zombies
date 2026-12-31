/* ---------- castles of computer players on the phone: the map, their trucks and raids, the warning at home, the fight at the wall, and their trucks when you are outside.
   The rules are in wr_npc.js. A small robot head and square brackets always show that nobody real is behind the name ----------
   WVM: v,m: what the server told us so far, n: pin number -> castle, w: raids between castles [from,to,start,arrival,won], r: the raid on its way to me, f: the fight at my wall, tr: trucks in the picture */
const WVM={v:0,m:0,n:new Map(),w:[],r:null,f:null,tr:[],tt:0,nx:420,hx:-1};
const wvT=()=>ON?netNow():Date.now();
/* the Kurdish form of a name with its sign */
function wvKu(n){const f=wvFirst(n),a=wvNm(n),k=a.slice(0,a.length-f.length)+(KU[f]||f);KU[a]??=k;KU[a+' #']??=k+' #'}
/* what the server told: r = {v,m,f: a city that comes in full,s: castles as short text,g: gone,w: new raids} */
function wvTake(r){const t=wvT();if(r){if(r.f>=0)for(const k of[...WVM.n.keys()])if(PINS[k].c==WVC[r.f]){WVM.n.delete(k);wvPut(k,null)}for(const k of r.g||[]){WVM.n.delete(k);wvPut(k,null)}
    for(const n of wvUnpack(r.s||'')){if(!PINS[n.s]?.wv)continue;WVM.n.set(n.s,n);wvKu(n)}for(const e of r.w||[])if(!WVM.w.some(o=>o[0]==e[0]&&o[2]==e[2]))WVM.w.push(e);WVM.v=r.v;WVM.m=r.m;if(r.m!=7){clearTimeout(WVM.to);WVM.to=setTimeout(netWorld,1200)}}
  WVM.w=WVM.w.filter(e=>2*e[3]-e[2]>t);const c={};for(const k of WVM.n.keys())c[PINS[k].c]=(c[PINS[k].c]||0)+1;for(const[k,n]of WVM.n)wvPut(k,n,t,c[PINS[k].c]<=100)}
/* alone: the bases near home are the neighbours */
function wvAlone(){const h=HOMEPIN.x+PINS.length;if(ON||WVM.hx==h)return;WVM.hx=h;WVM.n.clear();for(const p of PINS)if(p.t=='base'){const l=Math.min(6,p.l);WVM.n.set(p.id,p.nv={s:p.id,g:(p.seed||p.id)&63,b:WVE,al:0,k:0,u:0,fix:[2000,2700,4200,8000,14500,22000][l-1]})}}
/* ---- the map: trucks, raiders on their way, the sign over the names ---- */
const wvPin=k=>k<0?HOMEPIN:PINS[k];
function wvTrucks(){const t=wvT(),R=mv.w*.95+6;WVM.tr.length=0;for(const[k,n]of WVM.n){const p=PINS[k];if(!p||Math.abs(p.x-mv.x)>R+20||Math.abs(p.y-mv.y)>R+20)continue;const q=wvTrip(n,t);if(q){q.s=k;WVM.tr.push(q)}if(WVM.tr.length>=36)break}}
function wvCar(x,y,a,s){putUnit('technical',Q(x),mh(x,y)+.02*OSB,Q(y),a,T*9,0,0,0,0,s*OSB,msc,minst)}
const wvAt=(q,t)=>{const T1=(q.t1-q.t0-15e4)/2,e=t-q.t0;return e<T1?e/T1:e<T1+15e4?1:Math.max(0,1-(e-T1-15e4)/T1)};
const wvMe0=mapExtra;mapExtra=function(dt){wvMe0(dt);if(roadC||mode!='map')return;wvAlone();const t=wvT();if((WVM.tt-=dt)<0){WVM.tt=1.5;if(mv.w<300)wvTrucks();else WVM.tr.length=0}
  for(const q of WVM.tr){if(t>q.t1)continue;const p=PINS[q.s],f=wvAt(q,t),back=t>q.t0+(q.t1-q.t0+15e4)/2;wvCar(lerp(p.x,q.X,f),lerp(p.y,q.Y,f),Math.atan2(q.X-p.x,q.Y-p.y)+(back?Math.PI:0),.46)}
  if(mv.w<420)for(const e of WVM.w)wvMarch(e[0],e[1],e[2],e[3],t);if(WVM.r&&!WVM.f)wvMarch(WVM.r.s,-1,WVM.r.t0,WVM.r.t1,t)};
/* a raid: three trucks in a row, there and back */
function wvMarch(s,to,t0,t1,t){const a=wvPin(s),b=wvPin(to);if(!a||!b)return;const T_=t1-t0,e=t-t0,go=e<T_,L=Math.hypot(b.x-a.x,b.y-a.y)||1,A_=Math.atan2(b.x-a.x,b.y-a.y)+(go?0:Math.PI);for(let i=0;i<3;i++){const f=(go?e/T_:2-e/T_)-(go?1:-1)*i*2.6*OSB/L;if(f<0||f>1)continue;wvCar(lerp(a.x,b.x,f),lerp(a.y,b.y,f),A_,.6-.05*i)}}
function wvLine(a,b,c,w){const p=mpt(a.x,a.y),q=mpt(b.x,b.y);cx.setLineDash([9,7]);cx.lineDashOffset=-T*24;cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();cx.moveTo(...p);cx.lineTo(...q);cx.stroke();cx.setLineDash([])}
/* the head of a robot: this one is played by the computer */
function wvSign(x,y,k){cx.save();cx.translate(x,y);cx.scale(k,k);cx.fillStyle='#0e2a38';cx.strokeStyle='#cfe9f5';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(0,-5);cx.lineTo(0,-8.5);cx.stroke();cx.beginPath();cx.roundRect(-6.5,-5,13,10,3);cx.fill();cx.stroke();cx.fillStyle='#8fe0ff';cx.beginPath();cx.arc(0,-9,1.6,0,7);cx.arc(-2.7,-.6,1.5,0,7);cx.arc(2.7,-.6,1.5,0,7);cx.fill();cx.restore()}
const wvMl0=mapLabels;mapLabels=function(ks){if(!roadC&&mode=='map'){const t=wvT();if(mv.w<420)for(const e of WVM.w)if(e[3]>t)wvLine(wvPin(e[0]),wvPin(e[1]),'rgba(255,120,84,.75)',2.5);if(WVM.r&&!WVM.f)wvLine(wvPin(WVM.r.s),HOMEPIN,'rgba(255,60,40,.95)',4)}wvMl0(ks);
  if(!roadC&&mode=='map'&&mv.w<200)for(const k of WVM.n.keys()){const p=PINS[k];if(!p||!p.npc||p.dead||mv.w>p.zm||Math.abs(p.x-mv.x)>mv.w||Math.abs(p.y-mv.y)>mv.w)continue;const q=mpt(p.x,p.y,1.1*OS);if(q[0]<-30||q[0]>VW+30||q[1]<-30||q[1]>VH+30)continue;wvSign(q[0],q[1]-(mv.w<p.zn?14:12*ks+4)-6*ks,mv.w<p.zn?1.1:.9*ks)}};
/* ---- the sheet of a castle ---- */
const WVDO={home:'At home',sleep:'Everybody sleeps',go:'Their truck drives to {}',load:'Their truck loads at {}',back:'Their truck comes home from {}',war:'They raid {}'};
const wvPs0=pinSheet;pinSheet=function(p){wvPs0(p);if(!p.npc||!p.nv)return;const n=p.nv,e=$('#sheet'),t=wvT(),win=Math.max(6,Math.min(96,Math.round(50+(S.power*.62-p.l*340-150)/28))),dd=e.querySelectorAll('dd'),s=e.querySelector('small');s.textContent=`Computer player, level ${p.l}`;dd[2].textContent=win+'%';dd[2].className=win>60?'ok':win<35?'no':'';
  const b=document.createElement('p');b.className='wvi';const T_=wvTrip(n,t),w=WVM.w.find(q=>q[0]==n.s),d=w?WVDO.war.replace('{}',wvName(WVM.n.get(w[1])||n)):T_?WVDO[['go','load','back'][T_.ph]].replace('{}',T_.to):wvSleep(n,t)?WVDO.sleep:WVDO.home;
  b.innerHTML=`<span>${WVCH[wvChar(n)]}</span>${n.al?`<span>Alliance <b data-raw>${WVTG[(n.al-1)%WVTG.length]}</b></span>`:''}<em></em>`;b.lastChild.textContent=d;s.after(b);
  if(ON&&NET.ok)netSend('npci',{s:p.id}).then(r=>{if(mapSel!=p||!b.isConnected)return;dd[0].textContent=fmt(r.pw);dd[1].lastChild.textContent=fmt(r.loot);if(r.mad){const m=document.createElement('span');m.className='no';m.textContent='Angry with you';b.insertBefore(m,b.lastChild)}},()=>{})};
/* ---- a raid is coming ---- */
const wvBar=document.createElement('div');wvBar.id='wvw';wvBar.hidden=true;stage.append(wvBar);
function wvComing(m){if(WVM.r&&WVM.r.t0==m.t0)return;const n=WVM.n.get(m.s);if(n)wvKu(n);else{const f=m.by.replace(/ \d+$/,'');KU[f+' #']??=f+' #'}WVM.r={...m,go:0};snd('alarm');snd('drum',1,.3);wvDraw()}
function wvCalled(){if(!WVM.r)return;WVM.r=null;wvDraw();toast('The raiders turned back')}
function wvNews(){if(WVM.f)wvOver();WVM.r=null;wvDraw()}
const wvClock=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
function wvDraw(){const r=WVM.r,f=WVM.f,on=f||r;wvBar.hidden=!on||mode=='raid'||mode=='title'||mode=='drop';if(!on){WVM.bk='';return}const k=(f?'f':'r'+r.go)+mode;if(k!=WVM.bk){WVM.bk=k;wvBar.className=f?'f':'';wvBar.innerHTML=(f?`<b>Defend your base!</b><i id="wvt"></i><small id="wvn"></small>`:`<b></b><i id="wvt"></i>${r.go?'':`<button class="b dim" data-a="wvsee">Who?</button>${mode=='map'?'<button class="b red" data-a="homepin">Go home</button>':''}`}`);if(!f)wvBar.firstChild.textContent=r.go==2?`${r.by} attacks your base`:`${r.by} is coming to raid you`}
  const s=f?f.t:(r.t1-wvT())/1e3,e=$('#wvt'),x=s>0?wvClock(s):'';if(e.dataset.v!=x){e.dataset.v=x;e.textContent=x}if(f){const e=$('#wvn');if(e.dataset.v!=f.n){e.dataset.v=f.n;e.textContent=`Attackers left: ${f.n}`}}}
A.wvsee=()=>{const p=WVM.r&&PINS[WVM.r.s];if(!p)return;if(mode!='map')setMode('map');flyMap(p.x+10*SX(),p.y+3,105,900);pinSheet(p)};
/* ---- the fight at my wall. It needs daylight (alone the days are short, so it is a short fight) and me at home; else the server (or the same rules here) works it out ---- */
const wvCan=()=>mode=='home'&&!raid&&!isNight()&&12-S.clock>(ON?160/60*12/DAYMIN:7)&&!HOME.u.some(isZu);
function wvGo(){const r=WVM.r;if(!ON){r.go=1;return wvStart(wvForce(r.pw,r.t0%1e6),r.l)}if(!NET.ok)return;r.go=1;netSend('npcdef',{s:1}).then(f=>{if(WVM.r!=r)return;if(f&&mode=='home')wvStart(f.f,f.l);else r.go=2},()=>r.go=2)}
function wvStart(force,l){const p=PINS[WVM.r.s],dx=p?p.x-HOMEPIN.x:1,dy=p?p.y-HOMEPIN.y:0,L=HOME.b.filter(b=>b.k!='wall'&&b.k!='gate'),F=WVM.f={t:ON?150:62,at:0,l,hq:0,L,d0:new Set(L.filter(b=>b.hp<=0)),hp:new Map(HOME.b.map(b=>[b.id,b.hp])),od:HOME.onDown,n:0,fc:force,w2:ON?128:46,dx,dy};
  HOME.onDown=b=>{if(b.s>1)toast(`${B[b.k].n} destroyed`,1);if(b.k=='hq')F.hq=1};
  /* everybody to the wall, the same people as at night */HOME.u=HOME.u.filter(u=>!u.wk);HOME.u.forEach(u=>delete u.park);const G=S.jobs.guard;for(let i=0;i<G;i++){const a=i/G*6.28;const u=buff(spawn(HOME,'rifle',15.5+Math.cos(a)*4,15.5+Math.sin(a)*4,'h',2));u.post={x:15.5+Math.cos(a)*5.9,y:15.5+Math.sin(a)*5.9};u.gd=1}let j=0;for(const k of MEN)for(let i=0;i<(S.def[k]||0);i++){const a=j++*2.4,u=buff(spawn(HOME,k,15.5+Math.cos(a)*3.6,15.5+Math.sin(a)*3.6,'h',2));u.post={x:15.5+Math.cos(a)*5.3,y:15.5+Math.sin(a)*5.3}}
  F.n=wvWave(F,1);snd('alarm');snd('drum');toast('They are at the gate! Everyone to the wall!',1);wvDraw()}
/* they come from the side where their castle is. A second, smaller group follows */
function wvWave(F,m){const{fc:force,dx,dy,l}=F;let i=0;for(const k in force)for(let q=0,n=Math.ceil(force[k]*m-.01);q<n;q++){const o=(U[k].m?3.2:.6)+(i%3)*.8,s=15+((i*5.3+q)%17-8)*(U[k].m?1.1:.8),x=Math.abs(dx)>Math.abs(dy)?dx>0?30-o:o:s,y=Math.abs(dx)>Math.abs(dy)?s:dy>0?30-o:o;const u=spawn(HOME,k,x,y,'e',l);u.wv=1;i++}return i}
/* the fight is over: clean up. Returns what is left of every building */
function wvOver(){const F=WVM.f;if(!F)return null;WVM.f=null;HOME.onDown=F.od;const b=[];for(const q of HOME.b){const h=F.hp.get(q.id);if(h!=null&&q.hp<h-.5)b.push([q.id,r2(q.hp/q.max)])}if(ON)for(const q of HOME.b)q.rh=null;if(isNight())HOME.u=HOME.u.filter(u=>u.team!='e');else{HOME.u=[];park()}return b}
function wvEnd(){const F=WVM.f,r=WVM.r,L=F.L.filter(b=>HOME.b.includes(b)&&!F.d0.has(b)),pct=L.length?L.filter(b=>b.hp<=0).length/F.L.length:0,b=wvOver();if(ON){netSend('npcdef',{pct:r2(pct),hq:!!F.hq,b}).catch(()=>{});if(r)r.go=1;return wvDraw()}
  /* alone: the same loss as the server takes */const s=pct>=1?3:pct>=.66?2:pct>=.33||F.hq?1:0,c=s?Math.round(Math.min(S.coins*.15,4500)*Math.max(.33,pct)):0;for(const[id,f]of b){const q=HOME.b.find(q=>q.id==id);q.hp=Math.min(F.hp.get(id),q.max*(1-(1-f)*.5))}S.coins=Math.max(0,S.coins-c);snd(s?'boss':'win');netNews({t:'raid',npc:1,by:r.by,sl:r.s,s,c,p:Math.round(pct*100)});wvDraw()}
/* alone: a neighbour comes by from time to time */
function wvPlan(){wvAlone();const P=Math.max(2500,calcPower());let b=null,bs=1e9;for(const n of WVM.n.values()){const p=PINS[n.s];if(!p||p.dead)continue;const d=Math.hypot(p.x-HOMEPIN.x,p.y-HOMEPIN.y)*(1+Math.abs(Math.log(n.fix/P)))*(.7+Math.random()*.6);if(d<bs){bs=d;b=p}}if(!b)return;const pw=Math.round(Math.max(P*.6,Math.min(P*1.05,b.nv.fix))),t=wvT();wvComing({s:b.id,by:pinName(b),pw,l:wvLv(pw),t0:t,t1:t+12e4})}
function wvTick(dt){const r=WVM.r,f=WVM.f;if(f){if(mode=='raid'){wvOver();if(r)r.go=2;return wvDraw()}if(ON||!(paused||panel))f.t-=dt;if((f.at-=dt)<0){f.at=.2;f.n=HOME.u.filter(u=>u.team=='e'&&u.hp>0).length;if(f.w2&&(f.t<f.w2||!f.n)){f.w2=0;f.n+=wvWave(f,.7);snd('drum');toast('More of them are coming!',1)}if(!f.n||f.t<=0||!f.L.some(b=>b.hp>0))return wvEnd();wvDraw()}return}
  if(r){const t=wvT();if(t>=r.t1&&!r.go){if(wvCan())return wvGo();if(!ON)r.t1=Math.max(r.t1,t+4e3);else if(t>r.t1+17e3)r.go=2}if(ON&&t>r.t1+4e5)WVM.r=null;if((WVM.dt=(WVM.dt||0)-dt)<0){WVM.dt=.25;wvDraw()}return}
  if(!ON&&mode=='home'&&!paused&&!panel&&!isNight()&&(WVM.nx-=dt)<0){WVM.nx=1200+Math.random()*900;wvPlan()}}
const wvRt0=rallyTick;rallyTick=function(dt){wvRt0(dt);wvTick(dt)};
if(!ON)A.revenge??=i=>{close();setMode('map');const p=PINS[i];if(!p)return;flyMap(p.x+10*SX(),p.y+3,170,900);pinSheet(p)};
/* ---- outside on foot: their trucks drive past where the map shows them, with armed people inside. Gatherers defend themselves, some raiders begin.
   A group is {k: its trip, n: the castle, q: the trip, c: the truck, men, st: 'go', 'fight' or 'loot', x,z: world place}. It lives on this phone only; the goods are bounded by the rule npcloot ---- */
const wvWho=n=>ON?tr(wvName(n)):pinName(PINS[n.s]);
const WVW={L:new Map(),no:new Set(),t:0};
const wvGone=o=>{for(const u of[o.c,...o.men]){const i=WK.W.u.indexOf(u);if(i>=0)WK.W.u.splice(i,1)}wkCol('wv'+o.k);if(o.box)scn.remove(o.box);WVW.L.delete(o.k)};
function wvMeet(k,n,q){const l=wvLv(wvPow(n,wvT())),x=q.x*WKK-WK.ox,z=q.y*WKK-WK.oz,c=spawn(WK.W,'technical',x,z,'e',l),o={k,id:n.s,n,q,l,c,men:[],st:'go',x:q.x*WKK,z:q.y*WKK,cd:2,far:0,wild:wvChar(n)==1&&wvR(n.s,q.k,31)<.6};c.hp=c.max=260+60*l;c.py=wkGy(x,z);c.fa=q.a;if(ON)wvKu(n);c.name=wvWho(n);if(q.ph==1)wvOut(o,2);WVW.L.set(k,o);return o}
/* people get out of the truck */
function wvOut(o,want){const K=['rifle','shotgun','rifle','gunner','rifle'];while(o.men.length<want){const i=o.men.length,a=o.c.fa+(i%2?1.4:-1.4)+i*.25,x=o.c.x+Math.sin(a)*(1.7+i*.2),z=o.c.y+Math.cos(a)*(1.7+i*.2);const u=spawn(WK.W,K[(i+o.id)%5],x,z,'e',o.l);/* real people (wk_folk.js), the first one is the owner himself; the way of fighting stays */kn_dress(u,o.n,o.l,i);u.kk=K[(i+o.id)%5];u.g=u.kk=='gunner'?'mg':u.kk=='shotgun'?'shot':'ak';u.py=wkGround(x,z,o.c.py+.6);u.fa=a;u.sd=i%2?1:-1;o.men.push(u)}}
function wvAlarm(o,first){if(o.st!='go')return;o.st='fight';wvOut(o,Math.min(5,2+(o.l>2)+(o.l>4)));toast(first?'Raiders! They saw you.':'They shoot back!',1);snd('alarm',.6);const r=1.05,c=o.c;wkCol('wv'+o.k,[[c.x-r,c.x+r,c.y-r,c.y+r,c.py-.5,c.py+1,'c']])}
/* one shot of u at me. Far away, moving or crouching I am hard to hit */
function wvShot(u,d,dmg,h,vol,s){const me=WK.me,miss=Math.random()<.34+d*.012+(me.crouch?.18:0)+Math.min(.25,Math.hypot(me.vx,me.vz)*.06),t=miss?{k:'none',x:me.x+rn(2),y:me.z+rn(2),hp:1e9,team:'h'}:wkPu();u.flash=.12;u.atk=1;snd(s,Math.max(.2,vol-d/60));fire1(WK.W,u.x,u.y,h,t,dmg*(1+(u.l-1)*.1)*(wkIn()?.5:1),'b',0,'e')}
function wvMan(o,u,dt){const me=WK.me,dx=me.x-u.x,dz=me.z-u.y,d=Math.hypot(dx,dz)||1;u.hit-=dt;u.flash-=dt;u.cool-=dt;u.atk=Math.max(0,(u.atk||0)-dt*4);if((u.lt=(u.lt||0)-dt)<0){u.lt=.4+Math.random()*.2;u.see=!me.dead&&d<46&&(!me.hidden||d<6)&&wkSee(u.x,u.py+1,u.y,me.x,me.y+(me.crouch?.5:1),me.z)}
  const close=u.kk=='shotgun'?8:17,go=!u.see&&d>3?1:d>close?1:0;let mx=0,mz=0;if(!me.dead&&d<90){if(go){mx=dx/d;mz=dz/d}else{/* step from side to side */u.st_=(u.st_||0)-dt;if(u.st_<0){u.st_=1+Math.random()*1.6;u.sd=Math.random()<.35?0:-(u.sd||1)}mx=-dz/d*(u.sd||0);mz=dx/d*(u.sd||0)}}
  const sp=mx||mz?2.3:0,ox=u.x,oz=u.y;if(sp){const a=u.av||0,c=Math.cos(a),s=Math.sin(a);u.x+=(mx*c-mz*s)*sp*dt;u.y+=(mx*s+mz*c)*sp*dt;if(wkPush(u,.28,u.py,1.1,'y')&&Math.hypot(u.x-ox,u.y-oz)<sp*dt*.6)u.av=(u.av||.4*(u.sd||1))*1.08;else if(u.av)u.av*=1-dt;if(Math.abs(u.av||0)>1.7)u.av=0}
  const da=Math.atan2(dx,dz)-u.fa;u.fa+=Math.atan2(Math.sin(da),Math.cos(da))*Math.min(1,dt*8);const h=wkGround(u.x,u.y,u.py);u.py=h>u.py?h:Math.max(h,u.py-dt*7);u.mv=sp?1:0;u.t+=dt*Math.max(.6,sp*.8);
  if(u.see&&u.cool<=0&&d<(u.kk=='shotgun'?13:40)){const g=u.kk=='gunner';u.n=(u.n||0)+1;u.cool=g?u.n%5?.14:2.4:u.kk=='shotgun'?1.7:.75+Math.random()*.7;wvShot(u,d,u.kk=='shotgun'?15:g?4:8,.95,.9,g?'mg':u.kk=='shotgun'?'shot':'rifle')}}
wkMod({name:'npc',start(){wvAlone();WVW.L.clear();WVW.t=1},stop(){for(const o of[...WVW.L.values()])wvGone(o)},died(){for(const o of WVW.L.values())o.st=='fight'&&(o.st='go')},
  hit(u){for(const o of WVW.L.values())if(o.c==u||o.men.includes(u))wvAlarm(o)},
  shift(){for(const o of WVW.L.values())if(o.box)o.box.position.set(o.x-WK.ox,o.by-WK.oy,o.z-WK.oz)},
  tick(dt){const me=WK.me,X=wkX(me.x),Z_=wkZ(me.z),t=wvT();if((WVW.t-=dt)<0){WVW.t=.8;if(WVW.L.size<(LOWQ?2:3))for(const[k,n]of WVM.n){const p=PINS[k];if(!p||Math.abs(p.x*WKK-X)>2600||Math.abs(p.y*WKK-Z_)>2600)continue;const q=wvTrip(n,t),id=k+'.'+q?.k;if(!q||WVW.L.has(id)||WVW.no.has(id))continue;const d=Math.hypot(q.x*WKK-X,q.y*WKK-Z_);if(d<185&&d>26){wvMeet(id,n,q);break}}}
    if(wkPu().hit>0)wkPu().hit-=dt;/* else I would stay white after a hit */
    for(const o of[...WVW.L.values()]){const c=o.c,q=o.q,d=Math.hypot(o.x-X,o.z-Z_);
      if(o.st=='loot'){if(d>160||t>o.end)wvGone(o);else for(const u of o.men)if(u.hp>0)wvMan(o,u,dt);continue}
      if(d>210||o.st=='go'&&t>q.t1){wvGone(o);continue}
      c.hit-=dt;c.flash-=dt;c.atk=Math.max(0,(c.atk||0)-dt*4);
      if(o.st=='go'){const p=PINS[o.id],T1=(q.t1-q.t0-15e4)/2,e=t-q.t0,f=wvAt(q,t),load=e>=T1&&e<T1+15e4,wx=lerp(p.x,q.X,f)*WKK,wz=lerp(p.y,q.Y,f)*WKK,w={x:wx-WK.ox,z:wz-WK.oz};/* round houses, not through them */wkPush(w,1.15,c.py+.4,1.1);const nx=w.x-c.x,nz=w.z-c.y,m=Math.hypot(nx,nz);if(m>6){c.x=w.x;c.y=w.z}else{const s=1-Math.exp(-dt*5);c.x+=nx*s;c.y+=nz*s}if(m>.25){const a=Math.atan2(nx,nz)-c.fa;c.fa+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*3.5)}
        o.x=wkX(c.x);o.z=wkZ(c.y);c.hide=WMASK&&waterAt(o.x/WKK,o.z/WKK)?1:0;const h=wkGround(c.x,c.y,c.py,.6);c.py=Math.abs(h-c.py)>3?h:lerp(c.py,h,Math.min(1,dt*10));c.mv=load?0:1;c.t+=dt*(load?0:8);
        if(load){wvOut(o,2);for(const u of o.men){u.t+=dt;u.py=wkGround(u.x,u.y,u.py)}}else if(o.men.length){for(const u of o.men){const i=WK.W.u.indexOf(u);if(i>=0)WK.W.u.splice(i,1)}o.men=[]}
        if(o.wild&&d<24&&!me.dead&&!me.hidden&&!c.hide&&(o.cd-=dt)<0){o.cd=1;if(wkSee(c.x,c.py+1.4,c.y,me.x,me.y+1,me.z))wvAlarm(o,1)}}
      else{c.mv=0;c.cool-=dt;if((c.lt=(c.lt||0)-dt)<0){c.lt=.5;c.see=!me.dead&&d<50&&!me.hidden&&wkSee(c.x,c.py+1.5,c.y,me.x,me.y+1,me.z)}if(c.see&&c.hp>0&&c.cool<=0){c.n=(c.n||0)+1;c.cool=c.n%6?.15:3;wvShot(c,d,5,1.5,1,'mg')}for(const u of o.men)if(u.hp>0)wvMan(o,u,dt);o.far=d>95||me.dead?o.far+dt:0;
        if(o.far>10){WVW.no.add(o.k);wvGone(o);continue}}
      if(c.hp<=0){/* the truck burns, the goods fall out */WK.W.fx.push({k:'boom',x:c.x,y:c.y,a:.6,s:2});snd('boom');shake=.25;if(o.st=='go')wvAlarm(o);o.st='loot';o.end=Math.min(q.t1+2e5,t+18e4);WVW.no.add(o.k);wkCol('wv'+o.k);const b=o.box=new T3.Mesh(geo('i','chest2'),MAT);o.by=c.py+WK.oy;b.scale.setScalar(.75);b.castShadow=true;b.position.set(c.x,c.py,c.y);scn.add(b)}}},
  use(){const me=WK.me;for(const o of WVW.L.values())if(o.box&&!o.took&&Math.hypot(o.x-wkX(me.x),o.z-wkZ(me.z))<2.2)return{t:'Open the box',l:'Take',f:()=>{const L=wkDo('npcloot',o.id,o.q.k);if(!L)return;o.took=1;scn.remove(o.box);o.box=null;snd('reload',.8);snd('coin',.7);toast('You found: '+L.map(([k,n])=>tr(wkNm(k))+' '+n).join(', '));wkHud()}}},
  map(){return[...WVW.L.values()].map(o=>({x:o.x,z:o.z,c:'#ffa03a',k:'truck',n:wvWho(o.n)}))}});
