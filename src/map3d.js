/* Province outlines from Natural Earth (public domain): x=(lon-42.2)*202, y=(37.5-lat)*250 */
const GEO={"p":{"duhok":[[117,31],[122,33],[124,38],[149,45],[171,35],[185,32],[216,48],[230,45],[259,64],[269,62],[282,68],[313,67],[326,75],[332,71],[343,69],[362,47],[371,45],[378,47],[377,50],[382,56],[380,67],[384,69],[384,72],[376,81],[375,85],[367,89],[361,97],[353,101],[354,103],[342,108],[339,115],[329,122],[294,114],[290,125],[291,130],[308,136],[309,141],[304,149],[304,162],[295,162],[293,168],[259,160],[237,144],[227,141],[221,145],[213,155],[202,178],[199,181],[193,184],[158,188],[141,197],[134,197],[130,202],[123,194],[112,197],[111,193],[118,190],[111,187],[99,175],[83,178],[74,166],[61,162],[62,160],[68,159],[64,153],[65,145],[61,145],[62,132],[58,136],[55,136],[43,126],[32,98],[73,88],[104,36],[117,31]],"erbil":[[378,47],[401,55],[412,66],[414,83],[402,93],[400,103],[413,131],[424,133],[433,114],[456,106],[473,89],[487,80],[517,85],[519,90],[516,99],[519,105],[524,107],[526,114],[534,113],[544,121],[540,133],[544,147],[543,153],[531,173],[536,180],[551,181],[557,187],[566,190],[573,203],[575,213],[569,236],[565,238],[567,248],[564,255],[558,258],[539,255],[515,264],[492,264],[473,283],[473,288],[486,309],[491,306],[505,321],[503,326],[489,338],[491,343],[518,361],[541,387],[560,397],[562,401],[556,406],[538,401],[539,407],[533,412],[530,405],[525,410],[521,406],[515,408],[512,405],[503,407],[501,403],[491,404],[488,398],[479,409],[474,408],[473,412],[469,409],[465,410],[460,408],[449,410],[441,417],[431,414],[422,419],[398,414],[394,416],[389,428],[383,430],[375,430],[354,415],[346,414],[344,419],[316,448],[323,458],[324,463],[316,471],[310,491],[297,496],[286,496],[281,500],[277,511],[261,513],[250,518],[234,510],[237,509],[238,500],[238,478],[235,471],[231,468],[231,463],[227,454],[229,444],[226,433],[231,420],[238,416],[240,411],[242,393],[241,387],[235,386],[232,378],[262,362],[272,333],[278,329],[283,320],[295,305],[309,295],[321,282],[326,271],[325,262],[331,261],[335,257],[335,248],[344,247],[346,239],[349,241],[353,238],[364,225],[369,223],[368,219],[371,222],[377,222],[376,227],[378,228],[380,224],[385,222],[391,225],[408,213],[425,191],[416,176],[387,160],[376,160],[372,151],[366,150],[368,148],[365,142],[349,130],[342,129],[329,122],[339,115],[342,108],[354,103],[353,101],[361,97],[367,89],[375,85],[376,81],[384,73],[384,69],[380,67],[382,56],[377,50],[378,47]],"slemani":[[568,246],[574,251],[583,272],[589,274],[611,270],[615,274],[618,297],[623,306],[619,309],[626,318],[628,340],[637,353],[630,372],[635,380],[644,379],[658,372],[676,377],[697,392],[707,405],[712,418],[718,422],[725,420],[735,422],[744,416],[770,416],[781,411],[792,413],[795,421],[802,426],[815,424],[825,418],[830,418],[835,424],[832,432],[817,446],[805,446],[790,453],[772,454],[767,465],[768,482],[760,480],[765,492],[761,499],[764,509],[777,530],[793,545],[794,553],[789,562],[789,566],[803,571],[795,592],[799,597],[798,600],[788,604],[782,603],[770,610],[751,603],[748,613],[743,615],[740,620],[742,638],[735,652],[727,649],[726,646],[724,624],[725,621],[733,621],[715,600],[709,598],[701,613],[697,615],[696,613],[694,616],[696,621],[690,630],[694,633],[694,637],[686,649],[679,654],[675,660],[662,689],[657,707],[651,712],[642,713],[617,743],[610,747],[609,741],[604,739],[606,732],[605,722],[610,714],[605,681],[601,674],[589,670],[578,673],[559,658],[559,634],[539,618],[501,616],[478,593],[487,585],[505,578],[504,566],[512,560],[516,548],[516,528],[527,510],[516,492],[519,467],[523,454],[521,449],[502,428],[491,404],[501,403],[503,407],[512,405],[516,408],[521,406],[526,410],[530,405],[533,412],[539,407],[538,401],[556,406],[561,404],[562,400],[560,397],[541,387],[518,361],[491,343],[489,338],[503,326],[505,321],[491,306],[486,309],[474,291],[473,283],[492,264],[515,264],[539,255],[558,258],[564,255],[568,246]]},"tigris":[[[-37,17],[-16,29],[-11,29],[4,46],[5,53],[13,56],[19,54],[21,59],[30,65],[31,68],[27,82],[31,87],[36,109]],[[36,109],[40,121],[51,134],[58,136],[62,132],[61,145],[65,145],[64,153],[68,159],[62,160],[64,164],[68,163],[74,166],[83,178],[99,175],[111,187],[118,190],[111,193],[112,197],[121,193],[127,196],[130,202],[134,197],[140,198],[137,207],[143,209],[142,213],[139,216],[128,214],[126,224],[121,226],[112,237],[111,249],[149,252],[158,257],[155,267],[162,273],[172,277],[187,276],[185,280],[197,293],[199,303],[197,303],[203,315],[223,340],[222,355],[230,367],[232,380],[228,395],[234,399],[235,405],[229,412],[226,409],[226,426],[221,428],[220,441],[227,448],[226,451],[219,454],[211,464],[216,473],[210,486],[218,507],[216,522],[227,534],[236,539],[237,542],[234,545],[235,548],[233,555],[247,559],[246,563],[240,569],[242,575],[262,597],[271,603],[270,608],[280,617],[278,626],[267,642],[271,646],[271,655],[275,661],[279,678],[290,683],[291,689],[295,690],[299,697],[296,702],[302,709],[307,737],[317,743],[320,782],[329,803],[330,819]]]};
/* ---------- world map: one shared map, three cities ---------- */
const CITY={duhok:{n:'Duhok',k:'Dihok',x:159,y:158,castle:'Duhok Castle',lord:'Karwan',f:'#5f9c4a',g:'#77b25c'},erbil:{n:'Erbil',k:'Hewlêr',x:366,y:327,castle:'Erbil Citadel',lord:'Rojin',f:'#d79a3c',g:'#e8b255'},slemani:{n:'Sulaymaniyah',k:'Slêmanî',x:654,y:486,castle:'Goizha Castle',lord:'Sherko',f:'#b9524a',g:'#cf6c5e'}};
// the source leaves out Akre district, which is run from Duhok: add it by hand (approximate)
{const p=GEO.p.duhok,a=p.findIndex(q=>q[0]==329&&q[1]==122),b=p.findIndex(q=>q[0]==293&&q[1]==168);p.splice(a+1,b-a-1,[342,129],[349,130],[365,142],[368,148],[366,150],[372,151],[376,160],[387,160],[416,176],[425,191],[408,213],[391,225],[368,219],[342,226],[318,214],[300,190])}
const TOWN=[['Zakho',99,89],['Amedi',261,102],['Akre',343,190],['Soran',474,212],['Shaqlawa',430,275],['Koya',491,354],['Ranya',543,311],['Halabja',766,581],['Chamchamal',532,493],['Kalar',631,717]];
const NAMES=['Rojin','Azad','Baran','Zelal','Karwan','Gulan','Dilan','Sherko','Ronahi','Kawa','Bahar','Rebin','Hawre','Lana','Aram','Zozan','Hejar','Berivan','Serhat','Nalin','Diyar','Peshang','Avin','Rezan','Sirwan','Hana','Dara','Rozerin','Bakhtyar','Shno'];
const inPoly=(x,y,p)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const cityAt=(x,y)=>Object.keys(GEO.p).find(k=>inPoly(x,y,GEO.p[k]));
/* One large shared map. 48 strong bases and hordes show from far away; hundreds more appear as you come closer.
   zm = the widest view a pin still shows in, zn = the widest view that names it. All of them are sample players. */
const TOWN2=[['Kani Masi',250,68],['Deraluk',293,110],['Sarsing',231,117],['Sheladze',320,102],['Mangesh',181,116],['Darkar',121,78],['Atrush',228,165],['Qasrok',281,203],['Dinarta',358,178],['Barzan',373,144],['Sidakan',499,176],['Khalifan',445,226],['Haji Omaran',576,208],['Qasre',531,238],['Warte',515,255],['Salahaddin',405,281],['Kore',416,258],['Khabat',298,307],['Gwer',261,364],['Makhmur',279,431],['Dibaga',323,408],['Kasnazan',391,322],['Degala',451,341],['Taqtaq',482,403],['Hajiawa',531,326],['Sangasar',570,318],['Zharawa',606,340],['Mawat',648,400],['Piramagrun',608,434],['Tasluja',619,468],['Bazian',593,477],['Takya',566,480],['Arbat',684,519],['Barzinja',707,495],['Zarayan',699,550],['Khurmal',775,550],['Byara',792,569],['Qaradagh',645,548],['Sangaw',601,554],['Qadir Karam',545,573],['Maidan',691,645],['Kifri',558,702],['Rizgari',608,708]];
const PINS=[],HNM=['Lost patrol','Bus station dead','Valley horde','Night swarm','Quarry horde','Bridge dead','Orchard dead','Mill horde','Tunnel swarm','School yard dead','Checkpoint horde','River camp dead'];
if(ON)DATA.pins.forEach(([x,y,c,h,l,nm,tg,pw,loot,seed,z],id)=>PINS.push({id,x,y,c:['duhok','erbil','slemani'][c],t:h?'horde':'base',l,nm,tg,pw,loot,seed,zm:[1e9,270,128][z],zn:[520,150,62][z]}));else{const r=rng(77),far=(x,y,d)=>PINS.every(p=>Math.hypot(p.x-x,p.y-y)>d)&&Object.values(CITY).every(c=>Math.hypot(c.x-x,c.y-y)>52)&&TOWN.every(t=>Math.hypot(t[1]-x,t[2]+4-y)>36);
  let n=0,bn=0;for(let i=0;i<9000&&PINS.length<48;i++){const x=40+r()*780,y=30+r()*700,c=cityAt(x,y);if(!c||!far(x,y,40)||!cityAt(x+14,y)||!cityAt(x-14,y))continue;const h=PINS.length%5<2,l=1+(r()*(h?7:6)|0);PINS.push({id:PINS.length,x,y,c,t:h?'horde':'base',l,nm:h?HNM[n++%6]:NAMES[(bn++*7)%30],pw:h?l*210+90:l*340+(r()*300|0),loot:Math.round((h?260:380)*l*(1+r()*.4)),seed:r()*9999|0,zm:1e9,zn:520})}}
let pinsFull=ON?1:0;
function morePins(){if(pinsFull)return;pinsFull=1;const r=rng(78),G=new Map(),key=(x,y)=>(x>>3)+(y>>3)*512,put=p=>{const k=key(p.x,p.y);G.get(k)?.push(p)||G.set(k,[p])},
    free=(x,y,d)=>{const a=Math.ceil(d/8);for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){const L=G.get(key(x+i*8,y+j*8));if(L)for(const p of L)if(Math.hypot(p.x-x,p.y-y)<(p.d||d))return false}return true};
  PINS.forEach(put);for(const c of Object.values(CITY))put({x:c.x,y:c.y,d:30});for(const t of[...TOWN,...TOWN2])put({x:t[1],y:t[2],d:9});for(const s of SITES)put({x:s.x,y:s.y,d:9});for(const s of SPOTS)put({x:s.x,y:s.y,d:10});for(const k in ROADS)for(const s of ROADS[k].s)put({x:s[2],y:s[3],d:9});put({x:HOMEPIN.x,y:HOMEPIN.y,d:10});
  let n=0,bn=0;const lay=(want,d,zm,zn,top,tries)=>{let got=0;for(let i=0;i<tries&&got<want;i++){const x=40+r()*780,y=30+r()*700,c=cityAt(x,y);if(!c||HMAP&&waterAt(x,y)||!free(x,y,d))continue;const h=r()<.34,l=1+(Math.pow(r(),1.5)*top|0),p={id:PINS.length,x,y,c,t:h?'horde':'base',l,nm:h?HNM[n++%12]:NAMES[(bn++*7+(bn>>2))%30],tg:h?0:10+(r()*89|0),pw:h?l*210+90:l*340+(r()*300|0),loot:Math.round((h?260:380)*l*(1+r()*.4)),seed:r()*9999|0,zm,zn};PINS.push(p);put(p);got++}};
  lay(LOWQ?150:260,16,270,150,6,30000);lay(LOWQ?500:1300,6.4,128,62,4,90000)}
/* the name a player shows on the map: the smaller bases carry a number, like account names do */
const pinName=p=>tr(p.nm)+(p.tg?' '+num(p.tg):'');
const HOMEPIN={x:462,y:250};
const SPOTS=[{x:462,y:250,c:'erbil',t:'Shaqlawa'},{x:222,y:128,c:'duhok',t:'Amedi'},{x:724,y:548,c:'slemani',t:'Halabja'},{x:522,y:334,c:'erbil',t:'Koya'},{x:130,y:120,c:'duhok',t:'Zakho'},{x:563,y:480,c:'slemani',t:'Chamchamal'}];
/* ---------- 3D world map: the real land of Kurdistan, from satellite heights and colour. One map unit = 1/20 of a scene unit ---------- */
const mv={x:366,y:300,w:560},msc=new T3.Scene(),meye=new T3.PerspectiveCamera(30,2,.5,400),Q=v=>v/20;
const MX0=-80,MW=1000,HN=512,WN=512,MD=DATA.map;let HMAP=null,HRAW=null,OHM=null,WMASK=null,GMASK=null;
const wm=(A,x,y)=>A[Math.max(0,Math.min(WN-1,(y-MX0)/MW*WN|0))*WN+Math.max(0,Math.min(WN-1,(x-MX0)/MW*WN|0))],waterAt=(x,y)=>wm(WMASK,x,y)>90;
const bil=(A,n,u,v)=>{u=Math.max(0,Math.min(n-1.001,u));v=Math.max(0,Math.min(n-1.001,v));const i=u|0,j=v|0,f=u-i,g=v-j,o=j*n+i;return(A[o]*(1-f)+A[o+1]*f)*(1-g)+(A[o+n]*(1-f)+A[o+n+1]*f)*g};
/* height of the land at a map point, in scene units. mh0 is the land of the picture. Close up it turns into the land you walk on (wk_bigmap.js): wx_mx says how far */
let wx_mx=0;const mh0=(x,y)=>HMAP?bil(HMAP,HN,(x-MX0)/MW*(HN-1),(y-MX0)/MW*(HN-1)):0,mh=(x,y)=>wx_mx>0?wx_h(x,y):mh0(x,y);
function heights(tex){const rd=(k,n)=>{const c=mk(n,n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(IMGS[k],0,0);return g.getImageData(0,0,n,n).data};
  let d=rd('maph',HN);HMAP=new Float32Array(HN*HN);for(let i=0;i<HN*HN;i++)HMAP[i]=(d[i*4]*256+d[i*4+1])/65535*MD.hmax;HRAW=HMAP.slice();/* the land before anything is levelled: the walk uses this one */
  d=rd('mapoh',185);OHM=new Float32Array(185*185);for(let i=0;i<185*185;i++)OHM[i]=d[i*4]/255*MD.ohmax;
  {const rt=new T3.WebGLRenderTarget(WN,WN,{depthBuffer:false}),m=fsM('varying vec2 vUv;uniform sampler2D t;void main(){vec4 c=texture2D(t,vUv);gl_FragColor=vec4(clamp((c.g-c.r)*5.+.3,0.,1.),c.a,0.,1.);}',{t:{value:tex}}),b=new Uint8Array(WN*WN*4);pass(m,rt);R3.readRenderTargetPixels(rt,0,0,WN,WN,b);R3.setRenderTarget(null);rt.dispose();m.dispose();WMASK=new Uint8Array(WN*WN);GMASK=new Uint8Array(WN*WN);for(let i=0;i<WN*WN;i++){GMASK[i]=b[i*4];WMASK[i]=b[i*4+1]}}morePins();
  // level the ground a little where something stands, so nothing floats or sinks
  const lv=(x,y,r)=>{const c=mh(x,y),R=r/MW*(HN-1),cx_=(x-MX0)/MW*(HN-1),cy_=(y-MX0)/MW*(HN-1);for(let j=Math.max(0,cy_-R*2|0);j<=Math.min(HN-1,cy_+R*2+1);j++)for(let i=Math.max(0,cx_-R*2|0);i<=Math.min(HN-1,cx_+R*2+1);i++){const k=1-sst(R,R*2,Math.hypot(i-cx_,j-cy_));HMAP[j*HN+i]+=(c-HMAP[j*HN+i])*k}};
  for(const c of Object.values(CITY))lv(c.x,c.y,30);for(const p of PINS)lv(p.x,p.y,p.zm>1e8?7:p.zm>200?3.4:2.2);for(const t of[...TOWN,...TOWN2])lv(t[1],t[2],5);lv(HOMEPIN.x,HOMEPIN.y,7);for(const s of SPOTS)lv(s.x,s.y,11);for(const s of SITES)lv(s.x,s.y,9);for(const k in ROADS)for(const s of ROADS[k].s)lv(s[2],s[3],8)}
/* where the sun stands over the map (it does not move; night only changes its colour): low enough that ridges throw shade */
const a9_SUN=[16,12,9];
const msun=new T3.DirectionalLight('#fff',3),mhemi=new T3.HemisphereLight('#dcecff','#8a7a4a',1.3);msun.castShadow=true;msun.shadow.mapSize.set(2048,2048);Object.assign(msun.shadow.camera,{near:1,far:90});msun.shadow.bias=-.0008;msun.shadow.normalBias=.04;msc.add(msun,msun.target,mhemi);msc.environment=skyLight(R3,a9_SUN);msc.fog=new T3.Fog('#d8c9a0',60,140);
let wx_land=null,mapOn=0,pinM=[],castM=[],clouds=[],homeM=null,pinDrop=null,glow=null,minst={},mapSel=null;
/* the land: colour and water from the satellite picture, fine relief from a normal map, borders from a distance field */
/* close up: random numbers that agree with the ones the walk plants its woods by (wkVn in walkplan.js) */
const WX_GL=`float hvn1(ivec2 p){int h=p.x*374761393+p.y*668265263;h=(h^int(uint(h)>>13u))*1274126177;return float(uint(h^int(uint(h)>>16u)))/4294967296.;}
float hvn(vec2 p){vec2 i=floor(p),f=fract(p);ivec2 q=ivec2(i);f=f*f*(3.-2.*f);return mix(mix(hvn1(q),hvn1(q+ivec2(1,0)),f.x),mix(hvn1(q+ivec2(0,1)),hvn1(q+ivec2(1,1)),f.x),f.y);}
`;
const LANDV=`varying vec3 vWp;`,LANDF=`precision highp sampler2DArray;varying vec3 vWp;uniform sampler2D uProv,uShd;uniform sampler2DArray uTA,uTN,uKG;uniform highp sampler2D uRd,uSt;uniform float uT,uNight,uOut,uW,uHm,uCl;${WX_GL}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
const mapU={uProv:{value:texOf('mapp',0,0,4)},uOut:{value:0},uW:{value:500},uHm:{value:MD.hmax},uShd:{value:null},uCl:{value:.3},uRd:{value:null},uSt:{value:null},uMx:{value:0},...uni};
/* shade baked once from the heights: R = how much sun reaches the ground (ridges throw long soft shadows), G = how open the ground is to the sky (valleys darker) */
function a9_bake(){const n=LOWQ?256:512,st=(HN-1)/(n-1),d=new Uint8Array(n*n*4),L=a9_SUN,hl=Math.hypot(L[0],L[2]),dx=L[0]/hl,dz=L[2]/hl,cell=MW/(HN-1)/20,rise=L[1]/hl*cell,top=MD.hmax;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i*st,v=j*st,h0=bil(HMAP,HN,u,v);let s=1;for(let t=1.5;s>0;t+=1){const hr=h0+.006+rise*t;if(hr>top)break;const c=(hr-bil(HMAP,HN,u+dx*t,v+dz*t))/(t*cell)*5.+.15;if(c<s)s=c}
    let oc=0;for(let a=0;a<8;a++){const ca=Math.cos(a*.7854),sa=Math.sin(a*.7854);oc+=Math.max(0,bil(HMAP,HN,u+ca*3,v+sa*3)-h0)/(3*cell)+Math.max(0,bil(HMAP,HN,u+ca*8,v+sa*8)-h0)/(8*cell)}
    const o=(j*n+i)*4;d[o]=Math.max(0,s)*255;d[o+1]=Math.max(0,1-oc*.11)*255;d[o+3]=255}
  // soften the shadow edges a little
  {const b=new Uint8Array(n*n);for(let p=0;p<2;p++){for(let j=0;j<n;j++)for(let i=0;i<n;i++){const jm=Math.max(0,j-1),jp=Math.min(n-1,j+1),im=Math.max(0,i-1),ip=Math.min(n-1,i+1);b[j*n+i]=(d[(j*n+i)*4]*4+d[(j*n+im)*4]+d[(j*n+ip)*4]+d[(jm*n+i)*4]+d[(jp*n+i)*4])/8}for(let k=0;k<n*n;k++)d[k*4]=b[k]}}
  const t=new T3.DataTexture(d,n,n,T3.RGBAFormat);t.minFilter=t.magFilter=T3.LinearFilter;t.needsUpdate=true;mapU.uShd.value=t}
function landMat(opt,outer){const m=new T3.MeshStandardMaterial({roughness:.94,metalness:0,...opt});m.onBeforeCompile=s=>{kt_ground();Object.assign(s.uniforms,mapU,kt_gu,{uOut:{value:outer==1?1:0}});
    s.vertexShader=LANDV+'\n'+(outer==2?WX_VH:'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(outer==2?WX_VP:'')+'vWp=transformed;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(outer==2?WX_VN:''));if(outer==2)s.fragmentShader='#define WXF\nvarying vec3 vNg;\n'+s.fragmentShader;
    s.fragmentShader=(kt_gu.uKG.value?'#define KTG\n':'')+LANDF+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
float wat=uOut>.5?0.:sampledDiffuseColor.a,rdm=0.;${WX_G0}vec2 puv=(vWp.xz*20.+80.)/1000.;vec4 pv=uOut>.5?vec4(1.,0.,0.,1.):texture2D(uProv,puv);float bd=pv.r*16.,ins=smoothstep(.485,.515,pv.b);
vec3 pc=pv.g<.17?vec3(.7):pv.g<.5?vec3(.45,.9,.36):pv.g<.83?vec3(1.,.76,.2):vec3(1.,.4,.3);
float dn=ns(vWp.xz*17.)*.55+ns(vWp.xz*53.)*.45,day=1.-uNight;
/* the colours of a satellite picture: less paint, dry tan plains, darker olive where it is green */
{vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11)),vg=smoothstep(-.03,.07,c.g-c.r);c=mix(vec3(l),c,mix(.68,.56,vg));c*=mix(vec3(1.04,.98,.9),vec3(.8,.9,.74),vg);diffuseColor.rgb=mix(diffuseColor.rgb,c*(.93+.14*dn),1.-wat);}
/* close up the ground is made from its slope and height: rock in three sizes with level layers, grass on gentle ground, snow only high and never on steep rock, damp earth by the water */
vec3 nO=vec3(0.,1.,0.);float dz=0.,dz2=0.,rk=0.,snow=0.,shore=0.,wb=0.,glint=0.;vec2 dq=vWp.xz*20.;
#ifdef USE_NORMALMAP
nO=normalize(texture2D(normalMap,vNormalMapUv).xyz*2.-1.);
${WX_G1}
#endif
if(uOut<.5){float sl=1.-nO.y,hg=vWp.y/uHm;wb=texture2D(map,vMapUv,3.).a;vec3 sat=diffuseColor.rgb;
  float veg=smoothstep(-.02,.05,sat.g-sat.r);
  // bare grey-brown rock on steep ground, at every distance
  sat=mix(sat,mix(vec3(dot(sat,vec3(.3,.59,.11))),sat,.45)*vec3(1.,.95,.9),smoothstep(.2,.5,sl)*(1.-veg*.6)*(1.-wat)*.7);diffuseColor.rgb=sat;
  snow=smoothstep(.7,.82,hg+(dn-.5)*.08)*smoothstep(.6,.28,sl)*(1.-wat);
  if(uW<460.){dz=smoothstep(460.,100.,uW)*(1.-wat);dz2=smoothstep(170.,50.,uW);rk=smoothstep(.16,.42,sl)*(1.-veg*.5);
    vec3 an=abs(nO);an*=an;an/=an.x+an.y+an.z;vec3 P=vec3(dq.x,vWp.y*7.,dq.y);
    vec3 r1=texture(uTA,vec3(P.zy/13.,9.)).rgb*an.x+texture(uTA,vec3(P.xz/13.,9.)).rgb*an.y+texture(uTA,vec3(P.xy/13.,9.)).rgb*an.z;
    float r2=texture(uTA,vec3(dq/41.+.37,9.)).g,r3=texture(uTA,vec3(dq/3.3,9.)).g;
    float st=ns(vec2(P.y*1.9+ns(dq*.05)*2.2,dot(dq,vec2(.011,.007))));
    vec3 rock=r1*(.6+.8*r2)*mix(1.,.72+.56*r3,dz2*(1.-wnk2*.7))*(.74+.52*st);
    // grass and dry earth: the pictures are laid small, so stones become grit and blades become turf, and broad patches come from noise
    float pa=ns(dq*.23)*.6+ns(dq*.71)*.4;
    vec3 gr=texture(uTA,vec3(dq/5.3,6.)).rgb*(.74+.52*pa)*mix(1.,.72+.56*texture(uTA,vec3(dq/1.7+.21,6.)).g,dz2);
    vec3 di=mix(texture(uTA,vec3(dq/6.1,7.),1.5).rgb,texture(uTA,vec3(dq/2.1+.4,7.)).rgb,.5*dz2)*(.78+.44*pa);
    vec3 dt=mix(mix(di*.9,gr,veg),rock,rk)*1.9;dt=mix(vec3(dot(dt,vec3(.3,.5,.2))),dt,.35);dt=max(vec3(.3),1.+(dt-1.)*mix(1.,1.5,dz2));
    // fine grain so the ground stays sharp close up, and dark dots of scrub on the dry slopes
    float gn=(ns(dq*2.9)-.5)*.5+(ns(dq*8.3)-.5)*.34+(ns(dq*23.)-.5)*.24,scr=smoothstep(.57,.74,ns(dq*1.7+3.)*.55+ns(dq*4.9)*.45)*(1.-rk*.5)*(1.-veg*.6);
    diffuseColor.rgb=sat*mix(vec3(1.),dt,dz)*(1.+gn*.95*dz2);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.52,.34),scr*.75*dz);}
  /* close up the green is the olive of a dry mountain pasture, and the photographs of the meadow and the soil take over from the paint of the satellite picture */
  float ko=smoothstep(300.,70.,uW)*(1.-wat);{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,(l*.8+.022)*mix(vec3(1.3,1.08,.72),vec3(1.12,1.2,.5),veg),ko*mix(.35,.72,veg)*(1.-rk*.6));}
  ${WX_G2}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96)*(.9+.2*dn),snow);
  // banks: damp dark earth right at the water, reeds and green a little further out
  shore=(1.-wat)*smoothstep(.05,.3,wb);float rip=(1.-wat)*smoothstep(.0,.1,wb)*(1.-shore);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.78,.52),rip*.55);diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.47,.42),shore);
  // water: dark blue-green, a little silt where it is shallow, the sky lying on it
  float deep=smoothstep(.3,.95,wb);vec3 wc=mix(vec3(.085,.12,.09),vec3(.02,.065,.1),deep)+vec3(.025,.05,.075)*day;
  diffuseColor.rgb=mix(diffuseColor.rgb,wc,wat);
  vec2 gq=dq*3.1+vec2(uT*.9,uT*.5);glint=wat*deep*.12*pow(ns(gq*.6)*ns(gq*1.1-vec2(uT*.6,0.)),4.)*smoothstep(900.,200.,uW);
  ${WX_G3}
  // shade from the ridges and the hollows
  vec4 sh=texture2D(uShd,puv*.998+.001);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.6,.67,.8),vec3(1.),sh.r)*(.76+.28*sh.g),(1.-wat*.7)*(1.-snow*.35)*mix(.6,1.,smoothstep(60.,300.,uW)));}
// slow cloud shadows
{vec2 cq=vWp.xz*.13+vec2(uT*.011,uT*.004);float cl=ns(cq)*.62+ns(cq*2.3+vec2(uT*.006,3.))*.38;diffuseColor.rgb*=1.-uCl*smoothstep(.5,.7,cl);}
float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(mix(vec3(lum),diffuseColor.rgb,.72)*vec3(.6,.64,.7),diffuseColor.rgb,max(ins,.85*(1.-smoothstep(12.,40.,uW))));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.5+pc),.07*ins);
float aa=fwidth(bd)*1.3,wbk=clamp(uW/44.,.1,1.),lw=max(.55*clamp(uW/360.,.22,1.)*wbk,aa),line=1.-smoothstep(lw,lw+aa,bd-1.2*wbk),glw=exp(-bd*.38)*ins;float bnr=smoothstep(12.,40.,uW),wbd=smoothstep(.2,.6,wat);diffuseColor.rgb=mix(diffuseColor.rgb,pc,glw*mix(0.,.3,bnr)*(1.-.8*wbd*(1.-bnr)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.97,.84),line*.9*bnr);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.09,wat);roughnessFactor=mix(mix(roughnessFactor,.45,shore),.55,snow);')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#ifdef USE_NORMALMAP
normal=normalize(normalMatrix*normalize(nO*vec3(1.7,1.,1.7)));
#endif
if(wat>.2){vec2 w=vWp.xz*34.+vec2(uT*.7,uT*.45);normal=normalize(normal+(viewMatrix*vec4(sin(w.x+sin(w.y*.7))*.05*wat,0.,cos(w.y*1.3+w.x*.4)*.05*wat,0.)).xyz);}
else if(dz>.01){vec3 tn=mix(texture(uTN,vec3(dq/5.3,6.)).xyz,texture(uTN,vec3(dq/13.,9.)).xyz,rk)*2.-1.;vec3 t2=texture(uTN,vec3(dq/2.1+.4,7.)).xyz*2.-1.;float g0=ns(dq*8.3),gx=ns(dq*8.3+vec2(.3,0.))-g0,gy=ns(dq*8.3+vec2(0.,.3))-g0;normal=normalize(normal+(viewMatrix*vec4(tn.x+t2.x*.5-gx*1.6*dz2,0.,tn.y+t2.y*.5-gy*1.6*dz2,0.)).xyz*dz*(.8+rk*.6)*(1.-snow*.7)*(1.-rdm*.85));${WX_G4}}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.97,.84)*line*.25+pc*glw*.1*(1.+uNight)+mix(vec3(1.,.93,.8)*2.2,vec3(.5,.6,1.)*.5,uNight)*glint;')};m.customProgramCacheKey=()=>'land'+(outer|0);return m}
function gridGeo(n,x0,w,hf,skirt){const g=new T3.BufferGeometry(),P=new Float32Array((n+1)*(n+1)*3),U=new Float32Array((n+1)*(n+1)*2),I=new Uint32Array(n*n*6);let k=0;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i/n*w,y=x0+j/n*w,o=j*(n+1)+i,e=i==0||j==0||i==n||j==n;P[o*3]=Q(x);P[o*3+1]=hf(x,y,i,j)-(e?skirt:0);P[o*3+2]=Q(y);U[o*2]=i/n;U[o*2+1]=j/n}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d}
  g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('uv',new T3.BufferAttribute(U,2));g.setIndex(new T3.BufferAttribute(I,1));g.computeVertexNormals();return g}
const xzUV=(g,[,x0,y0,w])=>{const p=g.attributes.position,a=[];for(let i=0;i<p.count;i++)a.push((p.getX(i)*20-x0)/w,(p.getZ(i)*20-y0)/w);g.setAttribute('uv',new T3.Float32BufferAttribute(a,2));return g};
const hgt=g=>{g.computeBoundingBox();return g.boundingBox.max.y};
/* Things standing on the map. Their size follows the view: true to the land when you are close, a little larger from far away so they stay readable.
   The list is only walked again when the view moves. */
const OSC=w=>Math.min(1,.2*Math.max(1,Math.pow(w/90,.75)));let OS=1,OSB=1,OSK=1,OSF=1;
/* closer than 44 the pictures of things shrink with the view, until they are as large as the real ones. OSF = that share, OSB = home and goods, OSK = castles */
function mapScales(){const f=OSF=Math.min(1,mv.w/44);OS=OSC(mv.w);OSB=Math.max(OS,.3);OSK=Math.max(OS,.42);if(f<1){OS*=f;OSB*=f**1.55;OSK*=Math.max(.07,f**1.7)}}
/* The woods seen from high up: not in DEC, for there are tens of thousands. [x, y, height, widest view, picture, tint, how broad, height of the land] for each, sorted into squares of 20, so a look at the map only reads the squares in view */
const KTW=new Map(),KT_C=20;let kt_wm=null;
function kt_wood(x,y,h,zm,v,t,w){const k=(x/KT_C|0)+(y/KT_C|0)*64;let L=KTW.get(k);if(!L)KTW.set(k,L=[]);L.push(x,y,h,zm,kt_ly(v,t),t,w,-1)}
function kt_wfill(wdk,x0,x1,y0,y1){if(!kt_wm){msc.add(kt_wm=kt_cards(LOWQ?5000:14000))}let n=0;const M=kt_wm.instanceMatrix.array,C_=kt_wm.instanceColor.array,cap=kt_wm.instanceMatrix.count,w=mv.w;if(wdk>0)for(let j=Math.max(0,y0/KT_C|0);j<=y1/KT_C;j++)for(let i=Math.max(0,x0/KT_C|0);i<=x1/KT_C;i++){const L=KTW.get(i+j*64);if(!L)continue;for(let k=0;k<L.length&&n<cap;k+=8){const zm=L[k+3];if(w>zm*1.1)continue;const x=L[k],y=L[k+1];if(x<x0||x>x1||y<y0||y>y1)continue;let h0=L[k+7];if(h0==-1)h0=L[k+7]=mh0(x,y);const f=wdk*OS*L[k+2]/2*sst(zm*1.1,zm*.92,w),t=L[k+5],g=.72+t*.42;
      kt_put(M,C_,n++,Q(x),(wx_mx>0?mh(x,y):h0)-.012*OS,Q(y),f*(1+L[k+6]),f*(.92+t*.2),L[k+4],g*(.94+t*.12),g,g*.86)}}
  kt_wm.count=n;kt_wm.visible=n>0;kt_wm.instanceMatrix.needsUpdate=kt_wm.instanceColor.needsUpdate=true}
const DEC=[],PDEC=[],DIM={};let decK='',decV=0;
const decG=k=>{const a=k.split('|');return a[0]=='rub'?rubG[1]:geo(a[0],a[1],+a[2]||1)};
function decMesh(k,n){let D=DIM[k];if(D&&D.cap>=n)return D;if(D){msc.remove(D.im);D.im.dispose()}const g=decG(k),im=new T3.InstancedMesh(g,MAT,n);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.count=0;msc.add(im);return DIM[k]={im,cap:n,h:hgt(g)}}
// g shape, x y place, s size, a turn, zm widest view it shows in, c colour, o half footprint (buildings are modelled from a corner), w extra width, n size is a height
const dec=(L,g,x,y,s,a,zm,c,o,w,n)=>L.push({g,x,y,s,a:a||0,zm:zm||1e9,c:c??0xffffff,o:o||0,w:w||0,n:n||0});
const _q=new T3.Quaternion(),_m=new T3.Matrix4(),_c=new T3.Color();
function decFill(){const k=[mv.x*4|0,mv.y*4|0,mv.w*8|0,decV,roadC||'',VW/VH*50|0,wx_mx*300|0,wx_key()].join();if(k==decK)return;decK=k;mapScales();const wdk=wx_dec();
  const ka=Math.max(1,2.16/(VW/VH)),hw=mv.w*.74+14,x0=mv.x-hw,x1=mv.x+hw,y0=mv.y-mv.w*.64*ka-14,y1=mv.y+mv.w*.42*ka+14,cnt={};
  const LL=[...(wdk>0?[DEC]:[]),PDEC,wx_BD];for(const L of LL)for(const d of L)cnt[d.g]=(cnt[d.g]||0)+1;for(const g in cnt)decMesh(g,cnt[g]);for(const g in DIM)DIM[g].im.count=0;a9_pb.length=0;const pvs=lerp(.86,.7,sst(200,900,mv.w));
  for(const L of LL)for(const d of L){if(mv.w>d.zm*1.1||d.x<x0||d.x>x1||d.y<y0||d.y>y1||roadC&&d.pin||d.pin&&!wx_pinOk(d.p))continue;const D=DIM[d.g],im=D.im,f=d.f||(L==DEC?wdk:1)*OS*(d.n?d.s/D.h:d.s)*sst(d.zm*1.1,d.zm*.92,mv.w)*(d.pin?pvs:1),i=im.count++;if(d.pin)a9_pb.push(d.x,d.y,f*1.75);
    _q.setFromAxisAngle(UP,d.a);_m.compose(V(Q(d.x)-d.o*f,d.f?mh(d.hx,d.hy):(wx_mx>0?wx_hd(d):mh0(d.x,d.y))-.012*OS,Q(d.y)-d.o*f),_q,V(f*(1+d.w),f,f*(1+d.w)));im.setMatrixAt(i,_m);im.setColorAt(i,_c.setHex(d.c))}
  kt_wfill(wdk,x0,x1,y0,y1);for(const g in DIM){const im=DIM[g].im;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}}
/* a soft dark patch on the ground under each thing that stands on the map, so it sits on the land. One mesh for all of them */
let a9_bl=null,a9_bn=0;const a9_pb=[];
function a9_blobs(){const c=mk(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,3,32,32,32);gr.addColorStop(0,'rgba(8,10,16,.8)');gr.addColorStop(.5,'rgba(8,10,16,.42)');gr.addColorStop(1,'rgba(8,10,16,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
  a9_bl=new T3.InstancedMesh(new T3.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),700);a9_bl.frustumCulled=false;a9_bl.count=0;msc.add(a9_bl)}
function a9_blob(x,y,r){if(a9_bn>=700||r<.004*OSF)return;_m.makeScale(r,1,r*.92);_m.setPosition(Q(x)-r*.22,mh(x,y)+.006*OSF+r*.03,Q(y)-r*.12);a9_bl.setMatrixAt(a9_bn++,_m)}
function buildMap(){mapOn=1;const ltex=texOf('mapc');heights(ltex);a9_bake();a9_blobs();
  const land=new T3.Mesh(gridGeo(LOWQ?200:320,MX0,MW,(x,y)=>mh(x,y),.7),landMat({map:ltex,normalMap:texOf('mapn',0),normalMapType:T3.ObjectSpaceNormalMap}));land.receiveShadow=true;msc.add(land);wx_land=land;wx_build(ltex);
  const inC=(x,y)=>x>MX0+12&&x<MX0+MW-12&&y>MX0+12&&y<MX0+MW-12,out=new T3.Mesh(gridGeo(184,-500,1840,(x,y,i,j)=>inC(x,y)?-1.2:(x>=MX0&&x<=MX0+MW&&y>=MX0&&y<=MX0+MW?mh(x,y):OHM[j*185+i])-.012,1.5),landMat({map:texOf('mapo')},1));out.receiveShadow=true;msc.add(out);
  const r=rng(9),spots=[...Object.values(CITY).map(c=>[c.x,c.y,24]),...SPOTS.map(p=>[p.x,p.y,11]),...SITES.map(p=>[p.x,p.y,7]),...PINS.filter(p=>p.zm>1e8).map(p=>[p.x,p.y,7])];for(const k in ROADS)for(const q of ROADS[k].s)spots.push([q[2],q[3],7]);
  const busy=(x,y,m=1)=>spots.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]*m),/* pines stand together, poplars by the rivers, olives low in the west, the rest is oak */pk=(x,y,t)=>vn(x*.045+9,y*.045)>.66?1:wm(WMASK,x+3,y)>40||wm(WMASK,x-3,y+3)>40?2:t>.86?3:0;
  MD.trees.forEach(([a,b,s],i)=>{const x=a/10,y=b/10;if(LOWQ&&i%2||busy(x,y))return;const t=r();r();kt_wood(x,y,s/100*.3,1e9,pk(x,y,t),t,t*.3)});
  // woods that only show from close: more trees where the satellite picture is green
  {const near=new Map(),nk=(x,y)=>(x>>3)+(y>>3)*512;for(const p of PINS){const k=nk(p.x,p.y);near.get(k)?.push(p)||near.set(k,[p])}const hit=(x,y)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const L=near.get(nk(x+i*8,y+j*8));if(L)for(const p of L)if(Math.hypot(p.x-x,p.y-y)<2.6)return 1}return 0};
    const wood=(n,zm,sz)=>{for(let i=0,k=0;i<n*14&&k<n;i++){const x=20+r()*820,y=10+r()*740,g=wm(GMASK,x,y)/255;if(r()>g*g*1.5||waterAt(x,y)||busy(x,y,.42)||hit(x,y))continue;const t=r(),z=sz*(.7+r()*.6);r();kt_wood(x,y,z,zm,pk(x,y,t),t,t*.3);k++}};wood(LOWQ?2500:6000,330,.3);wood(LOWQ?5000:16000,125,.27);
    /* and thick woods where it is greenest, with glades between them: their own dice, so the houses stay where they are */
    const r2=rng(4711);for(let i=0,k=0;i<9e4&&k<(LOWQ?2500:11000);i++){const x=20+r2()*820,y=10+r2()*740,g=wm(GMASK,x,y)/255;if(g<.42||vn(x*.13+3,y*.13)*.65+vn(x*.41,y*.41+8)*.35<.6-g*.16||waterAt(x,y)||busy(x,y,.42)||hit(x,y))continue;const t=r2();kt_wood(x,y,.25*(.7+r2()*.7),k%3?150:250,pk(x,y,t),t,t*.35);k++}}
  // towns: a few houses round each name, and streets of houses round the three castles. They show from close
  {const hc=[0xf4efe6,0xe6d8bf,0xd8c6a6,0xcfd2d2,0xece2d0,0xc9b79a];const ring=(x,y,n,r0,r1,zm,s)=>{for(let i=0,k=0;i<n*8&&k<n;i++){const a=r()*6.283,d=r0+Math.sqrt(r())*(r1-r0),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.8;if(waterAt(px,py)||spots.some(q=>q[0]!=x&&Math.hypot(q[0]-px,q[1]-py)<q[2]*.5))continue;const l=1+(r()*3|0);dec(DEC,'b|house|'+l,px,py,s*(.8+r()*.4),0,zm,hc[r()*6|0],1);k++}};
    for(const t of[...TOWN,...TOWN2])ring(t[1],t[2]+1,LOWQ?6:15,1.4,7.5,170,.2);for(const k in ROADS)ROADS[k].s.forEach((q,i)=>{if(i<9&&!TOWN.some(t=>t[0]==q[0]))ring(q[2],q[3],LOWQ?5:12,2.6,7.5,170,.2)});
    for(const c of Object.values(CITY))ring(c.x,c.y,LOWQ?30:110,15,38,240,.23)}
  const md=new Model();md.cyl(0,0,0,.02,.02,.1,'#fff');md.loc(new T3.ConeGeometry(.62,1.5,20).rotateX(Math.PI),0,.75,0,C.red,MT);md.ball(0,1.7,0,.72,C.red,MT);md.ball(0,1.78,.42,.4,'#ffc23a',MT);pinDrop=new T3.Mesh(md.done(),MAT);pinDrop.castShadow=true;pinDrop.visible=false;msc.add(pinDrop);
  glow=new T3.Mesh(new T3.RingGeometry(.8,1,48).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:'#ffe27a',transparent:true,depthWrite:false}));msc.add(glow);
  for(const[k,c]of Object.entries(CITY)){const g=geo('b','castle',k=='duhok'?1:2),m=new T3.Mesh(g,MAT);m.castShadow=m.receiveShadow=true;m.c=c;castM.push(m);msc.add(m)}syncPins()}
function syncPins(){PDEC.length=0;decV++;wx_BD.length=0;wx_B.clear();for(const p of PINS){if(p.me||p.t=='horde'&&!p.dead)continue;dec(PDEC,p.dead?'rub':'b|house|'+Math.min(6,p.l),p.x,p.y,.5,0,p.zm,0xffffff,1);Object.assign(PDEC[PDEC.length-1],{pin:1,p})}
  if(homeM)msc.remove(homeM);homeM=null;if(mode!='drop'){homeM=new T3.Mesh(geo('b','hq',3),MAT);homeM.castShadow=true;msc.add(homeM)}}
/* sizes of the single things on the map follow the view too */
function mapSizes(){const hs=.38*OSB,h=HOMEPIN;if(homeM){homeM.scale.setScalar(hs);homeM.wx=wx_B.has('home');homeM.position.set(Q(h.x)-2*hs,mh(h.x,h.y)-.02*OSB,Q(h.y)-2*hs)}for(const m of castM){const c=m.c,cs=.44*OSK;m.scale.setScalar(cs);m.position.set(Q(c.x)-3*cs,mh(c.x,c.y)-.02*OSF,Q(c.y)-3*cs)}pinDrop.scale.setScalar(Math.max(OS,.45))}
function drawMap(){mapOn?syncPins():buildMap()}
function viewMap(){mv.w=Math.max(roadC?230:WXMIN,Math.min(1000,mv.w));mv.x=Math.max(60,Math.min(790,mv.x));mv.y=Math.max(60,Math.min(720,mv.y));const asp=VW/VH,d=Q(mv.w)/(2*Math.tan(.2618)*asp),p=lerp(.82,1.12,sst(260,950,mv.w));const gy=mh(mv.x,mv.y)*lerp(1,.5,sst(70,300,mv.w));meye.position.set(Q(mv.x),gy+Math.sin(p)*d,Q(mv.y)+Math.cos(p)*d);
  {const e=meye.position,g=Math.max(mh(e.x*20,e.z*20),mh(e.x*20,(e.z*20+mv.y)/2))+d*.16;if(e.y<g)e.y=g}wx_gy=gy; // never inside a hill
  meye.near=Math.min(.5,d*.1);meye.far=mv.w<44?Math.max(40,d*90):400;meye.lookAt(Q(mv.x),gy,Q(mv.y));meye.aspect=asp;meye.updateProjectionMatrix();meye.updateMatrixWorld()}
let flyN=0;function flyMap(x,y,w,ms=700){if(Math.min(mv.w,w)<44)return wx_fly(x,y,w,ms);const a={...mv},t0=performance.now(),id=++flyN;const f=t=>{if(id!=flyN)return;const k=Math.max(0,Math.min(1,(t-t0)/ms)),e=k*k*(3-2*k);mv.x=a.x+(x-a.x)*e;mv.y=a.y+(y-a.y)*e;mv.w=a.w+(w-a.w)*e;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
/* a small picture of the whole land with your place on it, and where you are looking in map squares */
let MINI=null;function miniMap(){MINI=null;if(roadC||mode!='map'||!$('#sheet').hidden)return;wx_scale();const sc=.143,w=116,h=104,rt=SX()<0,x0=rt?12:VW-w-12,y0=VH-h-34,X=x=>x0+2+(x-18)*sc,Y=y=>y0+2+(y-18)*sc;MINI=[x0,y0,w,h,sc];
  cx.fillStyle='rgba(8,26,34,.82)';cx.strokeStyle='#e9c46a';cx.lineWidth=2;cx.beginPath();cx.roundRect(x0-4,y0-4,w+8,h+30,10);cx.fill();cx.stroke();
  for(const k in GEO.p){cx.beginPath();GEO.p[k].forEach((q,i)=>i?cx.lineTo(X(q[0]),Y(q[1])):cx.moveTo(X(q[0]),Y(q[1])));cx.closePath();cx.fillStyle=CITY[k].g;cx.globalAlpha=.9;cx.fill();cx.globalAlpha=1;cx.strokeStyle='rgba(255,246,214,.9)';cx.lineWidth=1;cx.stroke()}
  for(const k in CITY){const c=CITY[k];cx.fillStyle='#a8261f';cx.strokeStyle='#fff';cx.lineWidth=1.2;cx.beginPath();cx.rect(X(c.x)-3,Y(c.y)-3,6,6);cx.fill();cx.stroke()}
  cx.fillStyle='#ffd34a';cx.strokeStyle='#3a2406';cx.lineWidth=1.5;cx.beginPath();cx.arc(X(HOMEPIN.x),Y(HOMEPIN.y),3.6,0,7);cx.fill();cx.stroke();
  const vw=Math.max(7,mv.w*sc),vh=Math.max(5,mv.w*.6*sc*Math.max(1,2.16/(VW/VH)));cx.save();cx.beginPath();cx.rect(x0-2,y0-2,w+4,h+4);cx.clip();cx.strokeStyle='#fff';cx.lineWidth=1.6;cx.strokeRect(X(mv.x)-vw/2,Y(mv.y)-vh*.6,vw,vh);cx.restore();
  cx.font=`${LANG=='ku'?'800 ':''}13px ${FD()},sans-serif`;cx.fillStyle='#ffe9b0';cx.textAlign='center';cx.fillText(`X ${num(mv.x|0)}   Y ${num(mv.y|0)}`,x0+w/2,y0+h+17)}
const mpt=(x,y,h=0)=>toScreen(Q(x),Q(y),h+mh(x,y),meye);
function pinAt(sx,sy){let best=null,bd=34;const t=(d,a)=>{if(d<bd){bd=d;best=a}};for(const p of PINS)if(!p.dead&&!p.me&&mv.w<=p.zm&&Math.abs(p.x-mv.x)<mv.w&&Math.abs(p.y-mv.y)<mv.w){if(!wx_see(p))continue;const q=mpt(p.x+wx_ox,p.y+wx_oy,.5*OS);t(Math.hypot(q[0]-sx,q[1]-sy),'pin:'+p.id)}for(const[k,c]of Object.entries(CITY)){const q=mpt(c.x,c.y,.9*OSF*OSF);t(Math.hypot(q[0]-sx,q[1]-sy)*.62,(mv.w<44?'wxcity:':'city:')+k)}const q=mpt(HOMEPIN.x,HOMEPIN.y,.8*OSB);t(Math.hypot(q[0]-sx,q[1]-sy)*.8,'homepin');return best}
const HK=['walker','runner','crawler','spitter','screamer','armored','brute'];
function tag(t,x,y,sz,fg,bg){cx.font=`${LANG=='ku'?'900 '+sz*.8:sz}px ${FD()},sans-serif`;const w=cx.measureText(t).width+sz*.9,h=sz*1.18;cx.fillStyle='rgba(6,18,24,.45)';cx.beginPath();cx.roundRect(x-w/2,y-h/2+2.5,w,h,h/2);cx.fill();cx.fillStyle=bg;cx.beginPath();cx.roundRect(x-w/2,y-h/2,w,h,h/2);cx.fill();cx.strokeStyle='rgba(255,236,180,.75)';cx.lineWidth=1.3;cx.stroke();cx.fillStyle=fg;cx.fillText(t,x,y+sz*.33)}
function renderMap(n,dt){if(mode=='map')pinDrop.visible=false;if(roadG)roadG.visible=!!roadC;wx_tick(dt);viewMap();wx_ground3(dt);decFill();mapSizes();const z=sst(300,900,mv.w),zc=sst(44,300,mv.w);uni.uNight.value=n;uni.uT.value=T;mapU.uW.value=mv.w;const sp=lerp(lerp(2.6*OSF,10,zc),24,z),sy_=wx_gy*(1-zc);msun.shadow.bias=-.0008*OSF;msun.shadow.normalBias=.04*OSF;msun.shadow.camera.near=mv.w<44?Math.max(1,42-30*OSF):1;msun.shadow.camera.far=mv.w<44?45+30*OSF:90;Object.assign(msun.shadow.camera,{left:-sp,right:sp,top:sp,bottom:-sp});msun.shadow.camera.updateProjectionMatrix();msun.target.position.set(Q(mv.x),sy_,Q(mv.y));msun.position.set(Q(mv.x)+a9_SUN[0]*2,a9_SUN[1]*2+sy_,Q(mv.y)+a9_SUN[2]*2);mixc('#fff1d8','#90a4ff',n,msun.color);msun.intensity=lerp(3.7,1.5,n);mixc('#cfe2ff','#5a68c8',n,mhemi.color);mixc('#8f8672','#30285a',n,mhemi.groundColor);mhemi.intensity=lerp(.6,.75,n);mixc('#c6d0d4','#2a2c60',n,msc.fog.color);msc.background=msc.fog.color;const D=meye.position.y;msc.fog.near=D*1.3;msc.fog.far=D*1.3+lerp(16,85,zc);R3.toneMappingExposure=1.02;mapU.uCl.value=lerp(.14,.3,zc)*(1-.5*n);
  for(const k in minst)minst[k].count=0;mapExtra(dt);a9_bn=0;if(homeM)homeM.visible=!homeM.wx;wx_draw(dt,n);for(let i=0;i<a9_pb.length;i+=3)a9_blob(a9_pb[i],a9_pb[i+1],a9_pb[i+2]);if(homeM&&homeM.visible)a9_blob(HOMEPIN.x,HOMEPIN.y,3.1*.38*OSB);for(const m of castM)a9_blob(m.c.x,m.c.y,4.7*.44*OSK);if(!roadC){const vx=mv.w*.74+10,vy=mv.w*.7*Math.max(1,2.16/(VW/VH))+10,os=OS*1.2;for(const p of PINS)if(p.t=='horde'&&!p.dead&&mv.w<=p.zm*1.05&&Math.abs(p.x-mv.x)<vx&&Math.abs(p.y-mv.y)<vy&&wx_see(p)&&!wx_B.has(p.id)){const px=p.x+wx_ox,py=p.y+wx_oy,k=HK[p.l-1],cnt=p.l>5?2:3,g=os*sst(p.zm*1.05,p.zm*.9,mv.w);a9_blob(px,py,.82*g);for(let i=0;i<cnt;i++){const a=T*.25+p.id+i*6.283/cnt,R=(p.l>5?.42:.36)*g;putUnit(i&&p.l>3?'walker':k,Q(px)+Math.cos(a)*R,mh(px,py),Q(py)+Math.sin(a)*R,-a,T*6+i*2+p.id,.8,0,0,0,(p.l==7&&!i?.6:.78)*g,msc,minst)}}}
  for(const k in minst){const i=minst[k];i.instanceMatrix.needsUpdate=true;i.iA.needsUpdate=true}
  mapU.uOut.value=0;a9_bl.count=a9_bn;a9_bl.instanceMatrix.needsUpdate=true;
  const g=mapSel||(mode=='map'&&!roadC?HOMEPIN:null);glow.visible=!!g&&!(g==HOMEPIN&&wx_B.has('home'));if(g){const s=(1.05+Math.sin(T*4)*.09)*(g.wx?g.wx*OSF:g==HOMEPIN||g.q?OSB:g.zm?OS*1.15:OSK);wx_ho(g);glow.scale.set(s,1,s);glow.position.set(Q(g.x+wx_ox),mh(g.x+wx_ox,g.y+wx_oy)+.06*OS,Q(g.y+wx_oy));glow.material.color.set(mapSel?'#ff5a3a':'#ffe27a')}
  envSet(msc,lerp(.5,.16,n));draw3(msc,meye);clearOv();cx.textAlign='center';const ks=lerp(1.12,.82,z);
  mapLabels(ks);if(mv.w<900&&!roadC&&wx_F.t)for(const t of mv.w<330?[...TOWN,...TOWN2]:TOWN){if(Math.hypot(t[1]-HOMEPIN.x,t[2]-HOMEPIN.y)<44*OSB&&mode=='map')continue;const q=mpt(t[1],t[2]-(mv.w<170?9.5*OSF:0));if(q[0]<-60||q[0]>VW+60||q[1]<-20||q[1]>VH+20)continue;const tn=tr(t[0]);cx.font=`${LANG=='ku'?'900 ':''}${14*ks}px ${FD()},sans-serif`;cx.lineWidth=3.5;cx.lineJoin='round';cx.strokeStyle='rgba(20,30,34,.85)';cx.strokeText(tn,q[0],q[1]);cx.fillStyle='#fff3d0';cx.fillText(tn,q[0],q[1])}
  if(!roadC)for(const p of PINS)if(!p.dead&&!p.me&&mv.w<=p.zm&&Math.abs(p.x-mv.x)<mv.w&&Math.abs(p.y-mv.y)<mv.w&&wx_see(p)){const q=mpt(p.x+wx_ox,p.y+wx_oy,1.1*OS);if(q[0]<-30||q[0]>VW+30||q[1]<-30||q[1]>VH+30)continue;const h=p.t=='horde',nm=mv.w<p.zn;tag(nm?`${num(p.l)}  ${pinName(p)}`:num(p.l),q[0],q[1]-6*ks,nm?14:14*ks,'#fff',h?'#7a2a86':p.pid?p.mate?'#2f7a2a':'#a8461f':'#1f5f78')}
  for(const k in CITY){if(k==roadC)continue;const c=CITY[k],q=mpt(c.x,c.y+31*OSK);tag(tr(c.n),q[0],q[1],22*ks,'#ffe9b0','#a8261f')}
  if(mode=='map'){const q=mpt(HOMEPIN.x,HOMEPIN.y+(wx_B.has('home')?.53:22*OSB));tag(tr('Your base'),q[0],q[1],16*ks,'#3a2406','#ffc94a')}if(mode=='map'&&!roadC)wx_marks(ks);miniMap()}
