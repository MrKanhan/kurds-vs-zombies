// Cars of people on foot, beside the seats in wo_walk.js: fuel, damage, wrecks, the horn, and what a car looks like. A car is decided by its owner's phone, but its health and fuel are kept here
import {G} from './rules.gen.js';
const fin=v=>typeof v=='number'&&Number.isFinite(v),C=()=>G.wk.car;
export default function(World,OPS,QUIET){
  /* everybody gets out and the car is gone. The owner's phone shows the fire */
  World.prototype.carGone=function(p,boom){const q=this.wk?.get(p.id);if(!q)return;const c=q.c;if(boom)this.carCrew(p.id,0,{hp:0,at:c?[c[0],c[1],c[2],c[3]]:0});for(const id of[...q.cr])if(id){this.carOut(id);if(id!=p.id)this.send(id,{t:'wseat',d:0})}q.cr=[0,0,0,0,0];q.c=null};
  /* damage d to the car of player p */
  World.prototype.carHurt=function(p,d){const w=p.st.wk,q=this.wk?.get(p.id);if(!w?.car||!q||!(d>0)||!(w.car.hp>0))return;const a=Math.ceil(w.car.hp*20),gone=C().dmg(w,Math.min(d,2000));p.dirty=1;this.later();if(gone)this.carGone(p,1);else if(Math.ceil(w.car.hp*20)!=a)this.carCrew(p.id)};
  const seat=OPS.wseat,pos=OPS.wpos,walk=OPS.walk;
  OPS.wseat=function(p,x){const q=this.walkAt(p),t=this.now();if(!q)throw 'You are not outside';
    /* q: what does the car of player q look like? [kind, health, who sits in it] */
    if(x.q){const o=this.wk.get(x.q),w=this.get(x.q)?.st.wk;if(!o||!w||x.q!=p.id&&!q.see.has(x.q))return null;return[C().kind(w),Math.ceil((w.car?.hp??1)*100),o.cr]}
    /* h: my own car was hurt (a crash, the dead, enemy guns) */
    if(x.h!=null){if(!fin(x.h)||x.h<=0)return;this.carHurt(p,Math.min(600,x.h));return p.st.wk.car.hp}
    /* v: I shot at the car of player d. Only one that is near, only strangers, and only as fast as a gun can */
    if(x.v!=null){const o=this.wk.get(x.d),e=o&&this.get(x.d);if(!o?.c||!fin(x.v)||x.v<=0||x.d==p.id||!q.see.has(x.d)||p.clan&&e.clan==p.clan||Math.hypot(o.c[0]-q.x,o.c[1]-q.z)>140||this.pvpOk&&!this.pvpOk(p,e)||this.wq_prot&&(this.wq_prot(p,q)||this.wq_prot(e,o)))return;/* new players and people at their own gate are safe (wo_pvp.js) */q.cb=Math.min(1200,(q.cb??1200)+(t-(q.cbt??t))/1000*420);q.cbt=t;const d=Math.min(900,x.v,q.cb);if(d<=0)return;q.cb-=d;this.carHurt(e,d);return 1}
    /* n: the horn */
    if(x.n){if(!q.seat||q.seat.i||t-(q.hn||0)<500)return;q.hn=t;for(const id of new Set([...q.cr,...q.see]))if(id&&id!=p.id)this.send(id,{t:'wcrew',d:p.id,cr:q.cr,hn:1});return}
    /* there is no car to sit in when it is burnt out */
    const d=Number(x.d)||0;if(d&&!(this.get(d)?.st.wk?.car?.hp>0))throw 'The car is gone';return seat.call(this,p,x)};
  /* driving burns fuel. With an empty tank a car only rolls out */
  OPS.wpos=function(p,x){const w=p.st.wk,q=this.walkAt(p);if(q&&w?.car){const a=q.c;if(!(w.car.hp>0)){q.c=null;if(x.c)x={...x,c:0}}else if(a&&q.dry>90&&Array.isArray(x.c)&&w.car.fuel<=0&&Math.hypot(x.c[0]-a[0],x.c[1]-a[1])>.5)x={...x,c:0};const r=pos.call(this,p,x),b=q.c;if(a&&b&&a!=b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>.05){if(w.car.fuel>0)q.dry=0;else q.dry=(q.dry||0)+d;C().burn(w,d)}}return r}return pos.call(this,p,x)};
  /* another car stands there now, or the burnt one was repaired */
  OPS.walk=function(p,x){if(String(x.n)!='car')return walk.call(this,p,x);const k0=C().kind(p.st.wk),h0=p.st.wk?.car?.hp??1,r=walk.call(this,p,x),w=p.st.wk,q=this.wk?.get(p.id);if(q&&w?.run){const c=w.run.car,k=C().kind(w);if(k!=k0||!(h0>0)){this.carGone(p);q.c=c&&w.car.hp>0?[c[0],c[1],q.y,c[2]||0,0,w.car.gun|0]:null}if(w.car.fuel>0)q.dry=0;if(k!=k0||Math.ceil(h0*20)!=Math.ceil(w.car.hp*20))this.carCrew(p.id)}return r};
  QUIET.add('wseat');
}
