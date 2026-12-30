/* ---------- walking: gathering. Chop trees, mine rocks, pick bushes: hold the action button (or E) beside one ----------
   The rules are in wr_gather.js. A blow shows at once; the blows are reported together: when the thing breaks, when you stop, or after ten */
const WB_SW=.62,WB_HIT=.34,wb_I={hold:0,t:-1,n:null,pend:null,last:9,ask:0,ax:0,az:0,near:null,nt:0,full:0,bar:null,lv:0},wb_act=new Map(),wb_F=[],wb_bits=[];
const WB_TX={tree:['Chop the tree','Chop'],dead:['Chop the dead tree','Chop'],rock:['Mine the rock','Mine'],ore:['Mine the iron ore','Mine'],bush:['Pick the bush','Pick']};
const wb_snd=(k,alt,v)=>snd(CUE[k]?k:alt,v);
/* ---- tools: head up, blade to +z, the grip at 0 (drawn one unit higher, because the material darkens what is near the ground) ---- */
const wb_tg={};
function wb_toolG(k,l,arm){return wb_tg[k+l+(arm?'a':'')]??=(()=>{const m=new Model(),Y=1,W=['#8a6a45','#8a6a45','#7a5230','#5f3f28','#3a2a22'][l],M=['','#8b8880','#7f8489','#c3cdd3','#dfe8ec'][l],mt=l==1?RK:MT,st=(p,d,b)=>{m.at(0,0,0,0,-Math.PI/2,0);m.ext(p.map(([x,y])=>[x,y+Y]),-d/2,d,M,mt,b);m.o()};
  if(l){if(k=='ax'){m.rod([0,Y-.09,0],[0,Y+.44,.012],.017,W,WD,.014,8);m.rod([0,Y-.1,0],[0,Y-.07,0],.022,W,WD,.02,8);st(l==1?[[-.05,.33],[.04,.32],[.13,.27],[.155,.35],[.13,.43],[.03,.41],[-.05,.4]]:[[-.045,.34],[.03,.345],[.1,.29],[.15,.27],[.165,.36],[.15,.45],[.1,.43],[.03,.405],[-.045,.41]],l==1?.045:.032,.008)}
    else{m.rod([0,Y-.1,0],[0,Y+.52,0],.018,W,WD,.016,8);if(l==1){for(const s of[-1,1])m.rod([0,Y+.47,s*.01],[0,Y+.41,s*.25],.036,M,RK,.008,6)}else for(const s of[-1,1]){m.rod([0,Y+.48,0],[0,Y+.465,s*.13],.024,M,MT,.02,6);m.rod([0,Y+.465,s*.13],[0,Y+.4,s*.27],.02,M,MT,.004,6)}}
    if(l<3)for(let i=0;i<5;i++)m.rod([-.022,Y+(k=='ax'?.33:.43)+i*.018,-.02],[.022,Y+(k=='ax'?.34:.44)+i*.018,.024],.007,'#b7a06c',CL,.007,4);if(l==4)m.cyl(0,Y+.02,0,.021,.021,.05,C.gold,MT,8)}
  /* seen from your own eyes there is also a hand and a sleeve */
  if(arm){m.ball(0,Y,.005,.043,'#c98f68',SK,1.15,1.1,10);for(let i=0;i<4;i++)m.rod([-.03,Y-.035+i*.023,.03],[.034,Y-.03+i*.023,.028],.012,'#c98f68',SK,.011,6);m.rod([.004,Y-.03,-.02],[.04,Y-.2,-.2],.034,'#c98f68',SK,.04,9);m.rod([.03,Y-.15,-.15],[.1,Y-.42,-.42],.052,'#8a7850',CL,.07,10)}
  return m.done()})()}
/* how high the arm is during a blow: lift, strike, a very short stop in the wood, back */
const wb_arc=t=>t<.26?lerp(.35,2.15,sst(0,.26,t)):t<WB_HIT?lerp(2.15,.5,((t-.26)/(WB_HIT-.26))**2):t<.41?.5:lerp(.5,.35,(t-.41)/(WB_SW-.41));
/* the same tool with its grip at zero, for the sculpted people (wk_body.js) */
const wb_tool0=(k,l)=>l?wb_tg[k+l+'0']??=(()=>{const g=wb_toolG(k,l).clone();g.translate(0,-1,0);const c=g.attributes.color.array;for(let i=0;i<c.length;i++)c[i]*=1.5;return g})():null;
/* ---- which one is in front of me ---- */
const wb_px_=()=>[wkX(WK.me.x),wkZ(WK.me.z)];
function wb_look(){const me=WK.me,[x,z]=wb_px_(),fx=Math.sin(me.yaw),fz=Math.cos(me.yaw);let b=null,bd=1e9;if(me.dead||me.climb||me.air||wkIn())return null;for(const c of WK.ch.values()){if(x<c.x-3||x>c.x+WKC+3||z<c.z-3||z>c.z+WKC+3)continue;for(const n of c.nodes||[]){if(n.gone||n.hold)continue;const dx=n.x-x,dz=n.z-z,d=Math.hypot(dx,dz),e=d-(n.k=='rock'?.45*n.s:n.r);if(e>(n.k=='tree'?1.4:n.k=='rock'?1.3:1.1)||Math.abs(n.y-me.y-WK.oy)>1.5)continue;const a=d<.35?1:(dx*fx+dz*fz)/d;if(a<.45)continue;const q=e+(1-a)*1.5+(n.k=='bush'?.35:0);if(q<bd){bd=q;b=n}}}return b}
const wb_find=id=>{const m=/^(-?\d+),(-?\d+)n/.exec(id),c=m&&WK.ch.get(m[1]+','+m[2]);return c?.nodes?.find(n=>n.id==id)};
/* ---- little pieces that fly: chips, stones, leaves ---- */
const WB_BN=LOWQ?40:90;let wb_bm=null;
function wb_bit(x,y,z,vx,vy,vz,s,col,flat=.4,g=9,l=1.4){if(wb_bits.length>=WB_BN)wb_bits.shift();wb_bits.push({x,y,z,vx,vy,vz,s,c:colC[col]??=new T3.Color(col),f:flat,g,l,a:Math.random()*6,b:Math.random()*6,w:rn(12)})}
function wb_bitsUp(dt){const L=wb_bits;if(!L.length){if(wb_bm)wb_bm.visible=false;return}if(!wb_bm){const g=new wb_Geo();wb_lump(g,[0,.3,0],[1,1,.8],77,1,0);const G=g.done();G.translate(0,-.3,0);wb_bm=new T3.InstancedMesh(G,wb_M,WB_BN);wb_bm.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(WB_BN*3),3);wb_bm.frustumCulled=false;wb_bm.customDepthMaterial=wb_D;wb_bm.castShadow=true}if(!wb_bm.parent)scn.add(wb_bm);let n=0;
  for(const q of L){q.l-=dt;if(q.l<=0)continue;q.vy-=q.g*dt;if(q.g<3){q.vx*=1-dt*1.5;q.vz*=1-dt*1.5;q.vy=Math.max(q.vy,-.9)}q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;const h=wkGy(q.x,q.z)+q.s*.3;if(q.y<h){q.y=h;q.vy*=-.3;q.vx*=.5;q.vz*=.5;q.w*=.4}q.a+=q.w*dt;q.b+=q.w*.7*dt;const s=q.s*Math.min(1,q.l*3);wb_mx.compose(V(q.x,q.y,q.z),wb_qt.setFromEuler(new T3.Euler(q.a,q.b,0)),V(s,s*q.f,s*.8));wb_bm.setMatrixAt(n,wb_mx);wb_bm.setColorAt(n,q.c);L[n++]=q}
  L.length=n;wb_bm.count=n;wb_bm.visible=n>0;wb_bm.instanceMatrix.needsUpdate=wb_bm.instanceColor.needsUpdate=true}
const wb_loc=n=>[n.x-WK.ox,n.y-WK.oy,n.z-WK.oz];
/* one blow lands on n, coming from x,z (local) */
function wb_chips(n,x,z,v){const[nx,ny,nz]=wb_loc(n),K=wb_kd(n),d=Math.hypot(x-nx,z-nz)||1,ux=(x-nx)/d,uz=(z-nz)/d,r=n.k=='rock'?.42*n.s:n.r,px=nx+ux*r,pz=nz+uz*r,py=n.k=='rock'?ny+Math.min(.75,n.h*.8):ny+.72,far=v<.35;
  if(K=='tree'||K=='dead'){wb_snd('chop','wall',v);for(let i=far?2:7;i--;)wb_bit(px,py,pz,ux*(1+Math.random()*2)+rn(1.3),1+Math.random()*2,uz*(1+Math.random()*2)+rn(1.3),.014+Math.random()*.02,i%3?'#ffd79a':'#c9a070',.3);a6_e(1,px,py,pz,ux*.4,.3,uz*.4,.5,.16,'#c9ab80',0,0,1.6,2,.45);
    if(K=='tree')for(let i=far?1:4;i--;){const a=Math.random()*6.283,q=Math.random()*.7*n.s;wb_bit(nx+Math.cos(a)*q,ny+(.8+Math.random()*.5)*n.s,nz+Math.sin(a)*q,rn(.5),0,rn(.5),.03,['#c9f07a','#a5d860','#f0e070'][i%3],.07,1.3,2.6)}}
  else if(K=='bush'){CUE.leaves?snd('leaves',v):snd('whoosh',v*.35);for(let i=far?3:9;i--;)wb_bit(nx+rn(.3),ny+.2+Math.random()*.4,nz+rn(.3),ux*Math.random()+rn(.9),1+Math.random(),uz*Math.random()+rn(.9),.026,['#c9f07a','#b0da6c','#e6da80'][i%3],.07,2,1.8)}
  else{wb_snd('mine','hammer',v);const o=K=='ore';for(let i=far?2:6;i--;)wb_bit(px,py,pz,ux*(1+Math.random()*1.8)+rn(1.4),.8+Math.random()*2.2,uz*(1+Math.random()*1.8)+rn(1.4),.016+Math.random()*.03,o?i%3?'#6d6466':'#d98a52':'#e8dcc4',.7);for(let i=0;i<(far?2:6);i++)a6_e(4,px,py,pz,ux*2+rn(2.2),1+Math.random()*1.6,uz*2+rn(2.2),.28,.028,o?'#ffb060':'#ffe2a0',1,9);a6_e(1,px,py,pz,ux*.5,.4,uz*.5,.7,.24,o?'#6f6764':'#cfc4ae',0,0,1.8,2,.5)}}
/* ---- it breaks: a tree leans, falls away from the one who cut it, and a stump stays; a rock bursts and leaves rubble ---- */
function wb_break(n,x,z,mine){if(n.gone||n.hold==2)return;const[nx,ny,nz]=wb_loc(n),D=Math.hypot(nx-WK.me.x,nz-WK.me.z),v=Math.max(.1,1-D/70);
  if(n.k=='tree'){let dx=nx-x,dz=nz-z;const d=Math.hypot(dx,dz)||1,a=Math.atan2(dx/d,dz/d)+(n.q-.5)*.9;dx=Math.sin(a);dz=Math.cos(a);const H=n.s*[1.75,2.1,2.7,1.5,1.5][n.v],tip=wkGy(nx+dx*H*.7,nz+dz*H*.7)-ny,f={n,x:nx,y:ny,z:nz,dx,dz,H,t:0,end:Math.max(.7,Math.min(2.1,1.5-Math.atan2(tip,H*.7))),mine,s:0,m:wb_one(n,1)};n.hold=2;wb_set(n,1);n.hold=2;wb_F.push(f);wb_snd('treefall','wall',v);for(let i=0;i<3;i++)snd('wall',v*.6,.25+i*.27)}
  else{wb_set(n,1);const o=n.v==3&&n.k=='rock';if(n.k=='rock'){CUE.crumble?snd('crumble',v):snd('boom',v*.4);snd('hammer',v);const s=n.s;for(let i=0;i<(LOWQ?9:18);i++){const a=Math.random()*6.283,q=Math.random()*.35*s;wb_bit(nx+Math.cos(a)*q,ny+Math.random()*n.h*.8,nz+Math.sin(a)*q,Math.cos(a)*(.6+Math.random()*1.4),.6+Math.random()*2,Math.sin(a)*(.6+Math.random()*1.4),(.06+Math.random()*.13)*s,o?i%4?'#5d5557':'#c97a48':'#e6dac2',.75,9,2.2)}
      for(let i=0;i<8;i++){const a=i*.785;a6_e(1,nx+Math.cos(a)*.3*s,ny+.25*s,nz+Math.sin(a)*.3*s,Math.cos(a)*.9,.5+Math.random()*.5,Math.sin(a)*.9,1.3,.5*s,o?'#6f6764':'#cfc4ae',0,0,1.6,1.6,.55)}if(D<12)shake=Math.min(.35,shake+.16)}
    else wb_chips(n,x,z,v)}
  if(mine)wkNoise(nx,nz,n.k=='tree'?40:n.k=='rock'?30:5)}
/* a single tree that can lean, outside the crowds */
function wb_one(n,cut){const m=new T3.InstancedMesh(wb_geo(n.g+(cut?'_c':'_1')),wb_M,1);wb_onePut(m,n);m.setColorAt(0,new T3.Color(...n.ti));m.customDepthMaterial=wb_D;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;scn.add(m);return m}
function wb_onePut(m,n){const A=m.instanceMatrix.array;A.set(n.m);const i=Math.floor(n.x/WKC),j=Math.floor(n.z/WKC);A[12]+=i*WKC-WK.ox;A[13]-=WK.oy;A[14]+=j*WKC-WK.oz;m.instanceMatrix.needsUpdate=true}
const wb_ax=V(0,0,0);
function wb_lean(m,x,y,z,dx,dz,a,sink=0){wb_ax.set(dz,0,-dx).normalize();m.matrix.makeRotationAxis(wb_ax,a);const e=m.matrix.elements,X=e[0]*x+e[4]*y+e[8]*z,Y=e[1]*x+e[5]*y+e[9]*z,Z_=e[2]*x+e[6]*y+e[10]*z;e[12]=x-X;e[13]=y-Y-sink;e[14]=z-Z_;m.matrixWorldNeedsUpdate=true}
function wb_fall(dt){for(const f of[...wb_F]){f.t+=dt;const T_=1.75,k=Math.min(1,f.t/T_);let a=f.end*(.06*Math.min(1,k*4)+.94*k**3.2);if(k>=1){if(!f.s){f.s=1;const D=Math.hypot(f.x-WK.me.x,f.z-WK.me.z),v=Math.max(.1,1-D/80);snd('boom',v*.35);snd('wall',v);if(D<20)shake=Math.min(.4,shake+.3*(1-D/22));if(f.mine)wkNoise(f.x+f.dx*f.H*.6,f.z+f.dz*f.H*.6,42);
        for(let i=1;i<9;i++){const q=f.H*i/9,x=f.x+f.dx*q,z=f.z+f.dz*q,h=wkGy(x,z);a6_e(1,x,h+.15,z,rn(1.1),.4,rn(1.1),1.6,.7,'#c2b28f',0,0,1.7,1.5,.5);if(f.n.v!=4&&i>3)for(let j=LOWQ?1:4;j--;)wb_bit(x+rn(1),h+.6+Math.random(),z+rn(1),rn(1.6),1+Math.random()*1.5,rn(1.6),.034,['#c9f07a','#a5d860','#f0e070'][j%3],.07,1.6,2.6)}
        /* who stands under it is hit */
        if(f.mine)for(const u of wkTargets()){const x=u.x-f.x,z=u.y-f.z,l=x*f.dx+z*f.dz,w=Math.abs(x*f.dz-z*f.dx);if(l>.3&&l<f.H&&w<.9&&(u.wz||u.rz))wkHit(u,160,0)}}
      const e=f.t-T_;a+=Math.sin(Math.min(1,e/.4)*Math.PI)*-.05}
    const e=f.t-T_-4;wb_lean(f.m,f.x,f.y+.1*f.n.s,f.z,f.dx,f.dz,a,e>0?e*e*.55:0);if(e>1.7){scn.remove(f.m);f.m.dispose();f.n.hold=0;wb_F.splice(wb_F.indexOf(f),1)}}}
/* ---- the tree being cut trembles: it is taken out of the crowd while you work on it ---- */
function wb_shiver(n){const q=wb_I.sh;if(q&&q.n!=n)wb_still();if(n.k=='tree'&&!wb_I.sh){wb_I.sh={n,m:wb_one(n),t:0};wb_busy=n;wb_dirty=Math.max(1,wb_dirty)}if(wb_I.sh)wb_I.sh.t=.55}
function wb_still(){const q=wb_I.sh;if(!q)return;scn.remove(q.m);q.m.dispose();wb_I.sh=null;wb_busy=null;wb_dirty=Math.max(1,wb_dirty)}
/* ---- me ---- */
function wb_start(){const I=wb_I,me=WK.me;if(I.t>=0||me.dead||me.climb||wkIn()||WK.in.fire)return;const n=wb_look();if(!n)return;if(wkLoad(WS.run?.bag)>wkSlots()){if(T-I.full>2||T<I.full){I.full=T;toast('Your bag is full',1)}return}
  if(I.pend&&I.pend.n!=n)wb_flush();I.n=n;I.t=0;I.hit=0;I.k=WB_K[wb_kd(n)].t;I.lv=wb_lv(n);me.st=Math.max(0,me.st-.035)}
function wb_blow(){const I=wb_I,n=I.n,me=WK.me;if(n.gone||n.hold||wb_look()!=n&&Math.hypot(n.x-wkX(me.x),n.z-wkZ(me.z))-n.r>1.9){snd('whoosh',.4);return}const P=I.pend??={n,k:0},t=wb_now(),d=wb_dmg(n),a=wb_hurt(n,t)+d*P.k,b=Math.min(1,a+d+1e-6),L=wb_out(n,Math.min(1,a),b),[nx,ny,nz]=wb_loc(n);P.k++;I.last=0;I.bar={n,v:1-b,t:2.4};
  wb_chips(n,me.x,me.z,1);wb_shiver(n);shake=Math.min(.3,shake+(n.k=='bush'?.01:.05));wkNoise(me.x,me.z,(n.k=='bush'?4:n.k=='tree'?19:24)*(1-(WS.l.quiet||0)*.1));L.forEach(([k,q],i)=>WK.W.fx.push({k:'txt',x:nx+Math.cos(me.yaw)*-.75,y:nz+Math.sin(me.yaw)*.75,z:me.y-.95+i*.28,t:'+'+q+' '+ITEM[k].n,c:'#ffe9b0',a:1.1}));if(b>=1||P.k>3)wb_flush()}
/* tell the rules what I did */
function wb_flush(){const P=wb_I.pend;wb_I.pend=null;if(!P||!P.k||!WS.run)return;const r=wkDo('gather',P.n.id,P.k);if(!r){wb_I.bar=null;return}if(r.x){wb_still();wb_I.bar=null;wb_I.n=null;wb_break(P.n,WK.me.x,WK.me.z,1);wkAll('gathered',P.n,r.l)}}
/* ---- a figure with a tool in its hand. a = {u: the unit, k,l: tool, t: time in the blow, m: the tool} ---- */
const wb_m1=new T3.Matrix4(),wb_m2=new T3.Matrix4();
const wb_body=u=>u.k=='wman'&&typeof weAct=='function';
function wb_pose(a,t){const u=a.u;if(wb_body(u)){if(a.m)a.m.visible=false;/* a new blow has begun */if(t>=0&&!(t>=a.lt))weAct(u,'swing',WB_SW,wb_tool0(a.k,a.l));a.lt=t<0?9:t;return}if(u.k!='none'){a.k0=u.k;u.k='none'}const J=DATA.figs[u.k=='none'?'civil':'man'].J,bush=!a.k;u.atk=t<0?.45:bush?.5+Math.sin(Math.min(1,t/WB_SW)*Math.PI)*.5:wb_arc(t);if(bush||!a.l){if(a.m)a.m.visible=false;return}const id=a.k+a.l;if(!a.m||a.id!=id){if(a.m)scn.remove(a.m);a.m=new T3.Mesh(wb_toolG(a.k,a.l),MAT);a.id=id;a.m.castShadow=true;a.m.matrixAutoUpdate=false;a.m.frustumCulled=false;scn.add(a.m)}
  const s=uScale(u.k),sh=J.shR,h=J.handR,k=-u.atk*1.1;a.m.visible=!u.hide;a.m.matrix.makeTranslation(u.x,u.py,u.y).multiply(wb_m1.makeRotationY(u.fa)).multiply(wb_m1.makeScale(s,s,s)).multiply(wb_m1.makeTranslation(...sh)).multiply(wb_m1.makeRotationX(k)).multiply(wb_m1.makeTranslation(h[0]-sh[0],h[1]-sh[1],h[2]-sh[2])).multiply(wb_m1.makeRotationX(2.21)).multiply(wb_m2.makeTranslation(0,-1,0));a.m.matrixWorldNeedsUpdate=true}
const wb_off=a=>{if(a.m)scn.remove(a.m);a.m=null;if(a.u.k=='none'&&a.k0){a.u.k=a.k0;a.k0=0}};
/* the tool as you see it yourself */
function wb_eye(on,t){const I=wb_I;if(!on){if(I.e)I.e.visible=false;return}const id=(I.k||'ax')+(I.k?I.lv:0);if(!I.e||I.eid!=id){if(I.e)eye.remove(I.e);I.e=new T3.Mesh(wb_toolG(I.k||'ax',I.k?I.lv:0,1),MAT);I.eid=id;I.e.frustumCulled=false;eye.add(I.e)}if(wkGun)wkGun.visible=false;const k=t<0?.45:I.k?wb_arc(t):.45+.7*Math.sin(Math.min(1,t/WB_SW)*3.14),w=(k-.5)/1.65,m=I.e.matrix;I.e.visible=true;I.e.matrixAutoUpdate=false;
  /* lifted over the shoulder, then through the middle of the picture */
  m.makeTranslation(lerp(.13,.3,w)+Math.sin(wkBob*.8)*.01,lerp(-.3,-.12,w),lerp(-.52,-.4,w)).multiply(wb_m1.makeRotationZ(lerp(.42,-.12,w))).multiply(wb_m1.makeRotationX(lerp(-1.02,.62,w))).multiply(wb_m1.makeRotationY(Math.PI)).multiply(wb_m1.makeScale(.92,.92,.92)).multiply(wb_m2.makeTranslation(0,-1,0));I.e.matrixWorldNeedsUpdate=true}
/* ---- other players ---- */
if(ON)PUSH.wgat=m=>{if(!WK.on||typeof m.id!='string')return;const c=wkNode(m.id),t=wb_now();if(!c)return;/* the damage is the server's own number: tools differ */wb_note(c,m.g?1:Math.max(0,Math.min(.99,+m.d||0)),m.g||0,t);const n=wb_find(m.id),o=wkOth.get(m.by);if(!n||n.gone)return;if(o&&!o.hide){let a=wb_act.get(m.by);if(!a)wb_act.set(m.by,a={u:o,t:-1,q:0,lt:9});Object.assign(a,{n,k:WB_K[wb_kd(n)].t,l:1,idle:0});a.q=Math.min(8,a.q+(m.n|0));if(m.g){a.end=n;n.hold=1}}else if(m.g)wb_break(n,n.x-WK.ox+n.q-.5,n.z-WK.oz+.5,0)};
function wb_ask(){const I=wb_I,[x,z]=wb_px_();I.ask=0;I.ax=x;I.az=z;netSend('wgat',{}).then(L=>{const t=wb_now();if(!Array.isArray(L))return;/* what the server does not know as gone stands again */if(L.length<299){const S_=new Set(L.map(q=>q[0]));for(const[id,q]of wb_map)if(q.g&&!S_.has(id)&&Math.hypot(q.x-x,q.z-z)<300)wb_map.delete(id)}for(const[id,g]of L){const c=wkNode(id);if(c)wb_note(c,1,g,t)}}).catch(()=>{I.ask=3})}
wkMod({name:'gather',
  start(){Object.assign(wb_I,{hold:0,t:-1,n:null,pend:null,last:9,ask:1.6,near:null,bar:null,sh:null})},
  stop(){wb_still();for(const f of wb_F){scn.remove(f.m);f.m.dispose()}wb_F.length=wb_bits.length=0;for(const a of wb_act.values())wb_off(a);wb_act.clear();if(wb_bm)scn.remove(wb_bm);if(wb_I.e){eye.remove(wb_I.e);wb_I.e=null}wb_I.pend=null},
  died(){wb_I.pend=null;wb_I.t=-1;wb_I.hold=0},
  use(){const n=wb_look();if(!n)return null;const q=WB_TX[wb_kd(n)];return{t:q[0],l:q[1],f:wb_start,wb:1}},
  tick(dt){const I=wb_I,me=WK.me,b=I.btn;/* the action button may be held */
    if($('#wkuseb')!=b&&$('#wkuseb')){I.hold=0;const e=I.btn=$('#wkuseb');e.addEventListener('pointerdown',ev=>{if(wkUse()?.wb){I.hold=1;startSound();try{e.setPointerCapture(ev.pointerId)}catch{}}});for(const q of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(q,()=>I.hold=0)}
    const held=I.hold||WK.in.keys.KeyE;if(held&&I.t<0&&!wkUiOpen()&&(I.hold||wkUse()?.wb))wb_start();
    if(I.t>=0){I.t+=dt*(me.st<.04?.6:1);me.cool=Math.max(me.cool,.15);if(!I.hit&&I.t>=WB_HIT){I.hit=1;wb_blow()}if(I.t>=WB_SW)I.t=-1}
    I.last+=dt;/* report before the thing is out of reach */if(I.pend&&(I.last>1.4||Math.hypot(I.pend.n.x-wkX(me.x),I.pend.n.z-wkZ(me.z))>4.2))wb_flush();if(I.bar&&(I.bar.t-=dt)<0)I.bar=null;
    /* my figure: puts the rifle away while it works */
    const p=wkPu();let a=I.a;if((I.t>=0||I.last<1&&!WK.in.fire)&&!me.dead&&!wkIn()){if(!a){a=I.a={u:p,lt:9}}a.k=I.k;a.l=I.lv;const n=I.n;if(n&&I.t>=0){const q=Math.atan2(n.x-wkX(me.x),n.z-wkZ(me.z))-p.fa;p.fa+=Math.atan2(Math.sin(q),Math.cos(q))*Math.min(1,dt*18)}wb_pose(a,I.t)}else if(a){wb_off(a);I.a=null}
    for(const[id,a]of wb_act){if(!WK.W.u.includes(a.u)){if(a.end&&a.end.hold==1){a.end.hold=0}wb_off(a);wb_act.delete(id);continue}if(a.t<0&&a.q>0){a.q--;a.t=0;a.hit=0}if(a.t>=0){a.t+=dt*1.15;if(!a.hit&&a.t>=WB_HIT){a.hit=1;const D=Math.hypot(a.u.x-me.x,a.u.y-me.z);wb_chips(a.n,a.u.x,a.u.y,Math.max(.08,1-D/45));if(a.end&&!a.q){a.end.hold=0;wb_break(a.end,a.u.x,a.u.y,0);a.end=null}}if(a.t>=WB_SW)a.t=-1}else if((a.idle+=dt)>1.6){wb_off(a);wb_act.delete(id);continue}wb_pose(a,a.t)}
    if(I.sh){const q=I.sh;q.t-=dt;if(I.last>1.6)wb_still();else{const[x,y,z]=wb_loc(q.n),dx=q.n.x-wkX(me.x),dz=q.n.z-wkZ(me.z),d=Math.hypot(dx,dz)||1;wb_lean(q.m,x,y,z,dx/d,dz/d,q.t>0?Math.sin((.55-q.t)*34)*.02*(q.t/.55)**2:0)}}
    wb_fall(dt);wb_bitsUp(dt);
    if(ON&&NET.ok){if(I.off){I.off=0;I.ask=2.5}const[x,z]=wb_px_();if(I.ask>0?(I.ask-=dt)<=0:Math.hypot(x-I.ax,z-I.az)>140)wb_ask()}else I.off=1},
  draw(){const I=wb_I;wb_eye(WK.view=='1'&&(I.t>=0||I.last<1&&!WK.in.fire)&&!WK.me.dead&&!wkIn(),I.t)},
  marks(at){const b=wb_I.bar;if(!b)return;const n=b.n,p=at(n.x-WK.ox,n.y-WK.oy+(n.k=='tree'?1.35:n.k=='rock'?n.h+.35:.9),n.z-WK.oz);if(p){cx.globalAlpha=Math.min(1,b.t*2);bar(p[0],p[1],54,b.v,'#ffc94a');cx.globalAlpha=1}},
  shift(dx,dy,dz){for(const f of wb_F){f.x+=dx;f.y+=dy;f.z+=dz;wb_onePut(f.m,f.n)}for(const q of wb_bits){q.x+=dx;q.y+=dy;q.z+=dz}if(wb_I.sh)wb_onePut(wb_I.sh.m,wb_I.sh.n)}});
