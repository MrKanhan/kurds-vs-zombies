// Makes the Android app: npm run apk            -> dist/kurds-vs-zombies.apk (for testing and sharing)
// The live server address comes from app.json. While it is empty, the app asks for an address.
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),win=process.platform=='win32',home=process.env.LOCALAPPDATA||os.homedir(),env={...process.env};
const major=j=>{try{return +/JAVA_VERSION="(\d+)/.exec(fs.readFileSync(path.join(j,'release'),'utf8'))[1]}catch{return 0}},okJ=j=>{const m=j&&major(j);return m>=21&&m<=24};
if(!okJ(env.JAVA_HOME)){const dirs=['C:/Program Files/Java','C:/Program Files/Eclipse Adoptium','C:/Program Files/Microsoft','/usr/lib/jvm'].flatMap(d=>{try{return fs.readdirSync(d).map(f=>path.join(d,f))}catch{return[]}}).concat('C:/Program Files/Android/Android Studio/jbr');const j=dirs.find(okJ);if(!j)throw Error('Java 21 to 24 is needed. Get Java 21 from https://adoptium.net');env.JAVA_HOME=j}
env.ANDROID_HOME??=win?path.join(home,'Android','Sdk'):path.join(os.homedir(),'Android','Sdk');if(!fs.existsSync(env.ANDROID_HOME))throw Error('Install Android Studio first: https://developer.android.com/studio');
env.KVZ_BUILD??=path.join(home,'kvz-online','android');
const run=(c,a,o={})=>execFileSync(c,a,{cwd:R,env,stdio:'inherit',...o});
run(process.execPath,['build.mjs']);run(process.execPath,[path.join('node_modules','@capacitor','cli','bin','capacitor'),'copy','android']);
const g=path.join(R,'android'),task=process.argv[2]||'assembleDebug';win?run('cmd',['/c','.\\gradlew.bat',task,'--console=plain','-q'],{cwd:g}):run('sh',['gradlew',task,'--console=plain','-q'],{cwd:g});
if(task=='assembleDebug'){fs.mkdirSync(path.join(R,'dist'),{recursive:true});const to=path.join(R,'dist','kurds-vs-zombies.apk');fs.copyFileSync(path.join(env.KVZ_BUILD,'app','outputs','apk','debug','app-debug.apk'),to);console.log(`\n  ${to}  ${(fs.statSync(to).size/1e6).toFixed(1)} MB`)}
