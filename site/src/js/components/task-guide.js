import { lessonText } from './lesson-text.js';
import { challenges } from '../services/challenges.js';
import { recalled } from '../services/storage.js';

/** All command paths come from the reviewed grader catalogue, never issue text. */
export function renderTask(container,topic,index){
  const guide=document.createElement('div');
  guide.className='task-guide';
  container.append(guide);
  const task=challenges[Number(recalled('issue'))];
  if(!task){
    guide.textContent='Choose an issue below to see its file and local commands.';
    return;
  }
  const {file,goal}=task;
  const c=file.startsWith('C/');
  const lines=[file,goal];
  if(topic==='submit'&&index===1)lines.push('git diff','git add -- '+file,'git diff --staged --name-only');
  const run=(topic==='reproduce'&&index===3)||(topic==='submit'&&index===0);
  if(run){
    if(c)lines.push('gcc --version',
      'gcc -std=c17 -Wall -Werror=format -Werror=implicit-function-declaration '+file+' -lm -o exercise',
      'macOS / Linux or Git Bash · ./exercise','Windows PowerShell · .\\exercise.exe');
    else lines.push('macOS / Linux · python3 --version','python3 '+file,
      'Windows · py -3 --version','py -3 '+file);
  }
  const pre=document.createElement('pre');
  pre.textContent=lines.join('\n');
  guide.append(pre);
  if(run){
    const help=document.createElement('details');
    help.innerHTML='<summary>Tool missing?</summary>';
    const advice=document.createElement('div');
    lessonText(advice,c?'Install GCC with your system package manager or MSYS2 on Windows. Reopen your terminal and repeat the version check.':
      'Install Python 3 from python.org or your system package manager. Reopen your terminal and try the launcher again.');
    help.append(advice);
    guide.append(help);
  }
}
