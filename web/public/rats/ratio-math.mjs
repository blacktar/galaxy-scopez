export const number=(v,d=2)=>Number.isFinite(v)?Number(v.toFixed(d)).toString():'—';
export function ratioText(r){return r>0&&Number.isFinite(r)?`${number(r)}:1 / ${number(Math.log2(r))} ${Math.abs(Math.log2(r)-1)<1e-8?'Stop':'Stops'}`:'—';}
export function percentile(sorted,q){if(!sorted.length)return NaN;const at=(sorted.length-1)*q,i=Math.floor(at),f=at-i;return sorted[i]+(sorted[Math.min(i+1,sorted.length-1)]-sorted[i])*f;}
export function measurement(levels,{model='direct',pair='ab'}={}){
 const [a,m,b]=levels,[hi,lo]=pair==='am'?[a,m]:pair==='mb'?[m,b]:[a,b];
 if(![hi,lo].every(v=>v>0&&Number.isFinite(v)))return null;
 if(model==='three')return levels.every(v=>v>0&&Number.isFinite(v))?{ratio:a/b,stops:Math.log2(a/b),upper:a,lower:b,triplet:levels.map(v=>v/b)}:null;
 const upper=model==='combined'?hi+lo:hi,ratio=upper/lo;
 return {ratio,stops:Math.log2(ratio),upper,lower:lo};
}

