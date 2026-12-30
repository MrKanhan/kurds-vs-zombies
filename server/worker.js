// Runs the world on Cloudflare: one Durable Object holds everybody. The same file runs on this PC with "wrangler dev".
import {DurableObject} from 'cloudflare:workers';
import {World as Game} from './world.js';
class Conn{constructor(ws){this.ws=ws;const a=ws.deserializeAttachment()||{};this.id=a.id||0;this.vr=a.vr||'';this.ip=a.ip||'';this.sk=a.sk||''}send(t){try{this.ws.send(t)}catch{}}close(){try{this.ws.close(1000)}catch{}}save(){this.ws.serializeAttachment({id:this.id,vr:this.vr,ip:this.ip,sk:this.sk})}}
export class World extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.cs=new Map();for(const w of ctx.getWebSockets())this.cs.set(w,new Conn(w));ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','o'));
    this.g=new Game({sql:(q,...a)=>ctx.storage.sql.exec(q,...a).toArray(),conns:()=>[...this.cs.values()],scale:+env.SCALE||1,npcRaid:1,later:()=>{this.tm??=setTimeout(()=>{this.tm=null;this.g.flush()},8000)}})}
  async fetch(req){const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({ip:req.headers.get('cf-connecting-ip')||''});this.cs.set(b,new Conn(b));return new Response(null,{status:101,webSocket:a})}
  conn(w){let c=this.cs.get(w);if(!c)this.cs.set(w,c=new Conn(w));return c}
  webSocketMessage(w,m){return this.g.msg(this.conn(w),m)}
  webSocketClose(w){const c=this.conn(w);this.cs.delete(w);this.g.bye(c)}
  webSocketError(w){this.webSocketClose(w)}
}
export default{async fetch(req,env){const u=new URL(req.url);if(u.pathname=='/ws'){if(req.headers.get('upgrade')!='websocket')return new Response('WebSocket only',{status:426});return env.WORLD.get(env.WORLD.idFromName('kurdistan')).fetch(req)}return env.ASSETS.fetch(req)}};
