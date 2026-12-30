// Fights outside: people against people, bites, the guns of bases, the sack a loser leaves, and bodies whose owner lost the connection.
// The server takes the health itself and says how much is left. The numbers of the guns are in src/wr_pvp.js
import {G} from './rules.gen.js';
const SEEN=170,K=G.wk,num=(...a)=>a.every(Number.isFinite),r2=v=>Math.round(v*100)/100,turn=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
export default function(World,OPS,QUIET){
  const P=World.prototype,now=w=>w.now();
  /* what must outlive a walk and a lost connection. tat: until when the guns are busy, ft: last fight, hb: who hit this player last and when, hz: whose dead he shot, bb: points that bites may still do, msg: last refusal */
  const rec=(w,id)=>{const M=w.wqr??=new Map();let r=M.get(id);if(!r){if(M.size>2000){const t=now(w);for(const[k,q]of M)if(t-(q.ft||0)>6e5&&!w.on.has(k))M.delete(k)}M.set(id,r={tat:0,ft:0,bb:60,bt:0,hz:new Map()})}return r};
  P.wq_hot=function(id,t){const r=this.wqr?.get(id);return!!r&&t-r.ft<K.WQTAG};
  /* 1: the first day of an account, 2: close to the own base, 0: may fight. Accounts without a birthday are old ones */
  P.wq_prot=function(p,q){if(p.created&&now(this)-p.created<K.WQNEW)return 1;const h=p.st.hm;if(!h)return 0;const[x,z]=K.wq_gate(h[0],h[1]);return Math.hypot(q.x-x,q.z-z)<K.WQSAFE?2:0};
  const hp=(w,p,q)=>K.wq_heal(p.st.wk.run,q?.mx||100+20*(p.st.wk.l?.hp|0),now(w));
  /* take health. Returns what is left. The loser's walk ends here, and nowhere else */
  const harm=(w,p,q,d)=>{const run=p.st.wk.run;hp(w,p,q);run.hp=r2(Math.max(0,run.hp-d));run.lh=now(w);rec(w,p.id).ft=now(w);p.dirty=1;w.later();return run.hp};
  /* somebody fell: his walk is over, his bag becomes a sack. Never called from inside run() */
  const fall=(w,p,q,by,g)=>{const run=p.st.wk.run;if(!run)return;const bag={...run.bag};w.run(p,()=>G.walk('hurt',[500],{t:now(w),day:Math.floor(now(w)/864e5),x:q.x,z:q.z}));if(p.st.wk.run)p.st.wk.run=null;end(w,p,q,bag,by,g);w.walkOff(p);w.pushMe(p)};
  const end=(w,p,q,bag,by,g)=>{const m={t:'wq_kill',by:by?.id||0,k:by?.name||'',g:g||'',j:p.id,v:p.name,x:r2(q.x),z:r2(q.z)};for(const id of new Set([p.id,by?.id,...(q.see||[])]))if(id)w.send(id,m);if(!w.on.has(p.id))w.news(p,{t:'wq_dead',by:m.k});rec(w,p.id).hb=null;sack(w,p,q,bag)};
  /* the rules ended a walk (the dead, a fall). Shortly after a hit by a player it counts for that player, so giving up does not save the bag */
  P.wq_fell=function(p,q,bag){const h=rec(this,p.id).hb;if(!h||now(this)-h.t>2e4)return;end(this,p,q,bag,this.idx.has(h.id)?this.get(h.id):null,h.g)};
  /* ---- sacks: {id,x,z,y,n: whose,e: until when,b: goods}. The list is saved together with the players in one go, so a crash can neither lose nor double anything ---- */
  const list=w=>{if(!w.wqs){const r=w.sql('SELECT v FROM meta WHERE k=?','wqs')[0];w.wqs=r?JSON.parse(r.v):[]}return w.wqs},keep=w=>{w.put('wqs');w.flush()};
  const show=s=>[s.id,s.x,s.z,s.y,s.e,s.n],near=(w,x,z,m)=>{if(w.wk)for(const[id,q]of w.wk)if(Math.hypot(q.x-x,q.z-z)<200)w.send(id,m)};
  function sack(w,p,q,bag){const b={};for(const k in bag)if(bag[k]>0&&(k=='coins'||k=='food'||k=='scrap'||k=='ammo'||Object.hasOwn(G.ITEM,k)))b[k]=Math.floor(bag[k]);const L=list(w);if(Object.keys(b).length){const s={id:(L.reduce((a,s)=>Math.max(a,s.id),0)%1e9)+1,x:r2(q.x),z:r2(q.z),y:r2(q.y||0),n:p.name,e:now(w)+K.WQSACK,b};L.push(s);while(L.length>150){const o=L.shift();near(w,o.x,o.z,{t:'wq_sack',d:[o.id]})}near(w,s.x,s.z,{t:'wq_sack',a:[show(s)]})}keep(w)}
  /* ---- things that happen by themselves: bodies go after a while, sacks after ten minutes ---- */
  const sweep=(w,t)=>{if(t-(w.wqt||0)<500&&t>=(w.wqt||0))return;w.wqt=t;for(const[id,q]of[...(w.wk||[])])if(q.gone&&t-q.gone>=K.WQBODY){const p=w.get(id);if(p)w.walkOff(p);else w.wk.delete(id)}const L=list(w);if(L.some(s=>s.e<=t)){for(const s of L)if(s.e<=t)near(w,s.x,s.z,{t:'wq_sack',d:[s.id]});w.wqs=L.filter(s=>s.e>t);w.put('wqs')}};
  /* the connection broke. True when the body has to stay */
  P.wq_stay=function(p){const q=this.wk?.get(p.id),t=now(this);if(!q||!p.st.wk?.run||!this.wq_hot(p.id,t))return false;q.gone=t;q.s&=1;q.sg='';if(q.seat){OPS.wseat.call(this,p,{d:0});for(const id of q.cr)if(id&&id!=p.id&&this.get(id)){OPS.wseat.call(this,this.get(id),{d:0});this.send(id,{t:'wseat',d:0})}}
    this.wq_tell(q,p.id);setTimeout(()=>{sweep(this,now(this))},K.WQBODY+300).unref?.();return true};
  /* ---- the guns of bases ---- */
  const owners=w=>{if(w.wqo?.n!=w.idx.size){w.wqo=new Map();w.wqo.n=w.idx.size;for(const i of w.idx.values())w.wqo.set(i.slot,i.id)}return w.wqo};
  /* the real guns of a player's base, read again once a minute: [[kind,x,y,level]] */
  const guns=(w,pin,id,t)=>{const M=w.wqb??=new Map();let e=M.get(id);if(!e||t-e.t>6e4||t<e.t){const o=w.get(id);e={t,L:(o?.st.b||[]).filter(b=>Object.hasOwn(K.WQBG,b[1])&&b[4]>0&&b[5]>0).slice(0,24).map(b=>[b[1],b[2],b[3],b[4]])};e.s=JSON.stringify(e.L);if(M.size>400)M.clear();M.set(id,e)}return e};
  P.wq_move=function(p,q,t){sweep(this,t);q.h.push([t,q.x,q.z]);while(q.h.length>12||q.h.length>1&&t-q.h[0][0]>1300)q.h.shift();
    if(!(t-q.wt<1000&&t>=q.wt)){q.wt=t;const O=owners(this);q.nb=[];q.kb??=new Map();for(const pin of K.wq_pins(q.x,q.z,320)){const id=O.get(pin.id);if(id==p.id||this.dead[pin.id]>t||!id&&pin.dead)continue;let L,mate=0;if(id){const e=guns(this,pin,id,t);L=e.L;mate=p.clan&&this.idx.get(id)?.clan==p.clan?1:0;if(q.kb.get(pin.id)!=e.s){q.kb.set(pin.id,e.s);this.send(p.id,{t:'wq_base',b:pin.id,l:L})}}else L=K.wq_guns(pin);if(!mate&&L.length)q.nb.push([pin,L])}
      const S=q.sk??=new Set(),a=[];for(const s of list(this))if(Math.hypot(s.x-q.x,s.z-q.z)<200){if(!S.has(s.id)&&a.length<20){S.add(s.id);a.push(show(s))}}else S.delete(s.id);if(a.length)this.send(p.id,{t:'wq_sack',a})}
    if(!p.st.wk.run||!q.nb.length)return;/* close to the own gate the guns of a neighbour stay quiet */const H=p.st.hm,gt=H&&K.wq_gate(H[0],H[1]);if(gt&&Math.hypot(q.x-gt[0],q.z-gt[1])<K.WQSAFE)return;for(const[pin,L]of q.nb){const x=pin.x*K.WKK-15,z=pin.y*K.WKK-15,M=q.bg??=new Map();let g=M.get(pin.id);if(Math.hypot(q.x-x-15,q.z-z-15)>K.WQWARN+25){if(g)M.delete(pin.id);continue}if(!g)M.set(pin.id,g={});
      const dt=g.t?Math.max(.05,(t-g.t)/1000):1,x0=g.x??q.x,z0=g.z??q.z,run=Math.hypot(q.x-x0,q.z-z0)/dt,o=K.wq_base(g,L,x,z,{x:q.x,z:q.z,x0,z0,run,crouch:q.s&1,cover:q.s&32,/* hidden is only believed of somebody who crouches and does not move */hid:(q.s&17)==17&&run<.8,car:q.seat?1:0},t,Math.random);g.x=q.x;g.z=q.z;if(!o.e.length&&!o.d)continue;
      const m={t:'wq_g',b:pin.id,e:o.e};if(o.d){m.d=r2(o.d*(1-(q.ar||0)));m.hp=harm(this,p,q,m.d)}this.send(p.id,m);if(m.hp===0){fall(this,p,q,null,'base:'+pin.id);return}}};
  /* ---- one person shoots another ---- */
  const near2=(q,x,z)=>[...q.h,[0,q.x,q.z]].map(h=>[h[1]-x,h[2]-z]);
  /* a whole house between the two, both standing outside of it: no bullet gets through. Holes, hills and windows are left to the phones */
  const wall=(w,a,b)=>{if(Math.abs((a.y||0)-(b.y||0))>2.5)return 0;const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<8)return 0;const seen=new Set();for(let s=0;s<=L+32;s+=24){const f=Math.min(1,s/L),i=Math.floor((a.x+dx*f)/64),j=Math.floor((a.z+dz*f)/64),k=i+','+j;if(seen.has(k))continue;seen.add(k);const C=w.wqh??=new Map();if(C.pn!=G.PINS.length||C.size>500){C.clear();C.pn=G.PINS.length}let H=C.get(k);if(!H){H=G.wkPlan(i,j).h.filter(h=>num(h.x,h.z,h.w,h.d)).map(h=>[h.x,h.z,(h.a&1?h.d:h.w)/2,(h.a&1?h.w:h.d)/2]);C.set(k,H)}
      for(const[hx,hz,rx,rz]of H){const X=rx-.9,Z=rz-.9,ins=q=>Math.abs(q.x-hx)<rx+1.6&&Math.abs(q.z-hz)<rz+1.6;if(X<1||Z<1||ins(a)||ins(b))continue;let t0=0,t1=1;for(const[o,d,c,r]of[[a.x,dx,hx,X],[a.z,dz,hz,Z]]){if(Math.abs(d)<1e-6){if(Math.abs(o-c)>r)t1=-1;continue}let u=(c-r-o)/d,v=(c+r-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if((t1-t0)*L>3)return 1}}return 0};
  const say=(w,p,R,r,to)=>{const t=now(w);if(t-(R.msg||0)<2500)return;R.msg=t;w.send(p.id,{t:'whit',k:'n',r,to})};
  function shot(w,p,q,x){const t=now(w),id=x.to,o=w.wk.get(id),v=w.get(id),R=rec(w,p.id);if(!v?.st.wk?.run||!p.st.wk.run||id==p.id)return;if(p.clan&&p.clan==v.clan)return;
    /* the gun: the one on the car for the gunner, else one that he owns. The driver has no hand free */
    let g,l,k=typeof x.g=='string'?x.g:'';const s=q.seat;if(s?.i===0)return;if(s?.i===1){k='mg';g=K.WQCAR;l=1+2*(w.wk.get(s.d)?.c?.[5]|0)}else if(k=='knife'){g=K.wq_gun(k);l=1}else if(k=='grenade'){/* one that the rules took from the bag a moment ago */if(R.si!==(x.i|0)||R.sg!='grenade'){const j=q.gn?.findIndex(e=>t-e<9000)??-1;if(j<0)return;q.gn.splice(j,1)}g=K.wq_gun(k);l=1}else{const own=Object.hasOwn(p.st.g,k)?p.st.g[k]:null;if(!own?.[1])return;g=K.wq_gun(k);l=own[0]}if(!g||k!='knife'&&k!='grenade'&&!(p.st.s.ammo>=(g==K.WQCAR?1:K.wq_am(k))))return;
    const pr=w.wq_prot(p,q),po=w.wq_prot(v,o);if(pr||po)return say(w,p,R,pr?pr:po+2,id);
    /* b shots since the last message, n bullets that met the body and h the head */const b=Math.max(1,Math.min(6,x.b|0)),n=Math.max(0,x.n|0),h=Math.max(0,x.h|0),i=x.i|0;if(!num(x.a)||n+h<1||n+h>b*g[4])return;
    const same=i&&R.si===i,blast=g[5];if(same){if(R.sw.has(id)||R.sn+n+h>b*g[4]&&!blast)return}
    let d=1e9,ok=0;for(const[dx,dz]of near2(o,q.x,q.z)){const e=Math.hypot(dx,dz);d=Math.min(d,e);if(e<2.5+blast||turn(Math.atan2(dx,dz)-x.a)<.1+(2+blast*1.7)/e)ok=1}if(!ok||d>g[2]*1.08+3+blast)return;if(wall(w,q,o)&&!blast)return;
    if(!same){/* tat: when the gun is ready again. Half a second of leeway for a bad line */const T=g[1]*920,end=Math.max(R.tat>t+9e3?0:R.tat,t-250)+(b-1)*T;if(end-t>500)return;R.tat=end+T;R.si=i;R.sg=k;R.sw=new Set();R.sn=0}R.sw.add(id);R.sn+=n+h;
    const f=blast?Math.max(.1,Math.min(1,num(x.f)?x.f:1)):1,D=r2(K.wq_dmg(g,l,d,n,h,f)*(o.seat?.55:1)*(1-(o.ar||0)));if(!(D>0))return;R.ft=t;const left=harm(w,v,o,D);rec(w,id).hb={id:p.id,t,g:k};
    w.send(id,{t:'whit',k:'p',by:p.id,d:D,hp:left,h:h?1:0});w.send(p.id,{t:'whit',k:'h',to:id,d:D,h:h?1:0});if(left<=0)fall(w,v,o,p,k)}
  Object.assign(OPS,{
    /* k 'p': I shot a person {to,g: gun,a: where I looked,b: shots,n: bullets in the body,h: in the head,i: number of the shot,f: part of a blast}. k 'z': I hit one of the dead that walk on somebody else's phone. k 'b': one of mine bit somebody */
    whit(p,x){const q=this.wq_at(p),t=now(this);sweep(this,t);const o=q&&Number.isInteger(x.to)&&this.wk.get(x.to);if(!o||!q.see.has(x.to))return;if(x.k=='p')return shot(this,p,q,x);if(!num(x.d)||x.d<=0||!Number.isInteger(x.id))return;
      if(x.k=='z'){if(o.gone||!o.zl?.has(x.id)||Math.hypot(o.x-q.x,o.z-q.z)>SEEN)return;const M=rec(this,p.id).hz;M.set(x.to,t);if(M.size>40)M.clear();this.send(x.to,{t:'whit',k:'z',id:x.id,d:Math.min(4000,x.d),by:p.id})}
      /* a bite counts only when this one of the dead was told about for a second, stands next to the victim, and has not just bitten. All bites from other phones together take at most 20 points a second, and never the last ones of a protected player */
      else if(x.k=='b'){const v=this.get(x.to),z=q.zl?.get(x.id),D=z&&G.U[z.k],B=rec(this,x.to);if(!v?.st.wk?.run||!D||t-z.t>3000||t-z.t0<1000||t-(z.lb||0)<Math.max(.4,D.rate||1)*700)return;if(!near2(o,z.x,z.z).some(h=>Math.hypot(...h)<5.5))return;
        z.lb=t;B.bb=Math.min(60,B.bb+Math.max(0,t-(B.bt||t))/1000*20);B.bt=t;let d=Math.min(60,x.d,(+D.dmg||10)*1.5,B.bb);const pr=this.wq_prot(v,o),left=hp(this,v,o);if(pr)d=Math.min(d,left-5);if(!(d>=1))return;B.bb-=d;if(o.gone){if(harm(this,v,o,d)<=0)fall(this,v,o,null,'zombie');return}this.send(x.to,{t:'whit',k:'b',d:r2(d),id:x.id,by:p.id,...(pr?{s:1}:{})})}},
    /* the one you shot is dead: it counts for you, if you did shoot at my dead a moment ago */
    wkil(p,x){const q=this.wq_at(p);if(!q?.see.has(x.to)||typeof x.k!='string'||!Object.hasOwn(G.Z,x.k))return;const h=this.wqr?.get(x.to)?.hz.get(p.id);if(h&&now(this)-h<8000)this.send(x.to,{t:'wkil',k:x.k})},
    /* take what fits from a sack. The rest stays for the next one */
    wq_take(p,x){const q=this.wq_at(p),t=now(this);sweep(this,t);const L=list(this),s=Number.isInteger(x.id)&&L.find(s=>s.id==x.id);if(!q||q.gone||!p.st.wk.run)throw 'You are not outside';if(!s)throw 'Somebody was here before you';if(Math.hypot(s.x-q.x,s.z-q.z)>7)throw 'Too far away';const b={...s.b};let got;
      this.run(p,()=>{const r=G.WS.run,c={...r.bag};got=K.wq_pack(c,b);if(!got.length)throw 'Your bag is full';r.bag=c});if(Object.keys(b).length)s.b=b;else{this.wqs=L.filter(q=>q!=s);near(this,s.x,s.z,{t:'wq_sack',d:[s.id]})}keep(this);return got}
  });for(const k of['whit','wkil'])QUIET.add(k);
}
