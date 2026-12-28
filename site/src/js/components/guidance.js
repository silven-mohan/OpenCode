import { greeting, typo } from '../levels/hello.js';
import { markAnswer } from './answer.js';
import { curriculum } from '../core/curriculum.js';
import { read } from '../services/storage.js';
import { checkFor, shuffled } from '../core/checks.js';

const goals=[
  null,null,
  '20–30 min · Browser only|predict what your folder, staging area, history and GitHub contain.',
  '30–60 min · Editor and terminal or preview|find the folder, check tools, run a greeting and prepare Git identity.',
  '45–60 min · Git and hello.c or simulation|commit just the intended edits and undo a disposable one.',
  '40–60 min · GitHub account and local commits or simulation|publish a project and update a behind copy safely.',
  '45–60 min · Clean Hello World repository or simulation|merge branches, resolve a conflict and recover a rejected push.',
  '35–50 min · Browser only · Simulation|take a team issue through a pull request and review.',
  '60–120 min active · Git, GitHub, GCC or Python 3|claim, reproduce, fix, submit and verify a real OpenCode task.',
  '15–25 min · Verified OpenCode PR|write a factual LinkedIn or portfolio summary.'
];
function add(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
function opening(box,n){
  const [needs,goal]=goals[n].split('|');
  const intro=document.createElement('div');
  intro.className='goal';
  intro.textContent=needs+' · By the end, you can '+goal;
  box.before(intro);
  const {first,badges}=read();
  const pool=[];
  for(let level=n-1;level>0;level--){
    for(const topic of curriculum[level])topic.checks.forEach((_,i)=>{
      const item=checkFor(topic,i);
      if(first[item.id]===false||level===n-1&&(badges[level]||first[item.id]))pool.push(item);
    });
  }
  const priority=pool.filter(item=>first[item.id]===false);
  const recent=pool.filter(item=>first[item.id]!==false);
  const items=[...priority,...recent].slice(0,2);
  if(!items.length)return;
  const details=add(intro,'details','');
  add(details,'summary','Practice here · Optional review');
  for(const {review,options} of items){
    add(details,'div',review.question);
    const result=document.createElement('div');
    result.setAttribute('role','status');
    for(const label of shuffled([review.answer,review.mistake])){
      add(details,'button',label).onclick=e=>{
        const correct=label===review.answer;
        markAnswer(e.currentTarget,correct);
        result.textContent=correct?'Correct · '+review.answer:'Try again · '+options.find(o=>!o.correct).reason;
      };
    }
    details.append(result);
  }
}
let platform=0;
function terminal(box,i){
  const select=document.createElement('select');
  for(const label of ['Linux · Ubuntu Bash','Windows · PowerShell','macOS · Terminal'])select.add(new Option(label));
  select.selectedIndex=platform;
  add(box,'label','Choose your shell ').append(select);
  const help=add(box,'details','');
  add(help,'summary','Installation, sample output and recovery');
  const sample=add(help,'pre','');
  const link=add(help,'a','Compiler setup ↗');
  link.target='_blank';link.rel='noopener';
  help.insertAdjacentHTML('beforeend',' · <a target="_blank" rel="noopener" href="https://www.python.org/downloads/">Python 3 ↗</a>');
  function update(){
    platform=select.selectedIndex;
    const win=platform===1,mac=platform===2;
    const compiler=mac?'clang':'gcc';
    const commands=['git --version',win?'Get-Location\nGet-ChildItem':'pwd\nls',compiler+' hello.c -o hello',win?'.\\hello.exe':'./hello'];
    box.querySelector('.sample-code').textContent=commands[i];
    link.href=['https://documentation.ubuntu.com/ubuntu-for-developers/howto/gcc-setup/','https://www.msys2.org/','https://developer.apple.com/xcode/resources/'][platform];
    sample.textContent=[
      ['sudo apt install git build-essential','Install Git for Windows and MSYS2. In UCRT64 run pacman -S mingw-w64-ucrt-x86_64-gcc. Add C:\\msys64\\ucrt64\\bin to your user Path.','xcode-select --install'][platform],
      'git --version → git version 2.45.1',compiler+' --version → '+(mac?'Apple clang version 16':'gcc … 13.2'),
      'command not found / not recognized → check PATH and restart the terminal.',
      commands[1]+' → '+(win?'C:\\work\\hello-world':'~/hello-world')+' · hello.c',
      'Downloads or no hello.c? Open the project folder. Show extensions and rename hello.c.txt.',
      commands[2]+' → silent success. No such file? Check the folder and spelling.',
      commands[3]+' → Hello, World! Missing executable? Fix the first build error and rebuild.',
      'Level 8 needs actual tools. C uses GCC. Python uses '+(win?'py -3':'python3')+' --version → Python 3.x.'
    ].join('\n');
  }
  if(!i){
    const practice=add(box,'details','');
    add(practice,'summary','Practice here · Check a version line locally');
    const label=add(practice,'label','Git version only · never saved');
    const input=add(label,'input','');
    input.placeholder='git version 2.45.1';
    input.autocomplete='off';
    input.maxLength=80;
    const result=add(practice,'div','');
    result.setAttribute('role','status');
    input.oninput=()=>{
      const matches=/^git\s+version\s+\d+\.\d+(?:\.[\w-]+)*(?: \(Apple Git-[\w.-]+\))?$/i.test(input.value.trim());
      markAnswer(input,input.value.trim()?matches:null);
      result.textContent=matches?
        'Looks like Git output. This does not verify installation.':'Compare with git version 2.45.1. Run git --version again if needed.';
    };
  }
  select.onchange=update;
  update();
}
function snapshot(box,id,i){
  const diagram=add(box,'dl','');
  diagram.className='greeting-state';
  function row(label,value){
    const entry=add(diagram,'div','');
    add(entry,'dt',label);
    add(entry,'dd',value);
  }
  if(id==='init'){
    const files=['hello.c','README.md','.gitignore'].slice(0,Math.max(1,i));
    row(i?'Untracked files':'Files in hello-world',files.join(', '));
    row('Staging area','Nothing staged yet');
    row('Local history','No commits yet');
    return;
  }
  const working=id==='restore'&&i<3?typo:id==='history'&&i===1?'Hello, Sam!':greeting;
  const staged=id==='restore'&&i>0?greeting:working;
  row('Working copy of hello.c','“'+working+'”');
  row('Staging area · next commit','“'+staged+'”');
  row('Last local commit',id==='stage'?'No commits yet':'“'+(id==='restore'?greeting:working)+'”');
  if(id==='stage')add(diagram,'small',i===3?'Also staged → README.md and .gitignore':'README.md and .gitignore are still untracked.');
}
export function enrich(box,n,topic,i){
  const id=topic.id;
  if(curriculum[n][0]===topic&&!i)opening(box,n);
  if(id==='terminal')terminal(box,i);
  if(n===4)snapshot(box,id,i);
  if(id==='features'||id==='merge'){
    const merging=id==='merge';
    const branch=merging?'main':['main','wave','wave','wave','main','note','note'][i];
    const wave=merging||i>=3,note=merging||i===6;
    const main=merging&&i>=2?'A–B–M (joins C)':merging&&i?'A–B (fast-forward)':'A';
    const text=add(box,'div','On '+branch+' · main '+main+
      (i===4&&merging?' · wave removed':wave?' · wave A–B (hello.c adds Hi, Sam!)':i?' · wave A':'')+
      (note?' · note A–C (README tip)':branch==='note'?' · note A':'')+
      (!merging&&i===2?' · hello.c edited, unsaved in Git':''));
    text.className='snapshot';
    text.setAttribute('role','status');
  }
  if(id==='publish'&&i===2)box.insertAdjacentHTML('beforeend','<a href="https://cli.github.com/" target="_blank" rel="noopener">Install GitHub CLI ↗</a>');
}

// A short completion between Byte's worked example and the independent task.
const guided={
  'journey-1':['Edit → stage → ___ while offline','Commit','Push','A local commit needs no network.'],
  'terminal-1':['The list shows hello.c.txt. Save it as…','hello.c','hello.exe','Remove the hidden .txt extension. The compiler builds the executable.'],
  'identity-2':['Set an address in this repository only. git config ___ user.email','--local','--global','A local setting overrides the default inside a repository.'],
  'stage-2':['git diff is empty. Where can you spot an untracked README?','git status','git diff --staged','Status lists untracked files. Neither diff includes them.'],
  'restore-2':['Inspect both lines. What will working restore discard?','Only the Word typo','The saved World line','Only the added (+) typo will be discarded. Stop for any other edit.'],
  'publish-1':['origin points to a different owner. After checking your URL…','Set the correct URL','Push anyway','Use git remote set-url origin URL and check again.'],
  'sync-2':['After fetch in hello-copy, which copy knows about the new note?','origin/main','Working README','Fetch updates origin/main. Pull updates the working copy.'],
  'merge-0':['Before git merge wave, which branch will change?','main','wave','On main, a fast-forward moves main to the wave commit.'],
  'merge-1':['Before git merge note, which branch will change?','main','note','The current main receives note. A merge commit joins the separate histories.'],
  'fork-2':['Complete the remote pair. origin → you/hello, upstream → …','team/hello','you/hello','Upstream tracks the original team project.'],
  'review-0':['The reviewer requested a period. What do you need?','An ordinary edit','A merge resolution','A review request alone produces no conflicting edits.'],
  'post-0':['Complete “I opened a PR and…” with evidence.','I ran the failing case again','The team must have merged it','Describe your test. Only claim a merge with evidence.']
};
export function guideStep(container,id,index,next){
  const prompt=guided[id+'-'+index];
  if(!prompt)return;
  const [question,answer,mistake,why]=prompt;
  const area=add(container,'div','Practice here · Simulation · '+question);
  area.className='guided';
  const buttons=add(area,'div','');
  const result=add(area,'div','');
  result.setAttribute('role','status');
  next.disabled=true;
  for(const label of shuffled([answer,mistake])){
    const button=add(buttons,'button',label);
    button.onclick=()=>{
      markAnswer(button,label===answer);
      result.textContent=(label===answer?'Correct · ':'Try again · ')+why;
      next.disabled=label!==answer;
    };
  }
}
