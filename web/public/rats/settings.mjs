import {METHODS,AVERAGES} from './model.mjs';
export const RATS_DEFAULTS={input:'auto',method:'broad',average:'mean',pair:'ab',model:'direct',overlay:'61',excludePercent:'10',excludeExtremes:false};
export function ratsSettings(value={}){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid RATS settings');
 const result={...RATS_DEFAULTS,...Object.fromEntries(Object.entries(value).filter(([k])=>k in RATS_DEFAULTS))};
 const choices={input:['auto','dwgi|dwg','gamma24|bt709','gamma22|bt709','srgb|bt709','linear|dwg','linear|bt709','pq|bt2020','hlg|bt2020'],method:METHODS.map(m=>m[0]),average:AVERAGES.map(m=>m[0]),pair:['ab','am','mb'],model:['direct','combined','three'],excludePercent:['5','10','20']};
 for(const [key,allowed]of Object.entries(choices))if(!allowed.includes(result[key]))throw Error('Invalid RATS '+key);
 if(typeof result.excludeExtremes!=='boolean'||typeof result.overlay!=='string'||!Number.isFinite(Number(result.overlay))||Number(result.overlay)<0||Number(result.overlay)>100)throw Error('Invalid RATS overlay or exclusions');
 return result;
}
