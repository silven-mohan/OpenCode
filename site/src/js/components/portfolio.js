import { markAnswer } from './answer.js';
import { lessonText } from './lesson-text.js';
import { dialog, panel, display } from './dialog.js';
import { practical } from './practical.js';
import { checkFor, shuffled } from '../core/checks.js';
import { enrich } from './guidance.js';
import { checkpoint, change } from '../services/storage.js';
import { greeting, typo, helloSource } from '../levels/hello.js';
import { curriculum } from '../core/curriculum.js';
import { showBadge, teach } from '../core/app.js';
import { rehearsal } from './rehearsal.js';
import { renderTask } from './task-guide.js';

const contexts={2:'Practice here',7:'Practice here · team/hello Simulation',9:'Practice here'};
const installs=['Windows','macOS','Linux'];

/** One action at a time. Instructions are text, including HTML examples. */
function followAlong(container,number,topic,index){
  const box=document.createElement('section');
  box.className='follow';
  box.dataset.topic=topic.id;
  box.dataset.action=index;
  const [instruction,result,example]=topic.actions[index];
  const last=index===topic.actions.length-1;
  const online=topic.id==='claim'&&index||topic.id==='reproduce'&&!index||
    topic.id==='submit'&&index>=3||topic.id==='sync'&&index===1||topic.id==='publish'&&index>=3;
  const context=online?'On GitHub':topic.context||contexts[number]||'On your computer';
  box.innerHTML='<b></b><div></div><pre></pre>';
  box.querySelector('b').textContent=(last?'Try it · ':'')+context+
    ' · '+(index+1)+'/'+topic.actions.length;
  lessonText(box.querySelector('div'),instruction);
  const output=box.querySelector('pre');
  lessonText(output,result);
  if(topic.commitExample&&last){
    const sample=document.createElement('div');
    sample.className='commit-example';
    sample.innerHTML='<strong>Example commit message</strong><q></q><small>Git records your name separately. The message explains what you changed.</small>';
    sample.querySelector('q').textContent=topic.commitExample;
    output.after(sample);
  }
  if(topic.id==='create'&&!index){
    const link=document.createElement('a');
    link.className='github-link';
    link.href='https://github.com/';
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.innerHTML='<img src="/github-mark.svg" width="22" height="22" alt="">github.com <span aria-hidden="true">↗</span>';
    link.setAttribute('aria-label','Open github.com in a new tab');
    output.before(link);
  }
  if(example){
    const code=document.createElement('pre');
    code.className='sample-code';
    code.textContent=example;
    output.before(code);
  }
  if((topic.id==='files'&&index===1)||(topic.id==='terminal'&&index===3)){
    const run=document.createElement('button');
    run.dataset.preview='hello';
    run.textContent='Preview output';
    output.setAttribute('aria-live','polite');
    run.onclick=()=>{output.textContent=greeting};
    output.before(run);
  }
  // Returning learners may have reached this topic with the old example.
  if(number>=3&&number<=6&&topic.id!=='files'){
    const starter=document.createElement('details');
    starter.innerHTML='<summary>Need the hello.c code?</summary><div>Save this as hello.c in your hello-world folder.</div><pre class="sample-code"></pre>';
    starter.querySelector('pre').textContent=helloSource;
    box.append(starter);
  }
  if(topic.id==='versions'){
    const preview=box.querySelector('pre');
    const controls=document.createElement('div');
    preview.setAttribute('aria-live','polite');
    for(const [i,label] of ['Version 1','Version 2','Restore version 1'].entries()){
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>{
        for(const [j,choice] of [...controls.children].slice(0,2).entries()){
          choice.setAttribute('aria-pressed',String(i===j));
        }
        const text=i===1?typo:greeting;
        preview.textContent='puts("'+text+'");\n→ '+text;
        if(i===2)preview.textContent+=' · Both versions kept';
      };
      controls.append(button);
    }
    controls.children[1].click();
    box.append(controls);
  }
  if(topic.id==='journey'){
    const diagram=document.createElement('ol');
    diagram.className='git-flow';
    for(const [i,name] of ['hello.c','Selected','Saved here','GitHub'].entries()){
      const node=document.createElement('li');
      if(i){
        const label=document.createElement('span');
        label.textContent=['','Stage','Commit','Push'][i];
        node.append(label);
      }
      const title=document.createElement('b');
      title.textContent=name+' · '+(i>index+1?'—':index===3&&i<3?'Sam':'World');
      if(i===[1,2,3,2][index])title.className='current-stop';
      node.append(title);
      diagram.append(node);
    }
    box.append(diagram);
  }
  if(topic.id==='rules'){
    const preview=document.createElement('div');
    preview.className='issue-sample';
    preview.innerHTML='<div class="repo-views"></div><section aria-live="polite"></section>';
    const tabs=preview.firstChild;
    for(const [i,label] of ['README','Contributing','Issues'].entries()){
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>{
        for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab===button));
        lessonText(preview.lastChild,topic.actions[i][1]);
      };
      tabs.append(button);
    }
    tabs.children[index].click();
    box.querySelector('pre').replaceWith(preview);
  }
  if(topic.id==='terminal'&&!index){
    const links=document.createElement('div');
    for(const [i,os] of installs.entries()){
      const a=document.createElement('a');
      lessonText(a,os);
      a.href='https://git-scm.com/install/'+['windows','mac','linux'][i];
      a.target='_blank';
      a.rel='noopener noreferrer';
      links.append(a);
    }
    box.append(links);
  }
  if(topic.id==='claim'&&!index)rehearsal(box);
  if(topic.id==='conflict'&&last){
    const abort=document.createElement('button');
    abort.textContent='Stop merge · git merge --abort';
    const result=box.querySelector('pre');
    result.setAttribute('aria-live','polite');
    abort.onclick=()=>{
      result.textContent='Merge stopped. Sam and Mira each have their own greeting again.';
    };
    box.append(abort);
  }
  if(['claim','reproduce','submit','verify'].includes(topic.id))renderTask(box,topic.id,index);
  container.append(box);
  enrich(box,number,topic,index);
  if(topic.hint){
    const hint=document.createElement('details');
    hint.className='lesson-hint';
    hint.innerHTML='<summary>Hint</summary><span></span>';
    lessonText(hint.querySelector('span'),topic.hint);
    container.append(hint);
  }
}

export function portfolioLevel(number,onFinish=showBadge){
  const pages=curriculum[number];
  let steps;
  const attempts=new Map();
  function finish(){
    if(number===8)return onFinish(number);
    checkpoint(number,pages.length-1,'practical');
    const next=document.querySelector('[data-lesson=next]');
    if(next)next.textContent='Resume activity';
    practical(number,proof=>onFinish(number,proof));
  }
  function begin(point){
    attempts.clear();
    steps=pages.map((topic,i)=>i<point.page?topic.checks.length:
      point.stage==='practical'?topic.checks.length:i===point.page&&point.stage==='check'?point.step:0);
  }
  function checkDue(n){return steps[n]<pages[n].checks.length}
  function quickCheck(round){
    const tasks=pages[round].checks;
    const step=steps[round];
    checkpoint(number,round,'check',step);
    const {id,prompt:question,options:choices}=checkFor(pages[round],step);
    if(!attempts.has(id))attempts.set(id,shuffled(choices));
    const options=attempts.get(id);
    display('Level '+number+' · Practice here '+(number===7?'· Simulation ':'')+'· Quick check '+(round+1)+' of '+pages.length,question,
      '<div class="practice"><div class="practice-bar"><strong></strong><span>Practice · '+(step+1)+' of '+tasks.length+'</span></div>'+
      '<div class="practice-progress" aria-hidden="true">'+tasks.map((_,i)=>'<span class="'+(i<step?'done':i===step?'current':'')+'"></span>').join('')+'</div></div>'+
      options.map(()=>'<button class="choice practice-option"><code></code></button>').join('')+
      '<p role="status" id="feedback"></p>');
    dialog.classList.add('assignment');
    panel.querySelector('strong').textContent=pages[round].title;
    panel.querySelectorAll('.practice-option').forEach((button,i)=>{
      const option=options[i];
      button.querySelector('code').textContent=option.label;
      button.onclick=()=>{
        markAnswer(button,option.correct);
        change(state=>{state.first[id]??=option.correct});
        lessonText(panel.querySelector('#feedback'),(option.correct?'Correct · ':'Try again · ')+option.reason);
        if(!option.correct)return;
        for(const b of panel.querySelectorAll('.practice-option'))b.onclick=null;
        const proceed=document.createElement('button');
        proceed.className='btn primary proceed';
        proceed.textContent='Continue';
        proceed.onclick=()=>{
          steps[round]++;
          if(checkDue(round))quickCheck(round);
          else if(round===pages.length-1)finish();
          else{
            dialog.close();
            teach(round+1);
          }
        };
        panel.append(proceed);
        proceed.focus();
      };
    });
  }
  return {number,pages,begin,checkDue,quickCheck,finish};
}
export {followAlong};
