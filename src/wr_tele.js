/* ---------- teleport: you choose a town, wait ten seconds in which nothing hits you, and stand at a random free spot there. The same lines run on the phone (offline) and on the server, and online only the server picks the spot ----------
   place: -1 your own gate, else the number in wkTowns(). WS.run.tp = [place, since], tn = how often in this walk */
const WT={wait:1e4,late:4e4,car:40};
/* can somebody stand here, with room for a car beside? Not in a castle, a house, one of the special places or water, and not on a steep slope */
const wt_ok=(x,z)=>{if(wo_pinD(x,z)<70||wo_house(x,z)||wo_house(x+3.4,z)||wdNear(x,z,5)||wdWet(x,z))return 0;for(const[a,b]of[[0,0],[5,0],[-3,0],[0,4],[0,-4]]){const w=typeof wkWaterAt=='function'?wkWaterAt(x+a,z+b):0;if(w)return 0}/* only the phone knows how high the land is; there the player is put on the flattest free spot close by (wk_tele.js) */if(typeof wkH!='function')return 1;const h=wkH(x,z);return Math.abs(wkH(x+4,z)-h)<1.6&&Math.abs(wkH(x-4,z)-h)<1.6&&Math.abs(wkH(x,z+4)-h)<1.6&&Math.abs(wkH(x,z-4)-h)<1.6?1:0};
/* a random spot of this place: inside the town first, then a little outside of it */
function wt_spot(to,seed){if(to==-1)return{x:wkHomeX()+1.5,z:wkHomeZ()+9.6};const t=wkTowns()[to],r=rng(seed);if(!t)return null;for(let i=0;i<260;i++){const a=r()*6.2832,d=t.r*(i<160?.95*Math.sqrt(r()):.9+r()*.6),x=Math.round((t.x+Math.cos(a)*d)*2)/2,z=Math.round((t.z+Math.sin(a)*d)*2)/2;if(wt_ok(x,z))return{x,z}}return null}
/* op 0: stop, 1: begin (to = place), 2: the time is up, go. Gives {x, z, to, c: the car came too} */
WKACT.tele=(e,op,to)=>{const r=WS.run;if(!r)throw 'You are not outside';
  if(op===0){r.tp=null;return 1}
  if(op===1){if(!Number.isInteger(to)||to<-1||to>=wkTowns().length)throw 'Choose a place first';r.tp=[to,e.t];return 1}
  if(op!==2)throw 'Not allowed';const p=r.tp;if(!Array.isArray(p)||e.t-p[1]>WT.late)throw 'Choose a place first';if((r.lh||0)>p[1])throw 'You were hit. The teleport stopped.';if(e.t-p[1]<WT.wait-600)throw 'Wait until the time is up';
  const s=wt_spot(p[0],wkSeed((r.t0|0)+'|'+(r.tn|0)+'|'+p[0]+'|'+Math.floor(e.t)));if(!s)throw 'No free place there. Try again.';
  /* your car comes along when it stands close to you */const c=Array.isArray(r.car)?r.car:wg_spotHome(),near=WS.car.hp>0&&Math.hypot(c[0]-e.x,c[1]-e.z)<WT.car;if(near)r.car=[s.x+3.4,s.z,0];
  r.tn=(r.tn|0)+1;r.tp=null;r.x=s.x;r.z=s.z;return{x:s.x,z:s.z,to:p[0],c:near?1:0}};
Object.assign(WKSV,{WT,teleOk:wt_ok,teleSpot:wt_spot,teleTowns:wkTowns});
