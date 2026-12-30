// Makes the sculpted people small enough for the page: called by kb_sculpt.mjs. Every part is written as differences from what its neighbours let one expect,
// then squeezed with a small adaptive coder. The reader is kb_open in src/kb_men.js; it is run here on every part to see that all comes back.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
export const QP=5000,QN=80,QU=256;
class Enc{constructor(){this.lo=0;this.r=0xffffffff;this.c=0;this.n=1;this.o=[]}
  sh(){if(this.lo<0xff000000||this.lo>0xffffffff){const k=this.lo>0xffffffff?1:0;let t=this.c;do{this.o.push((t+k)&255);t=255}while(--this.n);this.c=Math.floor(this.lo/0x1000000)&255}this.n++;this.lo=(this.lo%0x1000000)*256}
  bit(P,i,b){const m=(this.r>>>11)*P[i];if(b){this.lo+=m;this.r-=m;P[i]-=P[i]>>4}else{this.r=m;P[i]+=(2048-P[i])>>4}while(this.r<0x1000000){this.r=(this.r*256)>>>0;this.sh()}}
  num(P,v){let k=32-Math.clz32(v),n=1;if(!v)k=0;for(let j=4;j>=0;j--){const b=k>>j&1;this.bit(P,n,b);n=n*2+b}for(let j=k-2;j>=0;j--)this.bit(P,32+k*20+j,v>>j&1)}
  end(){for(let i=0;i<5;i++)this.sh();return Uint8Array.from(this.o.slice(1))}}
const zz=v=>v<0?-v*2-1:v*2,ctx=()=>new Uint16Array(420).fill(1024);
const oct=(x,y,z)=>{const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;let u=x/s,v=y/s;if(z<0){const a=(1-Math.abs(v))*(u<0?-1:1),b=(1-Math.abs(u))*(v<0?-1:1);u=a;v=b}return[Math.round(u*QN),Math.round(v*QN)]};
/* triangles in an order in which each one touches one of the last ones */
function order(T,F){const N=T.length/3,used=new Uint8Array(N),E=new Map(),out=[];for(let i=0;i<N;i++)for(let j=0;j<3;j++){const k=T[i*3+j]*65536+T[i*3+(j+1)%3];(E.get(k)??E.set(k,[]).get(k)).push(i)}let next=0;
  for(let c=0;c<N;c++){let t=-1,r=0;for(let e=0;e<F.length&&t<0;e++){const[x,y]=F[e];for(const i of E.get(y*65536+x)||[])if(!used[i]){t=i;r=[0,1,2].find(j=>T[i*3+j]==y&&T[i*3+(j+1)%3]==x);break}}if(t<0){while(used[next])next++;t=next}used[t]=1;const v=[0,1,2].map(j=>T[t*3+(r+j)%3]);out.push(v);push(F,v)}return out}
const push=(F,[a,b,c])=>{F.unshift([b,c],[c,a],[a,b]);F.length=Math.min(F.length,24)};
export function pack(raw,info){const dv=new DataView(raw.buffer,raw.byteOffset,raw.length),out=[],parts={};let off=0;
  for(const[name,d]of Object.entries(info.parts)){const q=d.o+d.nv*24,ix=k=>dv.getUint16(q+k*2,1),L=[[],[]];for(let i=0;i<d.ni;i++)L[0].push(ix(i));for(let i=0;i<d.nl;i++)L[1].push(ix(d.ni+i));
    const P=new Enc(),mp=new Map(),cE=ctx(),cV=ctx(),cW=ctx(),tri=[[],[]];
    for(const k of[0,1]){const ord=order(L[k],[]),F=[];for(const t of ord){let e=F.findIndex(([x,y])=>t[0]==y&&t[1]==x);P.num(cE,e+1);const V=v=>{const nw=!mp.has(v);if(nw)mp.set(v,mp.size);return[mp.get(v),nw]};if(e<0)for(const v of t){const h=mp.size,[n,nw]=V(v);P.num(cW,nw?0:h-n)}else{const h=mp.size,[n,nw]=V(t[2]);P.num(cV,nw?0:h-n)}push(F,t);tri[k].push(...t.map(v=>mp.get(v)))}}
    const n=mp.size,A=new Int32Array(n*16);for(const[o,v]of mp){const a=d.o+o*24,b=[0,1,2].map(k=>Math.round(dv.getInt16(a+k*2,1)*QP/16000)),c=oct(dv.getInt8(a+6),dv.getInt8(a+7),dv.getInt8(a+8));A.set([...b,...c,Math.round(dv.getUint8(a+9)/8.2258),dv.getUint8(a+10),...[0,1,2,3].map(k=>dv.getUint8(a+12+k)),...[0,1,2].map(k=>Math.round(dv.getUint8(a+16+k)/8)),Math.round(dv.getInt16(a+20,1)*QU/2048),Math.round(dv.getInt16(a+22,1)*QU/2048)],v*16)}
    const C=[...Array(16)].map(ctx),M=new Map(),all=[...tri[0],...tri[1]];let cnt=0;for(let i=0;i<all.length;i+=3){const t=all.slice(i,i+3);for(let j=0;j<3;j++){const v=t[j];if(v!=cnt)continue;const kn=t.filter(x=>x<cnt),a=kn[0]??cnt-1,b=kn[1]??a,o=kn.length>1?M.get(a*65536+b)??M.get(b*65536+a):undefined;
          for(let k=0;k<16;k++){const x=a<0?0:A[a*16+k],y=a<0?0:A[b*16+k],p=k>5&&k<11?x:o!==undefined&&(k<3||k>13)?x+y-A[o*16+k]:(x+y)>>1;P.num(C[k],zz(A[v*16+k]-p))}cnt++}
        for(let j=0;j<3;j++)M.set(t[j]*65536+t[(j+1)%3],t[(j+2)%3])}
    if(cnt!=n)throw new Error('points left over in '+name);const u=P.end();parts[name]=[off,n,d.ni/3,d.nl/3];off+=u.length;out.push(u);d.A=A;d.tri=tri}
  const all=Buffer.concat(out),src=fs.readFileSync(path.join(R,'src/kb_men.js'),'utf8'),open=new Function(/function kb_open[\s\S]*?\n(?=\/\*)/.exec(src)[0]+';return kb_open')();
  for(const k in parts){const g=open(all,...parts[k]),d=info.parts[k];if(g.A.some((v,i)=>v!=d.A[i])||g.ix.some((v,i)=>v!=d.tri[0][i])||g.lo.some((v,i)=>v!=d.tri[1][i]))throw new Error('does not come back: '+k)}
  return{bin:all,json:{...info,parts}}}
if(process.argv[2]&&/kb_pack/.test(process.argv[1])){const[f,j]=process.argv.slice(2),r=pack(fs.readFileSync(f),JSON.parse(fs.readFileSync(j,'utf8')));fs.writeFileSync(path.join(R,'src/assets/kb_men.bin'),r.bin);fs.writeFileSync(path.join(R,'src/assets/kb_men.json'),JSON.stringify(r.json));console.log(r.bin.length,'bytes')}
