/* ---------- walking: teleport. A page in the menu with your gate, the cities and the towns, a ring that counts ten seconds, and the arrival. The rule is in wr_tele.js ---------- */
WKI.tele='<path d="M12 2l5 6h-3v6h-4V8H7z" fill="#fff"/><path d="M4 15c0 3 4 5 8 5s8-2 8-5" stroke="#7fe3ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
WKTAB.push(['tele','Teleport','tele']);
/* go: {to, n: name, t: seconds left, w: waiting for the server} */
const wt_s={go:null};
const wt_name=i=>i==-1?'Your base':wkTowns()[i].n,wt_at=i=>i==-1?{x:wkHomeX(),z:wkHomeZ()}:wkTowns()[i];
WKPN.tele=()=>{const X=wkX(WK.me.x),Z_=wkZ(WK.me.z),L=[-1,...wkTowns().map((_,i)=>i)],row=i=>{const p=wt_at(i),d=Math.hypot(p.x-X,p.z-Z_);return`<button class="wt_b ${i==-1?'h':wkTowns()[i].s==3?'c':''}" data-a="wt_go:${i}"><b>${wt_name(i)}</b><small>${wy_dist(d)}</small></button>`},big=L.filter(i=>i==-1||wkTowns()[i].s==3),sm=L.filter(i=>!big.includes(i)).sort((a,b)=>{const p=wt_at(a),q=wt_at(b);return Math.hypot(p.x-X,p.z-Z_)-Math.hypot(q.x-X,q.z-Z_)});
  return`<header><h2>Teleport</h2></header><p>Choose a place. If nothing hits you for 10 seconds, you appear at a random spot there. Your car comes along when it stands close to you.</p><div class="wt_l">${big.map(row).join('')}</div><h3>Towns</h3><div class="wt_l">${sm.map(row).join('')}</div>`};
function wt_stop(why){const g=wt_s.go;if(!g)return;wt_s.go=null;wt_ring();if(why)toast(why,1);if(WK.on&&WS.run?.tp&&(!ON||NET.ok)){if(ON)netSend('walk',{n:'tele',a:[0]}).catch(()=>{});else wkDo('tele',0)}}
function wt_begin(i){const me=WK.me;if(!WK.on||me.dead)return;if(wkIn())return toast('Get out of the car first',1);/* wounds from before do not count */wkHurtSend();if(!wkDo('tele',1,i))return;wt_s.go={to:i,n:wt_name(i),t:WT.wait/1e3,w:0};if(wkPn)wkPanel(null);if(wy_s.map)wy_mapOpen(0);snd('click');wt_ring()}
/* the ring on the screen */
function wt_ring(){const g=wt_s.go;let e=$('#wt_ring');if(!e){if(!g)return;wkEl.insertAdjacentHTML('beforeend','<div id="wt_ring" role="status" hidden><i><b data-raw></b></i><span></span><button class="b dim" data-a="wt_no">Stop</button></div>');e=$('#wt_ring');trNode(e)}e.hidden=!g;if(!g)return;const n=Math.max(0,Math.ceil(g.t));e.style.setProperty('--p',Math.max(0,Math.min(1,1-g.t/(WT.wait/1e3))).toFixed(3));wkTxt(e.querySelector('b'),String(n));wkTxt(e.querySelector('span'),'Teleport to '+g.n);if(n!=g.n0){g.n0=n;if(n&&n<4)snd('click',.7)}}
/* the free and flat spot closest to where the rule put you, not further than 15 units: the server allows that much */
function wt_flat(x,z){let b=null,bs=1e9;for(let r=0;r<=15;r+=2.5)for(let k=0;k<(r?10:1);k++){const X=x+Math.cos(k*.6283)*r,Z_=z+Math.sin(k*.6283)*r,h=wkH(X,Z_),lx=X-WK.ox,lz=Z_-WK.oz,y=wkGy(lx,lz);if(wkBlocked(lx,lz,y+.2)||wkWaterAt(X,Z_)||wdWet(X,Z_))continue;const s=Math.max(Math.abs(wkH(X+2,Z_)-h),Math.abs(wkH(X-2,Z_)-h),Math.abs(wkH(X,Z_+2)-h),Math.abs(wkH(X,Z_-2)-h))*6+r*.25;if(s<bs){bs=s;b=[X,Z_]}}return b||[x,z]}
function wt_land(r){const me=WK.me,c=wkCars()[0];wt_s.go=null;wt_ring();if(!WK.on||me.dead)return;
  /* who hunted you stays behind */WK.W.u=WK.W.u.filter(u=>!u.wz);WK.noise.length=0;Object.assign(me,{x:r.x-WK.ox,z:r.z-WK.oz,vx:0,vz:0,vy:0,air:0,climb:null,crouch:0,run:0});wkOrigin(r.x,r.z);me.x=r.x-WK.ox;me.z=r.z-WK.oz;me.y=wkGy(me.x,me.z);wkChunks(1);
  const[X,Z_]=wt_flat(r.x,r.z);me.x=X-WK.ox;me.z=Z_-WK.oz;me.y=wkGround(me.x,me.z,wkGy(me.x,me.z)+3);
  if(r.c&&c){const q=wt_flat(X+4,Z_);c.x=q[0]-WK.ox;c.y=q[1]-WK.oz;c.fa=me.yaw;c.v=c.vx=c.vz=0;c.slp=0;c.gh=null;c.py=wkGy(c.x,c.y)+.2;WS.run.car=[r2(q[0]),r2(q[1]),r2(c.fa)];wkCarBox(c)}
  wq_out.t=-9;wkSendPos();snd('win',.7);const f=document.createElement('div');f.id='wt_fl';wkEl.append(f);setTimeout(()=>f.remove(),900);toast(r.to==-1?'You are back at your base':tr('You are in {}').replace('{}',tr(wt_name(r.to))));wkHud()}
function wt_jump(){const g=wt_s.go;g.w=1;if(!ON){const r=wkDo('tele',2);return r?wt_land(r):(wt_s.go=null,wt_ring())}
  netSend('walk',{n:'tele',a:[2]}).then(r=>{if(r&&typeof r=='object')wt_land(r);else wt_stop()},e=>{wt_s.go=null;wt_ring();oops(e)})}
Object.assign(A,{wt_go(i){wt_begin(+i)},wt_no(){wt_stop('Teleport stopped')},wt_open(){if(wy_s.map)wy_mapOpen(0);if(wkPn!='tele')wkPanel('tele')}});
/* any wound ends it */
{const f=wkHurt;wkHurt=function(d,x,z,by){const me=WK.me,n=me.hp,r=f(d,x,z,by);if(wt_s.go&&!wt_s.go.w&&me.hp<n)wt_stop('You were hit. The teleport stopped.');return r}}
wkMod({name:'tele',start(){wt_s.go=null;wt_ring()},stop(){wt_s.go=null;wt_ring()},died(){wt_s.go=null;wt_ring()},
  tick(dt){const g=wt_s.go;if(!g||g.w)return;if(wkIn())return wt_stop('Get out of the car first');if(ON&&!NET.ok)return wt_stop('No connection. Trying again.');/* real seconds, like the server counts them */const n=performance.now();g.t-=Math.min(.5,(n-(g.l??n))/1e3);g.l=n;wt_ring();if(g.t<=-.15)wt_jump()}});
