import {configuration} from './scopes.mjs';import{FIELDS}from './public/scope-wire.mjs';
export function decodeSparseMetal(buffer,h,meta,signal){
 const c=configuration(meta.analysis.config),s=meta.analysis.summary,{cubeStats:st,cubeTiming:timing}=s,n=c.cubeResolution,x1=c.x1??h.width,y1=c.y1??h.height,pixels=(x1-c.x0)*(y1-c.y0);
 if(c.activeScopes.length!==1||c.activeScopes[0]!==8||c.isolation!=='off'||c.min!==0||c.max!==1||x1>h.width||y1>h.height||pixels<1)throw Error('Invalid sparse Metal configuration');
 if(!st||['plotted','outside','invalid','occupied'].some(k=>!Number.isInteger(st[k])||st[k]<0||st[k]>pixels)||st.plotted+st.outside+st.invalid!==pixels||st.occupied>st.plotted)throw Error('Invalid sparse Metal statistics');
 if(!timing||['gpuMs','totalMs','workspaceBytes'].some(k=>!Number.isFinite(timing[k])||timing[k]<0)||timing.workspaceBytes>268435472)throw Error('Invalid sparse Metal timing');
 const d=new DataView(buffer),at=32+h.ml,count=d.getUint32(at,true);if(count!==st.occupied||h.bytes!==Math.max(88,4+count*8))throw Error('Invalid sparse Metal length');
 for(let i=at+4+count*8;i<buffer.byteLength;i++)if(d.getUint8(i)!==0)throw Error('Invalid sparse Metal padding');
 const cube=new Uint32Array(Math.max(1,Math.ceil(count*2/16384))*16384);let previous=-1,total=0;for(let i=0;i<count;i++){const ix=d.getUint32(at+4+i*8,true),value=d.getUint32(at+8+i*8,true);if(ix<=previous||ix>=n**3||!value||value>pixels)throw Error('Invalid sparse Metal bin');previous=ix;total+=value;cube[i*2]=ix;cube[i*2+1]=value;}if(total!==st.plotted)throw Error('Sparse Metal count mismatch');
 const planes=Object.fromEntries(FIELDS.map(name=>[name,name==='cube'?cube:new Uint32Array(1)])),indices=Object.fromEntries(FIELDS.map(name=>[name,name==='cube'?null:[]]));
 const empty={min:null,max:null,invalid:0,under:0,over:0,viewportUnder:0,viewportOver:0};Object.assign(s,{stats:['R','G','B','Yprime'].map(name=>({name,...empty})),rawStats:['Rcode','Gcode','Bcode'].map(name=>({name,...empty})),splitStats:['low','mid','high'].map(name=>({name,pixels:0,plotted:0,outside:0})),twinStats:{upper:{plotted:0,outside:0,invalid:0,gamut:0},lower:{plotted:0,outside:0,invalid:0,gamut:0}},vectorOutside:0});
 return {width:h.width,height:h.height,kind:'Resolve',signal,frameId:`${meta.producer}:${meta.instanceId}:${h.seq}`,timestamp:{clock:'producer-timeline-frames',value:meta.time},capture:{...meta,sequence:h.seq,receivedAt:Date.now()},gpu:{config:c,planes,indices,summary:s}};
}
