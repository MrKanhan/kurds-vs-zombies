/* ---------- walking: special places worth travelling to. Where they are, what lies in them and the reward for finding them.
   Only fixed numbers here, so the phone and the server agree. How a place looks is in wk_place.js and wk_place2.js ----------
   WDK[kind]: r how far the place reaches, lv 1 to 3 how dangerous, up: how high its own ground is over the land, disc: circles that shape the ground [x,z,flat inside,wild outside,height over the land],
   wet: water that reaches further than r [x0,x1,z0,z1], box: containers [x,y,z,kind], at: where the dead stand [x,y,z], far: seen from far away. The front of every place looks to +z */
const WDK={
  citadel:{r:47,up:8.5,lv:3,far:1,disc:[[0,0,44.5,68,8.5]],box:[[-14.6,.16,16.2,'safe'],[16.6,.16,15.6,'chest'],[-18.6,3.06,-6.6,'chest'],[18.4,.16,-8.4,'medbox'],[-5.6,.16,-23.4,'safe'],[5.6,3.06,-23.2,'armory'],[-16.9,.16,-19.6,'chest']],at:[[0,0,20],[-5,0,8],[6,0,4],[0,0,-6],[-16,.16,14],[16,.16,14],[-16,.16,-3],[16,.16,-6],[0,.16,-19],[4,3.06,-20],[-8,0,-12],[9,0,-9]]},
  square:{r:27,lv:3,disc:[[0,0,31,44,0]],box:[[-8.6,.16,-19.4,'chest'],[8.6,.16,-19.4,'chest'],[-8.4,3.36,-19.4,'safe'],[8.6,3.36,-13.2,'medbox'],[-15,.1,12.6,'shelf']],at:[[0,0,2],[8,0,9],[-9,0,6],[0,.16,-15],[-6,.16,-17],[6,3.36,-13.6],[13.4,0,6]]},
  minaret:{r:15,lv:1,far:1,disc:[[0,0,17,28,0]],box:[[1.7,12.46,.9,'chest'],[-8.2,.1,-6.4,'crate']],at:[[4,0,6],[-6,0,4],[7,0,-6]]},
  dam:{r:44,lv:3,far:1,disc:[[0,-40,92,146,12],[0,-46,35,50,-1.5],[0,1,8,19,0],[10,-7,5.5,10,0],[9,-1,5,10,0],[0,3,3,6.5,-1],[1,12,8,19,0],[3,23,8,19,0],[2,35,8,20,0],[0,48,9,23,0],[-3,64,12,30,0],[-5,84,16,40,0],[-6,108,22,46,0]],box:[[12.2,.16,-8.4,'armory'],[9,.16,-10.2,'safe'],[3.7,10.2,-14.9,'medbox'],[-6.4,.1,10.6,'fuelcan'],[7.4,.1,14.6,'crate']],at:[[0,0,8],[4,0,14],[-3,0,20],[9,.16,-7.6],[0,10.2,-10],[-8,10.2,-10],[8,10.2,-10],[2,0,30]]},
  gate:{r:24,up:7,lv:2,far:1,disc:[[0,0,25,50,7]],box:[[-6.4,.16,1.2,'armory'],[6.6,.16,1.2,'chest'],[-13.2,4.66,.1,'crate'],[11.4,.16,-13.6,'safe']],at:[[0,0,8],[0,0,-6],[-6,.16,.6],[8,4.66,0],[-8,4.66,0],[10,.16,-12],[-9,0,-12]]},
  monastery:{r:27,lv:1,far:1,disc:[[0,-44,26,52,13],[0,0,28,42,0]],box:[[-13.4,3.16,-3.4,'chest'],[13.4,3.16,-3.4,'medbox'],[-9.6,5.96,-13.4,'safe'],[9.6,5.96,-13.4,'chest'],[-14.6,.1,8.4,'shelf']],at:[[-8,0,14],[9,0,13],[-12,0,8],[14,0,18]]},
  shrine:{r:15,up:3,lv:1,disc:[[0,0,17,34,3]],box:[[-7.6,.16,-4.6,'chest'],[7.6,.1,4.4,'medbox']],at:[[-5,0,13],[7,0,14],[12,0,6]]},
  bridge:{r:30,lv:2,far:1,wet:[-62,62,-15,15],disc:[[-46,0,24,44,0],[-24,0,24,44,0],[0,0,28,44,0],[24,0,24,44,0],[46,0,24,44,0],[-46,0,9,17,-3],[-34,-1,9,17,-3],[-22,-1,9,17,-3],[-11,0,9,17,-3],[0,0,9,17,-3],[11,0,9,17,-3],[22,1,9,17,-3],[34,1,9,17,-3],[46,0,9,17,-3]],box:[[-6.8,.1,-19.6,'crate'],[7.4,.1,20.8,'shelf'],[0,7.7,0,'chest']],at:[[2,0,22],[-3,0,-23],[6,0,-19],[-8,0,21],[0,6.2,-8]]},
  falls:{r:32,lv:2,far:1,wet:[-14,12,26,60],disc:[[0,-34,36,70,13],[0,-7,8,17,-1.4],[0,3,6,15,-.5],[2,14,6,15,-.5],[0,26,6,16,-.5],[-3,39,7,18,-.4],[-5,54,9,24,-.3],[-6,74,12,34,-.2],[11,1,3,6,0],[-12,7,3,6,0],[-12.4,12.4,3,6,0],[0,-19,4,9,0]],box:[[1.6,.1,-19.6,'safe'],[-2.2,.1,-20.4,'chest'],[11.6,.03,1,'medbox']],at:[[8,0,8],[-12.4,0,10.2],[6,0,22],[-1,.1,-18.6]]},
  cave:{r:19,lv:3,disc:[[0,-34,16,34,9],[0,0,19,32,0]],box:[[-5.2,.1,-9.6,'chest'],[5.4,.1,-9.2,'crate'],[9.8,.1,-5.2,'safe'],[5.8,1.85,-3.8,'medbox']],at:[[0,0,4],[-3,0,-4],[3,0,-7],[-4,0,-8],[9,0,-6]]},
  hospital:{r:24,lv:3,disc:[[0,0,26,38,0]],box:[[-7,.16,.4,'medbox'],[7,.16,-8.5,'medbox'],[-7,3.06,-8.5,'medbox'],[7,3.06,.4,'medbox'],[-3.2,3.06,.6,'safe'],[-9.4,.16,-8.8,'shelf']],at:[[0,.16,-4],[-7,.16,-4],[7,.16,-4],[-2.4,.16,-4],[2.2,.16,-4.4],[0,3.06,-4],[-6,3.06,-4],[7,3.06,-1],[-6,0,11],[10,0,9]]},
  police:{r:18,lv:2,disc:[[0,0,20,31,0]],box:[[6.2,.16,-7.8,'armory'],[4,.16,-7.8,'armory'],[-6.2,.16,-.6,'safe'],[6.2,.16,-.6,'shelf'],[2.4,3.06,-7.6,'crate']],at:[[-1.2,.16,-2.6],[-4.4,.16,-6],[4,.16,-6],[0,0,5],[8,0,9],[-9,0,3]]},
  fuel:{r:15,lv:1,disc:[[0,0,17,27,0]],box:[[-3.7,.16,-8.3,'fuelcan'],[-3.8,.1,6.2,'fuelcan'],[3.9,.16,-5.9,'safe'],[-3.8,.16,-6.3,'shelf']],at:[[0,0,1],[6,0,7],[-7,0,11],[-1,.16,-5]]},
  checkpoint:{r:22,lv:2,disc:[[0,0,24,35,0]],box:[[-7.7,4.66,-8.8,'armory'],[8.1,4.66,9.8,'armory'],[9.8,.1,-7.6,'medbox'],[-9.4,.16,3.9,'crate'],[5.2,.16,2.4,'shelf'],[-9.6,.1,-13.4,'fuelcan']],at:[[0,0,0],[2,0,8],[-2,0,-9],[9,0,-6],[-9,.16,3],[4,0,15],[-4,0,14]]},
  mast:{r:12,up:1,lv:1,far:1,disc:[[0,0,14,30,1]],box:[[.9,20.16,-.9,'armory'],[6,.16,-4.4,'crate'],[3.6,.16,-4.4,'fuelcan']],at:[[4,0,4],[-5,0,5],[-4,0,-1]]},
  school:{r:23,lv:2,disc:[[0,0,25,36,0]],box:[[-9.2,.16,-9.6,'shelf'],[3.6,.16,-9.6,'medbox'],[-1.8,3.06,-9.6,'chest'],[5.6,3.06,-9.6,'safe'],[-9.2,3.06,-9.6,'shelf']],at:[[0,0,4],[-6,0,6],[7,0,8],[-7,.16,-7],[2,.16,-7],[-7,3.06,-7],[3,3.06,-7]]},
  warehouse:{r:21,lv:2,disc:[[0,0,23,34,0]],box:[[-6.9,.16,-7.8,'safe'],[6.8,3.26,-8,'armory'],[6.8,.16,-7.8,'crate'],[-3.2,1.46,-1.6,'crate'],[-13.4,.12,2.6,'fuelcan'],[5,2.86,-1.4,'crate']],at:[[0,.16,0],[-5,.16,2],[5.4,.16,-5],[0,.16,-6],[8,0,9],[-9,0,9]]},
  farm:{r:24,lv:1,disc:[[0,0,26,38,0]],box:[[-12.6,.16,-8.6,'shelf'],[-6.6,.16,-8.8,'chest'],[11.8,3.16,-9.4,'crate'],[7.2,.16,-9.8,'fuelcan'],[-8.3,.16,-5.4,'medbox']],at:[[0,0,2],[9,0,-6],[-9,.16,-6],[8,0,12],[-10,0,12]]},
  camp:{r:14,lv:1,disc:[[0,0,16,27,0]],box:[[-5.4,.1,-3.6,'medbox'],[5.2,.1,-4.4,'shelf'],[4.8,.1,4.2,'crate']],at:[[0,0,3],[-4,0,-1],[2,0,-4.6],[7,0,6]]},
  /* the big buildings of the cities. fp: half their size. They have no disc: the ground of a town is level */
  kf_tower:{r:15,lv:2,far:1,fp:[11,10],disc:[],box:[[7.4,3.06,-8.2,'medbox'],[7.4,5.96,-8.2,'shelf'],[3.4,8.86,-8.2,'chest'],[7.4,11.76,-8.2,'crate'],[3.4,17.56,-8.2,'safe'],[6.6,20.46,2.4,'crate']],at:[[0,.05,7],[0,.16,0],[-1,.16,-6.2],[0,3.06,-6.2],[0,5.96,-6.2],[5,8.86,-6.6],[0,11.76,-6.2],[0,14.66,-6.2],[2,20.46,1]]},
  kf_mosque:{r:16,lv:1,far:1,fp:[10.6,12],disc:[],box:[[9.4,.1,8.5,'shelf'],[7.5,.1,10.4,'medbox']],at:[[0,.05,3.8],[-4.4,.05,6],[4.4,.05,5],[0,.05,10.6]]},
  kf_bazaar:{r:15,lv:2,fp:[10.4,10.5],disc:[],box:[[7.8,.06,5.3,'shelf'],[-8,.06,9.2,'crate'],[.9,.06,-9.2,'chest'],[8.2,.06,-9.2,'medbox'],[8,3.15,-8,'safe']],at:[[-4.5,.06,0],[4.5,.06,3],[4.5,.06,-5],[-4.5,.06,6],[0,.06,0],[7.6,3.15,3],[4.5,.06,8]]},
  kf_plaza:{r:17.5,lv:1,fp:[12.5,12.5],disc:[],box:[[-10.8,.06,-11.2,'shelf'],[10.9,.06,-10.9,'medbox'],[0,3.7,-10.8,'chest'],[-10.8,3.7,0,'crate']],at:[[0,.06,9.6],[-6,.06,-6.6],[6.4,.06,9.4],[-10.7,.06,-4],[10.7,.06,1]]},
  heli:{r:15,lv:2,disc:[[0,0,17,28,0]],box:[[1.1,.36,0,'armory'],[-6.6,.1,3.8,'medbox'],[5.4,.1,5.6,'crate']],at:[[3,0,5],[-4,0,5],[7,0,-4],[-6,0,-4],[0,0,8]]}
};
/* every place: [kind, name, world x, world z, quarter turns]. The number of a place is where it stands in this list: only add at the end */
const WDP=[['citadel','Erbil Citadel',10980,9810,0],['square','Great Square',19620,14580,0],['minaret','Old Minaret',10650,9930,1],['dam','Duhok Dam',4769,3755,0],['gate','Amedi Gate',7938,2787,0],['monastery','Mountain Monastery',6360,5640,0],['shrine','Hilltop Shrine',7341,5534,0],['bridge','Old Stone Bridge',3030,2910,0],['falls','Gorge Waterfall',13528,6654,0],['cave','Shanidar Cave',11850,4800,0],
  ['hospital','City Hospital',11494,10476,2],['hospital','Mountain Hospital',19008,14052,0],['police','Police Station',12661,8376,0],['police','Border Police',3306,3128,3],['police','Old Police Post',20700,15810,2],['fuel','Fuel Station',13470,7860,0],['fuel','Desert Fuel Stop',9048,10002,1],['fuel','Valley Fuel Stop',5818,4543,2],['fuel','Southern Fuel Stop',17765,15672,3],
  ['checkpoint','Army Checkpoint',13095,8849,0],['checkpoint','Northern Checkpoint',5400,3240,1],['checkpoint','Eastern Checkpoint',16802,13627,0],['checkpoint','Mountain Checkpoint',15396,6782,1],['mast','Radio Mast',14253,7783,0],['mast','Signal Hill',20057,13672,1],['mast','Border Mast',4248,2412,2],['school','Village School',14306,7009,0],['school','Town School',18302,13627,2],
  ['warehouse','Trade Warehouse',10468,10494,0],['warehouse','Grain Store',16264,11677,1],['farm','Walnut Farm',13650,7200,2],['farm','Wheat Farm',9868,12077,0],['farm','Olive Farm',6150,6450,1],['cave','Bat Cave',20682,13750,1],['camp','Lost Camp',14580,7631,0],['camp','Silent Camp',9316,4551,1],['camp','Lake Camp',16350,9000,2],['heli','Crashed Helicopter',13400,8378,0],['heli','Burned Helicopter',20997,17770,1],
  /* on clear lots of the three cities (wcLot in walkplan.js): 1 = the houses around stay */
  ['kf_tower','Erbil Office Tower',11021.3,9551.3,0,1],['kf_mosque','Erbil Grand Mosque',10831.3,9677.8,0,1],['kf_bazaar','Erbil Covered Bazaar',10831.3,9803.8,0,1],['kf_plaza','Fountain Square',11057.7,9841.9,2,1],
  ['kf_mosque','Duhok Grand Mosque',4812.3,4786.4,2,1],['kf_bazaar','Duhok Covered Bazaar',4940.4,4748.4,0,1],['kf_tower','Duhok Hotel',4623.3,4495.8,0,1],['school','Duhok City School',4939,4658.2,1,1],
  ['kf_mosque','Sulaymaniyah Grand Mosque',19535.3,14578.2,2,1],['kf_bazaar','Sulaymaniyah Covered Bazaar',19634.5,14670.8,3,1],['kf_tower','Sulaymaniyah Hotel',19505.2,14387,2,1],['school','Sulaymaniyah City School',19826.2,14413.8,3,1]].map(([k,n,x,z,a,lot],id)=>({id,k,n,x,z,a,...WDK[k],...(lot?{lot,fp:WDK[k].fp||[12.4,13.4],disc:[]}:{})}));
/* the same quarter turns as the houses use */
const wd_turn=(a,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][a&3];
/* does a space [x0,x1,z0,z1] of the world cut into a building on a lot? */
const kf_lotAt=v=>WDP.find(p=>{if(!p.lot)return;const u=p.fp[p.a&1],w=p.fp[1-(p.a&1)];return v[1]>p.x-u&&v[0]<p.x+u&&v[3]>p.z-w&&v[2]<p.z+w});
/* the places by squares of 256 units / which place reaches this spot (m = how much further, all 0: not those on lots). For everybody who puts things on the land */
let wd_grid=null;function wdNear(x,z,m=0,all=1){if(!wd_grid){wd_grid=new Map();for(const p of WDP){const k=wkFk(p.x,p.z);wd_grid.get(k)?.push(p)||wd_grid.set(k,[p])}}const n=1+(m>200?Math.ceil((m-200)/256):0);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const L=wd_grid.get(wkFk(x+i*256,z+j*256));if(L)for(const p of L)if((all||!p.lot)&&Math.hypot(p.x-x,p.z-z)<p.r+m)return p}return null}
/* the containers of a place: {id: p12c3, x, z, y: height over the ground of the place, k: kind, p: the place} */
const wdBoxes=p=>p.c??=p.box.map(([x,y,z,k],i)=>{const[a,b]=wd_turn(p.a,x,z);return{id:'p'+p.id+'c'+i,x:p.x+a,z:p.z+b,y,k,p}});
const wdFind=id=>{const m=/^p(\d{1,2})c(\d{1,2})$/.exec(id),p=m&&WDP[+m[1]];return p?wdBoxes(p)[+m[2]]:undefined};
/* a plan of a piece of land without the houses, boxes and trees that would stand in a place. A box goes with its house */
function wdPlan(p){const n=p.n||[],q=p.h[0]||n[0]||p.c[0];if(!q||!wdNear(q.x,q.z,WKC*1.42+45,0))return;const no=new Set();p.h=p.h.filter(o=>{if(!wdNear(o.x,o.z,Math.max(o.w||9,o.d||9)*.6+(o.yd||0)/2,0))return 1;no.add(o.id)});p.c=p.c.filter(o=>o.h!=null?!no.has(o.h):!wdNear(o.x,o.z,0,0));if(p.w)p.w=p.w.filter(o=>!wdNear(o.x,o.z,3,0));if(p.n)p.n=n.filter(o=>!wdNear(o.x,o.z,0,0)&&!wdWet(o.x,o.z))}
/* water of a place that reaches out of its circle: no trees in it */
const wdWet=(x,z)=>{const p=wdNear(x,z,45),w=p?.wet;if(!w)return false;const[a,b]=wd_turn((4-p.a)%4,x-p.x,z-p.z);return a>w[0]&&a<w[1]&&b>w[2]&&b<w[3]};
/* what better containers hold */
Object.assign(WKLOOT,{medbox:[['med',1,3],['med',1,2],['cloth',1,2],['honey',1,1]],armory:[['ammo',40,75],['grenade',1,2],['gear',1,3],['molotov',1,2],['steel',1,2]],fuelcan:[['fuel',1,3],['fuel',1,2],['battery',1,1]],safe:[['silver',2,4],['coins',45,75],['key',1,1],['saffron',1,2]]});
/* found places are kept in WS.plc.f, by number. Finding one pays at once, into the stores */
wkSave('plc',()=>({f:[]}));
const wdPay=p=>[['coins',60+p.lv*40],['xp',p.lv]];
WKACT.place=(e,id)=>{const p=Number.isInteger(id)?WDP[id]:null,f=WS.plc.f;if(!p)throw 'Not allowed';if(!WS.run)throw 'You are not outside';if(f.includes(id))return 0;if(!(Math.hypot(p.x-e.x,p.z-e.z)<=p.r+14))throw 'Too far away';f.push(id);const L=wdPay(p);gain(L);return L};
/* for the map and the tasks: every place, and if it was found */
const wdPlaces=()=>WDP.map(p=>({id:p.id,n:p.n,x:p.x,z:p.z,k:p.k,r:p.r,lv:p.lv,found:WS.plc.f.includes(p.id)}));
/* a big building has come to where the car was left: it waits on the nearest street */
function wg_free(a){if(!kf_lotAt([a[0]-1.6,a[0]+1.6,a[1]-1.6,a[1]+1.6]))return a;for(let r=4;r<60;r+=2)for(let k=0;k<16;k++){const x=a[0]+Math.cos(k*.3927)*r,z=a[1]+Math.sin(k*.3927)*r;if(wcAt(x,z)==1&&!kf_lotAt([x-2.5,x+2.5,z-2.5,z+2.5]))return[Math.round(x*100)/100,Math.round(z*100)/100,a[2]||0]}return a}
WKSV.carFree=wg_free;WKSV.placeNear=wdNear;WKSV.places=wdPlaces;
