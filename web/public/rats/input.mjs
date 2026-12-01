import {declaredColorimetry} from '../input-colorimetry.mjs';
// Use only declared colorimetry; a matrix/primaries label does not imply a transfer.
export function resolveRatsInput(choice,signal){
 if(choice!=='auto'){const [transfer,primaries]=(choice||'').split('|');return transfer&&primaries?{transfer,primaries,source:'manual'}:null;}
 const declared=declaredColorimetry(signal);if(declared?.complete)return {transfer:declared.transfer,primaries:declared.primaries,source:'GTap'};
 signal=signal?.signal??signal;
 const transfer=({pq:'pq',hlg:'hlg',bt709:'bt709',linear:'linear'})[signal?.transfer],primaries=({bt709:'bt709',bt2020:'bt2020',dwg:'dwg'})[signal?.primaries];
 return transfer&&primaries?{transfer,primaries,source:'GTap'}:null;
}
