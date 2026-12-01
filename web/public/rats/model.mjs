import {percentile} from './ratio-math.mjs';
export const METHODS=[
 ['population','Equal pixel thirds','Two percentile boundaries divide the positive pixel population into thirds. Identical levels stay together.'],
 ['signal','Equal signal thirds','Three equal intervals between the minimum and maximum encoded signal levels. Group measurements still use decoded linear luminance.'],
 ['linear','Equal linear-light thirds','Three equal intervals from minimum to maximum positive linear luminance.'],
 ['robust','Robust linear-light thirds','Three equal linear-light intervals between the 1st and 99th percentiles; the tails remain in the outer groups.'],
 ['stops','Equal stop thirds','Three equal stop intervals between the 1st and 99th percentiles.'],
 ['otsu','Natural groups · multi-Otsu','Two thresholds maximize separation between three groups in a 128-bin stop histogram.'],
 ['means','Natural groups · three-means','Three weighted clusters are fitted to the stop histogram. Boundaries lie halfway between cluster centers.'],
 ['broad','Broad tonal areas','A local 11×11 average of stop values defines broader areas; multi-Otsu separates them. Measurements use the original luminance.'],
 ['median','Middle band · median ±1 stop','The middle group spans one stop below to one stop above the frame’s median luminance.']
];
export const AVERAGES=[['mean','Mean · linear light'],['median','Median'],['geometric','Geometric mean']];
export function average(sorted,kind='mean'){
 if(!sorted.length)return NaN;if(kind==='median')return percentile(sorted,.5);
 const trim=kind==='trimmed'?Math.floor(sorted.length*.1):0;let total=0;
 for(let i=trim;i<sorted.length-trim;i++)total+=kind==='geometric'?Math.log(sorted[i]):sorted[i];
 const result=total/(sorted.length-2*trim);return kind==='geometric'?Math.exp(result):result;
}
function histogram(values,bins=128){let lo=Infinity,hi=-Infinity;for(const v of values)if(Number.isFinite(v)){lo=Math.min(lo,v);hi=Math.max(hi,v);}const counts=new Float64Array(bins);if(lo===hi){counts[0]=values.filter(Number.isFinite).length;return {lo,hi,counts};}if(!Number.isFinite(lo))return {lo:0,hi:0,counts};for(const v of values)if(Number.isFinite(v))counts[Math.min(bins-1,Math.floor((v-lo)/(hi-lo)*bins))]++;return {lo,hi,counts};}
export function otsuCuts(values){const {lo,hi,counts}=histogram(values),n=counts.length;if(lo===hi)return [lo,lo];const weight=new Float64Array(n+1),sum=new Float64Array(n+1);for(let i=0;i<n;i++){weight[i+1]=weight[i]+counts[i];sum[i+1]=sum[i]+counts[i]*(i+.5);}const score=(a,b)=>{const w=weight[b]-weight[a],s=sum[b]-sum[a];return w?s*s/w:-Infinity;};let best=-Infinity,cuts=null;for(let i=1;i<n-1;i++)if(weight[i])for(let j=i+1;j<n;j++){const s=score(0,i)+score(i,j)+score(j,n);if(s>best){best=s;cuts=[lo+(hi-lo)*i/n,lo+(hi-lo)*j/n];}}return cuts??[lo+(hi-lo)/2,lo+(hi-lo)/2];}
export function meansCuts(values){const {lo,hi,counts}=histogram(values),n=counts.length;if(lo===hi)return [lo,lo];const sorted=[...values].filter(Number.isFinite).sort((a,b)=>a-b),centers=[percentile(sorted,1/6),percentile(sorted,.5),percentile(sorted,5/6)];
 // Distinct deterministic seeds keep a rare bright population available to the fit.
 if(new Set(centers).size<3){centers[0]=lo;centers[1]=(lo+hi)/2;centers[2]=hi;}
 for(let iter=0;iter<32;iter++){const totals=[0,0,0],weights=[0,0,0];for(let i=0;i<n;i++)if(counts[i]){const v=lo+(i+.5)*(hi-lo)/n;let k=0;for(let j=1;j<3;j++)if(Math.abs(v-centers[j])<Math.abs(v-centers[k]))k=j;totals[k]+=v*counts[i];weights[k]+=counts[i];}let delta=0;for(let k=0;k<3;k++)if(weights[k]){const next=totals[k]/weights[k];delta=Math.max(delta,Math.abs(next-centers[k]));centers[k]=next;}centers.sort((a,b)=>a-b);if(delta<1e-8)break;}
 return [(centers[0]+centers[1])/2,(centers[1]+centers[2])/2];
}
function boxMean(values,width,height,radius=5){const stride=width+1,sum=new Float64Array(stride*(height+1)),count=new Uint32Array(sum.length),out=new Float64Array(values.length);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y+1)*stride+x+1,v=values[y*width+x],valid=Number.isFinite(v);sum[i]=(valid?v:0)+sum[i-1]+sum[i-stride]-sum[i-stride-1];count[i]=Number(valid)+count[i-1]+count[i-stride]-count[i-stride-1];}for(let y=0;y<height;y++)for(let x=0;x<width;x++){const x0=Math.max(0,x-radius),x1=Math.min(width,x+radius+1),y0=Math.max(0,y-radius),y1=Math.min(height,y+radius+1),a=y0*stride+x0,b=y0*stride+x1,c=y1*stride+x0,d=y1*stride+x1,n=count[d]-count[b]-count[c]+count[a];out[y*width+x]=n?(sum[d]-sum[b]-sum[c]+sum[a])/n:NaN;}return out;}
export function analyzeTones(data,{method='otsu',estimator='mean',cuts:held=null,excludeExtremes=false,excludePercent=10}={}){
 if(!METHODS.some(m=>m[0]===method)||!AVERAGES.some(a=>a[0]===estimator))throw Error('Unknown RATS method');
 if(![5,10,20].includes(excludePercent))throw Error('Invalid exclusion percentage');
 const plane=data.planes?.find(p=>p.name==='exposureImage');if(!plane||!data.exposureImage)return null;const width=plane.width/2,height=plane.height,values=new Float32Array(data.exposureImage.buffer,data.exposureImage.byteOffset,data.exposureImage.length),n=width*height,linear=new Float64Array(n),encoded=new Float64Array(n),features=new Float64Array(n),positive=[];
 for(let i=0;i<n;i++){const y=values[i*2+1];linear[i]=y;encoded[i]=values[i*2];if(y>0&&Number.isFinite(y))positive.push(y);features[i]=y>0&&Number.isFinite(y)?Math.log2(y):NaN;}
 positive.sort((a,b)=>a-b);const samplingLo=-Infinity,samplingHi=Infinity,training=positive;const labels=new Uint8Array(n);labels.fill(255);const groups=[[],[],[]],valid=training.length;let feature=features,cuts=[NaN,NaN];
 if(valid){const minimum=training[0],maximum=training.at(-1),unique=minimum===maximum?1:new Set(training).size;
  if(method==='linear'||method==='robust'){feature=linear;const lo=method==='robust'?percentile(training,.01):minimum,hi=method==='robust'?percentile(training,.99):maximum;cuts=[lo+(hi-lo)/3,lo+2*(hi-lo)/3];}
  else if(method==='population')cuts=[Math.log2(percentile(training,1/3)),Math.log2(percentile(training,2/3))];
  else if(method==='signal'){feature=encoded;let lo=Infinity,hi=-Infinity;for(let i=0;i<n;i++)if(Number.isFinite(features[i])&&Number.isFinite(encoded[i])&&linear[i]>=samplingLo&&linear[i]<=samplingHi){lo=Math.min(lo,encoded[i]);hi=Math.max(hi,encoded[i]);}cuts=[lo+(hi-lo)/3,lo+2*(hi-lo)/3];}
  else if(method==='stops'){const lo=Math.log2(percentile(training,.01)),hi=Math.log2(percentile(training,.99));cuts=[lo+(hi-lo)/3,lo+2*(hi-lo)/3];}
  else if(method==='median'){const center=Math.log2(percentile(training,.5));cuts=[center-1,center+1];}
  else {if(method==='broad')feature=boxMean(features,width,height);const fit=Array.from(feature,(v,i)=>linear[i]>=samplingLo&&linear[i]<=samplingHi?v:NaN);cuts=method==='means'?meansCuts(fit):otsuCuts(fit);}
  if(held){if(!Array.isArray(held)||held.length!==2||!held.every(Number.isFinite)||held[0]>held[1])throw Error('Invalid held boundaries');cuts=[...held];}
  for(let i=0;i<n;i++)if(Number.isFinite(features[i])&&Number.isFinite(feature[i])){let k=!held&&unique===1?1:!held&&unique===2?(linear[i]===minimum?0:2):feature[i]<=cuts[0]?0:feature[i]<=cuts[1]?1:2;labels[i]=k;if(linear[i]>=samplingLo&&linear[i]<=samplingHi)groups[k].push(i);}
 }
 // Rank exclusion areas by a local 5x5 mean, but measure retained original samples.
 const exclusionRank=excludeExtremes?boxMean(Float64Array.from(linear,(v,i)=>Number.isFinite(features[i])?v:NaN),width,height,2):linear;
 for(const g of groups)g.sort((a,b)=>exclusionRank[a]-exclusionRank[b]||a-b);const included=new Uint8Array(n),sampled=groups.map(g=>{const cut=excludeExtremes?Math.floor(g.length*excludePercent/100):0;const kept=cut?g.slice(cut,g.length-cut):g;for(const i of kept)included[i]=1;return kept;}),levels=sampled.map(g=>average(g.map(i=>linear[i]).sort((a,b)=>a-b),estimator));
 const displayMask=included,displayClasses=Uint8Array.from(labels,(k,i)=>k===255?255:included[i]?k:3);
 const preview=data.planes?.find(p=>p.name==='preview'),sourcePixels=preview&&data.preview?.length===preview.width*preview.height&&data.preview.length>1?new Uint32Array(n):null;if(sourcePixels)for(let y=0;y<height;y++)for(let x=0;x<width;x++)sourcePixels[y*width+x]=data.preview[Math.min(preview.height-1,Math.floor((y+.5)*preview.height/height))*preview.width+Math.min(preview.width-1,Math.floor((x+.5)*preview.width/width))];
 const assigned=sampled.reduce((n,g)=>n+g.length,0);return {width,height,values,labels,included,displayMask,displayClasses,sourcePixels,levels,counts:sampled.map(g=>g.length),valid:assigned,total:n,excluded:n-assigned,cuts,method,estimator,excludeExtremes,excludePercent,detailBounds:[percentile([...encoded].filter(Number.isFinite).sort((a,b)=>a-b),.01),percentile([...encoded].filter(Number.isFinite).sort((a,b)=>a-b),.99)]};
}
export const PALETTE=[[222,137,72],[157,157,157],[65,183,211]];
export const EXCLUDED_COLOR=[200,200,200];
// Appearance never participates in classification or measurement.
export function tonePixels(analysis,{overlay=.8}={}){
 const {labels,included,displayMask,sourcePixels,values}=analysis,pixels=new Uint8ClampedArray(labels.length*4),opacity=Math.max(0,Math.min(1,overlay));
 for(let i=0;i<labels.length;i++){
  const q=sourcePixels?.[i],value=values[i*2],gray=Number.isFinite(value)?Math.max(0,Math.min(1,value))*255:0;
  const rgb=sourcePixels?[q&255,(q>>>8)&255,(q>>>16)&255]:[gray,gray,gray],k=labels[i];
  const mask=displayMask?.[i]??included[i];
  for(let ch=0;ch<3;ch++)pixels[i*4+ch]=k===255?rgb[ch]:rgb[ch]*(1-opacity)+(EXCLUDED_COLOR[ch]*(1-mask)+PALETTE[k][ch]*mask)*opacity;
  pixels[i*4+3]=255;
 }
 return pixels;
}

// Separate source and overlay rasters: opacity is applied once to the whole
// overlay canvas, including the exclusion gray.
export function sourceRaster(analysis){const {labels,sourcePixels,values}=analysis,pixels=new Uint8ClampedArray(labels.length*4);for(let i=0;i<labels.length;i++){if(sourcePixels){const q=sourcePixels[i];pixels.set([q&255,q>>>8&255,q>>>16&255,255],i*4);}else{const v=values[i*2],gray=Number.isFinite(v)?Math.max(0,Math.min(1,v))*255:0;pixels.set([gray,gray,gray,255],i*4);}}return pixels;}
export function overlayRaster(analysis){const {displayClasses}=analysis,pixels=new Uint8ClampedArray(displayClasses.length*4),colors=[...PALETTE,EXCLUDED_COLOR];for(let i=0;i<displayClasses.length;i++){const k=displayClasses[i];if(k===255)continue;pixels.set([...colors[k],255],i*4);}return pixels;}
