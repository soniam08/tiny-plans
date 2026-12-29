import test from 'node:test';
import assert from 'node:assert/strict';
import { presets,key,validKind,safeLink,readIdeas,pickIdea } from '../src/ideas.js';
const storage=value=>({getItem:name=>{assert.equal(name,key);return value}});
test('normalizes valid plans and filters malformed ones',()=>{
 const raw=[null,{id:'x',title:'  Mi paseo  ',kind:'activity',link:'https://example.com'},{id:'y',title:'test',kind:'bad'},{id:'z',title:' ',kind:'food'}];
 assert.deepEqual(readIdeas(storage(JSON.stringify(raw))),[{id:'x',title:'Mi paseo',kind:'activity',link:'https://example.com/'}]);
});
test('keeps deliberately empty lists and handles unavailable storage',()=>{
 assert.deepEqual(readIdeas(storage('[]')),[]);
 assert.deepEqual(readIdeas(storage('invalid json')),presets);
 assert.deepEqual(readIdeas({getItem(){throw Error('disabled')}}),presets);
});
test('rejects unusable category and dangerous or credential-bearing URLs',()=>{
 assert(validKind('food'));assert(!validKind('both'));
 for(const url of ['javascript:alert(1)','file:///tmp','https://user:pass@example.com','not a url'])assert.equal(safeLink(url),'');
});
test('does not repeat where alternatives exist; handles single and empty categories',()=>{
 const previous=presets[0];
 const next=pickIdea(presets,'food',previous.id,()=>0);
 assert.equal(next.kind,'food');assert.notEqual(next.id,previous.id);
 assert.equal(pickIdea([previous],'food',previous.id,()=>0),previous);
 assert.equal(pickIdea([],'food',null,()=>0),undefined);
});
test('duplicate legacy IDs never leave a nonempty category without a choice',()=>{
 const plans=[{id:'same',kind:'food',title:'A'},{id:'same',kind:'food',title:'B'}];
 assert.equal(pickIdea(plans,'food','same',()=>.9).title,'B');
});
