/* ---------- walking: what grows and lies on the land: trees, rocks, bushes, grass ----------
   Trees, rocks and bushes stand where the plan says (wb_nodes in wr_gather.js). c.nodes lists the ones of a piece of land that really stand there: the plan's entry and y: height, gone: 1 when somebody took it away.
   They are not drawn piece by piece: each kind has one crowd for the whole view, filled again when you have walked a few steps. Close trees are full models, further ones have fewer leaves,
   and from there to the horizon a tree is one flat picture of itself that turns to you */
/* ---- the pictures: twigs with leaves, bark, cut wood. Painted once, when the first walk begins ---- */
const WB_S=LOWQ?256:512,WB_OAK=0,WB_PINE=1,WB_POP=2,WB_OLI=3,WB_BUSH=4,WB_GRASS=5,WB_BOAK=6,WB_BPINE=7,WB_BPALE=8,WB_BDEAD=9,WB_CUT=10,WB_LN=11,WB_BARK=[WB_BOAK,WB_BPINE,WB_BPALE,WB_BOAK,WB_BDEAD];
const WB_GR=LOWQ?9:19,WB_GC=LOWQ?.95:.72,wb_uni={uWB:{value:null},uWI:{value:null},uWP:{value:new T3.Vector4(0,0,0,WB_GR)},uWF:{value:600}};
function wb_leaf(g,x,y,a,l,w,col,lobe,rib){g.save();g.translate(x,y);g.rotate(a);const n=lobe?20:9,e=t=>Math.sin(Math.PI*Math.pow(t,.72))*w*(lobe?1+.3*Math.cos(t*6.283*lobe):1);g.beginPath();g.moveTo(0,0);for(let i=1;i<=n;i++)g.lineTo(l*i/n,e(i/n));for(let i=n-1;i>=0;i--)g.lineTo(l*i/n,-e(i/n));g.closePath();g.fillStyle=col;g.fill();
  /* one half catches the light */
  g.beginPath();g.moveTo(0,0);for(let i=1;i<=n;i++)g.lineTo(l*i/n,-e(i/n));g.closePath();g.fillStyle='rgba(255,255,220,.13)';g.fill();if(rib){g.strokeStyle=rib;g.lineWidth=Math.max(.8,w*.1);g.beginPath();g.moveTo(0,0);g.lineTo(l*.92,0);g.stroke()}g.restore()}
/* a branch end: a stem from the bottom middle, side twigs, and what grows on them (f draws at a place with a direction) */
function wb_spray(g,r,o,f){const pts=[],line=(x,y,a,l,n,w,curl)=>{for(let i=0;i<n;i++){const X=x+Math.cos(a)*l/n,Y=y+Math.sin(a)*l/n;g.strokeStyle=o.stem;g.lineWidth=w*(1-i/n*.7);g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();x=X;y=Y;a+=curl+(r()-.5)*.16;pts.push([x,y,a,i/n])}return[x,y]};
  const st=[];{let x=256,y=506,a=-1.57+(r()-.5)*.2;for(let i=0;i<8;i++){const p0=pts.length;const q=line(x,y,a,o.len/8,2,o.w*(1-i/11),0);x=q[0];y=q[1];a=pts[pts.length-1][2]*.9-.157+(r()-.5)*.12;st.push([x,y,a,i/7])}}
  for(const[x,y,a,t]of st)for(const s of[-1,1])if(r()<o.fill)line(x,y,a+s*(o.ang+r()*.35),o.side*(1-t*.55)*(.7+r()*.5),o.n,o.w*.5,-s*o.curl);
  /* the back leaves first and darker, then the bright ones */
  for(let k=0;k<o.lay;k++)for(const p of pts.slice().sort(()=>r()-.5))f(p,k/Math.max(1,o.lay-1),r)}
const wb_hsl=(h,s,l)=>`hsl(${h} ${s}% ${l}%)`;
/* bark: long cracks that wind upward and meet themselves at the edges, so it can be repeated */
function wb_bark(g,r,o){g.fillStyle=o.base;g.fillRect(0,0,512,512);const crack=(x0,w,col,am,off=0)=>{const k1=1+(r()*2|0),k2=3+(r()*3|0),f1=r()*6.3,f2=r()*6.3,y0=r()*512,len=o.long*(.5+r()*.8);for(const dx of[-512,0,512])for(const dy of[-512,0]){g.beginPath();for(let i=0;i<=24;i++){const y=y0+len*i/24,x=x0+dx+Math.sin(y/512*6.283*k1+f1)*am+Math.sin(y/512*6.283*k2+f2)*am*.4+off;i?g.lineTo(x,y+dy):g.moveTo(x,y+dy)}g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke()}};
  for(let i=0;i<o.n*2;i++)crack(r()*512,6+r()*22,r()<.5?o.lite:o.mid,8);for(let i=0;i<o.n;i++){const x=r()*512,w=o.w*(.4+r());crack(x,w*1.7,o.mid,o.am);crack(x,w,o.dark,o.am)}for(let i=0;i<o.n*2;i++)crack(r()*512,1+r()*2,r()<.6?o.dark:o.lite,o.am);
  /* short cracks across, and flakes */
  for(let i=0;i<o.cross;i++){const x=r()*512,y=r()*512,l=8+r()*o.cl;for(const dx of[-512,0,512]){g.strokeStyle=o.dark;g.lineWidth=1.5+r()*o.cw;g.beginPath();g.moveTo(x+dx,y);g.quadraticCurveTo(x+dx+l/2,y+(r()-.5)*14,x+dx+l,y+(r()-.5)*8);g.stroke()}}}
function wb_paint(l){const c=document.createElement('canvas');c.width=c.height=WB_S;const g=c.getContext('2d',{willReadFrequently:true}),r=rng(l*733+19);g.scale(WB_S/512,WB_S/512);
  const broad=(o,L,W,lobe,hue,rib)=>wb_spray(g,r,o,([x,y,a],k,r)=>{for(const s of[-1,1])if(r()<o.dens){const q=.7+r()*.55;wb_leaf(g,x+(r()-.5)*o.sc,y+(r()-.5)*o.sc,a+s*(.5+r()*.9),L*q,W*q*(.65+r()*.45),wb_hsl(hue[0]+(r()-.5)*hue[1],hue[2]+r()*12,hue[3]+k*hue[4]+(r()-.5)*9),lobe,k?rib:0)}});
  if(l==WB_OAK)broad({stem:'#5b4a38',len:400,w:9,side:190,n:5,ang:.75,curl:.09,fill:.95,lay:2,dens:.86,sc:26},56,15,3.5,[88,24,34,17,19],'rgba(214,220,150,.5)');
  if(l==WB_POP)broad({stem:'#7a6a50',len:420,w:7,side:170,n:4,ang:.6,curl:.05,fill:.9,lay:2,dens:.8,sc:34},46,21,0,[78,22,40,23,20],'rgba(232,236,170,.5)');
  if(l==WB_OLI)broad({stem:'#75695a',len:420,w:7,side:185,n:7,ang:.55,curl:.04,fill:.95,lay:2,dens:.95,sc:16},58,7,0,[86,20,15,28,21],'rgba(226,230,200,.45)');
  if(l==WB_BUSH)broad({stem:'#6b5540',len:380,w:7,side:200,n:6,ang:.8,curl:.1,fill:1,lay:2,dens:.92,sc:26},30,10,0,[76,34,28,20,22],0);
  if(l==WB_PINE)wb_spray(g,r,{stem:'#6d5238',len:410,w:8,side:200,n:6,ang:.62,curl:.07,fill:1,lay:2},([x,y,a],k,r)=>{for(let i=0;i<13;i++){const q=a+(r()-.5)*2.1,L=34+r()*34;g.strokeStyle=wb_hsl(80+r()*22,30+r()*14,13+k*13+r()*9);g.lineWidth=2.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(q)*L*.55,y+Math.sin(q)*L*.55,x+Math.cos(q-.12)*L,y+Math.sin(q-.12)*L);g.stroke()}});
  if(l==WB_GRASS){for(let i=0;i<64;i++){const k=i/64,x=256+(r()-.5)*400*(1-k*.25),h=(190+r()*300)*(1-Math.abs(x-256)/900),b=(r()-.5)*150+(x-256)*.25,w=5+r()*6,dry=r()<.34,l0=17+k*12,gd=g.createLinearGradient(0,510,0,510-h);gd.addColorStop(0,wb_hsl(78,32,l0));gd.addColorStop(.55,dry?wb_hsl(52,36,l0+20):wb_hsl(80,36,l0+15));gd.addColorStop(1,dry?wb_hsl(46,44,l0+34):wb_hsl(70,38,l0+27));
      g.fillStyle=gd;g.beginPath();g.moveTo(x-w/2,512);g.quadraticCurveTo(x-w*.45+b*.25,512-h*.6,x+b,512-h);g.quadraticCurveTo(x+w*.55+b*.25,512-h*.6,x+w/2,512);g.fill();if(dry&&i%3==0){g.save();g.translate(x+b,512-h);g.rotate(b/200);for(let j=0;j<7;j++){g.fillStyle=wb_hsl(44,42,54+r()*12);g.beginPath();g.ellipse((j%2?3:-3),j*7-10,2.6,6,j%2?.4:-.4,0,7);g.fill()}g.restore()}}}
  if(l==WB_BOAK)wb_bark(g,r,{base:'#85735f',lite:'#a8967f',mid:'#6b5a49',dark:'#3a2f25',n:26,w:10,am:26,long:210,cross:110,cl:16,cw:2});
  if(l==WB_BPINE)wb_bark(g,r,{base:'#8a6248',lite:'#ab8263',mid:'#6a4632',dark:'#2f1d14',n:24,w:11,am:20,long:260,cross:190,cl:60,cw:5});
  if(l==WB_BPALE)wb_bark(g,r,{base:'#a59c88',lite:'#bfb7a2',mid:'#8b826f',dark:'#4b4439',n:13,w:5,am:16,long:150,cross:46,cl:20,cw:6});
  if(l==WB_BDEAD)wb_bark(g,r,{base:'#857b6f',lite:'#a59b8d',mid:'#665d52',dark:'#352e27',n:30,w:4,am:6,long:520,cross:26,cl:26,cw:3});
  if(l==WB_CUT){g.fillStyle='#4a3a2a';g.fillRect(0,0,512,512);for(let i=0;i<30;i++){const q=236*(1-i/30);g.beginPath();for(let k=0;k<=40;k++){const a=k/40*6.283,w=q*(1+.035*Math.sin(a*3+1)+.02*Math.sin(a*7));k?g.lineTo(256+Math.cos(a)*w,256+Math.sin(a)*w):g.moveTo(256+w,256)}g.fillStyle=i%2?'#c79a62':'#e0bb84';g.fill()}for(let i=0;i<9;i++){const a=r()*6.283;g.strokeStyle='rgba(70,45,25,.7)';g.lineWidth=2;g.beginPath();g.moveTo(256+Math.cos(a)*30,256+Math.sin(a)*30);g.lineTo(256+Math.cos(a)*(90+r()*130),256+Math.sin(a)*(90+r()*130));g.stroke()}}
  /* the first row of the texture is the bottom of the picture. Empty dots take the middle colour, so no dark rim shows far away. On bark the last number is the height */
  const s=g.getImageData(0,0,WB_S,WB_S).data,d=new Uint8Array(s.length);let R=0,G=0,B=0,n=0;for(let i=0;i<s.length;i+=4)if(s[i+3]>200){R+=s[i];G+=s[i+1];B+=s[i+2];n++}R/=n||1;G/=n||1;B/=n||1;
  for(let y=0;y<WB_S;y++)for(let x=0;x<WB_S;x++){const a=((WB_S-1-y)*WB_S+x)*4,b=(y*WB_S+x)*4;if(l>=WB_BOAK){const q=.9+.2*a4_hs(x,y,l);for(let k=0;k<3;k++)d[b+k]=Math.min(255,s[a+k]*q);d[b+3]=Math.min(255,(s[a]*.3+s[a+1]*.6+s[a+2]*.1)*1.25*q)}else if(s[a+3]<10){d[b]=R;d[b+1]=G;d[b+2]=B;d[b+3]=0}else for(let k=0;k<4;k++)d[b+k]=s[a+k]}
  return d}
const wb_arr=(d,S,n)=>{const t=new T3.DataArrayTexture(d,S,S,n);t.format=T3.RGBAFormat;t.type=T3.UnsignedByteType;t.wrapS=t.wrapT=T3.RepeatWrapping;t.minFilter=T3.LinearMipmapLinearFilter;t.magFilter=T3.LinearFilter;t.generateMipmaps=true;t.anisotropy=LOWQ?1:4;t.colorSpace=T3.SRGBColorSpace;t.needsUpdate=true;return t};
/* ---- the material: the game's own one, with more surfaces. mt: 30 leaves, 31 bark, 32 cut wood, 33 rock, 34 dark ore, 35 the flat far tree, 36 grass. wt: place on the picture, which picture, how much it moves in the wind ---- */
const WB_VH=`attribute vec4 wt;attribute float iL;varying vec4 vW;uniform vec4 uWP;uniform float uWF;
#ifndef RIG
uniform float uT;
#endif
`,WB_VT=`vW=wt;
#ifdef USE_INSTANCING
{vec3 o=instanceMatrix[3].xyz;mat3 im=mat3(instanceMatrix);float q=dot(im[0],im[0]);
if(mt>34.5&&mt<35.5){vec2 f=normalize(cameraPosition.xz-o.xz);float e=smoothstep(uWF,uWF*.86,distance(o.xz,uWP.xz));transformed=vec3(f.y*position.x,position.y,-f.x*position.x)*e;vW.z=iL;}
else if(wt.w>0.){float ph=o.x*.31+o.z*.23,g=.55+.45*sin(uT*.37+ph*.2);vec3 d=vec3(sin(uT*1.25+ph)+.35*sin(uT*2.9+ph*1.7+position.y*3.),0.,.6*sin(uT*1.05+ph*1.3))*wt.w*g;
if(mt>29.5)d+=vec3(sin(uT*5.3+position.x*11.+ph),.5*sin(uT*6.1+position.z*9.),cos(uT*4.7+position.y*8.))*.14*wt.w*g;
if(mt>35.5){vec2 a=o.xz-uWP.xz;float l=length(a);transformed*=smoothstep(uWP.w,uWP.w*.72,l);float n=wt.w*smoothstep(.95,.15,l)*(1.-smoothstep(.3,.9,abs(o.y-uWP.y)));d.xz+=a/(l+.01)*n*1.6;d.y-=n*.9;}
transformed+=transpose(im)*d/q;}}
#endif
#include <project_vertex>`;
function wb_fix(m){const f=m.onBeforeCompile,dep=m.isMeshDepthMaterial;m.onBeforeCompile=s=>{f?.(s);Object.assign(s.uniforms,wb_uni);if(dep){s.uniforms.uT=uni.uT;s.vertexShader='attribute float mt;varying float vMt;'+WB_VH+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mt;').replace('#include <project_vertex>',WB_VT);
      s.fragmentShader='precision highp sampler2DArray;varying float vMt;varying vec4 vW;uniform sampler2DArray uWB;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','if((vMt<30.5||vMt>35.5)&&texture(uWB,vW.xyz).a<.4)discard;');return}
    /* 30 to 36 mean plants here, not the soil and steel of gfx.js */const wzl='vLy=wzPick(M,color.rgb,normal);if(M>=30)vMt=wzB[M-30];';if(!s.vertexShader.includes(wzl))console.error('plants: the shader of gfx.js has changed');
    s.vertexShader=WB_VH+s.vertexShader.replace(wzl,'vLy=-1.;').replace('#include <project_vertex>',WB_VT).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
#ifdef USE_INSTANCING
if(mt>34.5&&mt<35.5){vec2 f=normalize(cameraPosition.xz-instanceMatrix[3].xz);objectNormal=normalize(vec3(f.y,0.,-f.x)*position.x*1.5+vec3(f.x,0.,f.y)*.75+vec3(0.,position.y*1.1-.1,0.));}
#endif`);
    s.fragmentShader='precision highp sampler2DArray;varying vec4 vW;uniform sampler2DArray uWB,uWI;\n'+s.fragmentShader.replace('#include <alphamap_fragment>',`
if(M==30||M==36||M==35){vec2 u=vW.xy*${WB_S}.;vec2 ux=dFdx(u),uy=dFdy(u);float lo=max(0.,.5*log2(max(dot(ux,ux),dot(uy,uy))));vec4 t=M==35?texture(uWI,vW.xyz):texture(uWB,vW.xyz);t.a*=1.+lo*.27;
/* nothing right in front of the eye */float near=M==36?.25:.62;if(t.a<.45||M!=35&&length(vViewPosition)<near)discard;diffuseColor.rgb*=t.rgb;sR=.96;sMt=0.;}
else if(M==31||M==32){vec4 t=texture(uWB,vW.xyz);float n=ns(vP.xz*2.3+vP.y*3.1);diffuseColor.rgb*=t.rgb*(.8+.4*n);if(M==31){float ms=smoothstep(.62,.85,ns(vP.xy*5.+vP.z*4.)*.6+ns(vP.zy*17.)*.4)*smoothstep(1.,.1,vP.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.17,.06)*(.6+t.a),ms*.55);}sR=.93;sMt=0.;}
else if(M==33||M==34){vec3 w=pow(abs(vNo),vec3(5.));w/=w.x+w.y+w.z;
#ifdef A2LO
vec3 t=texture(uTA,vec3(q/.85,9.)).rgb;float n1=ns(vP.xz*3.+vP.y*4.),n3=.5;
#else
vec3 t=texture(uTA,vec3(vP.zy/.85,9.)).rgb*w.x+texture(uTA,vec3(vP.xz/.85,9.)).rgb*w.y+texture(uTA,vec3(vP.xy/.85,9.)).rgb*w.z;float fi=texture(uTA,vec3(vP.zy/.23+.3,9.)).g*w.x+texture(uTA,vec3(vP.xz/.23+.3,9.)).g*w.y+texture(uTA,vec3(vP.xy/.23+.3,9.)).g*w.z;t*=.45+1.05*fi;t*=mix(1.,.6+.8*ns(vP.xy*57.+vP.zz*41.)*(.6+.8*ns(vP.zy*23.+vP.xx*19.)),smoothstep(.02,.004,fw));float n1=ns(vP.xz*3.+vP.y*4.),n3=ns(vP.xy*13.+vP.z*11.);
#endif
diffuseColor.rgb*=t*1.9*(.82+.36*n1);sR=.92;sMt=0.;
if(M==33){float li=smoothstep(.6,.72,ns(vP.xz*7.+vP.y*6.+4.)*.65+n3*.35)*smoothstep(-.2,.5,vNo.y);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.42,.4,.3),vec3(.4,.3,.1),step(.55,n1)),li*.6);float mo=smoothstep(.5,.75,n1*.6+n3*.25+(.35-vP.y)*.7)*smoothstep(.1,.6,vNo.y+.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.15,.05),mo*.6);}
else{float ve=abs(ns(vP.xy*4.3+vP.z*3.7)-.5),v2=abs(ns(vP.zy*7.1+vP.x*5.)-.5),k=smoothstep(.075,.02,min(ve,v2*1.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.17,.06)*(.6+.8*n3),k*.9);float me=smoothstep(.72,.8,ns(vP.xz*19.+vP.y*23.))*k;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.52,.34),me);sMt=max(k*.35,me*.9);sR=mix(.8,.34,me);}
tl=9.;tq=q/.85;tk=LOW_TK;}`.replace('LOW_TK','.7')+'\n#include <alphamap_fragment>')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(M==30||M==36||M==35)normal=normalize(vNormal);')
      .replace('#include <clearcoat_normal_fragment_begin>',`if(M==31||M==32){vec2 e0=dFdx(vW.xy),e1=dFdy(vW.xy);float h=texture(uWB,vW.xyz).a,hx=texture(uWB,vec3(vW.xy+e0,vW.z)).a-h,hy=texture(uWB,vec3(vW.xy+e1,vW.z)).a-h;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(hx*r1+hy*r2)*(M==32?.004:.03);normal=normalize(abs(de)*normal-gr);}
#include <clearcoat_normal_fragment_begin>`)
      /* the sun shines through leaves */
      .replace('#include <aomap_fragment>',`
#if NUM_DIR_LIGHTS>0
if(M==30||M==36||M==35){vec3 L=directionalLights[0].direction;float b=max(0.,dot(normalize(vViewPosition),-L));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.1,.5)*directionalLights[0].color*(.035+.16*b*b*b)*(1.-.7*uNight);}
#endif
#include <aomap_fragment>`)};
  m.customProgramCacheKey=()=>'wb'+m.type;return m}
const wb_M=wb_fix(patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:T3.DoubleSide}))),wb_D=wb_fix(new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking,side:T3.DoubleSide}));
/* ---- building models ---- */
class wb_Geo{constructor(){this.P=[];this.N=[];this.C=[];this.T=[];this.W=[];this.I=[];this.c=0}
  v(p,n,k,mt,u,v,l,s){this.P.push(p.x,p.y,p.z);this.N.push(n.x,n.y,n.z);if(k.r!=null)this.C.push(k.r,k.g,k.b);else this.C.push(k,k,k);this.T.push(mt);this.W.push(u,v,l,s);return this.c++}
  /* a bent branch through points, thinner to the end. ur: how often the bark goes round, foot: the roots spread */
  tube(pt,rad,seg,l,ur,sw0,sw1,foot=0){const n=pt.length,F=[];let ref=V(1,0,.2).normalize(),len=0;for(let i=0;i<n;i++){const d=pt[Math.min(n-1,i+1)].clone().sub(pt[Math.max(0,i-1)]).normalize(),s=ref.clone().addScaledVector(d,-ref.dot(d)).normalize(),t=d.clone().cross(s);ref=s;if(i)len+=pt[i].distanceTo(pt[i-1]);const row=[],sw=sw0+(sw1-sw0)*i/(n-1);
      for(let k=0;k<=seg;k++){const a=k/seg*6.283185,e=foot*Math.max(0,1-pt[i].y/.3)**2,R=rad[i]*(1+e*(1.1+.75*Math.cos(a*5+1))),N=s.clone().multiplyScalar(Math.cos(a)).addScaledVector(t,Math.sin(a));row.push(this.v(pt[i].clone().addScaledVector(N,R),N,.62+.38*Math.min(1,Math.max(0,pt[i].y)/.35),31,k/seg*ur,len/(6.283*rad[0])*ur*.9,l,sw))}F.push(row)}
    for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=F[i][k],b=F[i][k+1],c=F[i+1][k],d=F[i+1][k+1];this.I.push(a,b,c,b,d,c)}}
  /* a twig with leaves: p is where it grows from, up where it points */
  card(p,up,rt,w,h,l,C0,R0,sw,mt=30,shade=1){const m=p.clone().addScaledVector(up,h*.5),e=q=>{const o=q.clone().sub(C0),t=Math.min(1.15,o.length()/R0),n=o.normalize().multiplyScalar(.9);n.y+=.4;return[n.normalize(),(.4+.62*t*t)*(.78+.22*Math.max(0,Math.min(1,.5+(q.y-C0.y)/R0)))*shade]};
    const ix=[];for(const[a,b]of[[-1,0],[1,0],[1,1],[-1,1]]){const q=p.clone().addScaledVector(rt,a*w/2).addScaledVector(up,b*h),[n,k]=e(q.clone().lerp(m,.25));ix.push(this.v(q,n,k,mt,(a+1)/2,b,l,sw*(.7+b*.5)))}this.I.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[3])}
  done(){const g=new T3.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,s));f('position',this.P,3);f('normal',this.N,3);f('color',this.C,3);f('mt',this.T,1);f('wt',this.W,4);g.setIndex(this.I);g.computeBoundingSphere();return g}}
/* a tree of one kind. hi 1: for close up, 0: the same tree with a third of the leaves, each bigger. The random numbers are the same for both, so the shape does not change when you come near */
function wb_tree(sp,sd,hi){const g=new wb_Geo(),r=rng(sd*97+sp*13+5),R=(a,b)=>a+(b-a)*r(),bk=WB_BARK[sp],tips=[],UPV=V(0,1,0);let no=0;
  /* grows n steps along d, bending; up pulls it to the light. dep 0 trunk, 1 limb, 2 twig */
  const limb=(p,d,len,r0,r1,n,bend,up,dep,foot=0)=>{const pt=[p.clone()],ds=[],rad=[r0];d=d.clone().normalize();for(let i=0;i<n;i++){d.x+=R(-bend,bend);d.y+=R(-bend,bend)*.6+up;d.z+=R(-bend,bend);d.normalize();pt.push(pt[i].clone().addScaledVector(d,len/n));ds.push(d.clone());rad.push(lerp(r0,r1,(i+1)/n))}
    if(hi||dep<2){const sw=y=>.012*Math.max(0,y-.3)*(dep+.4);let P=pt,A=rad;if(!hi&&dep){P=[pt[0],pt[n>>1],pt[n]];A=[r0,rad[n>>1],r1]}g.tube(P,A,hi?[11,6,4][dep]:[6,3][dep],bk,dep?1:3,sw(pt[0].y),sw(pt[n].y),foot)}
    return{pt,ds,at:t=>{const q=Math.min(n-1e-4,t*n),i=q|0;return[pt[i].clone().lerp(pt[i+1],q-i),ds[i],lerp(r0,r1,t)]}}};
  const side=(d,az,tilt)=>{/* d turned away by tilt, on the side az */const s=(Math.abs(d.y)>.9?V(1,0,0):V(0,1,0)).cross(d).normalize(),t=d.clone().cross(s);return d.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(s,Math.sin(tilt)*Math.cos(az)).addScaledVector(t,Math.sin(tilt)*Math.sin(az)).normalize()};
  const leaves=(p,d,n,size,l,C0,R0,spread,flat=0)=>{for(let i=0;i<n;i++){const up=V(d.x*.7+R(-spread,spread),d.y*.6+R(-spread,spread)*.8+.12,d.z*.7+R(-spread,spread)).normalize(),x=V(R(-1,1),R(-1,1)*(1-flat),R(-1,1)),rt=x.addScaledVector(up,-x.dot(up)).normalize(),z=size*R(.8,1.25),o=p.clone().addScaledVector(up,-z*.22);if(hi)g.card(o,up,rt,z,z,l,C0,R0,.03+.02*o.y);else if(no++%3==0)g.card(o,up,rt,z*1.62,z*1.55,l,C0,R0,.03+.02*o.y)}};
  if(sp==0||sp==3||sp==4){const oli=sp==3,dead=sp==4,C0=oli?V(0,1.02,0):V(0,1.1,0),R0=oli?.68:.88,L=oli?WB_OLI:WB_OAK,T0=limb(V(0,-.1,0),V(R(-.12,.12),1,R(-.12,.12)),oli?.62:.78,oli?.105:.095,oli?.06:.052,5,oli?.17:.07,.1,0,.85);
    for(let i=0,n=oli?6:7;i<n;i++){const top=i==n-1,[p,d,q]=T0.at(top?1:.5+i*.075),az=i*2.4+R(-.4,.4),B=limb(p,side(d,az,top?R(.05,.3):R(.75,1.12)),oli?R(.42,.56):R(.5,.72),q*(top?.85:.62),.012,5,dead?.24:.17,.075,1);
      for(let k=0;k<(dead?5:5);k++){const[p2,d2,q2]=B.at(.35+k*.15),C=limb(p2,side(d2,k*2.6+R(-.5,.5),R(.5,1)),R(.2,.36),Math.max(.008,q2*.6),.004,3,.2,.05,2);if(dead){for(let j=0;j<2;j++){const[p3,d3]=C.at(.4+j*.4);limb(p3,side(d3,j*3+R(0,1),R(.5,.9)),R(.09,.17),.005,.002,2,.2,.04,2)}continue}
        leaves(C.pt[3],C.ds[2],oli?4:5,oli?.31:.37,L,C0,R0,.85);leaves(C.pt[1],C.ds[1],oli?2:3,oli?.27:.32,L,C0,R0,.95)}
      if(!dead)leaves(B.pt[5],B.ds[4],5,oli?.31:.37,L,C0,R0,.9)}}
  if(sp==1){const T0=limb(V(0,-.1,0),V(R(-.05,.05),1,R(-.05,.05)),2.05,.078,.01,8,.045,.12,0,.5);for(let w=0;w<11;w++){const h=.3+w*.066,[p,d,q]=T0.at(h),n=w>8?4:5,len=lerp(.74,.16,Math.pow(w/10,.85));for(let i=0;i<n;i++){const a=i/n*6.283+w*1.1+R(-.3,.3),B=limb(p,V(Math.cos(a),R(.02,.34)+w*.035,Math.sin(a)),len*R(.75,1.15),Math.max(.007,q*.32),.004,3,.12,.09,1),C0=V(0,p.y-.12,0);for(const t of[.42,.72,1]){const[p2,d2]=B.at(t);if(w<2&&t<.5&&r()<.6)continue;leaves(p2,d2,t==1?3:2,Math.max(.2,.36-w*.012),WB_PINE,C0,len+.2,.42,.55)}}}
    leaves(T0.pt[8].clone().addScaledVector(UPV,-.12),UPV,3,.3,WB_PINE,V(0,1.7,0),.4,.2)}
  if(sp==2){const T0=limb(V(0,-.1,0),V(R(-.03,.03),1,R(-.03,.03)),2.75,.075,.01,9,.03,.12,0,.4);for(let w=0;w<26;w++){const h=.2+w*.0295,[p,d,q]=T0.at(h),a=w*2.4+R(-.4,.4),wd=Math.sin(Math.min(1,(h-.12)*1.35)*Math.PI*.86+.25),B=limb(p,V(Math.cos(a)*.62,1,Math.sin(a)*.62),(.2+.3*wd)*R(.85,1.2),Math.max(.006,q*.34),.004,3,.09,.14,1),C0=V(0,p.y,0);for(const t of[.45,.75,1]){const[p2,d2]=B.at(t);leaves(p2,d2,3,.27,WB_POP,C0,.36,.6)}}}
  return g.done()}
/* a boulder: a ball cut by planes, then worn. The light follows the same shape, not its triangles */
const wb_N=(()=>{const n=new LIB_NOISE.F(5);n.SetNoiseType(LIB_NOISE.F.NoiseType.OpenSimplex2);n.SetFractalType(LIB_NOISE.F.FractalType.FBm);n.SetFractalOctaves(4);n.SetFrequency(1);return n})();
function wb_lump(g,c,sc,sd,det,ore){const r=rng(sd*61+7),L=[...Array(12)].map((_,i)=>[V(r()-.5,i<2?.7+r()*.4:r()*1.1-.35,r()-.5).normalize(),.56+r()*.32]),f=d=>{let R=1;for(const[n,q]of L){const t=d.dot(n);if(t*R>q)R=q/t}R*=1+.09*wb_N.GetNoise(d.x*1.6+sd*9,d.y*1.6,d.z*1.6)+.035*wb_N.GetNoise(d.x*6+sd,d.y*6,d.z*6);return V(c[0]+d.x*R*sc[0],Math.max(-.12,c[1]+d.y*R*sc[1]),c[2]+d.z*R*sc[2])};
  const b=new T3.IcosahedronGeometry(1,det).attributes.position,M_=new Map(),d=V(0,0,0),ix=[];for(let i=0;i<b.count;i++){d.set(b.getX(i),b.getY(i),b.getZ(i)).normalize();const k=Math.round(d.x*4e3)+','+Math.round(d.y*4e3)+','+Math.round(d.z*4e3);let q=M_.get(k);if(q==null){const p=f(d),s=V(d.z+.3,.2,-d.x).cross(d).normalize(),t=d.clone().cross(s),e=det>4?.035:.09,n=f(d.clone().addScaledVector(s,e).normalize()).sub(p).cross(f(d.clone().addScaledVector(t,e).normalize()).sub(p)).normalize();if(!(n.lengthSq()>.5))n.copy(d);if(n.dot(d)<0)n.negate();const w=r_c(sd,p),h=(.5+.5*Math.min(1,(p.y+.08)/.3));q=g.v(p,n,{r:w.r*h,g:w.g*h,b:w.b*h},ore?34:33,0,0,0,0);M_.set(k,q)}ix.push(q)}
  for(let i=0;i<ix.length;i+=3)if(ix[i]!=ix[i+1]&&ix[i+1]!=ix[i+2])g.I.push(ix[i],ix[i+1],ix[i+2]);
  function r_c(s,p){const v=.86+.2*wb_N.GetNoise(p.x*2.2+s,p.y*4,p.z*2.2);return ore?{r:.125*v,g:.115*v,b:.12*v}:{r:.62*v,g:.575*v,b:.49*v}}}
function wb_rock(v,lv){const hi=lv>0;const g=new wb_Geo(),ore=v==3,r=rng(v*31+3),S=[[.6,.5,.52],[.54,.62,.5],[.66,.4,.56],[.56,.52,.5]][v];wb_lump(g,[0,[.2,.24,.14,.2][v],0],S,v+1,hi?(LOWQ?5:9):lv<0?1:3,ore);for(let i=0;i<3;i++){const a=i*2.3+v+r(),q=.1+r()*.13,b=[Math.cos(a)*(.52+r()*.16),q*.35,Math.sin(a)*(.48+r()*.14)];if(hi||i<1)wb_lump(g,b,[q*1.25,q,q],v*7+i+20,hi?3:1,ore)}return g.done()}
function wb_bush(v,hi){const g=new wb_Geo(),r=rng(v*71+9),R=(a,b)=>a+(b-a)*r(),C0=V(0,.1,0),R0=v?.36:.5;
  /* 0: a leafy bush of thin stems. 1: a low thorny cushion */
  for(let i=0,n=v?26:30;i<n;i++){const a=i*2.4+R(-.3,.3),e=v?R(.1,1.45):R(.45,1.4),l=v?R(.18,.26):R(.24,.5),d=V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),p=V(d.x*.05,0,d.z*.05),q=p.clone().addScaledVector(d,l);if(hi&&!v&&i%3==0)g.tube([V(p.x,-.04,p.z),p.clone().lerp(q,.5),q],[.014,.009,.004],4,WB_BOAK,1,0,.02);
    for(let k=0;k<2;k++){const z=(v?.24:.33)*R(.85,1.2),up=V(d.x+R(-.5,.5),d.y+R(-.3,.5),d.z+R(-.5,.5)).normalize(),x=V(R(-1,1),R(-1,1),R(-1,1)),rt=x.addScaledVector(up,-x.dot(up)).normalize(),o=p.clone().lerp(q,k?.62:.95).addScaledVector(up,-z*.35);o.y=Math.max(-.03,o.y);if(hi)g.card(o,up,rt,z,z,WB_BUSH,C0,R0,.03,30,v?1.15:1);else if((i*2+k)%4==0)g.card(o,up,rt,z*1.75,z*1.6,WB_BUSH,C0,R0,.03,30,v?1.15:1)}}
  return g.done()}
/* what stays: a stump with its rings, or a little rubble */
function wb_stump(){const g=new wb_Geo(),r=rng(4),n=12,T_=[V(0,-.1,0),V(0,.02,0),V(.005,.09,0),V(.008,.135,.004)];g.tube(T_,[.1,.095,.088,.084],n,WB_BOAK,3,0,0,.85);const m=g.v(V(.008,.14,.004),UP,1,32,.5,.5,WB_CUT,0),L=[];for(let i=0;i<=n;i++){const a=i/n*6.283185;L.push(g.v(V(.008+Math.cos(a)*.084,.135+(i%n?.012*Math.sin(i*2.1):0),.004+Math.sin(a)*.084),UP,1,32,.5+Math.cos(a)*.47,.5+Math.sin(a)*.47,WB_CUT,0))}for(let i=0;i<n;i++)g.I.push(m,L[i+1],L[i]);return g.done()}
function wb_rub(ore){const g=new wb_Geo(),r=rng(8);for(let i=0;i<9;i++){const a=i*2.4+r(),d=.1+r()*.4,q=.07+r()*.1;wb_lump(g,[Math.cos(a)*d,q*.2,Math.sin(a)*d],[q*1.3,q*.8,q],i+50,2,ore)}return g.done()}
function wb_tuft(){const g=new wb_Geo();for(let i=0;i<3;i++){const a=i*1.047+.3,rt=V(Math.cos(a),0,Math.sin(a)),n=V(0,1,0),w=.86,h=.4,o=V(-Math.sin(a)*.06*(i-1),-.03,Math.cos(a)*.06*(i-1)),ix=[];for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]])ix.push(g.v(o.clone().addScaledVector(rt,x*w/2).addScaledVector(n,y*h),n,.62+.5*y,36,(x+1)/2,y,WB_GRASS,y*.075));g.I.push(ix[0],ix[1],ix[2],ix[0],ix[2],ix[3])}return g.done()}
/* a felled tree: the model without its foot, with fresh wood where it was cut */
function wb_cut(k){const G=wb_geo(k+'_1'),P=G.attributes.position.array,T_=G.attributes.mt.array,g=new wb_Geo(),A=n=>Array.from(G.attributes[n].array);g.P=A('position');g.N=A('normal');g.C=A('color');g.T=A('mt');g.W=A('wt');g.c=T_.length;const I=G.index.array;for(let i=0;i<I.length;i+=3)if(Math.min(P[I[i]*3+1],P[I[i+1]*3+1],P[I[i+2]*3+1])>.02||T_[I[i]]!=31)g.I.push(I[i],I[i+1],I[i+2]);
  /* the lowest ring that is left */let lo=1e9;for(const i of g.I)if(T_[i]==31)lo=Math.min(lo,P[i*3+1]);const L=[],S_=new Set();for(const i of g.I)if(T_[i]==31&&P[i*3+1]<lo+.03&&!S_.has(i)){S_.add(i);L.push(i)}let x=0,y=0,z=0;for(const i of L){x+=P[i*3];y+=P[i*3+1];z+=P[i*3+2]}const n=L.length;x/=n;y/=n;z/=n;let R=0;for(const i of L)R=Math.max(R,Math.hypot(P[i*3]-x,P[i*3+2]-z));
  L.sort((a,b)=>Math.atan2(P[a*3+2]-z,P[a*3]-x)-Math.atan2(P[b*3+2]-z,P[b*3]-x));const D=V(0,-1,0),m=g.v(V(x,y-.02,z),D,1,32,.5,.5,WB_CUT,0),q=L.map(i=>{const X=P[i*3],Z_=P[i*3+2];return g.v(V(X,P[i*3+1],Z_),D,1,32,.5+(X-x)/R*.47,.5+(Z_-z)/R*.47,WB_CUT,0)});for(let i=0;i<n;i++)g.I.push(m,q[i],q[(i+1)%n]);return g.done()}
/* the flat far tree */
const WB_IS=LOWQ?128:256,WB_BOX=[[2.3,2.3],[1.9,2.3],[1.2,2.9],[1.8,1.9],[2.2,2.3]];/* how wide and high the picture of each kind is */
const wb_gc={};const wb_geo=k=>wb_gc[k]??=(()=>{const[a,b,c]=k.split('_');return /* 1 close, 0 further, n far: no shadow */c=='c'?wb_cut(a+'_'+b):a=='t'?wb_tree(+b[0],+(b[1]||0),c=='1'):a=='r'?wb_rock(+b,c=='1'?1:c=='0'?0:-1):a=='b'?wb_bush(+b,c=='1'):a=='stump'?wb_stump():a=='rub'?wb_rub(+b):a=='tuft'?wb_tuft():(()=>{const g=new wb_Geo();for(const[x,y]of[[-.5,0],[.5,0],[.5,1],[-.5,1]])g.v(V(x,y,0),V(0,0,1),1,35,x+.5,y,0,0);g.I.push(0,1,2,0,2,3);return g.done()})()})();
/* take the pictures of the far trees: each tree drawn from the side, without light */
function wb_shoot(){const S=WB_IS,rt=new T3.WebGLRenderTarget(S,S),out=new Uint8Array(S*S*4*5),buf=new Uint8Array(S*S*4),s=new T3.Scene(),m=new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:wb_uni,vertexShader:'attribute vec3 color;attribute float mt;attribute vec4 wt;varying vec3 c;varying vec4 w;varying float m;varying vec3 n;void main(){c=color;w=wt;m=mt;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'precision highp sampler2DArray;uniform sampler2DArray uWB;varying vec3 c;varying vec4 w;varying float m;varying vec3 n;void main(){vec4 t=texture(uWB,w.xyz);if(m<30.5&&t.a<.4)discard;vec3 k=t.rgb*c*(m<30.5?1.:.75+.35*n.z);gl_FragColor=vec4(pow(k,vec3(.4545)),1.);}'}),o=new T3.Mesh(wb_geo('t_0_1'),m),cam_=new T3.OrthographicCamera(-1,1,1,0,-9,9),C0=R3.getClearColor(new T3.Color()),A0=R3.getClearAlpha(),T0=R3.getRenderTarget(),e0=s.environment;s.add(o);o.frustumCulled=false;R3.setClearColor(0,0);
  for(let i=0;i<5;i++){const[w,h]=WB_BOX[i];o.geometry=wb_geo('t_'+i+'_1');cam_.left=-w/2;cam_.right=w/2;cam_.top=h;cam_.bottom=0;cam_.updateProjectionMatrix();R3.setRenderTarget(rt);R3.clear();R3.render(s,cam_);R3.readRenderTargetPixels(rt,0,0,S,S,buf);let R=0,G=0,B=0,n=0;for(let k=0;k<buf.length;k+=4)if(buf[k+3]>9){R+=buf[k];G+=buf[k+1];B+=buf[k+2];n++}for(let k=0;k<buf.length;k+=4)if(buf[k+3]<=9){buf[k]=R/n;buf[k+1]=G/n;buf[k+2]=B/n}out.set(buf,i*S*S*4)}
  R3.setRenderTarget(T0);R3.setClearColor(C0,A0);rt.dispose();m.dispose();wb_uni.uWI.value=wb_arr(out,S,5)}
function wb_ready(){if(wb_uni.uWB.value)return;const d=new Uint8Array(WB_S*WB_S*4*WB_LN);for(let l=0;l<WB_LN;l++)d.set(wb_paint(l),l*WB_S*WB_S*4);wb_uni.uWB.value=wb_arr(d,WB_S,WB_LN);wb_shoot()}
/* ---- crowds: one list of copies for each model, for the whole view ---- */
const wb_B=new Map();
function wb_crowd(k,shadow){let b=wb_B.get(k);if(!b){b={k,n:0,cap:0,shadow,m:null};wb_B.set(k,b)}return b}
function wb_grow(b,cap){const o=b.m,far=b.k[0]=='f',m=new T3.InstancedMesh(far?wb_geo('far').clone():wb_geo(b.k),wb_M,cap);m.customDepthMaterial=wb_D;m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(cap*3),3);if(far)m.geometry.setAttribute('iL',new T3.InstancedBufferAttribute(new Float32Array(cap),1));m.frustumCulled=false;m.castShadow=!!b.shadow;m.receiveShadow=!far;m.matrixAutoUpdate=false;
  if(o){m.instanceMatrix.array.set(o.instanceMatrix.array);m.instanceColor.array.set(o.instanceColor.array);if(far)m.geometry.attributes.iL.array.set(o.geometry.attributes.iL.array);scn.remove(o);o.dispose();if(far)o.geometry.dispose()}b.m=m;b.cap=cap;scn.add(m)}
/* n = a node with its ready-made place (n.m) and colour (n.ti); dx,dz: from its piece of land to local units */
function wb_add(b,n,dx,dz){const i=b.n++;if(i>=b.cap)wb_grow(b,b.cap?b.cap*2:32);const A=b.m.instanceMatrix.array,o=i*16,q=n.m;for(let k=0;k<16;k++)A[o+k]=q[k];A[o+12]+=dx;A[o+13]-=WK.oy;A[o+14]+=dz;const C_=b.m.instanceColor.array;C_[i*3]=n.ti[0];C_[i*3+1]=n.ti[1];C_[i*3+2]=n.ti[2]}
function wb_addF(b,n,dx,dz){const i=b.n++;if(i>=b.cap)wb_grow(b,b.cap?b.cap*2:512);const A=b.m.instanceMatrix.array,o=i*16,q=n.m,w=WB_BOX[n.v];A.fill(0,o,o+16);A[o]=A[o+10]=n.s*w[0];A[o+5]=n.s*w[1]*(.9+n.q*.25);A[o+12]=q[12]+dx;A[o+13]=q[13]-WK.oy-.08*n.s;A[o+14]=q[14]+dz;A[o+15]=1;const C_=b.m.instanceColor.array;C_[i*3]=n.ti[0];C_[i*3+1]=n.ti[1];C_[i*3+2]=n.ti[2];b.m.geometry.attributes.iL.array[i]=n.v}
const wb_fin=b=>{const m=b.m;if(!m)return;m.count=b.n;m.visible=b.n>0;if(!b.n)return;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;const l=m.geometry.attributes.iL;if(l)l.needsUpdate=true};
/* ---- what stands where. A record for every piece of land up to the horizon: {i,j,L: its nodes}. The pieces close to you share theirs with c.nodes ---- */
const wb_C=new Map(),WB_FAR=LOWQ?5:9,WB_R0=LOWQ?11:24,WB_R1=LOWQ?46:84,WB_RS=LOWQ?26:44;/* no shadows further than this */let wb_dirty=0,wb_px=1e9,wb_pz=1e9,wb_q=[],wb_fd=0,wb_busy=null;
const WB_TI=[[[1,1,1],[1.1,1.02,.8],[.88,.96,.9],[1.2,1.06,.7],[.92,1,.82],[1.05,.98,.86],[.82,.92,.8],[1.12,1.05,.86]],[[1,1,1],[.94,.9,.84],[1.06,1.02,.95],[.88,.88,.9],[1.05,.96,.84],[.97,.98,1],[.9,.86,.8],[1.08,1.05,1]]];
const wb_mx=new T3.Matrix4(),wb_qt=new T3.Quaternion();
/* thorn cushions are greyer, dead wood is not green */
function wb_rec(i,j,p){const k=i+','+j;let R=wb_C.get(k);if(R)return R;R={i,j,x:i*WKC,z:j*WKC,L:[]};for(const o of(p||wkPlan(i,j)).n){const y=wkH(o.x,o.z);/* no trees on the high tops */if(o.k=='tree'&&o.q*70+140<y)continue;const n={...o,y,gone:0},s=o.s;wb_qt.setFromAxisAngle(UP,o.a);wb_mx.compose(V(o.x-R.x,y-.04*s,o.z-R.z),wb_qt,V(s,o.k=='rock'?s:s*(.9+o.q*.25),s));n.m=new Float32Array(wb_mx.elements);n.ti=WB_TI[o.k=='rock'?1:0][o.q*8|0];if(o.k=='bush'&&o.v==1)n.ti=n.ti.map((q,k)=>q*[1.15,1.02,.95][k]);n.g=o.k=='tree'?'t_'+o.v+(o.v==0&&o.q<.5?1:''):o.k=='rock'?'r_'+o.v:'b_'+o.v;R.L.push(n)}wb_C.set(k,R);return R}
/* fill the crowds. all: also the far ones, else only the 5 x 5 pieces around you */
function wb_fill(all){const px=wkX(WK.me.x),pz=wkZ(WK.me.z);wb_px=px;wb_pz=pz;wb_dirty=0;const F=wb_crowd('f_near'),G=wb_crowd('f_all'),now=wb_now();for(const b of wb_B.values())if(b!=G||all)b.n=0;
  for(const R of wb_C.values()){const near=Math.abs(R.i-WK.ci)<3&&Math.abs(R.j-WK.cj)<3;if(!near&&!all)continue;const dx=R.x-WK.ox,dz=R.z-WK.oz;for(const n of R.L){if(!near){if(n.k=='tree'){if(!n.gone)wb_addF(G,n,dx,dz)}else if(WK.ch.has(R.i+','+R.j)&&!n.gone&&(n.k=='rock'||n.s>1.2))wb_add(wb_crowd(n.g+'_n',0),n,dx,dz);continue}
      if(n==wb_busy)continue;const d=Math.hypot(n.x-px,n.z-pz);if(n.gone){if(n.k=='tree'&&d<WB_R1)wb_add(wb_crowd('stump',1),n,dx,dz);else if(n.k=='rock'&&d<WB_R1)wb_add(wb_crowd('rub_'+(n.v==3?1:0),1),n,dx,dz);continue}
      if(n.k=='tree'){d<WB_R0?wb_add(wb_crowd(n.g+'_1',1),n,dx,dz):d<WB_R1?wb_add(wb_crowd(n.g+(d<WB_RS?'_0':'_n'),d<WB_RS),n,dx,dz):wb_addF(F,n,dx,dz)}else wb_add(wb_crowd(n.g+(d<WB_R0*.75?'_1':d<WB_RS?'_0':'_n'),d<WB_RS),n,dx,dz)}}
  for(const b of wb_B.values())if(b!=G||all)wb_fin(b)}
const wb_now=()=>ON?netNow():Date.now();
/* a thing is taken away or has grown back: its place, its walls, its hiding place */
function wb_set(n,gone){if(!!n.gone==!!gone)return;n.gone=gone?1:0;wb_dirty=1;if(n.bx)n.bx[5]=n.y+(gone?n.k=='tree'?.3:.12:n.h)-WK.oy;if(n.hd&&n.c){const L=n.c.hide,i=L.indexOf(n.hd);if(gone&&i>=0)L.splice(i,1);else if(!gone&&i<0)L.push(n.hd)}}
/* ---- grass around you: a square of tufts that is laid out again piece by piece as you walk ---- */
const WB_GN=Math.ceil(WB_GR*2/WB_GC),wb_gr={m:null,a:null,q:0};
function wb_gplace(s,ix,iz){const G=wb_gr,A=G.m.instanceMatrix.array,C_=G.m.instanceColor.array,o=s*16,h=(a,b)=>a4_hs(ix*.73+a,iz*.61+b,a),x=(ix+h(1,2))*WB_GC,z=(iz+h(3,4))*WB_GC,a=h(5,1)*6.283,i=Math.floor(x/WKC),j=Math.floor(z/WKC),c=WK.ch.get(i+','+j);let z_=.62+h(2,7)*.75;const y=wkH(x,z),wet=wa_sw<.4||wa_sr<.35||wa_sd<.2,lush=vn(x*.13+3,z*.13),t=c&&wkTownAt(x,z);G.a[s*2]=ix;G.a[s*2+1]=iz;
  if(!c||wet||h(7,7)>WKQ.grass||wdNear(x,z,-3)||h(8,3)>.25+lush*1.1||t&&(h(9,1)>.3||wcAt(x,z,.15))||y>175||wkPinNear(x,z,24)||c.col.some(b=>x>b[0]+WK.ox-.15&&x<b[1]+WK.ox+.15&&z>b[2]+WK.oz-.15&&z<b[3]+WK.oz+.15&&b[5]+WK.oy>y-.1&&b[4]+WK.oy<y+.5))z_=0;else{const e=.5,sx=wkH(x+e,z)-y,sz=wkH(x,z+e)-y;if(sx*sx+sz*sz>.16)z_=0}
  z_*=.75+lush*.5;const cs=Math.cos(a)*z_,sn=Math.sin(a)*z_;A.fill(0,o,o+16);A[o]=cs;A[o+2]=-sn;A[o+5]=z_*(.75+h(4,9)*.6);A[o+8]=sn;A[o+10]=cs;A[o+12]=x-WK.ox;A[o+13]=y-WK.oy;A[o+14]=z-WK.oz;A[o+15]=1;
  /* the colour of the land under it */
  const v=vn(x*.05,z*.05),w=vn(x*.011+3,z*.011),d=sst(.45,.8,vn(x*.006+9,z*.006))*.6+sst(.5,.9,w)*.3,k=(.92+h(6,6)*.34);C_[s*3]=(.8+v*.12+d*.42)*k;C_[s*3+1]=(.96+d*.14)*k;C_[s*3+2]=(.78-d*.08)*k}
function wb_grass(all){const G=wb_gr,N_=WB_GN,I=Math.floor(wkX(WK.me.x)/WB_GC)-(N_>>1),J=Math.floor(wkZ(WK.me.z)/WB_GC)-(N_>>1);if(!G.m){const m=G.m=new T3.InstancedMesh(wb_geo('tuft'),wb_M,N_*N_);m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(N_*N_*3).fill(1),3);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;G.a=new Int32Array(N_*N_*2).fill(1e9)}
  if(!all&&I==G.I&&J==G.J&&!G.q)return;G.I=I;G.J=J;let left=all?1e9:140;const md=(a,n)=>((a%n)+n)%n;G.q=0;for(let b=0;b<N_&&left>0;b++)for(let a=0;a<N_;a++){const ix=I+a,iz=J+b,s=md(iz,N_)*N_+md(ix,N_);if(G.a[s*2]==ix&&G.a[s*2+1]==iz)continue;if(!left){G.q=1;break}left--;wb_gplace(s,ix,iz)}if(left<=0)G.q=1;G.m.instanceMatrix.needsUpdate=G.m.instanceColor.needsUpdate=true}
/* pieces up to the horizon, a few a frame */
function wb_scan(){const I=WK.ci,J=WK.cj;wb_q=[];for(const[k,R]of wb_C)if(Math.max(Math.abs(R.i-I),Math.abs(R.j-J))>WB_FAR+1)wb_C.delete(k);for(let a=-WB_FAR;a<=WB_FAR;a++)for(let b=-WB_FAR;b<=WB_FAR;b++)if(a*a+b*b<=(WB_FAR+.5)**2&&!wb_C.has((I+a)+','+(J+b)))wb_q.push([a*a+b*b,I+a,J+b]);wb_q.sort((a,b)=>a[0]-b[0]);wb_uni.uWF.value=WB_FAR*WKC;wb_dirty=2}
wkMod({name:'flora',
  start(){wb_ready();wb_fd=0;wb_px=1e9;this.g0=1},
  stop(){for(const b of wb_B.values())if(b.m){scn.remove(b.m);b.m.dispose();if(b.k[0]=='f')b.m.geometry.dispose()}wb_B.clear();wb_C.clear();wb_q=[];this.i=null;if(wb_gr.m){scn.remove(wb_gr.m);wb_gr.a.fill(1e9)}},
  shift(dx,dy,dz){const m=wb_gr.m;if(m){const A=m.instanceMatrix.array;for(let i=0;i<A.length;i+=16){A[i+12]+=dx;A[i+13]+=dy;A[i+14]+=dz}m.instanceMatrix.needsUpdate=true}wb_fill(1)},
  chunk(c){const R=wb_rec(c.i,c.j,c.p),t=wb_now();c.nodes=R.L;for(const n of R.L){n.c=c;n.gone=wb_gone(n,t)?1:0;const{x,z,s,y}=n;n.h=n.k=='tree'?4:.62*s*[1,1.25,.8,1.05][n.v&3];if(n.k!='bush'){const w=n.k=='tree'?Math.max(.12,n.r):.42*s;wkBox(c,x-w,x+w,z-w,z+w,y-1,y+(n.gone?n.k=='tree'?.3:.12:n.h),n.k=='tree'?'w':'c');n.bx=c.col[c.col.length-1]}if(n.k=='bush'&&s>1.2){n.hd=[x,z,.8,y];c.hide??=[];if(!n.gone)c.hide.push(n.hd)}}wb_dirty=1;wb_fd=2;/* grass that was laid before the walls stood */if(wb_gr.a&&Math.abs(c.i-WK.ci)<2&&Math.abs(c.j-WK.cj)<2)wb_gr.a.fill(1e9),wb_gr.q=1},
  unchunk(c){for(const n of c.nodes||[]){n.bx=n.hd=n.c=null}wb_fd=2},
  tick(dt){if(this.i!=WK.ci||this.j!=WK.cj){this.i=WK.ci;this.j=WK.cj;wb_scan()}const t0=performance.now();let n=0;while(wb_q.length&&(n<1||performance.now()-t0<1)){const[,i,j]=wb_q.shift();wb_rec(i,j);n++}if(n)wb_fd=Math.max(wb_fd,1);
    if((this.t=(this.t??0)-dt)<0){this.t=1;const now=wb_now();for(const c of WK.ch.values())for(const n of c.nodes||[])if(!n.hold)wb_set(n,wb_gone(n,now))}
    if(wb_dirty>1||wb_fd&&(this.f=(this.f??0)-dt)<0){this.f=.6;wb_fd=wb_q.length||WK.q.length?1:0;wb_fill(1)}else if(wb_dirty||Math.hypot(wkX(WK.me.x)-wb_px,wkZ(WK.me.z)-wb_pz)>3)wb_fill(0);wb_grass(this.g0);if(this.g0){this.g0=0;scn.add(wb_gr.m)}},
  draw(){const m=WK.me;wb_uni.uWP.value.set(m.x,m.y,m.z,WB_GR)}});
/* the trees round the base are made to be seen from above. While you walk, the trees of the open land stand in their places: fine ones near you, plain ones further away */
const wb_hm={L:null,x:1e9,z:0};
function wb_home(){const G=lands[0];if(!G)return;if(!wb_hm.L){wb_hm.L=[];for(const o of G.children)if(o.wbk=='tree0'||o.wbk=='tree1'){const q={o,m:[]};for(const h of[1,0]){const m=new T3.InstancedMesh(wb_geo('t_'+(o.wbk=='tree0'?0:1)+'_'+h),wb_M,o.count);m.customDepthMaterial=wb_D;m.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(o.count*3),3);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;q.m.push(m)}wb_hm.L.push(q)}for(const q of wb_hm.L)G.add(...q.m)}
  const x=WK.me.x,z=WK.me.z,R=LOWQ?14:26;if(Math.hypot(x-wb_hm.x,z-wb_hm.z)<4)return;wb_hm.x=x;wb_hm.z=z;for(const{o,m}of wb_hm.L){const A=o.instanceMatrix.array,C_=o.instanceColor.array,n=[0,0];for(let i=0;i<o.count;i++){const l=Math.hypot(A[i*16+12]-x,A[i*16+14]-z)<R?0:1,j=n[l]++;m[l].instanceMatrix.array.set(A.subarray(i*16,i*16+16),j*16);m[l].instanceColor.array.set(C_.subarray(i*3,i*3+3),j*3)}for(const l of[0,1]){m[l].count=n[l];m[l].instanceMatrix.needsUpdate=m[l].instanceColor.needsUpdate=true}}}
const wb_homeOn=v=>{for(const{o,m}of wb_hm.L||[]){o.visible=!v;m[0].visible=m[1].visible=!!v}};
wkMod({name:'homewood',start(){wb_ready();wb_hm.x=1e9;wb_home();wb_homeOn(1)},stop(){wb_homeOn(0)},tick(){if(WK.home)wb_home()}});
