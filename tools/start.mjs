// Starts the whole game on this PC: node tools/start.mjs   (or double-click PLAY.bat)
import {spawn,execFileSync} from 'node:child_process';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),PORT=process.env.PORT||'8787',data=process.env.KVZ_DATA||path.join(process.env.LOCALAPPDATA||os.homedir(),'kvz-online','world');
execFileSync(process.execPath,[path.join(R,'build.mjs')],{stdio:'inherit'});
const lan=Object.entries(os.networkInterfaces()).filter(([n])=>!/vEthernet|VirtualBox|VMware|WSL|Docker/i.test(n)).flatMap(([,l])=>l).filter(a=>a.family=='IPv4'&&!a.internal&&!a.address.startsWith('169.254.')).map(a=>a.address);
const a=[path.join(R,'node_modules','wrangler','bin','wrangler.js'),'dev','--ip','0.0.0.0','--port',PORT,'--persist-to',data,'--show-interactive-dev-session=false'];
/* SCALE=20 makes the days 20 times faster, for tests */
if(process.env.SCALE)a.push('--var','SCALE:'+process.env.SCALE);
const c=spawn(process.execPath,a,{cwd:R,env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'},stdio:['ignore','pipe','pipe']});let up=0;
const see=d=>{const s=String(d);if(process.env.LOG||/error/i.test(s))process.stdout.write(s);if(!up&&/Ready on/.test(s)){up=1;console.log(`\n  The game is running.\n\n  On this PC:                 http://localhost:${PORT}\n${lan.map(i=>`  Phones on the same Wi-Fi:   http://${i}:${PORT}`).join('\n')}\n\n  Keep this window open while you play. Close it to stop the game.\n  All bases are saved in ${data}\n`);if(process.argv.includes('--open'))spawn('cmd',['/c','start','',`http://localhost:${PORT}`],{stdio:'ignore'})}};
c.stdout.on('data',see);c.stderr.on('data',see);c.on('exit',n=>process.exit(n??0));for(const s of['SIGINT','SIGTERM'])process.on(s,()=>c.kill());
