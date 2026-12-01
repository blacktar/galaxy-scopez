import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SCOPE_NAMES,validLayout,analysisScopes,assignSlot} from './public/layout.mjs';
import {validateInstances} from './public/settings-file.mjs';
import {ratsSettings} from './public/rats/settings.mjs';
test('experimental RATS can occupy independent layout slots and requests the source exposure plane',()=>{assert.match(SCOPE_NAMES[23],/RATS.*experimental/);const layout=[23,23,1,7];assert.ok(validLayout(layout));assert.deepEqual(analysisScopes([23,-1,-1,-1]),[16]);assert.deepEqual(assignSlot(layout,2,23),[23,23,23,7]);});
test('RATS per-scope choices survive portable instance validation and reject invalid settings',()=>{const settings=ratsSettings({method:'broad',average:'geometric',pair:'am',excludeExtremes:true,excludePercent:'20',overlay:'37'}),items=[{id:'slot0-scope23-123',type:23,appearances:{},rats:settings},null,null,null];const restored=validateInstances(JSON.parse(JSON.stringify(items)),[23,-1,-1,-1]);assert.deepEqual(restored[0].rats,settings);assert.equal(ratsSettings().overlay,'61');assert.throws(()=>ratsSettings({overlay:'NaN'}));assert.throws(()=>ratsSettings({excludePercent:'80'}));assert.throws(()=>ratsSettings({input:'bt709-guess'}));});
