// Run separately against npm run dev. All external traffic is intercepted.
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e);console.error(e)});
  const base='http://127.0.0.1:3000/';
  const task={number:77,title:'New task',body:'[Python/new.py]',assignees:[],state:'open'};
  const other={...task,number:78,body:'[C/file.c]'};
  const sha='a'.repeat(40);
  let offline=false,body='',hold;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1')return route.continue();
    if(url.hostname!=='api.github.com'||offline)return route.abort();
    const path=url.pathname.split('/OpenCode')[1];
    const pr={number:99,body,user:{id:5,login:'ada'},state:'open',base:{repo:{full_name:'silven-mohan/OpenCode'},ref:'main'},head:{sha}};
    const data={
      '/issues':[task,other],'/issues/77':task,'/pulls':[pr],'/pulls/99':pr,
      '/pulls/99/files':[{filename:'Python/new.py',status:'modified'}],
      '/actions/workflows/469508874/runs':{workflow_runs:[{id:3,run_attempt:1,workflow_id:469508874,path:'.github/workflows/verify.yml',display_title:'OpenCodeX PR #99',head_sha:sha,event:'pull_request',status:'completed',conclusion:'success'}]},
      '/actions/runs/3/attempts/1/jobs':{jobs:['Check issue and changed files','Test issue #77'].map(name=>({name,head_sha:sha,conclusion:'success'}))},
      '/contributors':[{login:'ada',id:5,type:'User'}]
    };
    const json=JSON.stringify(data[path]);
    if(hold&&path==='/issues')await hold();
    await route.fulfill({contentType:'application/json',body:json});
  });
  const click=s=>page.locator(s).first().evaluate(el=>el.click());
  const start='[data-panel=learn]',next='[data-lesson=next]';
  const record=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('opencodex.course.v1')));
  async function layout(){
    for(const width of [375,768,1440]){
      await page.setViewportSize({width,height:850});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url()+' '+width);
    }
  }
  await page.goto(base);
  await layout();
  assert.equal(await page.textContent(start),'Start learning');
  await click('#byte');
  assert.ok(await page.isVisible('#bubble'));
  await click(start);
  await page.fill('#learner-name','Ada');
  await click('#learner-form button');
  await page.waitForSelector('#open-copy:visible');
  await click('[data-panel=check]');
  await click('[data-panel=correct]');
  await page.reload();
  for(const i of [0,3,4])await click('.project input[value="'+i+'"]');
  await click('[data-panel=grade]');
  await page.goto(base);
  assert.match(await page.textContent(start),/Level 2/);
  await click(start);
  await page.waitForSelector(next);
  for(let i=0;i<4;i++)await click(next);
  for(const [step,answers] of [['0',['GitHub','Git']],['1',['Local','Remote']]]){
    for(const [i,value] of answers.entries())await click('input[name=choice'+i+'][value="'+value+'"]');
    await click('[data-task=check-'+step+']');
    await page.reload();
  }
  for(let i=0;i<4;i++)await click('[data-node="'+i+'"]');
  await click('[data-task=finish]');
  await click('.continue-level');
  await page.waitForURL('**/#git-setup');
  await page.waitForSelector('text=Is Git installed?');
  for(let i=0;i<4;i++)await click(next);
  for(const commands of [[1],[0,2],[2,0,1]]){
    for(const i of commands)await click('[data-command="'+i+'"]');
    await click('[data-setup=grade]');
  }
  // Try the offered answers through the actual grading handlers.
  async function practice(n){
    await page.waitForFunction(n=>document.querySelector('.page-count')?.textContent.startsWith('Level '+n+' '),n);
    for(let count=0;count<80;count++){
      if(await page.isVisible('.awarded')||await page.isVisible('#task-choice'))return;
      if(!await page.isVisible('dialog')){
        if(n===4&&(await record()).positions[4].page===1){
          await page.reload();
          assert.match(await page.textContent('.page-count'),/2 of 4/);
        }
        await click(next);
        continue;
      }
      await page.evaluate(()=>{
        for(const b of document.querySelectorAll('.practice-option')){
          b.click();
          if(!b.isConnected)break;
        }
      });
      if(n===4&&count===1){
        const saved=await record();
        await page.reload();
        assert.deepEqual((await record()).positions,saved.positions);
        assert.ok(await page.isVisible('.practice-option'));
      }
    }
    throw Error('Stuck at '+n);
  }
  for(let n=4;n<=7;n++){
    await click('.continue-level');
    await page.waitForFunction(n=>document.querySelector('.page-count')?.textContent.startsWith('Level '+n+' '),n);
    if(n===5){
      await click('.gh-peek');
      await page.locator('.github-example img').evaluate(img=>img.decode());
      await click('dialog .close');
    }
    await practice(n);
    console.log('Completed',n);
  }
  await page.goto(base);
  assert.match(await page.textContent(start),/Level 8/);
  await click(start);
  const row='[data-issue="77"]',menu='#task-choice';
  await page.waitForSelector(row);
  await layout();
  // Leave the level while a request is stalled and return to a new list.
  let release,started;
  const waiting=new Promise(resolve=>started=resolve);
  hold=()=>new Promise(resolve=>{release=resolve;started()});
  await click('#refresh-board');
  await waiting;
  hold=null;
  await click('.exit-lesson');
  await page.waitForSelector(start);
  task.title='Updated issue';
  await click(start);
  await page.waitForSelector(row+' .issue-title:text("Updated issue")');
  release();
  await click(row);
  assert.match(await page.textContent('#task-choice option:checked'),/Updated issue/);
  assert.equal(await page.inputValue(menu),'77');
  await page.selectOption(menu,'78');
  await page.reload();
  assert.equal(await page.inputValue(menu),'78');
  await click('dialog .close');
  await click('#my-contribution');
  assert.equal(await page.inputValue(menu),'78');
  await page.selectOption(menu,'77');
  const refresh=async()=>{
    await page.waitForSelector('#refresh-board:enabled');
    await click('#refresh-board');
    await page.waitForSelector('#refresh-board:enabled');
  };
  task.assignees=[{login:'ada',id:5}];
  await refresh();
  assert.match(await page.textContent('#claim-tip'),/@ada/);
  await page.evaluate(()=>{const filter=document.querySelector('#issue-filter');filter.value='claimed';filter.onchange()});
  await page.waitForSelector(row);
  assert.match(await page.textContent(row),/@ada/);
  task.assignees=[{login:'grace',id:6}];
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.waitForSelector('#refresh-board:enabled');
  assert.match(await page.textContent('#claim-tip'),/@grace/);
  assert.match(await page.textContent(row),/@grace/);
  task.assignees=[];
  await refresh();
  assert.equal(await page.locator(row).count(),0);
  await page.evaluate(()=>{const filter=document.querySelector('#issue-filter');filter.value='available';filter.onchange()});
  await page.waitForSelector(row);
  task.state='closed';
  await refresh();
  assert.equal(await page.locator(row).count(),0);
  assert.match(await page.textContent('#task-choice option:checked'),/Saved/);
  offline=true;
  await refresh();
  assert.match(await page.textContent('.submission small'),/cached/);
  assert.equal(await page.locator('[data-issue="78"]').count(),1);
  offline=false;
  task.state='open';
  task.assignees=[{login:'ada',id:5}];
  await click('dialog .close');
  await practice(8);
  await page.waitForSelector('#verify-pr');
  body=await page.textContent('.device-tip code');
  await page.reload();
  await page.waitForSelector('#verify-pr');
  assert.equal(await page.textContent('.device-tip code'),body);
  await click('#verify-pr');
  await page.waitForSelector('.proof-link');
  await click('.continue-level');
  await practice(9);
  const saved=await record();
  assert.equal(Object.keys(saved.badges).length,9);
  await page.goto(base);
  assert.equal(await page.textContent(start),'View certificate');
  await click(start);
  await page.waitForSelector('.paper');
  assert.equal((await record()).date,saved.date);
  await layout();
  const download=async selector=>{
    const [file]=await Promise.all([page.waitForEvent('download'),click(selector)]);
    assert.equal(await file.failure(),null);
  };
  await download('#download-card');

  await page.waitForSelector('#share-card:enabled',{timeout:12000});
  await click('#share-card');
  assert.match(await page.getAttribute('.share-post .primary','href'),/linkedin.com/);
  await download('.share-post [download]');
  await page.goto(base+'contributors/');
  await page.waitForSelector('.heart');
  await page.waitForSelector('.people a[href="https://github.com/ada"]',{state:'attached'});
  for(const name of ['privacy','storage','terms','credits','feedback']){
    assert.equal((await page.goto(base+name+'/')).status(),200);
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(base+'#open-source');
  await page.waitForSelector('.typing-caret');
  await page.waitForSelector('.speech.typing');
  await click('[data-panel=check]');
  assert.equal(await page.isVisible('dialog'),false);
  assert.deepEqual(errors,[]);
  console.log('Course and certificate passed');
}finally{await browser.close()}
