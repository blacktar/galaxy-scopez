import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';

export function readNativeHelperEndpoint(){
 const directory=`/tmp/galaxy-scopez-control-${process.getuid()}`,file=path.join(directory,'endpoint.json');
 try{
  for(const name of [directory,file]){const st=fs.lstatSync(name);if(st.isSymbolicLink()||st.uid!==process.getuid()||(st.mode&0o077))return null;}
  if(fs.statSync(file).size>4096)return null;
  const info=JSON.parse(fs.readFileSync(file,'utf8'));
  if(info.schema!==1||info.bundleID!=='com.vidarandersen.ghettoscopez'||!Number.isInteger(info.pid)||info.pid<1||typeof info.appPath!=='string'||info.appPath.length>4096||!path.isAbsolute(info.appPath)||!info.appPath.endsWith('.app')||!fs.statSync(info.appPath).isDirectory())return null;
  return info;
 }catch{return null;}
}
const isAlive=pid=>{try{process.kill(pid,0);return true;}catch(error){return error.code!=='ESRCH';}};
function openHelper(info){return new Promise((resolve,reject)=>{
 const args=['-g','-n',info.appPath,'--args','--adopt-host'];
 if(typeof info.developmentHost==='string')args.push('--development-host',info.developmentHost);
 const child=spawn('/usr/bin/open',args,{stdio:'ignore'});child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error('Native helper launch failed')));
});}
// An unexpected process exit leaves its private endpoint behind. Intentional Quit
// removes it and stops GS; missing endpoints never trigger resurrection.
export function createNativeHelperWatchdog({read=readNativeHelperEndpoint,alive=isAlive,launch=openHelper,now=Date.now,report=console.warn,interval=1000,cooldown=5000,limit=3,windowMs=60000}={}){
 let timer=null,stopped=false,busy=false,lastAttempt=-Infinity,attempts=[];
 async function tick(){
  if(stopped||busy)return;
  const info=read();if(!info||alive(info.pid))return;
  const time=now();attempts=attempts.filter(at=>time-at<windowMs);
  if(time-lastAttempt<cooldown||attempts.length>=limit)return;
  busy=true;lastAttempt=time;attempts.push(time);
  try{await launch(info);report('GS native helper exited; relaunched without replaying commands.');}catch(error){report('GS native helper recovery: '+error.message);}finally{busy=false;}
 }
 return {tick,start(){if(!timer&&!stopped){timer=setInterval(()=>void tick(),interval);timer.unref?.();}},stop(){stopped=true;if(timer)clearInterval(timer);timer=null;}};
}
