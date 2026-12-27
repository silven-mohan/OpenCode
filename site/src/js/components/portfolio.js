import { dialog, panel, display } from './dialog.js';
import { checkpoint } from '../services/storage.js';
import { greeting, typo, helloSource } from '../levels/hello.js';
import { curriculum } from '../core/curriculum.js';
import { showBadge, teach } from '../core/app.js';
import { rehearsal } from './rehearsal.js';
import { renderTask } from './task-guide.js';

const contexts={2:'Practice here',7:'Practice here · team/hello simulation',9:'Practice here'};
const installs=['Windows','macOS','Linux'];

// Keep explanations as text nodes so Byte can still reveal them word by word.
// Only lesson prose gets emphasis. Commands and C examples stay verbatim.
export function lessonText(element,text){
  const tags={Git:'strong',GitHub:'strong',commit:'em',push:'em',staging:'em','On branch main':'mark'};
  const parts=text.split(/\b(On branch main|GitHub|Git|commit|push|staging)\b/g);
  element.replaceChildren(...parts.map((part,i)=>{
    if(i%2===0)return part;
    const term=document.createElement(tags[part]);
    term.textContent=part;
    if(part==='GitHub')term.className='github-term';
    return term;
  }));
}

/** One action at a time. Instructions are text, including HTML examples. */
function followAlong(container,number,topic,index){
  const box=document.createElement('section');
  box.className='follow';
  box.dataset.topic=topic.id;
  box.dataset.action=index;
  const [instruction,result,example]=topic.actions[index];
  const last=index===topic.actions.length-1;
  const context=topic.context||contexts[number]||'On your computer';
  box.innerHTML='<b></b><div></div><pre></pre><details><summary>Hint</summary><span></span></details>';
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
  lessonText(box.querySelector('details span'),topic.hint);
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
      title.textContent=name;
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
        preview.lastChild.textContent=topic.actions[i][1];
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
      a.textContent=os;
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
      result.textContent='Merge stopped. Sam and Jo each have their own greeting again.';
    };
    box.append(abort);
  }
  if(['reproduce','submit'].includes(topic.id))renderTask(box,topic.id,index);
  container.append(box);
}

export function portfolioLevel(number,onFinish=showBadge){
  const pages=curriculum[number];
  let steps;
  function begin(point){
    steps=pages.map((topic,i)=>i<point.page?topic.checks.length:
      i===point.page&&point.stage==='check'?point.step:0);
  }
  function checkDue(n){return steps[n]<pages[n].checks.length}
  function quickCheck(round){
    const tasks=pages[round].checks;
    const step=steps[round];
    checkpoint(number,round,'check',step);
    const [question,options,correct,hint]=tasks[step];
    display('Level '+number+' · Quick check '+(round+1)+' of '+pages.length,question,
      '<div class="practice"><div class="practice-bar"><strong></strong><span>Practice · '+(step+1)+' of '+tasks.length+'</span></div>'+
      '<div class="practice-progress" aria-hidden="true">'+tasks.map((_,i)=>'<span class="'+(i<step?'done':i===step?'current':'')+'"></span>').join('')+'</div></div>'+
      options.map(()=>'<button class="choice practice-option"><code></code></button>').join('')+
      '<p role="status" id="feedback"></p>');
    dialog.classList.add('assignment');
    panel.querySelector('strong').textContent=pages[round].title;
    panel.querySelectorAll('.practice-option').forEach((button,i)=>{
      button.querySelector('code').textContent=options[i];
      button.onclick=()=>{
        if(i!==correct){
          button.classList.add('retry');
          panel.querySelector('#feedback').textContent=hint;
          return;
        }
        steps[round]++;
        if(checkDue(round))quickCheck(round);
        else if(round===pages.length-1){
          steps[round]=0;
          onFinish(number);
        }else{
          dialog.close();
          teach(round+1);
        }
      };
    });
  }
  return {number,pages,begin,checkDue,quickCheck};
}
export {followAlong};
