import test from 'node:test';
import assert from 'node:assert/strict';
import {award,change,checkpoint,nextLevel,position,read} from '../src/js/services/storage.js';
import {normalize,fetchIssues} from '../src/js/services/issues.js';
import {markerFor,verifySubmission} from '../src/js/services/github.js';

const key='opencodex.course.v1';
const badges=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,true]));
function setup(record){
  const store=new Map([[key,JSON.stringify(record)],['ocx.level8.seed','original']]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)
  }});
  return store;
}
test('legacy migration keeps verification identity, badges and oldest completion date',async()=>{
  const store=setup({name:'Byte',badges:badges(7)});
  const marker=await markerFor(12);
  assert.equal(nextLevel(read()),8);
  checkpoint(8,0);
  assert.equal(JSON.parse(store.get(key)).version,3);
  assert.equal(store.get('ocx.level8.seed'),'original');
  assert.equal(await markerFor(12),marker);
  award(8,{pr:42});
  award(9);
  assert.equal(nextLevel(read()),8);
  award(8,{verified:true,pr:42,issue:12});
  const date=read().date;
  award(1);
  assert.equal(read().date,date);
  assert.deepEqual(read().badges,badges(9));
  assert.equal(read().proof.issue,12);
  assert.equal(nextLevel(read()),10);
});
test('malformed badges and storage cannot earn a certificate',()=>{
  const store=setup({badges:badges(9),pr:-1});
  assert.equal(nextLevel(read()),8);
  store.set(key,'{');
  assert.equal(nextLevel(read()),1);
  store.set(key,JSON.stringify({badges:{1:'false'},positions:{1:{page:-1}}}));
  assert.equal(nextLevel(read()),1);
});
test('stale pages and checks cannot undo progress',()=>{
  setup({});
  change(s=>s.name='Ada');
  award(1);
  assert.equal(nextLevel(read()),2);
  checkpoint(2,1,'check',2);
  checkpoint(2,1,'check',1);
  checkpoint(2,0);
  assert.deepEqual(position(2),{topic:'journey',page:1,stage:'check',step:2});
  award(2);
  checkpoint(2,1);
  assert.equal(nextLevel(read()),3);
});
test('GitHub pages exclude PRs and closed issues, and deduplicate by number',async t=>{
  const task={number:16,state:'open',assignees:[],body:'[Python/FactorsCalculator.py]'};
  assert.equal(normalize(task).status,'Available');
  const batches=[[task,{...task,number:78,state:'closed'}],[{...task,assignees:[{login:'ada'}]},{...task,number:79,pull_request:{}}]];
  t.mock.method(globalThis,'fetch',async()=>Response.json(batches.shift(),{headers:batches.length?{Link:'<next>; rel="next"'}:{}}));
  const list=await fetchIssues();
  assert.equal(list.length,1);
  assert.equal(list[0].status,'Claimed');
  assert.deepEqual(list[0].langs,['python']);
});
test('an unrelated PR cannot pass the marker check',async()=>{
  setup({});
  const result=await verifySubmission(1,'marker','C/a.c',async()=>[{body:'other'}]);
  assert.ok(!result.verified);
});
test('unavailable storage leaves lessons usable within the tab',()=>{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('denied')}});
  change(s=>s.name='Guest');
  checkpoint(1,0,'projects');
  assert.equal(position(1).stage,'projects');
  assert.equal(read().name,'Guest');
});
test('legacy completed record retains original date and profile',()=>{
  setup({badges:badges(9),date:12345,pr:44,name:'Ada',profile:'linkedin.com/in/ada'});
  change(state=>state.name='Ada Lovelace');
  assert.equal(read().date,12345);
  assert.equal(read().profile,'https://www.linkedin.com/in/ada');
  assert.equal(read().pr,44);
});
test('selecting a task does not complete practice or verification',()=>{
  setup({badges:badges(7)});
  checkpoint(8,0,'selection');
  checkpoint(8,0,'check',1);
  checkpoint(8,0,'selection');
  assert.equal(position(8).step,1);
  assert.equal(nextLevel(read()),8);
});
test('GitHub cooldown prevents another request after a rate limit',async t=>{
  const fetch=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:429,headers:{'Retry-After':'40'}}));
  await assert.rejects(fetchIssues(),/limit/);
  await assert.rejects(fetchIssues(),/limit/);
  assert.equal(fetch.mock.callCount(),1);
});

import { catalogue } from '../scripts/challenges.js';
import { challenges } from '../src/js/services/challenges.js';
import { curriculum } from '../src/js/core/curriculum.js';
test('only trusted grader paths with matching language qualify',async()=>{
  assert.deepEqual(challenges,await catalogue());
  const raw={number:16,state:'open',body:'[Python/FactorsCalculator.py]',assignees:[]};
  for(const change of [{body:''},{body:'[Python/bad;echo.py]'},{number:999},{labels:['language:c']}])
    assert.equal(normalize({...raw,...change}),null);
});
test('25 stable topics each have bounded actions and click checks',()=>{
  const topics=curriculum.slice(1).flat();
  assert.equal(new Set(topics.map(t=>t.id)).size,25);
  assert.equal(topics.length,25);
  for(const topic of topics.slice(1)){
    assert.ok(topic.actions.length&&topic.checks.length);
    for(const [,choices,i,hint] of topic.checks)assert.ok(choices.length<=3&&choices[i]&&hint);
  }
});
test('v2 semantic migration and a pending claim survive future writes',()=>{
  const point=(page,step=0,stage='check')=>({page,step,stage});
  const store=setup({version:2,positions:{
    2:point(3,2),3:point(3,1),4:point(3,1),5:point(3),6:point(3),7:point(3,4),8:point(0,0,'selection')
  }});
  store.set('ocx.level8.issue','16');
  store.set('ocx.level8.pr.16','99');
  change(s=>s.name='Sam');
  assert.deepEqual(Object.values(read().positions).map(p=>p.topic),
    ['journey','identity','restore','sync','conflict','review','claim']);
  assert.equal(position(4).step,1);
  assert.equal(position(8).stage,'selection');
  assert.equal(store.get('ocx.level8.seed'),'original');
  assert.equal(store.get('ocx.level8.pr.16'),'99');
  assert.ok(!read().badges[8]);
});
