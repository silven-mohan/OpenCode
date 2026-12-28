// Run separately against npm run dev. All external traffic is intercepted.
import { checks, actions } from './answers.mjs';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
try{
  const context=await browser.newContext({hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e);console.error(e)});
  const base='http://127.0.0.1:'+(process.env.PORT||3000)+'/';
  const c=process.env.TRACK==='C';
  const id=c?9:16,otherID=c?16:9;
  const file=c?'C/EvenNOddFinder.c':'Python/FactorsCalculator.py';
  const task={number:id,title:'New task',body:'['+file+']',assignees:[],state:'open'};
  const other={...task,number:otherID,body:c?'[Python/FactorsCalculator.py]':'[C/EvenNOddFinder.c]'};
  const sha='a'.repeat(40);
  let scenario='ok',reads=0;
  let offline=false,body='',hold;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(route.request().method()!=='GET'){ errors.push('Unexpected upload');return route.abort(); }
    if(url.hostname==='127.0.0.1')return route.continue();
    if(url.hostname!=='api.github.com'||offline)return route.abort();
    const path=url.pathname.split('/OpenCode')[1];
    const pr={number:99,body,user:{id:5,login:'ada'},state:'open',base:{repo:{full_name:'silven-mohan/OpenCode'},ref:'main'},head:{sha}};
    if(!c){pr.state='closed';pr.merged_at='2026-01-01'}
    if(scenario==='marker')pr.body='Fixes #'+id;
    const data={
      '/issues':[task,other,{...task,number:192,title:'Maintainer test',body:''}],['/issues/'+id]:task,'/pulls':[pr],'/pulls/99':pr,
      '/pulls/99/files':[{filename:scenario==='file'?'other.md':file,status:'modified'}],
      '/actions/workflows/469508874/runs':{workflow_runs:[{id:3,run_attempt:1,workflow_id:469508874,path:'.github/workflows/verify.yml',display_title:'OpenCodeX PR #99',head_sha:sha,event:'pull_request',status:'completed',conclusion:scenario==='failed'?'failure':'success'}]},
      '/actions/runs/3/attempts/1/jobs':{jobs:['Check issue and changed files','Test issue #'+id].map(name=>({name,head_sha:sha,conclusion:'success'}))},
      '/contributors':[{login:'ada',id:5,type:'User'}]
    };
    if(path==='/pulls/99'&&scenario==='head'&&++reads===3)pr.head.sha='b'.repeat(40);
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
  await page.goto(base+'#issues');
  for(const width of [320,375,768,1440]){
    await page.setViewportSize({width,height:850});
    const help=page.locator('header .discord-help');
    assert.equal(await help.getAttribute('href'),'https://discord.gg/UKW8YWqHv');
    const link=await help.boundingBox(),exit=await page.locator('.exit-lesson').boundingBox();
    assert.ok(link.x+link.width<=exit.x && Math.abs(link.y-exit.y)<10);
  }
  await click('#my-contribution');
  assert.ok(await page.isVisible('dialog .discord-help'));
  await page.evaluate(()=>window.skipLevel8());
  await page.waitForURL('**/#linkedin');
  await page.waitForSelector('.level-nine');
  assert.equal((await record()).badges[8],undefined);
  assert.equal((await record()).pr,undefined);
  await page.locator('.guided button').filter({hasText:'failing case'}).click();
  await click(next);
  await click(next);
  await page.locator('.practice-option').filter({hasText:'ran Hello'}).click();
  await click('.proceed');
  assert.match(await page.textContent('.known'),/Preview only/);
  assert.equal(await page.locator('.lab textarea').last().inputValue(),'');
  await click('#complete');
  assert.ok(!(await record()).badges[9]);
  await page.evaluate(()=>localStorage.clear());
  await page.goto(base);
  await page.reload();
  await layout();
  assert.equal(await page.textContent(start),'Start learning');
  await click('#byte');
  assert.ok(await page.isVisible('#bubble'));
  await page.locator('[data-panel=tour]').tap();
  await click('[data-panel=tour1]');
  await click('[data-panel=tour2]');
  await click('dialog [data-panel=learn]');
  await page.fill('#learner-name','Ada');
  await click('#learner-form button');
  await page.waitForSelector('#open-copy:visible');
  await page.locator('[data-panel=check]').focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-panel=hint]').focus();
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('#feedback'),/licence/);
  await click('[data-panel=correct]');
  assert.equal((await record()).first['permissions.0'],false);
  await click('[data-panel=projects]');
  await page.reload();
  await click('[data-panel=grade]');
  assert.equal(await page.locator('.review').count(),3);
  for(const i of [0,3,4])await click('.project input[value="'+i+'"]');
  await click('[data-panel=grade]');
  assert.ok(!(await record()).badges[1]);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'permission');
  await page.selectOption('#permission','modify');
  await page.selectOption('#notice','both');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await click('[data-panel=grade]');
  await page.waitForSelector('.awarded');
  await page.reload();
  assert.equal((await record()).badges[1],true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base);
  assert.match(await page.textContent(start),/Level 2/);
  await click(start);
  await page.waitForSelector(next);
  await click('.goal summary');
  assert.match(await page.textContent('#git-copy .goal'),/public demo/);
  await page.locator('.goal button').first().tap();
  assert.ok(await page.textContent('.goal [role=status]'));
  await click('.goal summary');
  const visited=new Set(['1']);
  async function practice(n){
    await page.waitForFunction(n=>document.querySelector('.page-count')?.textContent.startsWith('Level '+n+' '),n);
    let resumed=false,aborted=false,failed=false;
    for(let count=0;count<100;count++){
      if(await page.isVisible('.awarded')||await page.isVisible('#task-choice'))return;
      if(!await page.isVisible('dialog')){
        const title=await page.textContent('.page-count');
        if(!visited.has(title)){
          visited.add(title);
          await layout();
          if(n===8){
            await page.reload();
            assert.equal(await page.textContent('.page-count'),title);
            if(await page.isVisible('#task-choice'))await click('dialog .close');
            assert.ok(!(await record()).badges[8]);
          }
          if(n===5||n===7){
            await click('.gh-peek');
            await page.locator('.github-example img').evaluate(img=>img.decode());
            assert.ok(await page.getAttribute('.github-example img','alt'));
            await click('dialog .close');
          }
          if(n===2&&title.includes('1 of')){
            assert.equal(await page.textContent('#git-copy .follow [aria-pressed=true]'),'Version 2');
            await click('.follow button:nth-child(2)');
            assert.match(await page.textContent('#git-copy .follow pre'),/Hello, Word!/);
            await click('.follow button:nth-child(3)');
            assert.match(await page.textContent('#git-copy .follow pre'),/Hello, World! · Both versions kept/);
          }
          if(n===4&&title.includes('2 of')){
            await page.reload();
            assert.equal(await page.textContent('.page-count'),title);
            if(await page.isVisible('#task-choice'))await click('dialog .close');
          }
        }
        const box=page.locator('#git-copy .follow');
        const step=await box.getAttribute('data-topic')+'-'+await box.getAttribute('data-action');
        if(step==='history-1'||step==='history-0'){
          const greeting=step==='history-1'?'Hello, Sam!':'Hello, World!';
          assert.deepEqual(await box.locator('.greeting-state dd').allTextContents(),Array(3).fill('“'+greeting+'”'));
        }
        if(step==='stage-3')assert.match(await box.locator('.sample-code').first().textContent(),/git add \./);
        if(step==='rules-0'){
          const tabs=box.locator('.repo-views button');
          for(const i of [1,2,0]){
            const tab=tabs.nth(i);
            await tab.click();
            assert.equal(await tab.getAttribute('aria-pressed'),'true');
            assert.equal(await box.locator('[aria-pressed=true]').count(),1);
            assert.equal(await tab.evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
          }
        }
        if(step==='journey-0'){
          assert.equal(await page.textContent('.practice-slot > .lesson-hint summary'),'Hint');
          const viewport=page.viewportSize();
          for(const width of [320,375,430]){
            await page.setViewportSize({width,height:800});
            const rows=await box.locator('.git-flow b, .git-flow span').evaluateAll(nodes=>
              nodes.map(node=>node.getBoundingClientRect()));
            assert.equal(rows.length,7);
            rows.forEach((row,i)=>{
              assert.ok(row.left>=0&&row.right<=width);
              if(i)assert.ok(row.top>=rows[i-1].bottom-0.1);
            });
          }
          await page.setViewportSize(viewport);
          assert.equal(await page.textContent('#git-copy p strong'),'Git');
          assert.equal(await page.textContent('#git-copy p .github-term'),'GitHub');
          assert.equal(await box.locator('.sample-code').first().textContent(),'git add hello.c');
        }
        if(step==='journey-2')assert.match(await box.locator('div em').allTextContents().then(a=>a.join(' ')),/commit push/);
        if(step==='identity-3')assert.match(await box.locator('q').textContent(),/Hello, World!/);
        if(step==='init-3')assert.match(await box.locator('div').first().textContent(),/files to ignore/);
        if(step==='restore-2')assert.match(await box.textContent(),/Hello, World!.*\n.*Hello, Word!/);
        if(step==='create-0'){
          assert.equal(await box.locator('.github-link').getAttribute('href'),'https://github.com/');
          await box.locator('.github-link img').evaluate(img=>img.decode());
        }
        if(step==='sync-6')assert.match(await box.textContent(),/git fetch origin\ngit merge --ff-only origin.main/);
        if(step==='features-0')assert.equal(await box.locator('mark').textContent(),'On branch main');
        if(step==='post-0')assert.match(await page.textContent('#git-copy p'),/employers/);
        if(step==='terminal-0'){
          const shell=box.locator('select');
          await shell.selectOption({label:'macOS · Terminal'});
          await box.locator('details').last().locator('summary').click();
          await box.locator('input').fill('git version 2.48.17');
          assert.match(await box.locator('details').last().textContent(),/does not verify/);
          assert.ok(!JSON.stringify(await record()).includes('2.48.17'));
        }
        if(step==='terminal-2'){
          assert.match(await box.locator('.sample-code').first().textContent(),/clang/);
          await box.locator('select').selectOption({label:'Windows · PowerShell'});
          assert.match(await box.locator('.sample-code').first().textContent(),/gcc/);
        }
        if(n===3&&await page.isVisible('.follow [data-preview]')){
          await click('.follow [data-preview]');
          assert.match(await page.textContent('#git-copy .follow > pre:last-of-type'),/Hello, World!/);
        }
        if(n===8&&await page.isVisible('.task-guide summary')){
          await click('.task-guide summary');
          assert.match(await page.textContent('.task-guide'),c?/GCC/:/Python 3/);
          assert.ok((await page.textContent('.task-guide')).includes(file));
        }
        if(await page.isVisible('.guided')){
          assert.ok(await page.isDisabled(next));
          const answer={
            'journey-1':'Commit','terminal-1':'hello.c','identity-2':'--local','stage-2':'git status',
            'restore-2':'Only the Word typo','publish-1':'Set the correct URL','sync-2':'origin/main',
            'merge-0':'main','merge-1':'main','fork-2':'team/hello','review-0':'An ordinary edit',
            'post-0':'I ran the failing case again'
          }[step];
          await page.locator('.guided').getByRole('button',{name:answer,exact:true}).tap();
        }
        await click(next);
        continue;
      }
      const prompt=await page.textContent('#panelTitle');
      const press=label=>page.locator('dialog').getByRole('button',{name:label,exact:true}).click();
      if(await page.isVisible('.lab')){
        assert.ok(!(await record()).badges[n]);
        if(n===9){
          await press('Finish summary');
          const parts=page.locator('.lab textarea');
          assert.equal(await parts.nth(0).inputValue(),'A condition missed zero');
          assert.match(await parts.nth(3).inputValue(),/silven-mohan\/OpenCode\/pull\/99/);
          await parts.nth(1).fill('I corrected the condition');
          if(c){
            await parts.nth(1).fill('My change merged');
            await press('Preview');
            assert.match(await page.textContent('.lab [role=status]'),/merge/);
            await parts.nth(1).fill('I corrected the condition');
          }
          const correct=await parts.last().inputValue();
          await parts.last().fill('I opened PR #100');
          await press('Preview');
          assert.match(await page.textContent('.lab [role=status]'),/link/);
          await parts.last().fill(correct);
          await press('Preview');
          assert.ok(await page.isVisible('.lab pre'));
          assert.ok(!(await page.textContent('.lab pre')).includes('<!--'));
          await press('Copy');
          await page.waitForFunction(()=>document.querySelector('.lab [role=status]').textContent);
          await press('Edit');
          for(const el of await page.locator('.lab input').all())await el.check();
          await press('Finish summary');
          continue;
        }
        const i=(await record()).positions[n].step;
        if(!failed){
          await layout();
          await page.keyboard.press('Escape');
          await click(next);
          await page.reload();
          assert.equal(await page.textContent('#panelTitle'),prompt);
          await click('.lab summary');
          const wrong=await page.locator('.lab .choice').allTextContents();
          await press(wrong.find(label=>label!==actions[n][i]));
          assert.ok(await page.textContent('.lab [role=status]'));
          failed=true;
        }
        if(await page.isVisible('.lab form .primary')){
          await press('Check work');
          assert.ok(await page.textContent('.lab [role=status]'));
          if(n===4&&prompt.includes('Stage')){
            await page.getByLabel('README.md',{exact:true}).check();
            await press('Check work');
            assert.ok(await page.getByLabel('README.md',{exact:true}).isChecked());
            await page.getByLabel('README.md',{exact:true}).uncheck();
          }
          if(n===6&&!aborted){
            await press('git merge --abort');
            assert.match(await page.textContent('#panelTitle'),/Combine/);
            await press('git merge lee');
            await page.waitForSelector('.lab textarea');
            aborted=true;
          }
          const edits={
            'Greeting line':'puts("Hello, World!");','Commit message':'Fix greeting typo',
            'Conflict block':'puts("Hello, Ada and Lee!");','Merged line':'puts("Hi, World.");',
            'PR title':'Fix greeting spelling','What changed':'Added missing l in World',
            'How you tested':'Compiled and ran hello','Review response':'Thanks, I added the period and ran hello again.'
          };
          for(const field of await page.locator('.lab textarea').all()){
            await field.fill(edits[await field.evaluate(f=>f.parentNode.firstChild.textContent)]);
          }
          for(const el of await page.locator('.lab input').all()){
            if(!/README|notes/.test(await el.evaluate(f=>f.parentNode.textContent)))await el.check();
          }
          await press('Check work');
        }else{
          if(n===7&&prompt.includes('direction')){
            await press('you/hello:fix-hello ← team/hello:main');
            assert.match(await page.textContent('.lab [role=status]'),/Reversed/);
          }
          if(n===7&&prompt.includes('updated')){
            await press('Accept revision 1');
            assert.match(await page.textContent('.lab [role=status]'),/newest/);
          }
          if(n===7&&prompt==='Update PR #12'){
            await press('Open another PR');
            assert.match(await page.textContent('.lab [role=status]'),/existing/);
          }
          if(n===2){
            const target=page.locator('dialog').getByRole('button',{name:actions[n][i],exact:true});
            for(let tabs=0;tabs<18&&!await target.evaluate(b=>b===document.activeElement);tabs++){
              await page.keyboard.press('Tab');
            }
            assert.ok(await target.evaluate(b=>b===document.activeElement&&b.matches(':focus-visible')));
            await page.keyboard.press('Enter');
          }else await press(actions[n][i]);
        }
        await page.waitForSelector('.lab [data-answer=correct]',{state:'detached'});
        continue;
      }
      if(!resumed){
        const saved=await record();
        const wrong=(await page.locator('.practice-option').allTextContents()).find(a=>a!==checks[prompt]);
        await press(wrong);
        assert.equal(await page.locator('.practice-option[data-answer=incorrect]').evaluate(b=>getComputedStyle(b).backgroundColor),'rgb(254, 226, 226)');
        assert.ok(await page.textContent('#feedback'));
        await page.reload();
        assert.deepEqual((await record()).positions,saved.positions);
        assert.equal(await page.textContent('#panelTitle'),prompt);
        resumed=true;
      }
      await press(checks[prompt]);
      assert.equal(await page.locator('.practice-option[data-answer=correct]').evaluate(b=>getComputedStyle(b).backgroundColor),'rgb(220, 252, 231)');
      assert.match(await page.textContent('#feedback'),/Correct/);
      await click('.proceed');
    }
    throw Error('Stuck at '+n);
  }
  for(let n=2;n<=7;n++){
    if(n!==2)await click('.continue-level');
    await practice(n);
    console.log('Completed',n);
  }
  await page.goto(base);
  assert.match(await page.textContent(start),/Level 8/);
  await click(start);
  const row='[data-issue="'+id+'"]',menu='#task-choice';
  await page.waitForSelector(row);
  assert.match(await page.textContent(row),c?/Remainders/:/Divisors/);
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
  assert.equal(await page.locator('[data-issue="192"]').count(),0);
  if(!c)await page.getByRole('button',{name:'Use Python',exact:true}).click();
  await click('.greeting-lab button');
  assert.match(await page.textContent('.greeting-lab span'),/comma/);
  await page.getByRole('button',{name:'Hello, Word!',exact:true}).click();
  await page.reload();
  await page.getByRole('button',{name:'l',exact:true}).click();
  await page.getByRole('button',{name:'World',exact:true}).click();
  await page.getByRole('button',{name:'Run example'}).click();
  await page.waitForSelector('.greeting-lab pre:text("Hello, World! ✓")');
  assert.ok(!(await record()).badges[8]);
  await click(row);
  assert.match(await page.textContent('#task-choice option:checked'),/Updated issue/);
  assert.equal(await page.inputValue(menu),String(id));
  assert.ok((await page.textContent('#claim-tip')).includes(file));
  await page.selectOption(menu,String(otherID));
  await page.reload();
  assert.equal(await page.inputValue(menu),String(otherID));
  await click('dialog .close');
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('opencodex.course.v1')).panelOpen);
  await click('#my-contribution');
  assert.equal(await page.inputValue(menu),String(otherID));
  await page.selectOption(menu,String(id));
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
  assert.equal(await page.locator('[data-issue="'+otherID+'"]').count(),1);
  offline=false;
  task.state='open';
  task.assignees=[{login:'ada',id:5}];
  await click('dialog .close');
  // Wait for the contribution dialog's asynchronous close handler before reopening the dialog.
  await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('opencodex.course.v1')).panelOpen);
  await practice(8);
  await page.waitForSelector('#verify-pr');
  body=await page.textContent('.device-tip code');
  await page.reload();
  await page.waitForSelector('#verify-pr');
  assert.equal(await page.textContent('.device-tip code'),body);
  task.assignees=[{login:'grace',id:6}];
  await click('#verify-pr');
  await page.waitForSelector('#verify-pr:enabled');
  assert.match(await page.textContent('#validation-status'),/assigned/);
  task.assignees=[{login:'ada',id:5}];
  for(const [mode,pattern] of [['marker',/No matching/],['file',/Only change/],['failed',/didn’t pass/],['head',/changed while/]]){
    scenario=mode;
    await click('#verify-pr');
    await page.waitForSelector('#verify-pr:enabled');
    assert.match(await page.textContent('#validation-status'),pattern);
    assert.ok(!(await record()).badges[8]);
    if(mode==='failed'){
      await page.reload();
      await page.waitForSelector('#verify-pr');
      assert.equal(await page.inputValue(menu),String(id));
    }
  }
  scenario='ok';
  task.state='closed';
  if(c){
    await click('#verify-pr');
    await page.waitForSelector('#verify-pr:enabled');
    assert.match(await page.textContent('#validation-status'),/closed/);
    task.state='open';
  }
  await click('#verify-pr');
  await page.waitForSelector('.proof-link');
  assert.equal((await record()).proof.issue,id);
  assert.equal((await record()).proof.merged,!c);
  assert.equal((await record()).rehearsal.language,c?'C':'Python');
  await click('.lab summary');
  await page.getByLabel('What caused the bug?').fill('A condition missed zero');
  await page.getByLabel('Which test showed your fix worked?').fill('Zero returned even');
  await click('.continue-level');
  await practice(9);
  assert.equal(visited.size,25);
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
  await page.keyboard.press('Escape');
  await click('#edit-card');
  await page.fill('#learner-name','Ada Test');
  await page.fill('#learner-profile','linkedin.com/in/ada');
  await click('#learner-form button');
  await page.reload();
  assert.equal(await page.textContent('.paper h2'),'Ada Test');
  assert.equal((await record()).date,saved.date);
  assert.equal((await record()).profile,'https://www.linkedin.com/in/ada');
  task.state='closed';
  await page.goto(base+'#issues');
  await page.waitForSelector('#refresh-board:enabled');
  await click('#my-contribution');
  assert.match(await page.textContent('#claim-tip'),/Verified PR #99/);
  assert.equal(await page.locator(row).count(),0);
  task.state='open';
  await page.goto(base+'contributors/');
  await page.waitForSelector('.heart');
  const glow=()=>page.locator('.heart').evaluate(el=>getComputedStyle(el,'::before').animationName);
  assert.equal(await glow(),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.equal(await glow(),'heart-glow');
  await page.emulateMedia({reducedMotion:'reduce'});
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
  await click('[data-panel=check]');
  assert.ok(await page.isVisible('dialog'));
  await page.keyboard.press('Escape');
  await page.goto(base+'#git');
  await page.waitForSelector('.speech.typing');
  await click(next);
  assert.match(await page.textContent('#git-copy .follow b'),/1\/2/);
  await click(next);
  assert.match(await page.textContent('#git-copy .follow b'),/2\/2/);
  await click(next);
  assert.ok(await page.isVisible('.practice-option'));
  await page.keyboard.press('Escape');
  await page.goto(base+'#linkedin');
  await page.waitForSelector('.speech.typing',{timeout:8000});
  await page.waitForSelector('.speech.typing',{state:'detached',timeout:8000});
  await page.locator('.guided button').filter({hasText:'failing case'}).focus();
  await page.keyboard.press('Enter');
  await page.locator(next).focus();
  await page.keyboard.press('Enter');
  assert.match(await page.textContent('#git-copy .follow b'),/2\/2/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>localStorage.clear());
  offline=true;
  await page.goto(base+'#issues');
  await page.reload();
  await page.waitForSelector('#issue-notice[data-warning]');
  assert.match(await page.textContent('#issue-notice'),/cached/);
  assert.equal(await page.locator('.issue-status b:text-is("Available")').count(),0);
  offline=false;
  task.assignees=[{login:'ada',id:5}];
  other.assignees=task.assignees;
  await refresh();
  assert.match(await page.textContent('#issue-rows'),/No available/);
  assert.ok(!(await record()).badges[8]);
  await page.evaluate(({id})=>{
    const badges=Object.fromEntries(Array.from({length:7},(_,i)=>[i+1,true]));
    localStorage.setItem('opencodex.course.v1',JSON.stringify({version:2,badges,name:'Lee',
      positions:{8:{page:0,stage:'selection',step:0}}}));
    localStorage.setItem('ocx.level8.seed','existing');
    localStorage.setItem('ocx.level8.issue',id);
    localStorage.setItem('ocx.level8.pr.'+id,'99');
  },{id});
  await page.reload();
  await page.waitForSelector('#verify-pr');
  assert.equal(await page.inputValue(menu),String(id));
  assert.equal(await page.evaluate(()=>localStorage.getItem('ocx.level8.seed')),'existing');
  assert.ok(!(await record()).badges[8]);
  await page.keyboard.press('Escape');
  await page.goto(base);
  await page.locator(start).focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('#issue-board');
  assert.equal(await page.isVisible('#learner-form'),false);
  await page.evaluate(()=>{
    const badges={1:true,2:true,3:true};
    localStorage.setItem('opencodex.course.v1',JSON.stringify({version:2,name:'Lee',badges,
      positions:{4:{page:3,stage:'check',step:1}}}));
  });
  await page.goto(base);
  await page.reload();
  await page.locator(start).focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.practice-option');
  assert.match(await page.textContent('#panelTitle'),/throwaway/);
  await page.keyboard.press('Escape');
  await page.locator('.exit-lesson').focus();
  await page.keyboard.press('Enter');
  await page.locator(start).waitFor();
  await page.locator(start).focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.practice-option');
  assert.match(await page.textContent('#panelTitle'),/throwaway/);
  await page.getByRole('button',{name:'git restore hello.c',exact:true}).focus();
  await page.keyboard.press('Enter');
  await click('.proceed');
  assert.match(await page.textContent('#panelTitle'),/amend/);
  const peer=await page.context().newPage();
  await peer.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await peer.goto(base+'#git-commands');
  assert.match(await peer.textContent('#panelTitle'),/amend/);
  await peer.keyboard.press('Escape');
  await peer.locator('[data-lesson=back]').click();
  assert.equal((await record()).positions[4].step,2);
  await peer.close();
  await page.goto(base+'#git-setup');
  await page.waitForSelector('[data-topic=files]');
  await page.evaluate(()=>document.documentElement.style.zoom='200%');
  await layout();
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
  await page.reload();
  await page.locator(next).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.getAttribute('#git-copy .follow','data-action'),'1');
  assert.deepEqual(errors,[]);
  console.log('Course and certificate passed');
}finally{await browser.close()}
