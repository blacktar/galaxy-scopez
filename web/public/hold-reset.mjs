export function bindHoldReset(button,{canStart,activate,duration=1000,timerFallback=false,releaseToActivate=false,clock=()=>performance.now(),frame=requestAnimationFrame,cancelFrame=cancelAnimationFrame}){
 let hold=null;
 const cancel=()=>{if(hold){cancelFrame(hold.frame);clearTimeout(hold.timer);}hold=null;button.style.setProperty('--hold-progress','0');};
 function complete(){if(!hold)return;if(releaseToActivate){clearTimeout(hold.timer);hold.armed=true;button.style.setProperty('--hold-progress','1');return;}cancel();void activate();}
 function release(){if(hold?.armed&&canStart()){cancel();setTimeout(()=>void activate(),0);}else cancel();}
 function tick(){const h=hold;if(!h||h.armed)return;if(!canStart()){cancel();return;}const fraction=Math.min(1,(clock()-h.start)/duration);button.style.setProperty('--hold-progress',String(fraction));if(fraction>=1){complete();}else h.frame=frame(tick);}
 button.addEventListener('pointerdown',e=>{if(hold||!canStart()||e.button>0)return;e.preventDefault();button.setPointerCapture(e.pointerId);hold={id:e.pointerId,x:e.clientX,y:e.clientY,start:clock()};if(timerFallback)hold.timer=setTimeout(()=>{if(!hold||!canStart())return cancel();complete();},duration);hold.frame=frame(tick);});
 button.addEventListener('pointermove',e=>{if(hold?.id===e.pointerId){e.preventDefault();if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)cancel();}});
 button.addEventListener('pointerup',e=>{if(hold?.id===e.pointerId)release();});for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>{if(hold?.id===e.pointerId)cancel();});
 button.addEventListener('contextmenu',e=>e.preventDefault());button.addEventListener('click',e=>e.preventDefault());
 button.addEventListener('keydown',e=>{if(![' ','Enter'].includes(e.key)||e.repeat||hold||!canStart())return;e.preventDefault();hold={id:'key',start:clock()};if(timerFallback)hold.timer=setTimeout(()=>{if(!hold||!canStart())return cancel();complete();},duration);hold.frame=frame(tick);});
 button.addEventListener('keyup',()=>{if(hold?.id==='key')release();});button.addEventListener('blur',cancel);return {cancel};
}
