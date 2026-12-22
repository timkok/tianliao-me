import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

// Load made-up change files through the same code the build uses.
function load(files){
 const dir=mkdtempSync(join(tmpdir(),'tl-changes-'));
 try{
  writeFileSync(join(dir,'legacy'),JSON.stringify([['Search','搜索']]));
  for(const [name,x] of Object.entries(files))writeFileSync(join(dir,name),typeof x==='string'?x:JSON.stringify(x));
  const code='import sys,json;sys.path.insert(0,"scripts");import fragments;print(json.dumps(fragments.load(sys.argv[1],sys.argv[1]+"/legacy")))';
  const run=spawnSync('python3',['-c',code,dir],{encoding:'utf8'});
  return run.status===0?JSON.parse(run.stdout):run.stderr;
 }finally{rmSync(dir,{recursive:true})}
}
const note={date:'2026-12-22',zh:'甲',en:'A'};

test('change files merge by date and file name, and may repeat an identical translation',()=>{
 const [notes,pairs]=load({
  '2026-12-23-a.json':{date:'2026-12-23',zh:'丙',en:'C'},
  '2026-12-22-b.json':{date:'2026-12-22',zh:'乙',en:'B',translations:[['Search','搜索'],['Reset','重置']]},
  '2026-12-22-a.json':{...note,translations:[['Reset','重置']]},
 });
 assert.deepEqual(notes,[['2026-12-22','甲'],['2026-12-22','乙'],['2026-12-23','丙']]);
 assert.deepEqual(pairs,[['Search','搜索'],['A','甲'],['Reset','重置'],['B','乙'],['C','丙']]);
});

test('a faulty change file stops the build and is named',()=>{
 const cases=[
  ['2026-12-22-a.json',{...note,en:''},/required/],
  ['2026-12-22-a.json',{...note,zh:undefined},/required/],
  ['2026-12-22-a.json',{...note,en:'中文'},/must be English/],
  ['2026-12-21-a.json',note,/same date/],
  ['2026-02-30-a.json',{...note,date:'2026-02-30'},/not a real day/],
  ['2026-12-22-a.json',{...note,translation:[]},/use only/],
  ['2026-12-22-a.json',{...note,translations:[['Search','查找']]},/conflicts/],
  ['2026-12-22-a.json',{...note,translations:[['Only English']]},/pairs/],
  ['2026-12-22-a.json','{',/invalid JSON/],
 ];
 for(const [name,x,why] of cases){
  const error=load({[name]:x});
  assert.equal(typeof error,'string',JSON.stringify(x));
  assert.match(error,why);
  assert.ok(error.includes('changes/'+name));
 }
});
