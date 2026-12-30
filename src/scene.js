/* ---------- 3D scene of a base: light, land, units, effects, camera ---------- */
const cv=document.getElementById('game'),ov=document.getElementById('fx'),cx=ov.getContext('2d');
const R3=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R3.shadowMap.enabled=true;R3.shadowMap.type=T3.PCFSoftShadowMap;R3.toneMapping=T3.ACESFilmicToneMapping;R3.toneMappingExposure=1.12;
/* light from the whole sky, so shade is blue and metal shines: a small painted sky, blurred for every roughness */
function skyLight(r,dir){const s=new T3.Scene(),d=V(...dir).normalize();s.add(new T3.Mesh(new T3.SphereGeometry(50,32,16),new T3.ShaderMaterial({side:T3.BackSide,uniforms:{sd:{value:d}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 sd;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(1.,.93,.8)*1.15,vec3(.26,.5,1.)*1.1,smoothstep(-.02,.75,n.y));c=mix(c,vec3(.5,.42,.3)*.5,smoothstep(.04,-.22,n.y));float s=max(0.,dot(n,sd));c+=vec3(1.,.9,.72)*(pow(s,90.)*14.+pow(s,7.)*.7);gl_FragColor=vec4(c,1.);}'})));const g=new T3.PMREMGenerator(r),t=g.fromScene(s,.035).texture;g.dispose();return t}
/* walking (wk_sky.js, wk_perf.js): wl_v is 'W' while somebody walks. Only then the surfaces get the extra shader pieces and the last pass its fog, so the base and the map are drawn exactly as before. WKQ: how fine the picture of the walk is */
let wl_v='',wl_film=null;const WKQ={p:'auto',lv:LOWQ?0:2,res:1,view:LOWQ?3:4,sh:LOWQ?1024:2048,near:16,far:0,ao:0,post:LOWQ?0:1,aa:4,shaft:0,rain:400,grass:1,lod:.95,lamps:2,rooms:4};
let envV=-1;const envSet=(sc,v)=>{if(Math.abs(v-(sc.envV??-1))<.012)return;sc.envV=v;sc.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial)m.envMapIntensity=v})};
/* the finishing pass: the picture is drawn in full light range, bright things glow, then film tone, colour and soft dark corners */
let POST=!LOWQ&&R3.capabilities.isWebGL2&&R3.extensions.has('EXT_color_buffer_float')?1:0,RT=null,BL=[];
const fsV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fsM=(f,u,add)=>new T3.ShaderMaterial({uniforms:u,vertexShader:fsV,fragmentShader:f,depthTest:false,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NoBlending,toneMapped:false});
const rtO={type:T3.HalfFloatType,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false,generateMipmaps:false};
const mDown=fsM('varying vec2 vUv;uniform sampler2D t,a;uniform vec2 px;uniform float th,ak;void main(){vec3 c=texture2D(t,vUv).rgb*.5+(texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb)*.125;if(th>0.){if(ak>0.)c*=mix(1.,texture2D(a,vUv).r,ak);float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.6,l);c=min(c,vec3(5.));}gl_FragColor=vec4(c,1.);}',{t:{value:null},a:{value:null},px:{value:new T3.Vector2()},th:{value:0},ak:{value:0}});
const mUp=fsM('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=vec4((texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb)*.25,1.);}',{t:{value:null},px:{value:new T3.Vector2()}},1);
/* contact shade: where walls meet the ground, under roofs and between things less sky light arrives. It is worked out from the depth of the picture at half size
   (uP turns depth back into a place in front of the camera, uR is the reach in world units plus a share of the distance, uF = start and end of the fade with distance
   and the largest reach on screen), then smoothed without crossing edges. r = light kept, g = distance. */
const a5_uP={value:new T3.Vector4(1,1,-1,-2)};
const a5_mA=fsM(`varying vec2 vUv;uniform sampler2D tD;uniform vec4 uP;uniform vec2 px,uR;uniform vec3 uF;
float L(vec2 u){return uP.w/(texture2DLodEXT(tD,u,0.).x*2.-1.+uP.z);}
vec3 P(vec2 u){float l=L(u);return vec3((u*2.-1.)*uP.xy*l,-l);}
void main(){vec2 u=(floor(vUv/px-.25)+.5)*px;float d=texture2D(tD,u).x,l=uP.w/(d*2.-1.+uP.z);if(d>.99999||l>uF.y){gl_FragColor=vec4(1.,l,0.,1.);return;}
vec3 p=vec3((u*2.-1.)*uP.xy*l,-l),a=P(u-vec2(px.x,0.)),b=P(u+vec2(px.x,0.)),c=P(u-vec2(0.,px.y)),e=P(u+vec2(0.,px.y));
vec3 dx=abs(a.z-p.z)<abs(b.z-p.z)?p-a:b-p,dy=abs(c.z-p.z)<abs(e.z-p.z)?p-c:e-p,n=normalize(cross(dx,dy));
float R=uR.x+uR.y*l,ry=R*.5/(l*uP.y);R*=min(1.,uF.z/ry);vec2 rs=R*.5/(l*uP.xy);
float ph=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
for(int i=0;i<10;i++){float an=ph+float(i)*2.39996;vec3 v=P(u+vec2(cos(an),sin(an))*sqrt((float(i)+.5)*.1)*rs)-p;float vv=dot(v,v);s+=max(dot(v,n)*inversesqrt(vv+1e-6)-.1,0.)*max(0.,1.-vv/(R*R));}
float ao=1.-min(1.,s*.1*8.);ao=mix(ao,1.,smoothstep(uF.x,uF.y,l));gl_FragColor=vec4(ao,l,0.,1.);}`,{tD:{value:null},uP:a5_uP,px:{value:new T3.Vector2()},uR:{value:new T3.Vector2()},uF:{value:new T3.Vector3()}});
const a5_mB=fsM('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec2 c=texture2D(t,vUv).rg;float s=c.r*.3,w=.3,k=1./(c.g*.012);for(int i=0;i<4;i++){float o=i<2?1.:2.;vec2 q=texture2DLodEXT(t,vUv+px*(mod(float(i),2.)<.5?o:-o),0.).rg;float g=(i<2?.23:.12)*max(0.,1.-abs(q.g-c.g)*k);s+=q.r*g;w+=g;}gl_FragColor=vec4(s/w,c.g,0.,1.);}',{t:{value:null},px:{value:new T3.Vector2()}});
let a5_T=null,a5_T2=null,a5_on=0;
/* the last step, like film: a touch of colour fringing at the edges, contact shade, glow from the brightest things only, a film tone curve that rolls bright sky off before white,
   warm highlights over blue shadows, soft dark corners and fine grain. gr = 1 in play and on the map: natural colour (the strongest colours are pulled back a little, gentle contrast);
   gr = 0 in the opening film: its own richer colour and contrast */
const mOut=fsM(`varying vec2 vUv;uniform sampler2D t,b,tA,tD;uniform float ex,n,bl,fr,sp,gn,tm,vg,ak,gr;uniform vec4 uP;uniform vec2 hs;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 c=v*(.983729*v+.432951)+.238081;return a/c;}
float hsh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 d=vUv-.5;float r2=dot(d,d);vec3 c=texture2D(t,vUv).rgb;
if(fr>0.){vec2 o=d*r2*fr;c.r=texture2D(t,vUv-o).r;c.b=texture2D(t,vUv+o).b;}
if(ak>0.){float z=uP.w/(texture2D(tD,vUv).x*2.-1.+uP.z),k=1./(z*.02),a=0.,w=0.;vec2 f=vUv*hs-.5,i=floor(f);f-=i;
for(int j=0;j<4;j++){vec2 o=vec2(mod(float(j),2.),floor(float(j)*.5)),q=texture2DLodEXT(tA,(i+o+.5)/hs,0.).rg,m=mix(1.-f,f,o);float g=m.x*m.y*max(.001,1.-abs(q.g-z)*k)+1e-5;a+=q.r*g;w+=g;}
a=mix(1.,a/w,ak*(1.-smoothstep(.8,2.4,max(c.r,max(c.g,c.b)))));c*=vec3(a,mix(a,1.,.03),mix(a,1.,.08));}
c+=texture2D(b,vUv).rgb*bl;c*=ex/.6;
c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
float l=dot(c,vec3(.2126,.7152,.0722)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c=mix(vec3(l),c,mix(1.1,1.-.14*smoothstep(.25,.8,(mx-mn)/(mx+.02)),gr));c=mix(c,c*c*(3.-2.*c),mix(.22,.13,gr));
c*=mix(vec3(1.),mix(vec3(.93,.985,1.09),vec3(1.05,1.,.92),smoothstep(.08,.7,l)),sp);
c*=1.-r2*mix(.5,.75,n)*vg;
c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
float g=hsh(gl_FragCoord.xy+tm*61.7)+hsh(gl_FragCoord.xy*1.31+tm*17.3)-1.;c+=g*(gn*(1.-l*.55)+.004);gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},tA:{value:null},tD:{value:null},uP:a5_uP,hs:{value:new T3.Vector2(1,1)},ak:{value:0},gr:{value:1},ex:{value:1},n:{value:0},bl:{value:.1},fr:{value:.05},sp:{value:.55},gn:{value:.012},tm:{value:0},vg:{value:1}});
const fsQ=new T3.Mesh(new T3.PlaneGeometry(2,2),mOut),fsS=new T3.Scene(),fsC=new T3.OrthographicCamera(-1,1,1,-1,0,1);fsQ.frustumCulled=false;fsS.add(fsQ);
const pass=(m,rt,keep)=>{fsQ.material=m;R3.autoClear=!keep;R3.setRenderTarget(rt);R3.render(fsS,fsC);R3.autoClear=true};
/* glow and film for a finished picture: th is how bright a thing must be to glow, bl how much, film how strong the film look is (0.5 in play, 1 in the opening).
   When draw3 has made contact shade for this picture (a5_on) it is laid into the colour here, before the glow and the film tone. */
function finish(src,ex,th=1.7,bl=.1,film=.5){const w=cv.width,h=cv.height;if(!BL.length||BL.w!=w||BL.h!=h){BL.forEach(b=>b.dispose());BL=[];BL.w=w;BL.h=h;let a=w>>1,b=h>>1;for(let i=0;i<5&&a>6&&b>6;i++){BL.push(new T3.WebGLRenderTarget(a,b,rtO));a>>=1;b>>=1}}
  const u=mOut.uniforms,ak=a5_on&&src.depthTexture?a5_on:0;mDown.uniforms.a.value=u.tA.value=ak?a5_T.texture:null;u.tD.value=ak?src.depthTexture:null;u.ak.value=ak;if(ak)u.hs.value.set(a5_T.width,a5_T.height);
  let q=src;BL.forEach((b,i)=>{mDown.uniforms.t.value=q.texture;mDown.uniforms.px.value.set(1/q.width,1/q.height);mDown.uniforms.th.value=i?0:th;mDown.uniforms.ak.value=i?0:ak;pass(mDown,b);q=b});
  for(let i=BL.length-1;i>0;i--){mUp.uniforms.t.value=BL[i].texture;mUp.uniforms.px.value.set(1/BL[i].width,1/BL[i].height);pass(mUp,BL[i-1],1)}
  u.t.value=src.texture;u.b.value=BL[0].texture;u.ex.value=ex;u.n.value=uni.uNight.value;u.bl.value=bl;u.fr.value=.014*film;u.sp.value=film;u.gn.value=.026*film;u.vg.value=.7+.5*film;u.gr.value=Math.max(0,Math.min(1,2-2*film));u.tm.value=T%97;pass(wl_film?wl_film(src):mOut,null)}
function draw3(s,c){if(!POST){R3.setRenderTarget(null);R3.render(s,c);return}
  const w=cv.width,h=cv.height,sm=wl_v?WKQ.aa:4;if(!RT||RT.width!=w||RT.height!=h||RT.samples!=sm){RT&&(RT.depthTexture.dispose(),RT.dispose());a5_T&&(a5_T.dispose(),a5_T2.dispose());RT=new T3.WebGLRenderTarget(w,h,{...rtO,depthBuffer:true,samples:sm});RT.depthTexture=new T3.DepthTexture(w,h,T3.UnsignedIntType);const o={...rtO,format:T3.RGFormat};a5_T=new T3.WebGLRenderTarget(w+1>>1,h+1>>1,o);a5_T2=new T3.WebGLRenderTarget(w+1>>1,h+1>>1,o)}
  R3.setRenderTarget(RT);R3.render(s,c);
  /* contact shade: 3 small passes at half size (shade, then smoothed across and down). Left out when the phone is slow (GQ at .65 or less) and for cameras that are not in perspective */
  if((wl_v?WKQ.ao:GQ>.7)&&c.isPerspectiveCamera){const e=c.projectionMatrix.elements,A=a5_mA.uniforms,B=a5_mB.uniforms,base=s==scn;a5_uP.value.set(1/e[0],1/e[5],e[10],e[14]);A.tD.value=RT.depthTexture;A.px.value.set(1/w,1/h);A.uR.value.set(base?1.2:0,base?0:.028);A.uF.value.set(base?70:c.far*.8,base?150:c.far,.085);pass(a5_mA,a5_T);
    B.t.value=a5_T.texture;B.px.value.set(1/a5_T.width,0);pass(a5_mB,a5_T2);B.t.value=a5_T2.texture;B.px.value.set(0,1/a5_T.height);pass(a5_mB,a5_T);a5_on=base?1:.5}
  finish(RT,R3.toneMappingExposure);a5_on=0}
const scn=new T3.Scene(),eye=new T3.PerspectiveCamera(30,2,1,400);scn.environment=skyLight(R3,[-17,27,7]);scn.fog=new T3.Fog('#bcd3d6',60,170);
const cam={x:15,y:15,d:32,yaw:0,tilt:0};
let VW=800,VH=400,DPR=1,ghost=null,sel=null,T=0,shake=0;
const lerp=(a,b,t)=>a+(b-a)*t,mixc=(a,b,t,o)=>o.set(a).lerp(new T3.Color(b),t);
const sun=new T3.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(LOWQ?1024:2048,LOWQ?1024:2048);Object.assign(sun.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:1,far:110});sun.shadow.bias=-.0005;sun.shadow.normalBias=.035;scn.add(sun,sun.target);
const hemi=new T3.HemisphereLight('#cfe6ff','#8a7a4a',1.2);scn.add(hemi);
const lampF=new T3.PointLight('#ff8a30',0,17,1.4),lampH=new T3.PointLight('#ffb95a',0,13,1.5),lampS=new T3.PointLight('#ffa648',0,11,1.5),lampX=new T3.PointLight('#ffd08a',0,16,1.3);scn.add(lampF,lampH,lampS,lampX);
// sky
const skyU={top:{value:new T3.Color()},mid:{value:new T3.Color()},sd:{value:V(-.5,.7,.2)},sc:{value:new T3.Color()},md:{value:V(-.3,.7,.6)},...uni};
/* the sky: deep colour overhead that pales into haze at the horizon, a sun with its glow, drifting clouds lit from the sun's side, and stars and a moon by night */
const sky=new T3.Mesh(new T3.SphereGeometry(300,24,16),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 top,mid,sd,sc,md;uniform float uNight,uT;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.07+vec2(7.3,3.1);a*=.5;}return s;}
void main(){vec3 n=normalize(d);float up=max(n.y,0.),hz=pow(1.-smoothstep(0.,.62,n.y),2.2);vec3 c=mix(top,mid,hz);
float s=max(0.,dot(n,sd));c+=sc*(pow(s,6.)*.22*(.4+hz)+pow(s,48.)*.45+pow(s,700.)*2.5+smoothstep(.99955,.99985,s)*9.);
vec3 g=floor(n*150.);float st=step(.9965,h(g))*uNight*smoothstep(.04,.3,n.y);vec3 sk=vec3(st*(.4+.6*h(g+3.)));
float m=distance(n,md);float mo=smoothstep(.062,.056,m)*uNight;sk+=vec3(.35,.4,.6)*uNight*exp(-m*7.)*.5;
vec2 q=n.xz/(up+.14)*1.15+vec2(uT*.004,uT*.0017);float f0=fb(q),cl=smoothstep(.46,.74,f0)*smoothstep(.015,.2,n.y),f1=fb(q+normalize(sd.xz+vec2(.001))*.22);
float lit=clamp((f0-f1)*3.+.55,0.,1.);vec3 dayc=mix(mix(mid,top,.45)*.8,vec3(1.)+sc*.6,lit)*(.35+.65*clamp(dot(sc,vec3(.4)),0.,1.));
vec3 nic=mix(top*1.6,vec3(.34,.4,.6)*(.6+exp(-m*2.5)),lit)*uNight;
c=mix(c+sk*(1.-cl),dayc*(1.-uNight)+nic,cl*.92);c=mix(c,vec3(1.,.96,.82),mo*(1.-cl*.7));c=mix(c,mid,smoothstep(.06,-.02,n.y));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));scn.add(sky);
// land
const hash2=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.545;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash2(i,j),hash2(i+1,j),u),lerp(hash2(i,j+1),hash2(i+1,j+1),u),v)};
const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
let RL=null; // set while the land of a road battle is built
const onRoad=(x,z)=>RL?Math.abs(z-15.5)<(x>-3&&x<36?7:3.6):(Math.abs(x-16)<1.5&&z>21)||(Math.abs(z-16)<1.5&&x>21);
function th(x,z){const dx=x-15,dz=z-15,d=Math.hypot(dx,dz),back=RL?.5-.5*dz/(d+.01)-.1:.5-.5*(dx+dz)/(d*1.414+.01),hill=(RL?sst(7,16,Math.abs(z-15.5))*.7:sst(20,38,d))*(vn(x*.09,z*.09)*2.6-.6),rg=1-Math.abs(vn(x*.055+7,z*.055)*2-1),rg2=1-Math.abs(vn(x*.13,z*.13+4)*2-1);return (onRoad(x,z)?.35:1)*hill+sst(30,72,d)*Math.pow(Math.max(0,back),1.3)*(4.5+rg*13+rg2*4.5)}
function terrain(nest){const g=new T3.PlaneGeometry(220,220,150,150).rotateX(-Math.PI/2).translate(15,0,15),p=g.attributes.position,c=[],mt=[];for(let i=0;i<p.count;i++)p.setY(i,th(p.getX(i),p.getZ(i))-.04);g.computeVertexNormals();const n=g.attributes.normal,base=!RL&&!nest,G=RL?RL.g:nest?['#827a4c','#a08e5a','#8a6458']:['#74834c','#878c55','#a09865'],o=new T3.Color(),K=h=>new T3.Color(h),g1=K(G[1]),g2=K(G[2]),rock=K(nest?'#6d5a58':RL?'#9b8a70':'#8c7b62'),snow=K('#fbfcff'),
    a3=base?{lush:K('#657d48'),dry:K('#ab9c68'),damp:K('#5a7043'),ridge:K('#ad9e76'),scrub:K('#56603f'),lime:K('#918b7e'),ochre:K('#96714c')}:0;
  /* the shader lays the grass picture over these colours, so they are kept pale: they only steer it (lusher, drier, damper, stonier) */
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=n.getY(i),v=vn(x*.16,z*.16),q=vn(x*.05+3,z*.05);o.set(G[0]).lerp(g1,v).lerp(g2,sst(.55,.9,q)*.7);let wear=0;
    if(a3){const m=vn(x*.023+9,z*.023+2),cur=(th(x+2.6,z)+th(x-2.6,z)+th(x,z+2.6)+th(x,z-2.6))/4-.04-y,far=sst(19,30,Math.hypot(x-15,z-15));
      o.lerp(a3.dry,sst(.5,.85,m)*.5*far).lerp(a3.lush,sst(.5,.18,m)*.45*far).lerp(a3.damp,sst(.04,.5,cur)*.7).lerp(a3.ridge,sst(.04,.45,-cur)*.55);
      if(y>1.5)o.lerp(a3.scrub,sst(1.5,4.5,y)*sst(13,8.5,y)*sst(.38,.58,vn(x*.21+5,z*.21))*sst(.5,.78,s)*.9)}
    if(y>3||s<.75){const k=Math.max(sst(3.5,9,y),sst(.82,.6,s))*.9;if(a3)o.lerp(rock.clone().lerp(a3.ochre,sst(.45,.75,vn(x*.07,y*.9+z*.07))*.6).lerp(a3.lime,sst(6,13,y+v*3)*.75),k);else o.lerp(rock,k)}
    if(!nest)o.lerp(snow,(RL?.wx=='snow'?.86+.14*sst(1,5,y+v*3):sst(a3?12.5:10,a3?16.5:14,y+v*4+(a3?(vn(x*.37,z*.37)-.5)*3.5:0))*sst(.35,.6,s)));
    /* the two tracks that leave the gates are trodden bare. The wear rides in the fraction of the surface type, which the shader reads back */
    if(!RL)wear=sst(2.5,.6,Math.min(z>23.3?Math.abs(x-16):9,x>23.3?Math.abs(z-16):9))*sst(23.3,25,Math.max(x,z));
    c.push(o.r,o.g,o.b);mt.push(GR+wear*.4)}
  g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.setAttribute('mt',new T3.Float32BufferAttribute(mt,1));const m=new T3.Mesh(g,LAND);m.receiveShadow=true;return m}
const LAND=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.96}));LAND.customProgramCacheKey=()=>'land'+wl_v;if(!LOWQ)LAND.defines={...LAND.defines,A3_HQ:1};
/* the mountain meadow: photographs of turf and of stony earth (kt_meadow, kt_soil) take the places of the painted ones, bare earth shows in more patches and between the blades, and thin trails of sheep wind through the grass */
const kt_gu={uKG:{value:null}};
function kt_ground(){if(kt_gu.uKG.value||!IMGS.kt_meadow?.naturalWidth||!IMGS.kt_soil?.naturalWidth)return;const S=LOWQ?256:512,d=new Uint8Array(S*S*8),c=mk(S,S),g=c.getContext('2d',{willReadFrequently:true});['kt_meadow','kt_soil'].forEach((k,i)=>{g.drawImage(IMGS[k],0,0,S,S);d.set(g.getImageData(0,0,S,S).data,i*S*S*4)});kt_gu.uKG.value=wb_arr(d,S,2)}
{const f=LAND.onBeforeCompile;LAND.onBeforeCompile=s=>{f(s);if(!kt_gu.uKG.value)return;s.uniforms.uKG=kt_gu.uKG;const F=(a,b)=>{const t=s.fragmentShader.replace(a,b);if(t==s.fragmentShader)console.error('meadow: the shader of gfx.js has changed');s.fragmentShader=t};
  F(/texture\(uTA,(vec3\((?:a3r\*)?P\/[\d.]+|vec3\(tq),([67])\.\)\)/g,(_,p,l)=>`(KG${l}*texture(uKG,${p},${l-6}.),.35))`);F('precision highp sampler2DArray;','precision highp sampler2DArray;uniform sampler2DArray uKG;const vec4 KG6=vec4(KTG6,1.),KG7=vec4(KTG7,1.);\n'.replace('KTG6','2.55,2.75,2.7').replace('KTG7','2.3,2.35,2.4'));
  F('smoothstep(.65,.83,mc*.58','smoothstep(.56,.77,mc*.58');
  F('\ntq=P/3.1;',`
{float kw=abs(ns(P*.052+vec2(13.,5.))-.5)+(m3-.5)*.01;dw=max(dw,(1.-smoothstep(.005,.02,kw))*smoothstep(.42,.6,ns(P*.033+21.))*smoothstep(.95,.985,vNo.y)*.85*(1.-st)*(1.-sn));}
tq=P/3.1;`);
  F('float gl=dot(g,',`if(uWz<.5)dw=mix(dw,smoothstep(0.,1.,clamp((dw-.5)*1.8+.5-(g.g-.47)*.9*(1.-abs(dw*2.-1.)),0.,1.)),(1.-st)*(1.-sn));
float gl=dot(g,`)}}
/* worn ground of the base: the walk along both faces of the wall, lanes from the two gates to the fire and the keep, scuffed earth in the
   yard and wheel ruts leaving the gates. A soft mask is dabbed first, then the dirt picture and its bumps are cut out with it */
function a3_paths(g,g2,X,u,r,S){const m=mk(S,S),h=m.getContext('2d');
  const dab=(x,y,R,a)=>{const q=h.createRadialGradient(X(x),X(y),0,X(x),X(y),R*u);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(.5,`rgba(0,0,0,${a*.7})`);q.addColorStop(1,'rgba(0,0,0,0)');h.fillStyle=q;h.fillRect(X(x)-R*u,X(y)-R*u,R*2*u,R*2*u)},
    line=(x0,y0,x1,y1,w,a,j=.3)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/(w*.42));for(let i=0;i<=n;i++){const t=i/n;dab(x0+(x1-x0)*t+(r()-.5)*j,y0+(y1-y0)*t+(r()-.5)*j,w*(.75+r()*.6),a*(.55+r()*.6))}},
    box=(a,b,c,d,w,al)=>{line(a,b,c,b,w,al);line(c,b,c,d,w,al);line(c,d,a,d,w,al);line(a,d,a,b,w,al)};
  for(let i=0;i<170;i++)dab(9.6+r()*11.8,9.6+r()*11.8,.45+r()*1.2,.05+r()*.1);
  box(9.75,9.75,21.25,21.25,.6,.34);box(7.35,7.35,23.65,23.65,.75,.3);box(12.55,11.55,17.45,16.45,.55,.3);
  line(16,22.6,15.6,19.6,.85,.55);line(22.6,16,18,16.6,.85,.5);line(15.4,19.4,13.6,17.2,.7,.4);line(16.6,19.4,17.8,16.8,.7,.4);line(12.4,16.6,10,15.4,.6,.32);line(15,11.4,15,10,.6,.32);
  for(let i=0;i<34;i++){const a=r()*6.283,d=1.2+r()*.9;dab(15+Math.cos(a)*d,18+Math.sin(a)*d,.5+r()*.5,.3+r()*.25)}
  for(const sw of[0,1]){const P=(a,b)=>sw?[b,a]:[a,b],L=(a0,b0,a1,b1,w,al,j)=>line(...P(a0,b0),...P(a1,b1),w,al,j);
    for(let i=0;i<26;i++){const t=r(),a=16+(r()-.5)*(2.6+t*3.4),b=23.2+t*2.6;dab(...P(a,b),.6+r()*.7,.3+r()*.3)}
    for(let b=23.4;b<36;b+=1.1){const f=sst(36.5,32.5,b),wob=Math.sin(b*.7+sw*2)*.16;L(16+wob,b,16+wob,b+1.1,1.25,.34*f,.5);for(const e of[-.62,.62])L(16+wob+e,b,16+wob+e,b+1.1,.34,.62*f,.1)}}
  const pat=(G,k,flat)=>{const im=IMGS[k];G.fillStyle=flat;if(im&&im.naturalWidth){const q=G.createPattern(im,'repeat');q.setTransform(new DOMMatrix().scale(3.7*u/im.naturalWidth));G.fillStyle=q}G.fillRect(0,0,S,S)};
  pat(g,'t_dirt','rgb(190,160,120)');g.globalCompositeOperation='multiply';g.fillStyle='rgb(184,164,144)';g.fillRect(0,0,S,S);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);g.globalCompositeOperation='source-over';
  h.globalCompositeOperation='source-in';pat(h,'n_dirt','rgb(128,128,255)');g2.drawImage(m,0,0)}
function yard(nest){const S=LOWQ?1024:2048,W2=56,u=S/W2,c=mk(S,S),g=c.getContext('2d'),c2=mk(S,S),g2=c2.getContext('2d'),r=rng(nest?3:8),X=v=>(v-15+W2/2)*u;
  const blob=(G,x,y,R,f)=>{const q=G.createRadialGradient(X(x),X(y),0,X(x),X(y),R*u);q.addColorStop(0,f);q.addColorStop(.6,f);q.addColorStop(1,f.replace(/[\d.]+\)$/,'0)'));G.fillStyle=q;G.fillRect(X(x)-R*u,X(y)-R*u,R*2*u,R*2*u)};
  g2.fillStyle='rgb(128,128,255)';g2.fillRect(0,0,S,S);
  /* the prototype also painted paths and cobbles here, but its brush mode wiped them out again: 9 seconds of work for nothing to see. Same dice, so the rest looks the same */
  if(nest){for(let i=156;i--;)r();for(let i=0;i<90;i++)blob(g,8+r()*15,8+r()*15,.4+r()*1.1,i%2?'rgba(70,45,25,.14)':'rgba(150,200,40,.12)');for(let i=0;i<60;i++)blob(g,15+(r()-.5)*26,15+(r()-.5)*26,1+r()*2.4,'rgba(60,20,55,.3)')}
  else a3_paths(g,g2,X,u,r,S);
  g2.globalCompositeOperation='lighter';g2.fillStyle='rgb(0,0,255)';g2.fillRect(0,0,S,S);
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;const t2=new T3.CanvasTexture(c2);t2.anisotropy=4;const m=new T3.Mesh(new T3.PlaneGeometry(W2,W2).rotateX(-Math.PI/2),new T3.MeshStandardMaterial({map:t,normalMap:t2,normalScale:new T3.Vector2(1.5,-1.5),transparent:true,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(15,.012,15);m.receiveShadow=true;return m}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* a4: trees and rocks stand where they always stood (same dice). Each gets its own size, lean and leaf colour.
   Grass, scrub and poppies are placed after them: thick around trunks and stones, in patches and drifts elsewhere, never as an even sprinkle. */
/* What stands on the land is made in wk_flora.js: trees with branches and leaves, tufts and flowers cut out of photographs, worn stones. scatter lays one list of places for each word;
   kt_kinds deals the places out to the kinds: the same kind stands together, as in a real wood. Groups, because a road battle gives every list its own material and leaves cannot wear that */
const KT_V={tree0:(p,e)=>p>.6?'t_3':e<.5?'t_0':'t_01',tree1:(p,e)=>p<.36?'t_1':p>.63?'t_2':e<.25?'t_3':'t_01',dead:()=>'t_4',rock:(p,e)=>'r_'+(e*3|0),grass:()=>'kt_0',poppy:(p,e)=>p+e*.3>.5?'kt_1':'kt_2',scrub:(p,e)=>e<.3?'b_0':'b_1'};
/* a weak phone draws fewer kinds */const KT_LV={t_01:'t_0',r_0:'r_1',r_2:'r_1',b_0:'b_1'},kt_mesh=(k,n)=>{wb_ready();return new T3.InstancedMesh(wb_geo('kt_0'),wb_M,n)};
function kt_kinds(im,k){const L=new Map(),A=im.instanceMatrix.array,C_=im.instanceColor?.array,G=new T3.Group(),sn=RL?.wx=='snow',grow=k=='grass'||k=='poppy';for(let i=0;i<im.count;i++){const x=A[i*16+12],z=A[i*16+14],v0=KT_V[k](vn(x*.055+(k=='tree1'?40:7),z*.055+3),hash2(x*3.1,z*2.7)),v=LOWQ?KT_LV[v0]||v0:v0;L.get(v)?.push(i)||L.set(v,[i])}
  for(const[v,I]of L){const tr=v[0]=='t',m=new T3.InstancedMesh(wb_geo(v[0]=='k'?v:v+(LOWQ?tr?'_l':v[0]=='r'?'_n':'_0':'_0')),wb_M,I.length);m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(I.length*3),3);I.forEach((i,j)=>{m.instanceMatrix.array.set(A.subarray(i*16,i*16+16),j*16);for(let c=0;c<3;c++)m.instanceColor.array[j*3+c]=(C_?C_[i*3+c]:1)*(sn&&v[0]!='r'?[1.5,1.6,2.1][c]:1)});
    m.customDepthMaterial=wb_D;m.castShadow=im.castShadow;m.receiveShadow=true;m.frustumCulled=false;if(tr)m.ktm=v;G.add(m)}
  im.dispose();scn.envV=-1;return G}
let a4_anc=[];const a4_tint=[[1,1,1],[.96,.93,.72],[1.12,1.02,.74],[.8,.9,.86],[.92,1,.82],[1.18,1.05,.7],[.76,.85,.68],[1,1,.9]],a4_col=new T3.Color();
function scatter(k,n,seed,near,sc,shadow,far=62,dry=0){const veg=k=='grass'||k=='poppy'||k=='scrub',tree=k=='tree0'||k=='tree1'||k=='dead';if(LOWQ&&veg)n=n>>1;if(k=='tree0'||k=='dead')a4_anc=[];
  const im=kt_mesh(k,n),r=rng(seed),e=rng(seed+977),m=new T3.Matrix4(),q=new T3.Quaternion(),q2=new T3.Quaternion(),up=V(0,1,0),ax=V(1,0,0),
    anc=veg?a4_anc.filter(o=>o.d<far+3&&o.d>near-2):[],pc=anc.length?k=='grass'?.5:k=='scrub'?.55:.12:0,ok=(x,z)=>!(x>7&&x<24&&z>7&&z<24||onRoad(x,z)||onRoad(x+.8,z+.8)||onRoad(x-.8,z-.8));let c=0;
  for(let i=0;i<n*(veg?14:8)&&c<n;i++){let x,z,s,d,by=0;
    if(veg){if(e()<pc){const o=anc[e()*anc.length|0],a=e()*6.283,dd=o.r*(.35+1.25*Math.pow(e(),.8));x=o.x+Math.cos(a)*dd;z=o.z+Math.sin(a)*dd;d=Math.hypot(x-15,z-15);by=1;if(d<near)continue}
      else{const a=e()*6.283;d=near+Math.pow(e(),1.3)*(far-near);x=15+Math.cos(a)*d;z=15+Math.sin(a)*d;const p=vn(x*.11+seed,z*.11),p2=vn(x*.37,z*.37+seed);if(e()>(k=='poppy'?sst(.5,.7,p)*sst(.3,.62,p2):k=='scrub'?sst(.6,.38,p)*(.3+.7*p2):.12+.88*sst(.3,.62,p*.7+p2*.3)))continue}
      if(!ok(x,z))continue;q.setFromAxisAngle(up,e()*6.283);s=sc*(.65+e()*.7)*(by&&k!='poppy'?1.25:1)}
    else{const a=r()*6.283;d=near+r()*(far-near);x=15+Math.cos(a)*d;z=15+Math.sin(a)*d;if(!ok(x,z))continue}
    const y=th(x,z);if(y>15&&k!='rock')continue;
    if(!veg){q.setFromAxisAngle(up,r()*6.283);s=sc*(.7+r()*.7);const g=e();s*=tree?(.82+.3*e())*(1+.3*sst(20,40,d)*g):d>17&&g>.82?1.7:g<.3?.6:1;
      q2.setFromAxisAngle(ax.set(Math.cos(g*40),0,Math.sin(g*40)),tree?(e()<.25?.16:.07)*e():e()*.25);q.premultiply(q2);a4_anc.push({x,z,d,r:tree?s*.95:s*.8})}
    m.compose(V(x,y-(tree?.05+s*.03:.05),z),q,V(s,s*(.85+(veg?e():r())*.3),s));im.setMatrixAt(c,m);
    const t=k=='poppy'?[.88,.88,.82]:veg?(k=='grass'&&!dry?[[.6,.8,.46],[.7,.86,.5],[.55,.72,.44],[.92,.92,.6]]:[[1,1,1],[1.12,1.05,.8],[.86,.95,.9],[1.25,1.1,.72]])[dry?3:e()*4|0]:tree?(e()<.07?[1.5,1.1,.5]:a4_tint[e()*a4_tint.length|0]):[.9+e()*.2,.9+e()*.18,.88+e()*.2],v=dry&&k!='rock'?.8:1;im.setColorAt(c++,a4_col.setRGB(t[0]*v,t[1]*v,t[2]*v))}
  im.count=c;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!!shadow;im.receiveShadow=true;im.frustumCulled=false;return kt_kinds(im,k)}
const lands={};function land3(nest){return lands[nest?1:0]??=(()=>{kt_ground();if(!nest)setTimeout(kt_soon,2500);const g=new T3.Group();g.add(terrain(nest),yard(nest));g.add(...(nest?[scatter('dead',70,5,15,1.5,1),scatter('rock',60,6,13,1.2,1),scatter('grass',600,7,11,1.1,0,34,1),scatter('scrub',160,12,11.5,1.1,0,36,1)]:[scatter('tree0',110,5,15.5,1.55,1),scatter('tree1',150,9,20,1.5,1),scatter('rock',46,6,13.5,1.1,1),scatter('grass',1700,7,10.5,1,0,40),scatter('scrub',260,12,11,1.15,0,42),scatter('poppy',300,8,10.5,1,0,36)]));scn.add(g);return g})()}
/* instanced units, one draw call per kind */
const inst={},MAXU=110,Mx=new T3.Matrix4(),Qt=new T3.Quaternion(),UP=V(0,1,0);
const kindOf=k=>k in Z?'z':U[k]?.m?'v':'f';
/* everything drawn with RIGM needs iB: where it is missing the graphics chip reads 0,0,0,1, and 1 means a person (kb_move.js) */
function noMan(g,cap){g.setAttribute('iB',new T3.InstancedBufferAttribute(new Float32Array(cap*4),4))}
function crowd(scene,k,cap=MAXU){const zg=wj_geo(k),g=zg?wj_share(zg):geo(kindOf(k),k).clone(),n=new T3.InstancedMesh(g,RIGM,cap),a=new T3.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(T3.DynamicDrawUsage);if(!g.attributes.bn)g.setAttribute('bn',new T3.Float32BufferAttribute(new Float32Array(g.attributes.position.count*4),4));g.setAttribute('iA',a);n.iA=a;if(zg||kindOf(k)=='f'){n.iB=new T3.InstancedBufferAttribute(new Float32Array(cap*4),4);n.iB.setUsage(T3.DynamicDrawUsage);g.setAttribute('iB',n.iB)}else noMan(g,cap);n.customDepthMaterial=RIGD;n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;n.count=0;if(LOWQ&&zg&&k.endsWith('.')&&k!='')n.castShadow=!!B_big.has(k.split('~')[0].replace('.',''));scene.add(n);return n}
const USC=1.04;const uScale=k=>k in Z?Z[k].s*(k=='giant'?.86:1):U[k]?.m?(k=='tank'?1.2:k=='eagle'?1.45:1.12):HL[k]?1.22:USC;
/* rings on the ground: gold under heroes, red under bosses, and widening ones for blows */
const rgs=[...Array(26)].map(()=>{const m=new T3.Mesh(new T3.RingGeometry(.8,1,40).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}));m.visible=false;scn.add(m);return m});let rgN=0,rgH=null;function gring(x,y,R,c,o){const m=rgs[rgN];if(!m)return;rgN++;m.visible=true;m.position.set(x,.06+(rgH?rgH(x,y):0),y);m.scale.set(R,1,R);m.material.color.set(c);m.material.opacity=o}
function putUnit(k,x,y,z,a,ph,mv,atk,fl,tilt=0,s=1,scene=scn,set=inst,u=null,fall=0){if(k in Z)return wj_put(k,x,y,z,a,ph,mv,atk,fl,tilt,s,scene,set,u||wj_still(k),fall);const kn=kb_key(k,u,set,x,z),n=set[kn]??=crowd(scene,kn);if(n.count>=MAXU)return;Qt.setFromAxisAngle(UP,a);if(tilt)Qt.multiply(new T3.Quaternion().setFromAxisAngle(V(1,0,0),-tilt));const q=uScale(k)*s;Mx.compose(V(x,y,z),Qt,V(q,q,q));n.setMatrixAt(n.count,Mx);n.iA.setXYZW(n.count,ph,mv,atk,fl);if(k in KB_L)kb_put(n,n.count,k,u,x,z,a,q,ph,mv,atk,fall,fl);n.count++}
/* buildings */
const meshes=new Map();let shownW=null;
/* a7: what is left of a building: a low heap of dust with broken stones, stubs of wall, charred timbers and a few tiles */
const rubG=[1,2,3,4].map(s=>{const m=new Model(),r=rng(s*7),st=['#b3a184','#9a8b70','#857660','#c9b896','#7a7062'],hh=.1+.045*s,c=s/2;a7_grid(m,10,3,(u,v)=>{const a=-u*6.2832,R=s*.5*(.62+.6*a7_n(Math.cos(a)*2.4+s,Math.sin(a)*2.4,s*3.1))*(1-v);return V(c+Math.cos(a)*R,hh*(1-(1-v)*(1-v))*(.6+.8*a7_n(Math.cos(a)*R*3,s,Math.sin(a)*R*3)),c+Math.sin(a)*R)},(p,u,v)=>a7_col('#8c7c68',.75+.5*a7_n(p.x*3,p.y*5,p.z*3)),DI);
  for(let i=0;i<6+s*s*4;i++){const a=r()*6.283,d=Math.sqrt(r())*s*.5,w=(.1+r()*.26)*(1.15-.5*d/(s*.5)),x=c+Math.cos(a)*d,z=c+Math.sin(a)*d;m.at(x,hh*Math.max(0,1-(d/(s*.52))**2)*.8,z,r()*.7,r()*6,r()*.7);a7_bx(m,-w/2,-w*.1,-w/2,w,w*(.5+r()*.4),w*(1+r()*.6),a7_col(st[i%5],.8+r()*.4),i%3?BR:RK,.035)}
  for(let i=0;i<s;i++){m.at(.15+r()*(s-.6),0,.15+r()*(s-.4),(r()-.5)*.25,r()*6,(r()-.5)*.2);a7_wall(m,0,0,0,.3+r()*.35,.2+r()*.3,.15,st[i%2?3:0],BR,{cs:.22,b:.03,top:.08,dirt:.5,soot:.55,sh:.3})}m.o();
  for(let i=0;i<s+1;i++){const x=r()*s,z=r()*s;a7_beam(m,[x,.04,z],[x+(r()-.5)*s*.7,.2+r()*.5,z+(r()-.5)*s*.7],.08,a7_col('#2c1e16',.8+r()*.6),WD,.06)}
  for(let i=0;i<s*2;i++){m.at(r()*s,hh*.4+.02,r()*s,(r()-.5)*.5,r()*6,(r()-.5)*.5);a7_bx(m,-.07,0,-.05,.14,.02,.1,a7_col(i%2?B7.tile:B7.plank,.7+r()*.4),i%2?TL:WD,.006,1)}m.o();return m.done()});
/* a7: builders' scaffold: crooked poles, boards of uneven length, a brace, a ladder, a bucket and a few bricks */
const scafG={};const scaf=s=>scafG[s]??=(()=>{const m=new Model(),h=.6+s*.5,r=rng(s*13+5),P=B7.plank;for(let i=0;i<=s;i++)for(const[x,z]of[[i,s+.08],[s+.08,i]]){const e=(r()-.5)*.04;a7_beam(m,[x+e,0,z],[x+e+(r()-.5)*.03,h+(r()-.3)*.14,z+(r()-.5)*.03],.06,a7_col(P,.75+r()*.4))}
  for(const y of[h*.45,h*.9]){a7_beam(m,[-.06,y-.03,s+.08],[s+.12,y-.03,s+.08],.045,B7.wood2);a7_beam(m,[s+.08,y-.03,-.06],[s+.08,y-.03,s+.12],.045,B7.wood2);
    for(const k of[0,1]){const a=(r()-.5)*.1,b=(r()-.5)*.1;a7_bx(m,a,y,s-.02+k*.112,s-a+b,.035,.105,a7_col(P,.8+r()*.35),WD,.006,1);a7_bx(m,s-.02+k*.112,y,a,.105,.035,s-a+b,a7_col(P,.8+r()*.35),WD,.006,1)}}
  a7_beam(m,[.05,.05,s+.12],[Math.min(s,1.3),h*.9,s+.12],.035,P);a7_beam(m,[s+.12,.05,s-.05],[s+.12,h*.9,Math.max(0,s-1.3)],.035,P);a7_ladder(m,[s*.5,0,s+.3],[s*.5,h*.9+.06,s+.2],.22,1,0,Math.max(3,Math.round(h*.9/.24)));
  m.cyl(.3,h*.9+.035,s+.09,.05,.06,.1,'#6f7a80',MT,6);for(const[i,j,k]of[[0,0,0],[.13,0,.01],[.06,.05,0]])a7_bx(m,s+.03,h*.9+.035+j,.3+i,.09,.05,.12,a7_col(B7.brick2,.9+k*20),BR,.004);return m.done()})();
const TURN={turret:1,cannon:1,mortar:1,rocketb:1};
function syncB(w=W){if(shownW!==w){for(const m of meshes.values())scn.remove(m);meshes.clear();shownW=w;for(const k in lands)lands[k].visible=false;if(mode!='walk')(w.land?w.land():land3(w.nest)).visible=true}
  const live=new Set();for(const b of w.b){live.add(b.id);let o=meshes.get(b.id);const st=b.hp<=0?'x':b.k+b.l;if(!o||o.st!=st){if(o)scn.remove(o);o=new T3.Mesh(b.hp<=0?rubG[Math.min(3,b.s-1)]:geo('b',b.k,Math.max(1,b.l)),MAT);o.castShadow=o.receiveShadow=true;o.st=st;meshes.set(b.id,o);scn.add(o)}
    const j=b.sh>0?Math.sin(T*80)*.035:0;let x=b.x+j,z=b.y;if(TURN[b.k]&&b.hp>0){b.ra=b.ra??.785;let d=(b.fa??.785)-b.ra;d=Math.atan2(Math.sin(d),Math.cos(d));b.ra+=d*.2;const a=b.ra-.785;o.rotation.y=a;x=b.x+1-(Math.cos(a)+Math.sin(a));z=b.y+1-(Math.cos(a)-Math.sin(a))}else o.rotation.y=0;
    o.position.set(x,0,z);let sy=1;if(b.up>0){const q=1-b.up/b.upT;if(b.l<1)sy=.15+.85*q;if(!o.sc){o.sc=new T3.Mesh(scaf(b.s),MAT);o.sc.castShadow=true;scn.add(o.sc)}o.sc.position.set(b.x,0,b.y);o.sc.visible=true}else if(o.sc){scn.remove(o.sc);o.sc=null;o.pop=.35;for(let i=0;i<26;i++)puff(b.x+Math.random()*b.s,.3,b.y+Math.random()*b.s,(Math.random()-.5)*2,2+Math.random()*3,(Math.random()-.5)*2,.9,.16,'#ffd34a',1,5)}
    if(o.pop>0){o.pop-=.016;sy=1+Math.sin(o.pop/.35*3.14)*.12}o.scale.set(1,sy,1)}
  for(const[id,o]of meshes)if(!live.has(id)){scn.remove(o);if(o.sc)scn.remove(o.sc);meshes.delete(id)}}
/* particles: glowing ones add light, smoke does not.
   Every particle is a small picture from one sheet that is drawn once in code (4 x 2 cells): 0-2 billowing smoke, 3 soft dust, 4-5 flame licks, 6 a glow with a hot centre, 7 a flake or drop.
   In the sheet: red and green are the slope of the puff (so smoke takes light from the sun's side), blue is the hot core or fine detail, alpha is how thick it is. */
const PN=900,a6_tex=(()=>{const N=LOWQ?64:128,W=N*4,D=new Uint8Array(W*N*2*4),A=new Float32Array(N*N),B=new Float32Array(N*N),Hf=new Float32Array(N*N);
  const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),p=hs(i,j),q=hs(i,j+1);return p+(hs(i+1,j)-p)*a+(q+(hs(i+1,j+1)-q)*a-p-(hs(i+1,j)-p)*a)*b};
  const fb=(x,y)=>vn(x,y)*.5+vn(x*2.03+7,y*2.03+3)*.25+vn(x*4.1+13,y*4.1+5)*.15+vn(x*8.2+1,y*8.2+9)*.1,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  const cell=(c,u,v,i)=>{const r=Math.hypot(u,v),o=c*17.3+5;
    if(c<4){const n=fb(u*1.7+o,v*1.7+o*.7),m=fb(u*4.2+o+31,v*4.2+9),sf=c==3,d=1-r*(sf?1.02:1.1)+(n-.5)*(sf?.7:1.7),a=ss(sf?0:.05,sf?.9:.5,d)*ss(1,.8,r);A[i]=a*(sf?.75:.6+.4*m);B[i]=m*Math.min(1,a*2.5);Hf[i]=a*(.5+n)+m*.25*a;return}
    if(c<6){const t=(v+1)/2,w=.5*Math.sin(Math.PI*Math.pow(t,.42))+.001,uu=u+(fb(u*1.4+o,v*1.5+o)-.5)*.8*t,q=1-Math.abs(uu)/w;if(q<=0){A[i]=B[i]=Hf[i]=0;return}A[i]=ss(0,.75,q)*(1-t*t*.5)*(.55+.45*fb(u*5+o,v*1.4+o))*ss(1,.88,t)*ss(0,.1,t);B[i]=ss(.3,1,q)*Math.pow(1-t,1.4)*ss(0,.12,t);Hf[i]=0;return}
    if(c==6){A[i]=Math.exp(-r*r*7)*ss(1,.6,r);B[i]=Math.exp(-r*r*42);Hf[i]=0;return}
    A[i]=ss(.74,.4,r+(fb(u*3+2,v*3)-.5)*.34);B[i]=.5;Hf[i]=A[i]*.3};
  for(let c=0;c<8;c++){for(let j=0;j<N;j++)for(let i=0;i<N;i++)cell(c,(i+.5)/N*2-1,(j+.5)/N*2-1,j*N+i);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,o=((c>>2)*N+j)*W*4+((c&3)*N+i)*4,gx=(Hf[j*N+Math.min(N-1,i+1)]-Hf[j*N+Math.max(0,i-1)])*N/4,gy=(Hf[Math.min(N-1,j+1)*N+i]-Hf[Math.max(0,j-1)*N+i])*N/4;D[o]=Math.max(0,Math.min(255,127.5-gx*52));D[o+1]=Math.max(0,Math.min(255,127.5-gy*52));D[o+2]=B[k]*255;D[o+3]=A[k]*255}}
  const t=new T3.DataTexture(D,W,N*2,T3.RGBAFormat);t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
/* a6_U: the sheet, the light of the hour (sun and sky colour, and where the sun is on screen) and the size of a point for this screen */
const a6_U={A:{value:a6_tex},H:{value:400},uS:{value:new T3.Vector3(1,1,1)},uA:{value:new T3.Vector3(.3,.3,.3)},uL:{value:new T3.Vector2(-.6,.6)},uG:{value:1}};
const ptM=add=>new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NormalBlending,uniforms:a6_U,
  vertexShader:'attribute float sz;attribute vec4 co;attribute vec4 fx;varying vec4 c;varying vec4 f;varying vec2 cs;uniform float H;void main(){c=co;f=fx;cs=vec2(cos(fx.x),sin(fx.x));vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=sz*H/-p.z;}',
  fragmentShader:`uniform sampler2D A;uniform vec3 uS,uA;uniform vec2 uL;uniform float uG;varying vec4 c;varying vec4 f;varying vec2 cs;
void main(){vec2 p=gl_PointCoord-.5;p.y=-p.y;vec2 r=vec2(cs.x*p.x+cs.y*p.y,cs.x*p.y-cs.y*p.x);r.x*=f.z;if(abs(r.x)>.5||abs(r.y)>.5)discard;
float ci=floor(f.y+.5),cy=floor(ci*.25+.01);vec4 t=texture2D(A,(vec2(ci-cy*4.,cy)+clamp(r+.5,.012,.988))*vec2(.25,.5));
`+(add?`vec3 k=c.rgb*t.a*.85+vec3(1.,.6,.2)*(t.b*f.w*1.);gl_FragColor=vec4(k*uG,c.a);`
:(LOWQ?`vec3 l=uA+uS*.55;`:`vec2 n=t.xy*2.-1.;float d=dot(vec2(cs.x*n.x-cs.y*n.y,cs.y*n.x+cs.x*n.y),uL);vec3 l=uA+uS*clamp(.5+d*(ci==3.?.2:.75),0.,1.15);`)+`vec3 k=c.rgb*l*(.82+.36*t.b/max(t.a,.3))+vec3(1.5,.5,.1)*(f.w*(.35+.65*t.b));gl_FragColor=vec4(k,c.a*min(1.,t.a*1.5));`)+`
#include <colorspace_fragment>
}`});
const ptS=add=>{const g=new T3.BufferGeometry();for(const[n,k]of[['position',3],['sz',1],['co',4],['fx',4]])g.setAttribute(n,new T3.BufferAttribute(new Float32Array(PN*k),k).setUsage(T3.DynamicDrawUsage));const p=new T3.Points(g,ptM(add));p.frustumCulled=false;p.renderOrder=add?6:5;scn.add(p);return{p,l:[]}};
const PT=[ptS(0),ptS(1)],colC={};
/* a6_e: one particle of a kind. Kinds: 0 smoke, 1 dust, 2 flame lick, 3 glow, 4 spark that streaks, 5 flake, 6 drop, 7 fireball, 8 ember or firefly, 9 muzzle flash along its speed.
   drag slows it, al is how solid it is, hot is how much fire lights a smoke puff when it is born */
let eY=0;/* height of the ground under the thing being drawn */
function a6_e(K,x,y,z,vx,vy,vz,life,size,col,add=1,grav=0,grow=0,drag=0,al=1,hot=0){const L=PT[add].l;if(L.length<PN)L.push([x,y+eY,z,vx,vy,vz,life,life,size,colC[col]??=new T3.Color(col),grav,grow,K,Math.random()*6.283,rn(1.6),drag,Math.random()*6.283,al,hot,K==0||K==7?Math.random()*3|0:K==1?3:K==2?4+(Math.random()*2|0):K==5||K==6?7:6,eY])}
/* the old call, used all over the game: the kind is read from what was asked for (grey and growing is smoke, sandy is dust, falling and glowing is a spark...) */
function puff(x,y,z,vx,vy,vz,life,size,col,add=1,grav=0,grow=0){const c=colC[col]??=new T3.Color(col),K=add?(grav>0?4:size<.1?8:grow<0?2:grow>0?7:3):grow>0?(c.r>c.b*1.6?1:0):grav>0?6:5;a6_e(K,x,y,z,vx,vy,vz,life,K>4&&K<7?size*.6:size,col,add,grav,grow,K==0?.7:K==1?1:K==7?1.2:0,K==0?.72:K==1?.45:K==5?.9:1)}
const gbOf=()=>S.gb;
const a6_W=[-.55,.2];
function stepPt(dt){const E=eye.matrixWorld.elements,Rx=E[0],Ry=E[1],Rz=E[2],Ux=E[4],Uy=E[5],Uz=E[6],nt=uni.uNight.value,sc=sun.color,hc=hemi.color;
  a6_U.H.value=cv.height*.5556;a6_U.uG.value=1+nt*.6;a6_U.uS.value.set(sc.r,sc.g,sc.b).multiplyScalar(sun.intensity*.3);a6_U.uA.value.set(hc.r,hc.g,hc.b).multiplyScalar(hemi.intensity*.3).addScalar(.07+.2*(1-nt));
  {const sx=sun.position.x-sun.target.position.x,sy=sun.position.y,sz=sun.position.z-sun.target.position.z,q=1/Math.hypot(sx,sy,sz);a6_U.uL.value.set((sx*Rx+sy*Ry+sz*Rz)*q,(sx*Ux+sy*Uy+sz*Uz)*q)}
  for(const S of PT){let n=0;const g=S.p.geometry.attributes,P=g.position.array,Z=g.sz.array,C=g.co.array,F=g.fx.array;
    for(const p of S.l){p[6]-=dt;if(p[6]<=0)continue;const K=p[12],k=p[6]/p[7],a=1-k,sd=p[16],c=p[9];p[4]-=p[10]*dt;if(p[15]){const d=Math.max(0,1-p[15]*dt);p[3]*=d;p[4]*=d;p[5]*=d}
      let s=p[8],al=p[17],rot=p[13],st=1,ht=0,r=c.r,gg=c.g,b=c.b,dir=0;
      if(K==0){p[0]+=(a6_W[0]*a+Math.sin(T*1.3+sd)*.14)*dt;p[2]+=(a6_W[1]*a+Math.cos(T*1.1+sd)*.14)*dt;s*=1+p[11]*(1-k*k);al*=Math.min(1,a*7)*Math.pow(k,1.25);const q=a*.6;r+=(.52-r)*q;gg+=(.51-gg)*q;b+=(.5-b)*q;ht=p[18]*Math.max(0,1-a*3.2);rot+=p[14]*a}
      else if(K==1){p[0]+=a6_W[0]*.4*a*dt;s*=1+p[11]*(1-k*k);al*=Math.min(1,a*6)*k;rot+=p[14]*a}
      else if(K==2){p[3]+=Math.sin(T*13+sd)*1.4*dt;p[5]+=Math.cos(T*11+sd*2)*1.4*dt;s*=1+p[11]*a;al*=Math.min(1,a*9)*Math.min(1,k*2.6);ht=k*k;st=1.45;dir=1;gg*=1-a*.72;b*=k}
      else if(K==3){s*=1+p[11]*a;al*=Math.min(1,k*1.6);ht=k}
      else if(K==4){dir=1;st=3.6;s*=1.5+Math.min(2.5,Math.hypot(p[3],p[4],p[5])*.3);al*=Math.min(1,k*2.5);ht=k;gg*=.45+.55*k;b*=k}
      else if(K==5){p[0]+=Math.sin(T*1.9+sd)*.55*dt;p[2]+=Math.cos(T*1.5+sd*1.7)*.55*dt;al*=Math.min(1,k*5,a*8+.1);rot+=p[14]*a*p[7]}
      else if(K==6){dir=1;st=1.7;al*=Math.min(1,k*2.5)}
      else if(K==7){s*=1+p[11]*(1-k*k);al*=Math.min(1,k*2.2);ht=k*k;gg*=.25+.75*k;b*=k;rot+=p[14]*a}
      else if(K==8){p[0]+=Math.sin(T*3.1+sd)*.7*dt;p[2]+=Math.cos(T*2.7+sd*1.3)*.7*dt;if(p[10]){if(p[10]<0)p[0]+=a6_W[0]*a*dt;al*=Math.min(1,k*3)*(.65+.35*Math.sin(T*27+sd*5));ht=k;gg*=.35+.65*k;b*=k;if(p[3]*p[3]+p[4]*p[4]+p[5]*p[5]>1.5){dir=1;st=2.6;s*=2.4}else s*=1.3}else{p[1]+=Math.sin(T*2.3+sd*3)*.3*dt;al*=Math.min(1,k*3,a*4)*Math.max(0,Math.sin(T*2.6+sd*4))**2;ht=.6;s*=1.5}}
      else{dir=1;st=2.3;al*=k;ht=1;s*=1+a*.5}
      p[0]+=p[3]*dt;p[1]+=p[4]*dt;p[2]+=p[5]*dt;if(p[1]<p[20]+.03&&p[10]>0){p[1]=p[20]+.03;p[4]*=-.35}
      if(dir){const dx=p[3]*Rx+p[4]*Ry+p[5]*Rz,dy=p[3]*Ux+p[4]*Uy+p[5]*Uz;rot=dx*dx+dy*dy>1e-5?Math.atan2(-dx,dy):0}
      const i3=n*3,i4=n*4;P[i3]=p[0];P[i3+1]=p[1];P[i3+2]=p[2];Z[n]=s*2.2;C[i4]=r;C[i4+1]=gg;C[i4+2]=b;C[i4+3]=al;F[i4]=rot;F[i4+1]=p[19];F[i4+2]=st;F[i4+3]=ht;S.l[n++]=p}
    S.l.length=n;S.p.geometry.setDrawRange(0,n);g.position.needsUpdate=g.sz.needsUpdate=g.co.needsUpdate=g.fx.needsUpdate=true}}
const rn=a=>(Math.random()-.5)*2*a;
/* fire: licks that are born wide at the bottom, lean in and thin out as they rise, a few embers that the wind takes, and thin smoke above that the fire lights from below */
function flames(x,y,z,s,n=2){for(let i=0;i<n;i++){if(Math.random()<.45)continue;const a=Math.random()*6.283,q=Math.sqrt(Math.random())*.3*s,ox=Math.cos(a)*q,oz=Math.sin(a)*q,tall=Math.random()<.35,l=(tall?.5:.3)+Math.random()*.3,h=(tall?1.35:.95)*s*(.8+Math.random()*.4);
    a6_e(2,x+ox,y+h*.2,z+oz,-ox*1.5/l+rn(.15),(tall?2:.95)*(.7+Math.random()*.6)*s,-oz*1.5/l+rn(.15),l,h,Math.random()<.5?'#ff7a1c':Math.random()<.6?'#ffa030':'#ffc85a',1,0,tall?-.45:-.25)}
  if(Math.random()<.1*n)a6_e(3,x,y+.4*s,z,0,.3,0,.4,1.7*s,'#ff7418',1,0,.25,0,.1+.16*uni.uNight.value);
  if(Math.random()<.16)a6_e(8,x+rn(.2*s),y+.5*s,z+rn(.2*s),rn(.7),1.8+Math.random()*1.8,rn(.7),1+Math.random()*.9,.05,'#ffb648',1,-.25,0,.9);
  if(!LOWQ&&Math.random()<.075*n)a6_e(0,x+rn(.15*s),y+1.1*s,z+rn(.15*s),rn(.2),(1.2+Math.random()*.6)*Math.sqrt(s),rn(.2),2.4+Math.random()*1.4,.5*s,'#4a4541',0,0,2.4,.45,.34,.55)}
/* a blast: one bright flash, a fast ball of fire that rolls and goes dark, black smoke that climbs out of it, burning bits that fall, and dust thrown out along the ground */
function boom3(x,z,s){a6_e(3,x,.7,z,0,0,0,.1,2.2*s,'#ffdc90',1,0,.5,0,.6);a6_e(3,x,.6,z,0,0,0,.22,1.6*s,'#ffb040',1,0,.8);
  for(let i=0;i<9*s+4;i++){const a=Math.random()*6.283,v=(.6+Math.random()*2.6)*s;a6_e(7,x+rn(.2*s),.4+Math.random()*.4*s,z+rn(.2*s),Math.cos(a)*v,(.8+Math.random()*3)*s,Math.sin(a)*v,.4+Math.random()*.4,.95*s,i%3?'#ff5a12':'#ff9428',1,0,1.3,3.2,1.5)}
  for(let i=0;i<8;i++)a6_e(0,x+rn(.5*s),.5+Math.random()*.5,z+rn(.5*s),rn(1.6),1.6+Math.random()*2.2,rn(1.6),2+Math.random()*1.3,.8*s,i%2?'#2b2624':'#4a423d',0,0,1.9,1.2,1,.8);
  for(let i=0;i<8;i++)a6_e(4,x,.4,z,rn(4.2),3+Math.random()*3.4,rn(4.2),.6+Math.random()*.4,.07,'#ffd880',1,9);
  if(!LOWQ)for(let i=0;i<6;i++){const a=i*1.047+rn(.4),v=(2.2+Math.random()*1.6)*s;a6_e(1,x+Math.cos(a)*.3,.2,z+Math.sin(a)*.3,Math.cos(a)*v,.25,Math.sin(a)*v,.9+Math.random()*.5,.55*s,'#b9a37c',0,0,1.8,3,.34)}
  shake=Math.min(.5,shake+.13*s);lampX.position.set(x,1.6+eY,z);lampX.intensity=40*s}
/* bullets */
/* a6: a tracer is a soft streak that always faces the eye: hot and thin at the head, fading to nothing at the tail */
const trG=new T3.PlaneGeometry(1,1).rotateX(Math.PI/2),trc=new T3.InstancedMesh(trG,new T3.ShaderMaterial({blending:T3.AdditiveBlending,transparent:true,depthWrite:false,side:T3.DoubleSide,vertexShader:'varying vec2 q;void main(){q=vec2(position.x*2.,position.z+.5);vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,position.z*1.5,1.);vec3 ax=normalize((modelViewMatrix*instanceMatrix*vec4(0.,0.,1.,0.)).xyz);c.xyz+=normalize(cross(ax,c.xyz))*position.x*.3;gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 q;void main(){float w=q.x*q.x,h=q.y*q.y*smoothstep(1.,.9,q.y);vec3 k=vec3(1.,.62,.22)*exp(-w*7.)*h*1.1+vec3(1.,.9,.7)*exp(-w*60.)*h*h*3.2;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}),140);trc.frustumCulled=false;trc.renderOrder=6;scn.add(trc);
const shG=new Model();shG.rod([0,0,-.16],[0,0,.1],.07,C.dark,MT);shG.loc(new T3.ConeGeometry(.07,.16,8).rotateX(Math.PI/2),0,0,.18,C.red,MT);const sh3=new T3.InstancedMesh(shG.done(),MAT,60);sh3.frustumCulled=false;scn.add(sh3);
/* markers */
const ringM=(c,o)=>new T3.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4});
const selQ=new T3.Mesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),ringM('#ffd34a',.5)),rgQ=new T3.Mesh(new T3.RingGeometry(.985,1,72).rotateX(-Math.PI/2),ringM('#fff1b8',.95)),rgF=new T3.Mesh(new T3.CircleGeometry(1,72).rotateX(-Math.PI/2),ringM('#ffe27a',.1)),noGo=new T3.Mesh(new T3.PlaneGeometry(17.6,17.6).rotateX(-Math.PI/2).translate(15.5,.035,15.5),ringM('#e2362c',.17));let ghM=null;scn.add(selQ,rgQ,rgF,noGo);
/* camera */
const pitch=()=>lerp(.56,.86,sst(14,46,cam.d))+cam.tilt;
function aim(){cam.d=Math.max(11,Math.min(56,cam.d));const rd=W&&W.road;cam.x=Math.max(rd?6:0,Math.min(rd?27:31,cam.x));cam.y=Math.max(rd?10:0,Math.min(rd?20:31,cam.y));if(rd)cam.d=Math.min(cam.d,38*Math.max(1,2/(VW/VH)));const p=pitch(),a=cam.yaw+Math.PI/4,q=shake;eye.position.set(cam.x+Math.sin(a)*Math.cos(p)*cam.d+rn(q)*.4,Math.sin(p)*cam.d+rn(q)*.4,cam.y+Math.cos(a)*Math.cos(p)*cam.d);eye.lookAt(cam.x,.6+(cam.up||0),cam.y);eye.aspect=VW/VH;eye.updateProjectionMatrix();eye.updateMatrixWorld()}
const ray=new T3.Raycaster(),flat=new T3.Plane(UP,0),nd=(sx,sy)=>new T3.Vector2(sx/VW*2-1,1-sy/VH*2);
const groundAt=(sx,sy,c=eye)=>{ray.setFromCamera(nd(sx,sy),c);const p=V(0,0,0);return ray.ray.intersectPlane(flat,p)?[p.x,p.z]:[99,99]};
const proj=V(0,0,0),toScreen=(x,y,h=0,c=eye)=>{proj.set(x,h,y).project(c);return[(proj.x+1)*VW/2,(1-proj.y)*VH/2,proj.z]};
function pickB(sx,sy){ray.setFromCamera(nd(sx,sy),eye);const h=ray.intersectObjects([...meshes.values()],false)[0];if(!h)return;for(const[id,o]of meshes)if(o===h.object)return W.b.find(b=>b.id==id)}
/* light for the hour */
const cA=new T3.Color(),cB=new T3.Color();
/* colours along the evening: [how far into night, colour] stops, blended in between */
const a1_stops=l=>l.map(([t,c])=>[t,new T3.Color(c)]),a1_ramp=(l,n,o)=>{let i=1;while(i<l.length-1&&n>l[i][0])i++;const a=l[i-1],b=l[i];return o.copy(a[1]).lerp(b[1],Math.max(0,Math.min(1,(n-a[0])/(b[0]-a[0]))))};
const a1_sunC=a1_stops([[0,'#ffe9c8'],[.3,'#ffc98c'],[.45,'#ff9248'],[.62,'#ff5a2a']]),a1_skyC=a1_stops([[0,'#b4d0ff'],[.42,'#9a98d8'],[.62,'#6474dc'],[1,'#4862dc']]),a1_gndC=a1_stops([[0,'#958a5c'],[.42,'#a8704c'],[.62,'#3c3458'],[1,'#161c48']]),
  a1_topC=a1_stops([[0,'#3f86d0'],[.42,'#4a6ab8'],[.62,'#1c2260'],[1,'#080b2a']]),a1_midC=a1_stops([[0,'#cfe2ee'],[.3,'#f2d6a8'],[.45,'#ff9a58'],[.62,'#6a4a88'],[1,'#27306a']]),a1_fogC=a1_stops([[0,'#bcd2e2'],[.3,'#e6cba6'],[.45,'#e89a68'],[.62,'#4a4484'],[1,'#161d44']]);
const a1_L=V(0,1,0),a1_R=V(1,0,0),a1_U=V(0,0,1),a1_P=V(0,0,0);let a1_half=0;
/* the one shadow map follows the camera and is fitted to the zoom: tight and crisp close up, wide enough for the trees far out. It moves in whole dots of the map, so shadow edges do not crawl while the view slides */
function a1_aimSun(dx,dy,dz){const half=Math.round(lerp(16,30,sst(16,54,cam.d))),sc=sun.shadow.camera,tx=2*half/sun.shadow.mapSize.x;if(half!=a1_half){a1_half=half;sc.left=sc.bottom=-half;sc.right=sc.top=half;sc.updateProjectionMatrix();sun.shadow.normalBias=tx*1.7}
  a1_L.set(dx,dy,dz).normalize();a1_R.set(0,1,0).cross(a1_L).normalize();a1_U.crossVectors(a1_L,a1_R);a1_P.set(cam.x,0,cam.y);const u=a1_P.dot(a1_R),v=a1_P.dot(a1_U);a1_P.addScaledVector(a1_R,Math.round(u/tx)*tx-u).addScaledVector(a1_U,Math.round(v/tx)*tx-v);sun.target.position.copy(a1_P);sun.position.copy(a1_P).addScaledVector(a1_L,50)}
/* day: a clear warm sun over cool sky light. Evening: the sun sinks and turns gold, then red, and goes out; a short blue hour; then a moon rises on the other side, blue and bright enough to read by, with fire and lamps as warm pools */
function mood(n,w){uni.uNight.value=n;const sunK=1-sst(.5,.61,n),moonK=sst(.61,.86,n),low=sst(0,.45,n),tw=Math.max(0,1-Math.abs(n-.62)*4.5);
  if(n<.61){a1_ramp(a1_sunC,n,sun.color);sun.intensity=lerp(4.1,3.4,low)*sunK;a1_aimSun(-17,lerp(21,8.5,low)-4.5*sst(.45,.62,n),7);skyU.sd.value.copy(a1_L);skyU.sc.value.copy(sun.color).multiplyScalar(sunK)}
  else{sun.color.set('#7c9eff');sun.intensity=2.1*moonK;a1_aimSun(-7,17,15);skyU.sc.value.setScalar(0)}skyU.md.value.set(-7,17,15).normalize();
  a1_ramp(a1_skyC,n,hemi.color);a1_ramp(a1_gndC,n,hemi.groundColor);hemi.intensity=lerp(.3,.72,sst(.35,.75,n))+tw*.18;
  a1_ramp(a1_topC,n,skyU.top.value);a1_ramp(a1_midC,n,skyU.mid.value);a1_ramp(a1_fogC,n,scn.fog.color);if(w.nest){skyU.mid.value.lerp(cB.set('#6b3b58'),.6);scn.fog.color.lerp(cB,.5)}
  scn.fog.near=cam.d+lerp(12,8,n);scn.fog.far=scn.fog.near+lerp(125,95,n);R3.toneMappingExposure=lerp(1,1.1,low)+.12*sst(.5,.8,n);
  const g=k=>w.b.find(b=>b.k==k&&b.hp>0),f=g('fire'),q=g('hq')||g('nest'),s=g('stall'),fl=.88+Math.sin(T*11)*.07+Math.sin(T*17.3)*.05,on=.12+n*.3;const set=(L,b,y,i)=>{L.visible=true;if(!b){L.intensity=0;return}const m=mid(b);L.position.set(m.x+(b.k=='hq'?2.6:0),y,m.y+(b.k=='hq'?2.6:0));L.intensity=i};lampH.color.set(w.nest?'#b6f03a':'#ffb95a');set(lampF,f,1.7,44*fl*on);set(lampH,q,w.nest?3:2.2,(w.nest?24:9)*(w.nest?Math.max(.4,n):n));set(lampS,s,1.7,12*n);lampX.intensity*=.86}
function bar(x,y,w,p,f){cx.fillStyle='rgba(12,14,26,.85)';cx.beginPath();cx.roundRect(x-w/2-1.5,y-1.5,w+3,7,3.5);cx.fill();cx.fillStyle=f;cx.beginPath();cx.roundRect(x-w/2,y,Math.max(3,w*Math.max(0,p)),4,2);cx.fill()}
const bubI={};const bub=k=>{const u=ico(k);if(!bubI[k]){bubI[k]=new Image();bubI[k].src=u}return bubI[k]};
function clearOv(){cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,VW,VH)}
let fireT=0;
function render(night,dt=.016){const w=W;aim();mood(night,w);syncB();uni.uT.value=T;shake*=.86;clearOv();
  drawFight(w,dt);drawFires(w,dt,night);stepPt(dt);drawMarks(w,night)}
/* parts of render() that the walk uses too. In the walk w.gy(x,y) gives the height of the land */
function drawFight(w,dt,more){if(!more){for(const k in inst)inst[k].count=0;for(const m of rgs)m.visible=false;rgN=0}
  rgH=w.gy||null;if(w.zones)for(const z of w.zones){if(z.k=='fire'){for(let i=0;i<3;i++){const a=Math.random()*6.28,q=Math.sqrt(Math.random())*z.r;flames(z.x+Math.cos(a)*q,.2,z.y+Math.sin(a)*q,.75,2)}}gring(z.x,z.y,z.r,z.k=='fire'?'#ff7a22':z.c2||'#ffd34a',.6)}
  if(w.wx=='snow')for(let i=0;i<3;i++){const q=Math.random();a6_e(5,cam.x+rn(18),7,cam.y+rn(12),-.5-q*.6,-1.3-q*.9,.2,4,.06+q*.07,'#ffffff',0,0,0,0,.85)};if(w.wx=='dust'&&Math.random()<.35){a6_e(1,cam.x+16,.3+Math.random()*2,cam.y+rn(10),-3.6-Math.random()*1.8,.1+rn(.15),rn(.5),5,2.2+Math.random()*1.6,'#d9b878',0,0,1,0,.17);if(Math.random()<.5)a6_e(5,cam.x+16,.1+Math.random()*1.2,cam.y+rn(10),-7,rn(.3),rn(.6),3,.035,'#e2c890',0,0,0,0,.7)};if(w.wx=='ash'&&Math.random()<.6){if(Math.random()<.5)a6_e(8,cam.x+rn(16),.3+Math.random()*4,cam.y+rn(10),-.6,.5,.1,3,.06,'#ff9a3a',1,-.1);else a6_e(5,cam.x+rn(16),5+Math.random()*2,cam.y+rn(10),-.5,-.9,.1,4.5,.05,'#77726c',0,0,0,0,.8)};
  for(const u of w.u){if(u.hide)continue;eY=w.gy?w.gy(u.x,u.y,u):0;if(u.hr)gring(u.x,u.y,.62+(u.sk>=1?Math.sin(T*6)*.06:0),u.sk>=1?'#fff3a0':'#ffc23a',.9);else if(u.boss)gring(u.x,u.y,1.05*Z[u.k].s*.55*(u.sz||1),'#ff3a2a',.8);const d=U[u.k],m=d.m,z=isZ(u.k);u.fa??=Math.atan2(15-u.x,15-u.y);putUnit(u.k,u.x,u.k=='eagle'?1.75-1.35*(u.atk||0)+Math.sin(T*2+u.x)*.15:(d.fly?Math.sin(T*2.4+u.x)*.12:0)+(u.gy=eY)+(u.cw>0||u.wjy>0?wj_climb(u,dt):0),u.y,u.fa,u.k=='drone'?0:m?u.t*5:u.t*(u.k=='runner'?9:u.k=='brood'?14:7.5)+(u.mv?0:T*1.4),m?0:u.mv?1:.12,u.atk||0,u.hit>0?(m?.12:u.boss?.18:.45):0,0,u.sz||1,scn,inst,u);if(m&&u.mv&&!d.fly&&Math.random()<.3)puff(u.x+rn(.4),.1,u.y+rn(.4),0,.5,0,.7,.35,'#b79a6a',0,0,1);if(u.hp<u.max&&!u.park){const p=toScreen(u.x,u.y,(u.gy||0)+(d.fly?3:m?1.9:HL[u.k]?.horse?2.1:u.hr?1.6:1.35)*(z?Z[u.k].s*(u.sz||1):1));if(p[2]<1)bar(p[0],p[1],Math.min(54,u.hr?38:m?34:z?22*Math.min(2,Z[u.k].s):22),u.hp/u.max,u.hr?'#ffd34a':u.team=='h'?'#6ee05a':'#ff5340')}if(u.slow>0&&Math.random()<.12)puff(u.x+rn(.3),.8,u.y+rn(.3),0,.3,0,.6,.16,'#bfeaff');if(u.rage>0&&Math.random()<.3)puff(u.x+rn(.3),.3,u.y+rn(.3),0,1.6,0,.5,.18,'#ff8a3a');if((u.k=='burner'||u.k=='blaze')&&Math.random()<(u.k=='blaze'?.8:.35)*(LOWQ?.5:1))a6_e(2,u.x+rn(.15),eY+(u.k=='blaze'?.35+Math.random()*.95:1.25),u.y+rn(.15),rn(.2),1.1,rn(.2),.4,u.k=='blaze'?.45:.6,'#ff8a2a',1,0,-.3)}
  for(const b of w.b)if(b.k=='tower'&&b.hp>0&&b.l>0){const g=geo('b','tower',b.l);b.ra2=b.ra2??.785;let d=(b.fa??.785)-b.ra2;d=Math.atan2(Math.sin(d),Math.cos(d));b.ra2+=d*.2;putUnit('rifle',b.x+1,g.towerY,b.y+1,b.ra2,0,0,b.fl>0?1:0,0)}
  eY=0;wj_nb=0;for(const f of w.fx){eY=w.gy?w.gy(f.x,f.y,f.u):0;if(f.k=='die'&&f.u&&isZ(f.u.k))wj_body3(w,f);else if(f.k=='die'&&f.u){const q=1-f.a/f.m,d=U[f.u.k];if(!f.sn){f.sn=1;if(d.m)boom3(f.x,f.y,1.3);else for(let i=0;i<7;i++)puff(f.x,.7,f.y,rn(1.6),1+Math.random()*2,rn(1.6),.5,.16,f.z?'#8fc23a':'#c8352c',0,6);if(f.burn)f.fl=1}if(!d.m)putUnit(f.u.k,f.x,eY-Math.max(0,q-.8)*2.4,f.y,f.u.fa||0,0,0,0,q<.08?1:0,0,f.u.sz||1,scn,inst,f.u,Math.max(.001,q));if(f.burn)flames(f.x,.4,f.y,.55,1)}
    if(f.k=='ring'){const q=1-f.a/f.m;gring(f.x,f.y,f.R*(.25+.75*Math.sqrt(q)),f.c,.9*(1-q))}if(f.k=='boom'&&!f.sn&&f.g)for(let i=0;i<16;i++)puff(f.x,.7,f.y,rn(3),2+Math.random()*3,rn(3),.8,.22,'#c6f03a',i%2,6);
    if(!f.sn&&f.k=='boom'){f.sn=1;boom3(f.x,f.y,Math.min(2.4,f.s*.75))}if(!f.sn&&f.k=='burn'){f.sn=1;flames(f.x,.35,f.y,.7,3)}if(!f.sn&&f.k=='heal'){f.sn=1;for(let i=0;i<4;i++)puff(f.x+rn(.3),.4,f.y+rn(.3),0,1.1,0,.7,.16,'#5dffa0')}}
  eY=0;let n=more?trc.count:0,n2=more?sh3.count:0;for(const s of w.shots){const h0=s.z,a=s.a,H=(s.k=='big'||s.k=='acid')?Math.min(5,s.L*.32):s.k=='rocket'?s.L*.12:0,at=v=>[lerp(s.x,s.tx,v),lerp(h0,s.th??.7,v)+Math.sin(v*3.1416)*H+(w.gy?lerp(s.g0??=w.gy(s.x,s.y),w.gy(s.tx,s.ty),v):0),lerp(s.y,s.ty,v)];const p=at(Math.min(1,a));if(!s.sn){s.sn=1;if(s.k!='flame'&&s.k!='acid'){{const mx=s.tx-s.x,mz=s.ty-s.y,mq=1/(Math.hypot(mx,mz)||1),B=s.k=='b';a6_e(9,p[0]+mx*mq*(B?.25:.5),p[1],p[2]+mz*mq*(B?.25:.5),mx*mq*3,.3,mz*mq*3,B?.07:.11,B?1:2.6,'#ffd27a');a6_e(3,...p,0,0,0,.05,B?.4:1,'#fff0c0');if(B){if(!LOWQ&&Math.random()<.4)a6_e(0,...p,mx*mq*.8+rn(.2),.4,mz*mq*.8+rn(.2),.55,.16,'#bdb8b2',0,0,1.8,1.5,.3)}else{for(let i=0;i<5;i++)a6_e(0,...p,mx*mq*(1+Math.random()*2.5)+rn(.7),.5+Math.random()*.5,mz*mq*(1+Math.random()*2.5)+rn(.7),.9,.5,'#8b8580',0,0,1.3,2,.5);shake=Math.min(.4,shake+.05)}}if(lampX.intensity<9){lampX.position.set(...p);lampX.intensity=12}}}
    if(s.k=='flame'){puff(...p,rn(.5),.4+Math.random()*.5,rn(.5),.4,.5+a*.5,Math.random()<.5?'#ff6a18':'#ffb03a',1,0,.6);continue}if(s.k=='acid'){puff(...p,0,0,0,.18,.34,'#b9f03a');continue}
    const p2=at(Math.min(1,a+.03)),dir=V(p2[0]-p[0],p2[1]-p[1],p2[2]-p[2]).normalize();if(!isFinite(dir.x))continue;Qt.setFromUnitVectors(V(0,0,1),dir);if(s.k=='b'){if(n<140){Mx.compose(V(...p),Qt,V(1,1,Math.min(1.7,s.L*.5)));trc.setMatrixAt(n++,Mx)}}else{if(n2<60){Mx.compose(V(...p),Qt,V(1.3,1.3,1.3));sh3.setMatrixAt(n2++,Mx)}puff(...p,rn(.1),.1,rn(.1),.5,.26,s.k=='rocket'?'#d8d2ca':'#7a736c',0,0,1);if(s.k=='rocket')puff(...p,0,0,0,.1,.5,'#ffa63a')}}
  trc.count=n;sh3.count=n2;trc.instanceMatrix.needsUpdate=sh3.instanceMatrix.needsUpdate=true;
  for(const k in inst){const i=inst[k];i.instanceMatrix.needsUpdate=true;i.iA.needsUpdate=true;if(i.iB)i.iB.needsUpdate=true;i.visible=i.count>0}wj_build()}
function drawFires(w,dt,night){fireT+=dt;if(fireT>.03){fireT=0;for(const b of w.b){if(b.hp<=0||b.l<1)continue;const m=mid(b);if(b.k=='fire')flames(m.x,.5,m.y,1.15,3);if(b.k=='workshop'&&Math.random()<.16)puff(b.x+2.2,2.7,b.y+.8,.25,.8,rn(.1),2.6,.5,'#c9c4bd',0,0,1.6);if(b.hp<b.max*.5&&b.s>1){flames(m.x+.3,1,m.y+.3,.55,1);if(Math.random()<.2)puff(m.x,1.4,m.y,rn(.2),1.1,0,1.8,.6,'#2d2828',0,0,1.4)}if(b.k=='nest'&&Math.random()<.12)puff(m.x+rn(1),1.2,m.y+rn(1),rn(.2),.6,rn(.2),1.6,.14,'#b6f03a')}
    if(night>.4&&Math.random()<.25&&!w.nest)puff(cam.x+rn(12),.3+Math.random()*1.6,cam.y+rn(12),rn(.3),rn(.2),rn(.3),2.2,.07,'#ffe68a')}}
function drawMarks(w,night){const S=mode=='home'?sel:null;selQ.visible=!!S||!!ghost;rgQ.visible=rgF.visible=false;noGo.visible=mode=='raid'&&!w.nest&&!w.road;const G=ghost||S;if(G){const s=SIZE[G.k],ok=!ghost||free(w,G.k,G.x,G.y);selQ.scale.set(s+.3,1,s+.3);selQ.position.set(G.x+s/2,.04,G.y+s/2);selQ.material.color.set(ghost?(ok?'#5dff7a':'#ff4a3a'):'#ffd34a');const R=B[G.k].r;if(R){rgQ.visible=rgF.visible=true;for(const q of[rgQ,rgF]){q.scale.set(R,1,R);q.position.set(G.x+s/2,.05,G.y+s/2)}}}
  if(ghM&&(!ghost||ghM.k!=ghost.k)){scn.remove(ghM);ghM=null}if(ghost){if(!ghM){ghM=new T3.Mesh(geo('b',ghost.k,ghost.from?.l||1),GHOST);ghM.k=ghost.k;scn.add(ghM)}ghM.position.set(ghost.x,.08+Math.sin(T*5)*.05,ghost.y)}
  envSet(scn,lerp(.36,.12,night));draw3(scn,eye);
  for(const b of w.b){const m=mid(b);if(b.hp>0&&b.hp<b.max&&(b.s>1||b.sh>0||b==sel)&&!b.up){const p=toScreen(m.x,m.y,b.k=='hq'?5:b.k=='post'?3.4:b.s==1?1.5:2.6);bar(p[0],p[1],b.s==1?18:36,b.hp/b.max,b.hp>b.max*.5?'#6ee05a':'#ffb02e')}
    if(b.up>0){const p=toScreen(m.x,m.y,b.k=='hq'?5:2.8);bar(p[0],p[1],46,1-b.up/b.upT,'#ffd34a')}
    if(mode=='home'&&b.bank>=40&&b.hp>0&&!b.up&&B[b.k].out&&b.k!='house'){const p=toScreen(m.x,m.y,2.9),y=p[1]+Math.sin(T*3+b.x)*2.5,k={coins:'coin',food:'food',scrap:'scrap',ammo:'ammo'}[B[b.k].out];const q=cx.createLinearGradient(0,y-17,0,y+17);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#f3d995');cx.fillStyle='rgba(20,12,30,.45)';cx.beginPath();cx.arc(p[0],y+2.5,18,0,7);cx.fill();cx.fillStyle=q;cx.beginPath();cx.moveTo(p[0]-6,y+13);cx.lineTo(p[0]+6,y+13);cx.lineTo(p[0],y+24);cx.fill();cx.beginPath();cx.arc(p[0],y,17,0,7);cx.fill();const im=bub(k);if(im.complete)cx.drawImage(im,p[0]-15,y-15.5,30,30)}}
  if(mode=='home'&&gbOf()?.hp>0){const m=mid(gbOf()),p=toScreen(m.x,m.y,3.4),y=p[1]+Math.sin(T*3.4)*4,im=bub('gift');cx.fillStyle='rgba(20,12,30,.45)';cx.beginPath();cx.arc(p[0],y+3,22,0,7);cx.fill();cx.fillStyle='#ffd34a';cx.beginPath();cx.moveTo(p[0]-7,y+17);cx.lineTo(p[0]+7,y+17);cx.lineTo(p[0],y+29);cx.fill();cx.beginPath();cx.arc(p[0],y,21,0,7);cx.fill();cx.fillStyle='#fff8e2';cx.beginPath();cx.arc(p[0],y,17.5,0,7);cx.fill();if(im.complete)cx.drawImage(im,p[0]-18,y-19,36,36)}
  cx.textAlign='center';for(const u of w.u)if(u.own&&u.hr){const p=toScreen(u.x,u.y,HL[u.k]?.horse?2.5:2);tag(tr(u.own),p[0],p[1],12,'#fff','#1f6f9a')}for(const f of w.fx)if(f.k=='txt'){const p=toScreen(f.x,f.y,1.6);cx.globalAlpha=Math.min(1,f.a*2);cx.font=`20px ${FD()},sans-serif`;cx.lineWidth=4.5;cx.strokeStyle='#1c1230';cx.lineJoin='round';const y=p[1]-(1.1-f.a)*30;const ft=tr(f.t);cx.strokeText(ft,p[0],y);cx.fillStyle=f.c;cx.fillText(ft,p[0],y);cx.globalAlpha=1}}
/* every picture in the interface is a render of the same models */
const PRS=LOWQ?192:256;const PR=new T3.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});PR.setSize(PRS,PRS,false);PR.toneMapping=T3.ACESFilmicToneMapping;PR.toneMappingExposure=1.25;
const ps=new T3.Scene(),pc=new T3.PerspectiveCamera(24,1,.1,100);{const a=new T3.DirectionalLight('#fff3d8',3.4),b=new T3.DirectionalLight('#7fb4ff',1.5);a.position.set(-3,5,5);b.position.set(5,2,-3);ps.add(a,b,new T3.HemisphereLight('#e8f2ff','#8a6a55',1.15));ps.environment=skyLight(PR,[-3,5,5])}
const PM=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,envMapIntensity:.6})),picC={};PM.defines={...PM.defines,KBC:1};
/* kind 'h' is a portrait: the same person, framed from the chest up */
/* where a real picture exists (heroes, zombies, guns, items, the three castles) it is used instead of the render. '#ph' marks a full photograph, which fills its frame */
const ARTP={h:'ph_',z:'pz_',g:'g_',i:'it_',c:'pc_'},art=(kind,k)=>{const a=ASSET[ARTP[kind]+k];return a?(kind=='g'||kind=='i'?a:a+'#ph'):null};
function pic(kind,k,l=1){const ap=art(kind,k);if(ap)return ap;const id=kind+k+l,H=kind=='h';if(picC[id])return picC[id];if(H)kind='f';const kn=kind=='f'&&!H&&!HL[k]?.horse,cut=H?(HL[k]?.horse?1.3:.7):kn?.62:-9,g=geo(kind,k,l),o=new T3.Mesh(g,PM);o.rotation.y=kind=='g'?Math.PI/2-.25:H?.38:HL[k]?.horse?.75:kind=='f'||kind=='z'?.5:kind=='v'?.75:kind=='b'?Math.PI/4*0+.0:0;ps.add(o);o.updateMatrixWorld();const n=uni.uNight.value;uni.uNight.value=.75;
  if(PR.domElement.width!=PRS)PR.setSize(PRS,PRS,false);const P=g.attributes.position,dir=(kind=='b'?V(1,.85,1):kind=='g'?V(0,.12,1):kind=='f'||kind=='z'?V(0,.22,1):V(.15,.5,1)).normalize();pc.position.copy(dir);pc.lookAt(0,0,0);pc.updateMatrixWorld();const inv=pc.matrixWorld.clone().invert(),v=V(0,0,0);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<P.count;i+=H?1:2){if(P.getY(i)<cut||H&&(P.getX(i)>.42||P.getX(i)<-.42||P.getZ(i)>.5))continue;v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv);['x','y','z'].forEach((q,j)=>{a[j]=Math.min(a[j],v[q]);b[j]=Math.max(b[j],v[q])})}
  const c=V((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),R=Math.max(b[0]-a[0],b[1]-a[1])/2*1.07,D=R/Math.tan(.2094)+(b[2]-a[2])/2;c.applyMatrix4(pc.matrixWorld);pc.position.copy(c).addScaledVector(dir,D);pc.far=D*4;pc.near=D*.05;pc.updateProjectionMatrix();pc.updateMatrixWorld();PR.render(ps,pc);ps.remove(o);uni.uNight.value=n;/* people are shown from the knees up, fading out below */if(kn){const w=PR.domElement.width,c2=document.createElement('canvas');c2.width=c2.height=w;const g=c2.getContext('2d'),f=g.createLinearGradient(0,w*.8,0,w*.97);g.drawImage(PR.domElement,0,0,w,w);f.addColorStop(0,'#000');f.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=f;g.fillRect(0,0,w,w);return picC[id]=c2.toDataURL()}return picC[id]=PR.domElement.toDataURL()}
const ico=k=>k=='hero'?pic('h','kawan'):k=='castle'?pic('b','castle',1):k=='people'?pic('f','none'):k=='home'?pic('b','hq',3):k=='shop'?pic('b','stall',2):k=='army'?pic('v','tank'):pic('i',k);
const SV={mic:'<rect x="8" y="1" width="8" height="13" rx="4" fill="#fff"/><path d="M4 11a8 8 0 0 0 16 0M12 19v4M8 23h8" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>',micoff:'<rect x="8" y="1" width="8" height="13" rx="4" fill="#fff" fill-opacity=".6"/><path d="M4 11a8 8 0 0 0 16 0M12 19v4" stroke="#fff" stroke-opacity=".6" stroke-width="2.500" fill="none"/><path d="M3 3l18 18" stroke="#ff6a55" stroke-width="3.500" stroke-linecap="round"/>',hang:'<path d="M2 14c5-6 15-6 20 0l-3 4-5-2v-3h-4v3l-5 2z" fill="#fff"/>',set:'<path d="M10 1h4l.6 3 2.600 1.100 2.500-1.700 2.900 2.900-1.700 2.500L22 11.400l1 .1v3l-3 .6-1.100 2.600 1.700 2.500-2.900 2.900-2.500-1.700-1.200.6-.6 2h-4l-.6-3-2.600-1.100-2.500 1.700-2.900-2.900 1.700-2.500L1.400 14.500v-4l3-.6 1.100-2.600-1.700-2.500 2.900-2.900 2.500 1.700z" fill="#fff" transform="scale(.94) translate(.7 .7)"/><circle cx="12" cy="12.500" r="4" fill="#17505f"/>',up:'<path d="M12 2l10 11h-6v9H8v-9H2z" fill="#fff"/>',ok:'<path d="M3 13l6 6L21 5" stroke="#fff" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',x:'<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>',sound:'<path d="M2 8h5l7-6v20l-7-6H2z" fill="#fff"/><path d="M17 8q3 4 0 8M20 5q5 7 0 14" stroke="#ffc94a" stroke-width="2.600" fill="none" stroke-linecap="round"/>',mute:'<path d="M2 8h5l7-6v20l-7-6H2z" fill="#fff" fill-opacity=".6"/><path d="M17 9l6 6M23 9l-6 6" stroke="#ff8a78" stroke-width="2.800" stroke-linecap="round"/>',turn:'<path d="M20 12a8 8 0 1 1-2.600-5.900" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M21 1v8h-8z" fill="#ffc94a"/>'};
const I=(k,c='')=>SV[k]?`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${SV[k]}</svg>`:`<img class="i ${c}" alt="" src="${ico(k)}">`;
