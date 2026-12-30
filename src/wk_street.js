/* ---------- walking: the streets of a town: road, pavement, power poles, burnt cars, barriers, stalls, heaps and litter ----------
   wcStreet(J,c) adds them to the workshop J (wk_town.js) for one piece of land. Whatever stops a body is the same on every phone; a weak phone only leaves out small litter ---------- */
function*wcStreet(J,c){const p=c.p,t=wcTown(c.i,c.j),[SX,SZ]=p.st,r=rng(wcH(c.i,c.j,55)),E=J.e,N=J.n,b=wcWalk(t),C0=wkH(c.x+32,c.z+32),ci=t.s==3,vi=t.s==1,x0=SX.c-c.x,z0=SZ.c-c.z,W_=WKC;
  const hy=(x,z)=>wkH(c.x+x,c.z+z)-C0,ok=(x,z,m=22)=>Math.hypot(c.x+x-t.x,c.z+z-t.z)<t.r*1.02&&!wkPinNear(c.x+x,c.z+z,m),K=k=>typeof k=='string'?wcC(k):k;J.at(c.x,C0,c.z,0);E.k0=.85;
  let lo=1e9,hi=-1e9;for(const u of[2,18,32,46,62])for(const v of[2,18,32,46,62]){const q=hy(u,v);lo=Math.min(lo,q);hi=Math.max(hi,q)}const flat=hi-lo<.06,pin=wkPinNear(c.x+32,c.z+32,72);
  /* one strip of ground that follows the land. ax 0: along z */
  const strip=(ax,a0,a1,s0,s1,h,k,m,curb)=>{const n=Math.max(1,Math.ceil((s1-s0)/(flat?16:5)));for(let i=0;i<n;i++){const s=s0+(s1-s0)*i/n,e=s0+(s1-s0)*(i+1)/n,mx=(a0+a1)/2,ms=(s+e)/2;if(ax?!ok(ms,mx):!ok(mx,ms))continue;const P=(a,q)=>ax?[q,hy(q,a)+h,a]:[a,hy(a,q)+h,q];ax?E.fl(P(a1,s),P(a1,e),P(a0,e),P(a0,s),K(k),m):E.fl(P(a0,e),P(a1,e),P(a1,s),P(a0,s),K(k),m);
      if(curb){const a=curb<0?a0:a1,U=P(a,s),V_=P(a,e),d=q=>[q[0],q[1]-h-.05,q[2]],f=curb<0==!ax;f?E.fl(d(U),d(V_),V_,U,K('#b8b0a0'),4):E.fl(d(V_),d(U),U,V_,K('#b8b0a0'),4)}}};
  const rc=vi?'#a08a66':SX.m>1||SZ.m>1?'#79756e':'#7f7a70',road=(S)=>vi?['#a58e68',12]:[S.m>1?'#716e69':'#827b6f',12];
  strip(0,x0-SX.w,x0+SX.w,0,W_,.045,...road(SX));strip(1,z0-SZ.w,z0+SZ.w,0,x0-SX.w,.045,...road(SZ));strip(1,z0-SZ.w,z0+SZ.w,x0+SX.w,W_,.045,...road(SZ));
  if(flat&&!pin&&ok(2,2)&&ok(62,62)&&ok(2,62)&&ok(62,2)){J.w(x0-SX.w,x0+SX.w,0,W_,lo-.5,lo+.045,'f');J.w(0,W_,z0-SZ.w,z0+SZ.w,lo-.5,lo+.045,'f')}
  if(!vi){const pc='#a59e90';for(const u of[-1,1])for(const v of[-1,1]){const xe=x0+u*SX.w,ze=z0+v*SZ.w,xb=u<0?0:W_,zb=v<0?0:W_,xi=xe+u*b;strip(0,Math.min(xe,xi),Math.max(xe,xi),Math.min(ze,zb),Math.max(ze,zb),.13,pc,13,-u);strip(1,Math.min(ze,ze+v*b),Math.max(ze,ze+v*b),Math.min(xi,xb),Math.max(xi,xb),.13,pc,13,-v);
      if(flat&&!pin&&ok(xb,zb)){J.w(Math.min(xe,xi),Math.max(xe,xi),Math.min(ze,zb),Math.max(ze,zb),lo-.5,lo+.13,'f');J.w(Math.min(xi,xb),Math.max(xi,xb),Math.min(ze,ze+v*b),Math.max(ze,ze+v*b),lo-.5,lo+.13,'f')}}
    /* paint on the road */if(flat&&!pin){for(const[ax,S,o]of[[0,SX,SZ],[1,SZ,SX]])if(S.m>1){const a=S.c-(ax?c.z:c.x),q=o.c-(ax?c.x:c.z);J.at(c.x+(ax?0:a),C0,c.z+(ax?a:0),ax?0:1);for(let s=6;s<W_;s+=12)if(Math.abs(s-q)>o.w+7)J.d.dq('zebra',ax?s:-s,lo+.05,0,11.5,.17,1);for(const u of[-1,1]){const s=q+u*(o.w+1.6);J.at(c.x+(ax?s:a),C0,c.z+(ax?a:s),ax?1:0);J.d.dq('zebra',0,lo+.05,0,S.w*2-.6,2.1,1)}}J.at(c.x,C0,c.z,0)}}
  yield;
  /* paths from the doors of a village to the road */
  if(vi)for(const h of p.h){const L=wcLay(h),q=L.rm[L.dr],dx=h.yd?0:(q[0]+q[1])/2,[a,e]=wcTurn(h.a,dx,h.d/2+h.yd),X=h.x+a-c.x,Z=h.z+e-c.z;if(h.a&1){const to=x0+(h.a==1?-1:1)*SX.w*.7;strip(1,Z-.55,Z+.55,Math.min(X,to),Math.max(X,to),.03,'#a8926c',12)}else{const to=z0+(h.a==0?-1:1)*SZ.w*.7;strip(0,X-.55,X+.55,Math.min(Z,to),Math.max(Z,to),.03,'#a8926c',12)}}
  /* burnt cars */
  for(const w of p.w){J.at(w.x,wkH(w.x,w.z)+.04,w.z,w.a);wcWreck(J,0,0,w.ya,w.v)}J.at(c.x,C0,c.z,0);
  const cars=p.w.map(w=>[w.x-c.x,w.z-c.z]);const clear=(x,z,m)=>cars.every(q=>Math.hypot(q[0]-x,q[1]-z)>m);
  /* poles and wires on one side. The numbers fit the pieces beside this one, so the wires go on */
  for(const[ax,S,o]of[[0,SX,SZ],[1,SZ,SX]]){if(!S.m)continue;const a=S.c-(ax?c.z:c.x)+S.w+(vi?.8:.28),oc=o.c-(ax?c.x:c.z),at=s=>{const x=ax?s:a,z=ax?a:s;return[x,hy(x,z),z]},no=s=>Math.abs(((s%W_)+W_)%W_-oc)<o.w+.8;
    for(const s of[8,24,40,56]){const q=at(s),lean=(wcH(c.i*4+s,c.j,ax)%100)/100,down=lean>.93;if(!ok(q[0],q[2]))continue;const top=5.4;if(!no(s)){const rx=(lean-.5)*.05;if(down){E.ob(q[0],q[1]+.5,q[2],.13,3.2,.13,1.42,lean*6,0,K('#6a5540'),2);E.bx(q[0]-.08,q[0]+.08,q[2]-.08,q[2]+.08,q[1]-.3,q[1]+.9,K('#6a5540'),2);J.w(q[0]-.1,q[0]+.1,q[2]-.1,q[2]+.1,q[1]-.3,q[1]+.9);continue}
        E.ob(q[0],q[1]+top/2-.2,q[2],.15,top+.4,.15,ax?rx:0,0,ax?0:rx,K('#6a5540'),2);ax?E.bx(q[0]-.05,q[0]+.05,q[2]-.7,q[2]+.7,q[1]+top-.5,q[1]+top-.4,K('#5a4836'),2):E.bx(q[0]-.7,q[0]+.7,q[2]-.05,q[2]+.05,q[1]+top-.5,q[1]+top-.4,K('#5a4836'),2);J.w(q[0]-.1,q[0]+.1,q[2]-.1,q[2]+.1,q[1]-.3,q[1]+top)}
      const nx=wcH((ax?c.i:c.i)*4+(s==56&&ax?4:0)+(s==56?8:s+16),c.j+(s==56&&!ax?1:0),ax)%100/100;if(no(s)||no(s+16)||nx>.93||lean>.86){if(!(no(s+16)&&!no(s)&&!no(s+32)&&s<40))continue}const span=no(s+16)?32:16,e=at(s+span);if(!ok(e[0],e[2]))continue;
      for(const k of[-.6,0,.6]){let l=null;for(let i=0;i<=6;i++){const f=i/6,y=q[1]+(e[1]-q[1])*f+top-.36-Math.sin(f*Math.PI)*(span>16?1:.55),v=[ax?q[0]+span*f:q[0]+k,y,ax?q[2]+k:q[2]+span*f];if(l){const w=.016,A=ax?[0,0,w]:[w,0,0],P=(o,g)=>[o[0]+A[0]*g,o[1],o[2]+A[2]*g];N.fl(P(l,-1),P(v,-1),P(v,1),P(l,1),K('#1c1a19'),0);N.fl(P(l,1),P(v,1),P(v,-1),P(l,-1),K('#1c1a19'),0)}l=v}}}}
  /* barriers across a part of the road: there is always a way through for a car */
  for(const[ax,S,o]of[[0,SX,SZ],[1,SZ,SX]]){const q=[r(),r(),r(),r()],s=6+q[1]*(W_-12),oc=o.c-(ax?c.x:c.z);if(vi||q[0]>(ci?.42:.3)||Math.abs(s-oc)<o.w+3.5)continue;const a=S.c-(ax?c.z:c.x),sd=q[2]<.5?-1:1,n=Math.floor((S.w*2-3.4)/1.75);
    for(let i=0;i<n;i++){const l=a+sd*(S.w-1-i*1.75),x=ax?s:l,z=ax?l:s;if(!ok(x,z)||!clear(x,z,2.4))continue;const y=hy(x,z)+.03,k=q[3]<.5?0:i&1?1:0;if(!k){/* concrete */const L=.8,w=.3,B=(e,f,u)=>ax?[x+f*u,y,z+e*L]:[x+e*L,y,z+f*u];const q4=(u,h)=>(ax?[B(-1,-1,u),B(-1,1,u),B(1,1,u),B(1,-1,u)]:[B(-1,-1,u),B(1,-1,u),B(1,1,u),B(-1,1,u)]).map(v=>[v[0],v[1]+h,v[2]]);const g=K(i&1?'#b0aa9d':'#a49d90');E.hx(q4(w,0),q4(w*.62,.26),g,4);E.hx(q4(w*.62,.26),q4(w*.4,.82),g,4)}
      else for(let h=0;h<4;h++)for(let e=-1;e<2;e++){const f=e*.5+(h&1?.22:0);E.ob(x+(ax?0:f),y+.1+h*.18,z+(ax?f:0),ax?.34:.5,.2,ax?.5:.34,0,(r()-.5)*.2,0,K(['#a8946a','#9a875f','#b3a077'][(h+e+4)%3]),7)}
      J.w(x-(ax?.32:.82),x+(ax?.32:.82),z-(ax?.82:.32),z+(ax?.82:.32),y-.3,y+.8,'c')}}
  yield;
  /* stalls, drums, bins and heaps on the side of the road */
  const side=()=>{const ax=r()<.5?0:1,S=ax?SZ:SX,o=ax?SX:SZ,s=4+r()*(W_-8),u=r()<.5?-1:1,oc=o.c-(ax?c.x:c.z);return{ax,S,s,u,bad:Math.abs(s-oc)<o.w+3||!S.m,at:d=>{const a=S.c-(ax?c.z:c.x)+u*(S.w-d);return ax?[s,a]:[a,s]}}};
  for(let i=0;i<(ci?4:vi?0:2);i++){const q=side(),v=r(),[x,z]=q.at(1.05);if(q.bad||q.S.m<2||!ok(x,z)||!clear(x,z,4)||v<.35)continue;cars.push([x,z]);const y=hy(x,z)+.04,L=1.15,w=.6,ax=q.ax,X=(e,f)=>ax?[x+e*L,z+f*w]:[x+f*w,z+e*L],cl=K(['#9a3a2e','#3f6a52','#b0853a','#47607a'][v*40&3]);
    for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const[a,d]=X(e*.96,f*.96);E.bx(a-.03,a+.03,d-.03,d+.03,y,y+(f*q.u>0?1.95:1.75),K('#6b4f34'),2)}
    const T_=(e,f,h)=>{const[a,d]=X(e,f);return[a,y+h,d]},f0=q.u,h0=2,h1=1.72;for(let n=0;n<4;n++){const e0=-1.08+n*.54,e1=e0+.54,k=n&1?K('#cfc3a6'):cl,P=[T_(e0,f0*1.1,h0),T_(e1,f0*1.1,h0),T_(e1,-f0*1.35,h1-(n&1)*.05),T_(e0,-f0*1.35,h1-(n&1)*.05)];if(v>.9&&n==2)continue;E.fl(P[0],P[1],P[2],P[3],k,7);E.fl(P[3],P[2],P[1],P[0],k,7)}
    {const[a,d]=X(-1,-.8),[e,f]=X(1,.8);J.box('e',Math.min(a,e),Math.max(a,e),Math.min(d,f),Math.max(d,f),y+.58,y+.66,K('#7d5f3e'),2,{t:0});J.w(Math.min(a,e),Math.max(a,e),Math.min(d,f),Math.max(d,f),y-.2,y+.66,'c')}
    for(let n=0;n<4;n++){const[a,d]=X(-.75+n*.5,(r()-.5)*.6);N.bx(a-.19,a+.19,d-.16,d+.16,y+.66,y+.8,K('#8d6c46'),2);if(!LOWQ)for(let m=0;m<4;m++)N.ob(a+(m&1?.09:-.08),y+.83,d+(m&2?.07:-.06),.1,.09,.1,m,m*2,0,K(['#8f3a26','#a8842c','#5e7a34','#7a4a5a'][n]),0)}}
  for(let i=0;i<(ci?7:vi?2:5);i++){const q=side(),v=r(),m=r(),[x,z]=q.at(vi?-.9:.55);if(q.bad||!ok(x,z)||!clear(x,z,2.6)||q.S.w<2)continue;const y=hy(x,z)+.03;cars.push([x,z]);
    if(v<.3){const k=K(['#8a3f2a','#3f5f6a','#6d6a3a'][m*3|0]);if(m<.35){E.cy(x-.45,y+.29,z,.29,.29,.9,k,6,9,1)}else{E.cy(x,y,z,.29,.27,.86,k,6,9);E.cy(x,y+.3,z,.3,.3,.05,wcC('#4c3a2c'),6,9)}J.w(x-.3,x+.3,z-.3,z+.3,y-.2,y+(m<.35?.58:.86),'c')}
    else if(v<.5&&!vi){const k=K(m<.5?'#4a6b4a':'#5b6268'),w=q.ax?.75:.42,d=q.ax?.42:.75;E.bx(x-w,x+w,z-d,z+d,y+.1,y+.85,k,6);E.ob(x,y+.95,z,w*2+.06,.05,d*2+.06,q.ax?-.35*q.u:0,0,q.ax?0:.35*q.u,K('#2f3a35'),6);J.w(x-w,x+w,z-d,z+d,y-.2,y+.9,'c')}
    else if(v<.78){wcHeap(J,r,x,y,z,1.05,LOWQ?7:13,.3);J.w(x-.6,x+.6,z-.6,z+.6,y-.3,y+.3,'f');for(let n=0;n<3;n++)wcRod(J,'e',x+(r()-.5),y+.4,z+(r()-.5),.7+r()*.5,r()*1.5-.3,r()*6,0)}
    else for(let n=0;n<4;n++)E.cy(x+(n==3?.62:0),y+(n==3?0:n*.19),z+(n==3?.2:0),.34,.34,.18,K('#242120'),0,10)}
  /* broken lots: heaps where no house stands */
  for(let i=0;i<(vi?1:3);i++){const x=4+r()*(W_-8),z=4+r()*(W_-8),R=1+r();if(wcAt(c.x+x,c.z+z,R+.8)||!ok(x,z))continue;wcHeap(J,r,x,hy(x,z),z,R,LOWQ?8:18,.55);J.w(x-R*.55,x+R*.55,z-R*.55,z+R*.55,hy(x,z)-.3,hy(x,z)+.36,'f')}
  yield;
  /* spots, paper and stones: only to look at */
  for(let i=0;i<(LOWQ?5:vi?5:18);i++){const q=side(),d=r()*q.S.w*1.8,[x,z]=q.at(d),k=['trash','oil','crack','trash'][r()*4|0],s=1.4+r()*2;if(!ok(x,z)||!flat)continue;J.at(c.x+x,C0,c.z+z,r()*4|0);J.d.dq(k,0,lo+.055,0,s,s*.8,1)}J.at(c.x,C0,c.z,0);
  if(!LOWQ)for(let i=0;i<(vi?26:60);i++){const q=side(),[x,z]=q.at(Math.pow(r(),2)*2.4-(vi?1:.1)*r()*2),s=.05+r()*r()*.2;if(!ok(x,z))continue;const y=hy(x,z)+(vi?0:.05);r()<.55?N.ob(x,y+s*.3,z,s*1.4,s*.7,s,r(),r()*6,r(),K(['#9a907e','#837a6b','#b3a994'][i%3]),1):N.ob(x,y+.03,z,.16+s,.012,.12+s*.6,(r()-.5)*.3,r()*6,(r()-.5)*.3,K(['#cfc8b6','#a89c80','#8c4a3a','#5f7480'][i&3]),7)}}
