import test from 'node:test';import assert from 'node:assert/strict';
import {createNativeHelperWatchdog} from './native-helper-watchdog.mjs';
const helper={pid:42,appPath:'/tmp/Test.app',developmentHost:'/repo'};
test('unexpected helper exit restarts only the helper; healthy or deliberately removed endpoint does not restart',async()=>{
 let endpoint=helper,live=true;const calls=[];
 const guard=createNativeHelperWatchdog({read:()=>endpoint,alive:()=>live,launch:async info=>calls.push(info),report:()=>{}});
 await guard.tick();assert.equal(calls.length,0);
 live=false;await guard.tick();assert.deepEqual(calls,[helper]);
 endpoint=null;await guard.tick();assert.equal(calls.length,1);
 guard.stop();await guard.tick();assert.equal(calls.length,1);
});
test('recovery is bounded, never queues duplicate launches and permits later recovery',async()=>{
 let time=0,finish;const calls=[];const guard=createNativeHelperWatchdog({read:()=>helper,alive:()=>false,now:()=>time,report:()=>{},launch:()=>{calls.push(time);return new Promise(resolve=>finish=resolve);}});
 const pending=guard.tick();await guard.tick();assert.equal(calls.length,1);finish();await pending;
 time=1000;await guard.tick();assert.equal(calls.length,1);
 for(time of [5000,10000]){const job=guard.tick();finish();await job;}
 time=20000;await guard.tick();assert.equal(calls.length,3);
 time=70000;const job=guard.tick();finish();await job;assert.equal(calls.length,4);guard.stop();
});
test('launch failure releases recovery state; no native action is retried',async()=>{
 let time=0,calls=0;const messages=[];const guard=createNativeHelperWatchdog({read:()=>helper,alive:()=>false,now:()=>time,launch:async info=>{assert.deepEqual(Object.keys(info).sort(),['appPath','developmentHost','pid']);calls++;throw Error('Cannot launch');},report:text=>messages.push(text)});
 await guard.tick();time=5000;await guard.tick();assert.equal(calls,2);assert.equal(messages.length,2);guard.stop();
});

test('a real isolated helper process exiting triggers one recovery',async()=>{
 const {spawn}=await import('node:child_process');const {once}=await import('node:events');
 const child=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore'});await once(child,'spawn');
 let launches=0;const guard=createNativeHelperWatchdog({read:()=>({...helper,pid:child.pid}),launch:async()=>launches++,report:()=>{}});
 try{await guard.tick();assert.equal(launches,0);const exited=once(child,'exit');child.kill('SIGKILL');await exited;await guard.tick();assert.equal(launches,1);await guard.tick();assert.equal(launches,1);}finally{guard.stop();child.kill();}
});
