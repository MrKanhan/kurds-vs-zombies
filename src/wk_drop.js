/* ---------- walking: air drops on the screen. The plane, the parachute, the crate, the light and smoke that show it from far, opening it, and the list ----------
   Where and when they come is in wr_drop.js. Drops are kept in world units and turned into local ones when they are drawn */
/* L: the drops of this moment (also those whose plane is coming), op: opened crates {id: who}, v: what is drawn, o: the crate I am opening, told: drops I know about */
const wo_S={L:[],out:null,at:-1e9,ask:-1e9,op:new Map(),v:new Map(),o:null,busy:0,told:new Set(),sky:null,el:null,ht:0,card:0,ws:null};
const wo_t=()=>ON?netNow():Date.now(),wo_rest=id=>Object.hasOwn(WS.drp.got,id)&&WS.drp.got[id].length>0,wo_open=id=>wo_S.op.has(id)||Object.hasOwn(WS.drp.got,id),wo_name=d=>d.n+' air drop';
/* looked up twice a second, however often it is asked for */
function wo_upd(){const n=performance.now();if(n-wo_S.at<500)return wo_S.L;wo_S.at=n;wo_S.out=null;const t=wo_t();wo_S.L=wo_live(t,WO.lead);if(ON&&!WK.on&&n-wo_S.ask>6e4)wo_ask();for(const M of[wo_S.op,wo_S.told])if(M.size>90)for(const id of M.keys()){const d=wo_of(id);if(!d||t>d.t0+WO.life)M.delete(id)}return wo_S.L}
/* for the maps and the screen: every drop in the air or on the ground. x,z in world units, q quality 0 to 5, c colour, n name, t0 when it left the plane, left in seconds, fall 1 = still in the air, open 1 = somebody has it, rest 1 = I left things inside */
function woDrops(){const L=wo_upd();return wo_S.out??=(()=>{const t=wo_t();return L.filter(d=>t>=d.t0&&t<d.t0+WO.life).map(d=>({id:d.id,x:d.x,z:d.z,q:d.q,c:d.c,n:d.n,t0:d.t0,left:Math.ceil((d.t0+WO.life-t)/1e3),fall:t<d.t0+WO.fall?1:0,open:wo_open(d.id)?1:0,rest:wo_rest(d.id)?1:0}))})()}
/* online: which crates are open already */
function wo_ask(){if(!ON||!NET.ok)return;wo_S.ask=performance.now();wo_S.ws=NET.ws;netSend('wdrop',{}).then(l=>{if(!Array.isArray(l))return;wo_S.op.clear();for(const[id,by]of l)wo_S.op.set(id,by);wo_S.out=null}).catch(()=>{})}
if(ON)PUSH.wdrop=m=>{if(typeof m.id!='string')return;wo_S.op.set(m.id,m.by);wo_S.out=null;if(!WK.on||m.by==NET.id)return;const o=wo_S.o,d=wo_of(m.id);if(o?.d.id==m.id){wo_S.o=null;toast('Somebody opened it first',1)}else if(d&&Math.hypot(d.x-wkX(WK.me.x),d.z-wkZ(WK.me.z))<90)toast('Somebody opened the air drop');const v=wo_S.v.get(m.id);if(v)wo_burst(v)};
/* ---------- models: one crate, open crate, parachute and fallen cloth for each colour, one plane ---------- */
const wo_G={},wo_geo=(k,q,f)=>wo_G[k+q]??=f(new Model(),woQ[q]?.c);
const wo_mix=(a,b,t)=>new T3.Color(a).lerp(new T3.Color(b),t);
function wo_crateG(m,c,open){const dk=wo_mix(c,'#23262a',.62),md=wo_mix(c,'#3a3d40',.28),w='#d8d4c6',ir='#34373b',X=.78,D=.58,H=.92;
  /* pallet, body, coloured plates with white edges on all four sides, iron corners and straps */
  for(const z of[-.5,-.09,.32])m.box(-X-.06,0,z,X*2+.12,.09,.18,'#6b543a',WD,.01);for(let i=0;i<7;i++)m.box(-X-.06+i*.24,.09,-D-.06,.2,.05,D*2+.12,'#80674a',WD,.008);
  const y0=.14;if(open){for(const s of[-1,1]){m.box(-X,y0,s*D-(s>0?.06:0),X*2,H,.06,dk,MT,.01);m.box(s*X-(s>0?.06:0),y0,-D,.06,H,D*2,dk,MT,.01)}m.box(-X,y0,-D,X*2,.3,D*2,'#1a1712',CL,.01);for(let i=0;i<6;i++)m.box(-X+.14+(i%3)*.46,y0+.3,-D+.13+(i/3|0)*.5,.36,.16+(i*7%5)*.05,.36,['#8a7448','#4f5a3a','#7b6b52'][i%3],i%2?CL:WD,.03);
    m.at(-X-.1,.62,0,0,0,1.18);m.box(-.62,-.05,-D-.03,1.6,.1,D*2+.06,md,MT,.02);m.box(-.3,.05,-D+.1,.9,.02,D*2-.2,w,PL,.004);m.o()}
  else{m.box(-X,y0,-D,X*2,H,D*2,dk,MT,.02);m.box(-X-.03,y0+H,-D-.03,X*2+.06,.1,D*2+.06,md,MT,.025);m.box(-.52,y0+H+.1,-.36,1.04,.015,.72,w,PL,.004);m.box(-.46,y0+H+.11,-.3,.92,.015,.6,c,PL,.004)}
  for(const s of[-1,1]){const z=s*D;m.box(-.5,y0+.16,s>0?z:z-.022,1,.6,.022,w,PL,.004);m.box(-.45,y0+.21,s>0?z+.012:z-.034,.9,.5,.022,c,PL,.004);
    /* slanted dark stripes over the plate */for(let i=0;i<4;i++){const x=-.4+i*.24,Z=s*(D+.0365);const q=[V(x,y0+.22,Z),V(x+.1,y0+.22,Z),V(x+.24,y0+.7,Z),V(x+.14,y0+.7,Z)],k=wo_mix(c,'#17191c',.82);s>0?(m.tri(q[0],q[1],q[2],k,PL),m.tri(q[0],q[2],q[3],k,PL)):(m.tri(q[0],q[2],q[1],k,PL),m.tri(q[0],q[3],q[2],k,PL))}
    const x=s*X;m.box(s>0?x:x-.022,y0+.16,-.36,.022,.6,.72,w,PL,.004);m.box(s>0?x+.012:x-.034,y0+.21,-.31,.022,.5,.62,c,PL,.004)}
  for(const a of[-1,1])for(const b of[-1,1]){m.box(a*X-(a>0?.07:.03),y0-.02,b*D-(b>0?.07:.03),.1,H+.06,.1,ir,MT,.012);if(!open)m.ball(a*(X-.1),y0+H+.13,b*(D-.1),.055,c,GLO,1,1,8)}
  if(!open)for(const x of[-.34,.27]){m.box(x,y0+H+.1,-D-.05,.07,.03,D*2+.1,'#2b2a26',CL,.004);for(const s of[-1,1])m.box(x,y0,s>0?D+.036:-D-.056,.07,H+.1,.02,'#2b2a26',CL,.004)}
  return m.done()}
/* the open parachute: strips of cloth, seen from both sides, and its lines. The crate hangs under 0 */
function wo_chuteG(m,c){const N_=16,R=4.6,Y=5.2,w=wo_mix(c,'#f3eee0',.93),k=new T3.Color(c),P=(i,j)=>{const a=i/N_*6.2832,p=j/6*1.42,s=Math.sin(p)*R,bulge=i%1?1.05:1,hem=j==6?(i%1?.16:-.12):0;return V(Math.cos(a)*s*bulge,Y+Math.cos(p)*R*.74+hem,Math.sin(a)*s*bulge)};
  for(let i=0;i<N_;i++){const col=i%2?w:k;for(let j=0;j<6;j++)for(const h of[0,.5]){const a=P(i+h,j),b=P(i+h+.5,j),d=P(i+h,j+1),e=P(i+h+.5,j+1);if(j){m.tri(a,b,e,col,CL);const s=.985;const[f,g,l]=[a,b,e].map(v=>v.clone().multiplyScalar(s));m.tri(f,l,g,wo_mix(col,'#1c1a18',.35),CL)}m.tri(a,e,d,col,CL);const s=.985;const[f,g,l]=[a,e,d].map(v=>v.clone().multiplyScalar(s));m.tri(f,l,g,wo_mix(col,'#1c1a18',.35),CL)}
    const q=P(i,6);m.rod([q.x,q.y,q.z],[Math.cos(i/N_*6.2832)*.22,1.75,Math.sin(i/N_*6.2832)*.22],.014,'#cfc8b4',PL,.014,3)}
  for(const a of[-1,1])for(const b of[-1,1])m.rod([0,1.78,0],[a*.74,1.1,b*.54],.02,'#2b2a26',PL,.02,4);return m.done()}
/* the same cloth after landing: it lies in folds on the ground */
function wo_clothG(m,c){const n=26,w=wo_mix(c,'#ece6d6',.93),k=new T3.Color(c),P=(i,j)=>{const a=i/n*6.2832,s=j/7,wv=1+.16*Math.sin(a*3+1)+.09*Math.sin(a*7),r=s*3.1*wv,x=Math.cos(a)*r*1.25,z=Math.sin(a)*r*.85,f=Math.sin(a*8+s*5)*.09+Math.sin(x*2.3+1)*Math.cos(z*2.9)*.13;return V(x,j==7?-.12:.06+(1-s*s)*.42+Math.abs(f)*(1.1-s*.7),z)};
  for(let i=0;i<n;i++)for(let j=0;j<7;j++){const a=P(i,j),b=P(i+1,j),d=P(i,j+1),e=P(i+1,j+1),col=(i>>1)%2?w:k;if(j)m.tri(a,b,e,col,CL);m.tri(a,e,d,col,CL)}for(let i=0;i<5;i++){const q=P(i*5+2,6.4);m.rod([q.x,.08,q.z],[3.4+(i%3)*.12,.05,-1+i*.3],.014,'#cfc8b4',PL,.014,3)}return m.done()}
/* a grey transport plane with two propellers. Its nose points to +z */
function wo_planeG(m){const a='#7d8586',b='#5f676a',S_=(z0,z1,r0,r1,y=0,y2=y)=>m.rod([0,y,z0],[0,y2,z1],r0,a,MT,r1,14);S_(-3,6,1.45,1.45);S_(6,8.2,1.45,1.0,0,-.15);S_(8.2,9.2,1.0,.25,-.15,-.3);S_(-3,-10,1.45,.35,0,1.1);m.box(-.85,.35,6.9,1.7,.55,1.1,'#1d2b36',MT,.12);
  m.box(-13,1.25,.2,26,.26,2.7,b,MT,.1);for(const s of[-1,1]){m.rod([s*4.6,1.1,-.8],[s*4.6,1.1,4],.5,a,MT,.62,10);m.cyl(s*4.6,1.1,4,.01,.01,.01,b);m.at(s*4.6,1.1,4.3,Math.PI/2);m.cyl(0,0,0,1.75,1.75,.03,'#30353a',MT,18);m.o();m.ball(s*4.6,1.1,4.35,.32,'#c9a23a',MT)}
  m.box(-4.4,1.2,-10.2,8.8,.16,1.7,b,MT,.06);m.at(.08,0,0,0,-Math.PI/2);m.ext([[-10.4,1.2],[-7.4,1.2],[-9.3,4.9],[-10.5,4.9]],0,.16,b,MT);m.o();return m.done()}
const wo_plane=()=>wo_G.plane??=wo_planeG(new Model());
/* ---------- the light and the coloured smoke: flat pictures that turn to you, all in one draw call. The farther away, the wider, so they never get lost ---------- */
const wo_MAX=32;
function wo_skyNew(){const g=new T3.InstancedBufferGeometry(),q=new T3.PlaneGeometry(1,1,1,8).translate(0,.5,0);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);for(const k of['iP','iS','iC'])g.setAttribute(k,new T3.InstancedBufferAttribute(new Float32Array(wo_MAX*4),4).setUsage(T3.DynamicDrawUsage));g.instanceCount=0;
  /* iP: foot and seed. iS: width, height, kind (0 light, 1 smoke), how strong. iC: colour, mist */
  const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,fog:false,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,uniforms:{...uni,uF:{value:new T3.Color()}},
    vertexShader:`attribute vec4 iP,iS,iC;varying vec2 u;varying vec4 s,c;varying float sd;uniform float uT;void main(){u=uv;s=iS;c=iC;sd=iP.w;vec3 d=cameraPosition-iP.xyz;vec3 r=normalize(vec3(d.z,0.,-d.x)+vec3(1e-4,0.,0.));float w=iS.x;vec3 p=iP.xyz;if(iS.z>.5){w*=.16+.84*pow(uv.y,.7);p.xz+=vec2(-.55,.2)*uv.y*uv.y*iS.y*.62;}p+=r*position.x*w;p.y+=uv.y*iS.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 u;varying vec4 s,c;varying float sd;uniform float uT,uNight;uniform vec3 uF;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float x=u.x*2.-1.,y=clamp(u.y,0.,.9999);vec3 k;float a;
if(s.z<.5){float e=exp(-x*x*5.),i=exp(-x*x*70.);float t=pow(1.-y,.8)*smoothstep(0.,.004,y);t*=.86+.14*sin(y*42.-uT*2.4);a=min(1.,e*mix(1.05,.42,uNight)+i*.5)*t*smoothstep(1.,.7,abs(x))*s.w;k=mix(mix(c.rgb*c.rgb*.8,c.rgb,uNight),vec3(1.),i*.45*uNight)*mix(1.05,1.7,uNight);gl_FragColor=vec4(k*a,a*mix(.95,.35,uNight));}
else{float f=uT*.11;vec2 q=vec2(x*1.5+sd,y*5.-f*5.);float n=ns(q*1.3)*.55+ns(q*2.9+7.)*.3+ns(q*6.3+3.)*.15;float m=1.-smoothstep(.25,.98,abs(x)+(n-.5)*.75);a=m*smoothstep(0.,.03,y)*pow(1.-y,.75)*min(1.,.45+.95*n)*s.w;float l=.55+.6*ns(q*1.3+vec2(.35,.3))+x*-.12;k=mix(mix(c.rgb*c.rgb,c.rgb,.45),vec3(dot(c.rgb,vec3(.33))),y*.2)*l*mix(1.,.3,uNight);k=mix(k,uF,c.a);gl_FragColor=vec4(k*a,a);}
#include <colorspace_fragment>
}`});const o=new T3.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;return o}
/* ---------- things that stand and fall ---------- */
const wo_put=(v,k,g)=>{if(!v[k]){v[k]=new T3.Mesh(g,MAT);v[k].castShadow=v[k].receiveShadow=true;scn.add(v[k])}return v[k]},wo_cut=(v,...K)=>{for(const k of K)if(v[k]){scn.remove(v[k]);v[k]=null}};
/* lie flat on a slope */
const wo_n=new T3.Vector3(),wo_q=new T3.Quaternion();function wo_lay(o,wx,wz,a,e=1){wo_n.set(wkH(wx-e,wz)-wkH(wx+e,wz),2*e,wkH(wx,wz-e)-wkH(wx,wz+e)).normalize();o.quaternion.setFromUnitVectors(UP,wo_n).multiply(wo_q.setFromAxisAngle(UP,a));o.position.set(wx-WK.ox,wkH(wx,wz)-WK.oy,wz-WK.oz)}
function wo_vNew(d){let y=wkH(d.x,d.z),top=y+130;const s=Math.sin(d.a),c=Math.cos(d.a);for(let i=-8;i<=8;i++)top=Math.max(top,wkH(d.x+s*i*110,d.z+c*i*110)+55);return{d,y,top:top-y,s,c,at:wo_t()}}
function wo_vOff(v){wo_cut(v,'box','ch','cl','pl');wkCol('drop'+v.d.id);wo_S.v.delete(v.d.id)}
const wo_burst=v=>{const x=v.d.x-WK.ox,y=v.y-WK.oy,z=v.d.z-WK.oz;for(let i=0;i<26;i++)a6_e(4,x+rn(.4),y+1,z+rn(.4),rn(2.6),2+Math.random()*3.4,rn(2.6),.7+Math.random()*.5,.06,i%3?v.d.c:'#fff2c0',1,7);a6_e(3,x,y+1.1,z,0,.2,0,.35,2.2,v.d.c,1,0,.6)};
/* the end: a small bang that hurts nobody */
function wo_end(v,D){const x=v.d.x-WK.ox,z=v.d.z-WK.oz;if(D<500){eY=v.y-WK.oy;boom3(x,z,1.25);for(let i=0;i<10;i++)a6_e(5,x,.6,z,rn(4),2.5+Math.random()*3,rn(4),1.2,.09,i%2?v.d.c:'#5b4a36',0,8);eY=0;if(D>60)shake=Math.max(0,shake-.16);snd('boom',Math.max(.12,1-D/320));if(D<160)wkNoise(x,z,45)}}
/* the dead that were there before you: more and worse ones for a better colour. One phone makes them: the one with the lowest number of those who are near */
const wo_GU=[['walker','walker'],['walker','walker','runner'],['walker','runner','runner','crawler'],['walker','walker','runner','armored','hound'],['walker','runner','runner','armored','armored','spitter'],['walker','runner','runner','armored','armored','spitter','brute']];
function wo_guard(v,D){if(v.gd||D<34||D>105||WK.me.dead)return;v.gd=1;const x=v.d.x-WK.ox,z=v.d.z-WK.oz;for(const o of wkOth.values())if(o.pid<NET.id&&Math.hypot(o.x-x,o.y-z)<150)return;if(WK.W.u.filter(u=>isZ(u.k)&&Math.hypot(u.x-x,u.y-z)<26).length>2)return;
  const L=wo_GU[v.d.q].slice(LOWQ?1:0);L.forEach((k,i)=>{const a=i/L.length*6.283+v.d.a,R=4+(i%3)*2.2,X=x+Math.cos(a)*R,Z_=z+Math.sin(a)*R;if(!wkBlocked(X,Z_,wkGy(X,Z_)+.2))wkZed(k,X,Z_,1+(v.d.q>>1)+(v.d.night?1:0))})}
/* ---------- the sound of the plane: two low tones through a filter, only while one is near ---------- */
let wo_snd=null;function wo_hum(g){if(!AC)return;if(!wo_snd){if(g<=0)return;const f=AC.createBiquadFilter(),G_=AC.createGain(),o=[58,61.3,117].map((h,i)=>{const s=AC.createOscillator(),k=AC.createGain();s.type='sawtooth';s.frequency.value=h;k.gain.value=i==2?.3:.5;s.connect(k).connect(f);s.start();return s});f.type='lowpass';f.frequency.value=260;G_.gain.value=0;f.connect(G_).connect(master);wo_snd={G_,o,q:0}}
  wo_snd.G_.gain.setTargetAtTime(Math.max(0,g)*.34,AC.currentTime,.25);wo_snd.q=g>0?0:wo_snd.q+1;if(wo_snd.q>25){for(const s of wo_snd.o)s.stop();wo_snd.G_.disconnect();wo_snd=null}}
/* ---------- opening: six seconds without moving. Online the server decides who was first, so nothing is shown before it answers ---------- */
const wo_say=(id,s,ok,no)=>{if(!ON){const r=wkDo('drop',id,s);return r?ok(r):no()}if(!NET.ok){toast('No connection. Trying again.',1);return no()}netFlush();wkSendPos();netSend('walk',{n:'drop',a:[id,s]}).then(ok,e=>{oops(e);no();wo_ask()})};
function wo_begin(d){if(wo_S.o||wo_S.busy)return;if(wo_rest(d.id))return wo_take(d);const me=WK.me,o=wo_S.o={d,t:0,x:wkX(me.x),z:wkZ(me.z),on:0,n:0};me.vx=me.vz=0;snd('reload',.6);wo_say(d.id,0,()=>{o.on=1},()=>{if(wo_S.o==o)wo_S.o=null})}
function wo_take(d){wo_S.o=null;if(wo_S.oe)wo_S.oe.hidden=true;wo_S.busy=1;wo_say(d.id,1,r=>{wo_S.busy=0;if(!r?.L)return;wo_S.op.set(d.id,ON?NET.id:1);wo_S.out=null;if(!WK.on)return;const v=wo_S.v.get(d.id);if(v)wo_burst(v);snd('win',.8);snd('coin',.7);wo_card(d,r);wkAll('looted',{id:d.id,k:'drop',q:d.q},r.L.filter(e=>!e[0].includes(':')));wkHud()},()=>{wo_S.busy=0})}
/* the crate within reach that still holds something for me */
function wo_nearD(){const me=WK.me,x=wkX(me.x),z=wkZ(me.z),t=wo_t();for(const d of wo_S.L)if(Math.hypot(d.x-x,d.z-z)<2.7&&t>=d.t0+WO.fall&&t<d.t0+WO.life-300&&(!wo_open(d.id)||wo_rest(d.id))&&Math.abs(wkH(d.x,d.z)-WK.oy-me.y)<2.5)return d;return null}
function wo_openTick(dt){const o=wo_S.o;if(!o)return;const me=WK.me,x=o.d.x-WK.ox,z=o.d.z-WK.oz;if(me.dead||wkIn())return void(wo_S.o=null);if(Math.hypot(wkX(me.x)-o.x,wkZ(me.z)-o.z)>.6||WK.in.fire){wo_S.o=null;return toast('You moved. Open it again.',1)}if(!o.on)return;o.t+=dt;
  if((o.n-=dt)<0){o.n=1.1;snd('wall',.45);wkNoise(x,z,34);a6_e(4,x+rn(.6),me.y+.8,z+rn(.5),rn(1),1.2,rn(1),.3,.04,'#ffd880',1,7)}if(o.t>=WO.hold/1e3+(ON?.12:.03))wo_take(o.d)}
/* ---------- the screen: the nearest three, how far the opening is, and what was inside ---------- */
const wo_pic=k=>{const[t,v]=k.split(':');return t=='shard'?pic('h',v):t=='gun'?pic('g',v):t=='car'?pic('i','gear'):wkIcoOf(k)},wo_mm=s=>num((s/60|0)+':'+String(s%60).padStart(2,'0')),wo_km=D=>{const m=D*1.35;return num(m<950?Math.round(m/10)*10:(m/1e3).toFixed(1))+' '+tr(m<950?'m':'km')};
function wo_ui(){if(wo_S.el||!wkEl)return;const e=document.createElement('div');e.id='wodrop';e.dataset.raw='';e.innerHTML='<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l7 18-7-5-7 5z"/></svg><b></b><i></i></div>'.repeat(3);const o=document.createElement('div');o.id='woopen';o.hidden=true;o.innerHTML='<b>Opening. Hold still.</b><i><u></u></i>';const c=document.createElement('div');c.id='wocard';c.hidden=true;wkEl.append(e,o,c);wo_S.el=e;wo_S.oe=o;wo_S.ce=c;trNode(o)}
function wo_list(){const e=wo_S.el;if(!e)return;const x=wkX(WK.me.x),z=wkZ(WK.me.z),L=woDrops().filter(d=>!d.open||d.rest).map(d=>({d,D:Math.hypot(d.x-x,d.z-z)})).sort((a,b)=>a.D-b.D);for(let i=0;i<3;i++){const r=e.children[i],q=L[i],on=q&&q.D<6e3&&(!i||!wkIn());/* in a car the second row is where the seat button is */if(r.hidden==!!on)r.hidden=!on;if(!on)continue;const d=q.d;if(r.dataset.c!=d.c){r.dataset.c=d.c;r.style.setProperty('--c',d.c)}
    r.firstChild.style.transform=`rotate(${(-(Math.atan2(d.x-x,d.z-z)-WK.me.yaw)*57.3).toFixed(0)}deg)`;wkTxt(r.children[1],wo_km(q.D));wkTxt(r.children[2],wo_mm(d.left));r.classList.toggle('hot',d.left<=60)}}
/* what you got, in the colour of the drop. It goes away by itself */
function wo_card(d,r){const c=wo_S.ce;if(!c)return;c.style.setProperty('--c',d.c);c.innerHTML=`<h3>${wo_name(d)}</h3><div>${r.L.map(([k,n])=>`<span class="${k.includes(':')?'wosp':''}"><img alt="" src="${wo_pic(k)}"><b>${n>1||!k.includes(':')?fmt(n):'+'}</b><small>${wo_nm(k)}</small></span>`).join('')}</div>${r.rest.length?'<p>Your bag is full. The rest stays in the crate.</p>':r.L.some(q=>q[0].includes(':'))?'<p>Bring it home to keep it.</p>':''}`;c.hidden=false;trNode(c);wo_S.card=5}
/* a word about a good one that comes down near you, the best one first */
function wo_news(){const x=wkX(WK.me.x),z=wkZ(WK.me.z),t=wo_t();let b=null;for(const d of wo_S.L){if(t<d.t0||wo_S.told.has(d.id))continue;const D=Math.hypot(d.x-x,d.z-z);if(D>3200)continue;wo_S.told.add(d.id);if(!wo_open(d.id)&&t<d.t0+WO.life-9e4&&(d.q>1||D<900)&&(!b||d.q>b.q))b=d}if(b){toast(wo_name(b)+' near you');snd(b.q>3?'boss':'drum',.6)}}
/* your special things show in the bag too */
{const b0=WKPN.bag;WKPN.bag=()=>{const h=b0(),s=WS.run?.drp;return s?.length?h+`<h3 class="woh">From air drops</h3><div class="wg">${s.map(([k,n])=>`<div class="wi"><img alt="" src="${wo_pic(k)}"><b>${n>1?fmt(n):'+'}</b><small>${wo_nm(k)}</small></div>`).join('')}</div>`:h}}
wkMod({name:'drop',
  start(){wo_S.at=-1e9;wo_S.o=null;wo_S.busy=0;wo_S.told.clear();wo_S.sky??=wo_skyNew();scn.add(wo_S.sky);if(ON)wo_ask()},
  stop(){for(const v of[...wo_S.v.values()])wo_vOff(v);scn.remove(wo_S.sky);wo_S.o=null;if(wo_S.ce)wo_S.ce.hidden=true;if(wo_snd){wo_snd.q=99;wo_hum(0)}},died(){wo_S.o=null},
  use(){const d=wo_S.o||wo_S.busy?null:wo_nearD();return d&&{t:wo_rest(d.id)?'Take the rest':wo_name(d),l:wo_rest(d.id)?'Take':'Open',f:()=>wo_begin(d)}},
  map(){return woDrops().filter(d=>!d.open||d.rest).map(d=>({x:d.x,z:d.z,c:d.c,k:'drop',n:wo_name(d)}))},
  tick(dt){const S_=wo_S,L=wo_upd(),t=wo_t(),me=WK.me,x=wkX(me.x),z=wkZ(me.z);if(ON&&NET.ok&&S_.ws!=NET.ws)wo_ask();wo_openTick(dt);wo_ui();if((S_.nt=(S_.nt||0)-dt)<0){S_.nt=1;wo_news()}
    let hum=0;for(const d of L){const D=Math.hypot(d.x-x,d.z-z);let v=S_.v.get(d.id);if(!v){if(D>1700)continue;v=wo_vNew(d);S_.v.set(d.id,v)}v.D=D;const dl=t-d.t0;
      if(Math.abs(dl)<18e3)hum=Math.max(hum,1-Math.hypot(d.x+v.s*dl*.07-x,d.z+v.c*dl*.07-z,v.top*.6)/950);
      /* it lands: dust, a thud, and the dead turn round */
      if(dl>=WO.fall){if(!v.col&&D<160){v.col=1;const lx=d.x-WK.ox,lz=d.z-WK.oz,y=v.y-WK.oy;wkCol('drop'+d.id,[[lx-.7,lx+.7,lz-.7,lz+.7,y-.5,y+1.1,'c']])}else if(v.col&&D>200){v.col=0;wkCol('drop'+d.id)}
        if(!v.down){v.down=1;if(dl<WO.fall+2500&&D<300){const lx=d.x-WK.ox,lz=d.z-WK.oz,y=v.y-WK.oy;for(let i=0;i<18;i++){const a=i*.349;a6_e(1,lx+Math.cos(a)*.7,y+.2,lz+Math.sin(a)*.7,Math.cos(a)*2.4,.5,Math.sin(a)*2.4,1.3,.9,'#b9a37c',0,0,1.7,2.4,.45)}snd('cannon',Math.max(.1,.8-D/220));if(D<30)shake=Math.min(.35,shake+.2);wkNoise(lx,lz,75)}}
        if(!wo_open(d.id))wo_guard(v,D)}}
    for(const v of[...S_.v.values()]){const e=v.d.t0+WO.life;if(t>=e){if(t<e+3e3&&v.D!=null&&v.at<e-1500)wo_end(v,v.D);wo_vOff(v)}else if(Math.hypot(v.d.x-x,v.d.z-z)>1900||t<v.d.t0-WO.lead-2e3)wo_vOff(v)}
    if((S_.hu=(S_.hu||0)-dt)<0){S_.hu=.12;if(hum>0||wo_snd)wo_hum(Math.pow(Math.max(0,hum),1.6))}
    if((S_.ht-=dt)<0){S_.ht=.2;wo_list();const o=S_.o;if(S_.oe){S_.oe.hidden=!o;if(o)S_.oe.querySelector('u').style.width=Math.min(100,o.t/WO.hold*1e5)+'%'}if(S_.card>0&&(S_.card-=.2)<=0)S_.ce.hidden=true}},
  draw(dt,n){const S_=wo_S,A_=S_.sky.geometry.attributes,P=A_.iP.array,I_=A_.iS.array,C_=A_.iC.array,t=wo_t();let k=0;const add=(x,y,z,sd,w,h,kind,a,c,fg)=>{if(k>=wo_MAX)return;const i=k*4;P[i]=x;P[i+1]=y;P[i+2]=z;P[i+3]=sd;I_[i]=w;I_[i+1]=h;I_[i+2]=kind;I_[i+3]=a;C_[i]=c.r;C_[i+1]=c.g;C_[i+2]=c.b;C_[i+3]=fg;k++};
    for(const v of S_.v.values()){const d=v.d,dl=t-d.t0,x=d.x-WK.ox,z=d.z-WK.oz,y=v.y-WK.oy,D=v.D??1e9,c=colC[d.c]??=new T3.Color(d.c),left=WO.life-dl,open=wo_open(d.id),fall=dl<WO.fall;
      /* the plane comes, and flies on */
      if(Math.abs(dl)<19e3&&D<1600){const p=wo_put(v,'pl',wo_plane()),s=dl*.07;p.position.set(x+v.s*s,y+v.top+Math.sin(dl*.0009)*.8,z+v.c*s);p.rotation.set(0,d.a,Math.sin(dl*.0004)*.05);p.castShadow=false}else if(v.pl)wo_cut(v,'pl');
      if(dl<0)continue;const f=fall?dl/WO.fall:1,sw=fall?Math.min(1,(1-f)*6):0,bx=x+Math.sin(dl*.0011)*1.6*sw,bz=z+Math.cos(dl*.0009)*1.2*sw,by=fall?y+v.top*(1-f):y;
      if(D<420){const b=wo_put(v,'box',wo_geo('box',d.q,(m,c)=>wo_crateG(m,c)));const g=open?wo_geo('open',d.q,(m,c)=>wo_crateG(m,c,1)):wo_geo('box',d.q,(m,c)=>wo_crateG(m,c));if(b.geometry!=g)b.geometry=g;b.castShadow=D<60;if(fall){b.position.set(bx,by,bz);b.rotation.set(Math.sin(dl*.0011)*.09*sw,d.a+dl*.00012*sw,Math.cos(dl*.0009)*.09*sw)}else if(!v.laid||v.lx!=WK.ox||v.lz!=WK.oz){v.laid=1;v.lx=WK.ox;v.lz=WK.oz;wo_lay(b,d.x,d.z,d.a,.7);if(v.cl)wo_cut(v,'cl')}
        if(fall){const o=wo_put(v,'ch',wo_geo('chute',d.q,(m,c)=>wo_chuteG(m,c))),br=1+Math.sin(dl*.0026)*.025;o.position.set(bx,by,bz);o.rotation.copy(b.rotation);o.scale.set(br*Math.min(1,.15+dl/1500),Math.min(1,.4+dl/1200),br*Math.min(1,.15+dl/1500));o.castShadow=D<60}
        else{if(v.ch){v.chq=(v.chq||0)+dt/1.6;if(v.chq>=1)wo_cut(v,'ch');else{const q=v.chq;v.ch.position.set(x+v.s*q*2.6,y-q*q*3.2,z+v.c*q*2.6);v.ch.scale.set(1+q*.12,Math.max(.12,1-q*q*.9),1+q*.12);v.ch.rotation.set(v.c*q*.5,d.a,-v.s*q*.5)}}
          if(!v.cl&&(!v.ch||v.chq>.75)&&D<260){const o=wo_put(v,'cl',wo_geo('cloth',d.q,(m,c)=>wo_clothG(m,c)));wo_lay(o,d.x+v.s*3.9,d.z+v.c*3.9,d.a-Math.PI/2,2.4);o.castShadow=false}}}
      else if(v.box||v.ch||v.cl)wo_cut(v,'box','ch','cl');
      /* light and smoke, as long as nobody has it. In the last minute the light goes slowly on and off */
      if(open)continue;const last=left<6e4?.35+.65*(.5+.5*Math.cos(left*.00628)):1,near=Math.min(1,Math.max(.25,D/45));add(x,y+(fall?0:.6),z,0,Math.max(2.4,D*(.04-n*.014)),260+D*.12,0,(fall?.5:1)*last*near,c,0);
      const big=Math.min(6,1+D/230);add(bx,by+.9,bz,d.a*3,(fall?9:13)*big,(fall?26:44)*big,1,(fall?.75:.92)*Math.min(1,Math.max(.08,(D-3)/26)),c,Math.min(.3,D/5e3));
      if(!fall&&D<70&&Math.random()<dt*(LOWQ?4:D<8?5:11))a6_e(1,x+rn(.25),y+1.15,z+rn(.25),-.35+rn(.15),1.1+Math.random()*.5,.12+rn(.15),2.6,D<8?.4:.75,d.c,0,-.1,2.6,.3,D<8?.4:.62);if(!fall&&last<.5&&D<120&&Math.random()<dt*6)a6_e(4,x,y+1.2,z,rn(1.4),2.4,rn(1.4),.5,.05,'#ffd880',1,8)}
    S_.sky.geometry.instanceCount=k;S_.sky.visible=k>0;S_.sky.material.uniforms.uF.value.copy(scn.fog.color);for(const q of['iP','iS','iC'])A_[q].needsUpdate=true},
  /* the time that is left, over the crate; from farther away a small sign and how far it is */
  marks(at){const t=wo_t();for(const v of wo_S.v.values()){const d=v.d,dl=t-d.t0;if(dl<0||!v.D)continue;const fall=dl<WO.fall,left=Math.ceil((WO.life-dl)/1e3),open=wo_open(d.id),y=v.y-WK.oy,x=d.x-WK.ox,z=d.z-WK.oz;if(open&&(!wo_rest(d.id)||v.D>40))continue;
      if(v.D<42){const p=at(x,(fall?y+v.top*(1-dl/WO.fall)-2.9:y)+2.05,z);if(!p)continue;const hot=left<=60&&left%2;tag(wo_mm(left),p[0],p[1],15,hot?'#fff':'#14181c',hot?'#d3281a':d.c)}
      else{const p=at(x,y+4+v.D*.02,z);if(!p||p[0]<40||p[0]>VW-40)continue;cx.globalAlpha=.92;cx.save();cx.translate(p[0],p[1]);cx.rotate(.7854);cx.fillStyle='rgba(8,16,20,.75)';cx.fillRect(-5.5,-5.500,11,11);cx.fillStyle=d.c;cx.fillRect(-4,-4,8,8);cx.restore();cx.font=`600 11px Rubik,Vazirmatn,sans-serif`;cx.lineWidth=3;cx.strokeStyle='rgba(8,16,20,.8)';cx.lineJoin='round';const s=wo_km(v.D);cx.strokeText(s,p[0],p[1]+17);cx.fillStyle='#fff';cx.fillText(s,p[0],p[1]+17);cx.globalAlpha=1}}}});
