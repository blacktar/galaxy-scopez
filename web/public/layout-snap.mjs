export function snapPoints(tracks,index,minGap){
 const low=tracks[index-1]+minGap,high=tracks[index+1]-minGap;
 const points=[tracks[index],(tracks[index-1]+tracks[index+1])/2];
 for(let n=2;n<=4;n++)for(let i=1;i<n;i++)points.push(i/n);
 return [...new Set(points.filter(x=>x>=low-1e-8&&x<=high+1e-8).map(x=>Math.round(x*1e8)/1e8))].sort((a,b)=>a-b);
}
export function snapped(value,points){return points.reduce((best,p)=>Math.abs(p-value)<Math.abs(best-value)?p:best,points[0]);}

// Match the audition's usable panel margins at every viewport size.
export function resizeMinGap(axis,length){return axis==='x'?Math.min(.16,Math.max(.07,110/length)):Math.min(.18,Math.max(.07,90/length));}
