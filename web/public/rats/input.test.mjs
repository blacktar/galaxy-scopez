import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveRatsInput} from './input.mjs';
test('GTap PQ and HLG inherit explicit transfer and primaries',()=>{for(const t of ['pq','hlg'])assert.deepEqual(resolveRatsInput('auto',{primaries:'bt2020',transfer:t}),{transfer:t,primaries:'bt2020',source:'GTap'});});
test('GTap primaries alone never become a guessed gamma',()=>{assert.equal(resolveRatsInput('auto',{primaries:'bt709',transfer:'unknown'}),null);assert.equal(resolveRatsInput('auto',{primaries:'unknown',transfer:'unknown',domain:'working'}),null);assert.equal(resolveRatsInput('auto',null),null);});
test('explicit manual transfer remains available for incomplete declarations',()=>{assert.deepEqual(resolveRatsInput('gamma24|bt709',{primaries:'bt709',transfer:'unknown'}),{transfer:'gamma24',primaries:'bt709',source:'manual'});});
