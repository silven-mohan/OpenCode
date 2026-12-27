import { dialog, panel, display } from '../components/dialog.js';
import { checkpoint } from '../services/storage.js';
import { showBadge } from '../core/app.js';

// Level 3 examples and Quick Check use fixed sample commands only.
const levelThree = (() => {
  const version = 'git --version';
  const name = 'git config --global user.name "Your Name"';
  const email = 'git config --global user.email "you@example.com"';
  const list = 'git config --list';
  const make = 'mkdir git-learning';
  const enter = 'cd git-learning';
  const commands = (...lines) => '<div class="terminal">'+
    lines.map(line=>'<code>'+line+'</code>').join('')+'</div>';
  const guides = [['Windows','windows'],['macOS','mac'],['Linux','linux']];
  const pages = [
    ['Is Git installed?',
      'A <strong>terminal</strong> is where you type commands. Open PowerShell on Windows or Terminal on macOS or Linux. Type this command and press Enter.',
      commands(version)+'<div class="setup-note">If you see a version number, Git is ready.</div>'],
    ['Install Git',
      'If Git is missing, open the guide for your computer and follow the steps. Reopen your terminal and check again. Already have Git? Go to the next step.',
      '<div class="install-links">'+guides.map(([label,path])=>
        '<a href="https://git-scm.com/install/'+path+'" target="_blank" rel="noopener noreferrer">'+label+' <span aria-hidden="true">↗</span></a>'
      ).join('')+'</div>'+commands(version)],
    ['Set your name and email',
      'Git adds these details to your commits. Replace the examples with a name and email you’re happy to share. Run one line at a time.',
      commands(name,email)+'<div class="setup-note"><code>--global</code> sets the defaults for your account on this computer.</div>'],
    ['Make a practice folder',
      '<strong>mkdir</strong> makes a folder. <strong>cd</strong> opens it in the terminal. Run the last command to check your Git settings. Look for your name and email.',
      commands(make,enter,list)+'<div class="setup-note">Save a screenshot of your name and email settings for yourself. Keep it private.</div>']
  ];

  const tasks = [
    {title:'Which command checks your Git version?', options:[list,version,make], answer:[version]},
    {title:'Pick the two commands that set your name and email.', options:[name,list,email], answer:[name,email], unordered:true},
    {title:'Make the folder, open it, then check your settings.',
     options:[enter,list,make], answer:[make,enter,list], ordered:true}
  ];
  let step, picks;
  function begin(point){
    step=point.step<tasks.length?point.step:0;
    picks=tasks.map(()=>[]);
  }
  function quickCheck(){
    checkpoint(3,pages.length-1,'check',step);
    const task=tasks[step];
    const buttons=task.options.map((line,i)=>
      '<button class="choice command-choice" data-command="'+i+'" aria-pressed="false"><span aria-hidden="true"></span><code>'+line+'</code></button>'
    ).join('');
    display('Level 3 · Quick check '+(step+1)+' of '+tasks.length,task.title,
      (task.ordered?'<p>Pick the commands in order.</p>':'')+buttons+'<p role="status" id="feedback"></p>',
      (step?'<button class="back" data-setup="back">Back</button>':'')+
      '<button class="btn primary" data-setup="grade">'+(task.ordered?'Check order':'Check answer')+'</button>');
    dialog.classList.add('assignment');
    const choices=panel.querySelectorAll('[data-command]');
    const selected=picks[step];
    const feedback=panel.querySelector('#feedback');
    function update(){
      feedback.textContent='';
      choices.forEach((button,i)=>{
        const pos=selected.indexOf(task.options[i]);
        button.setAttribute('aria-pressed',String(pos!==-1));
        button.firstElementChild.textContent=pos===-1?'':task.ordered?pos+1:'✓';
        button.setAttribute('aria-label',(task.ordered && pos!==-1?'Step '+(pos+1)+', ':'')+task.options[i]);
      });
    }
    choices.forEach((button,i)=>button.onclick=()=>{
      const line=task.options[i];
      const pos=selected.indexOf(line);
      if(pos!==-1) selected.splice(pos,1);
      else if(task.answer.length===1) selected.splice(0,1,line);
      else selected.push(line);
      update();
    });
    update();
    if(step) panel.querySelector('[data-setup="back"]').onclick=()=>{step--;quickCheck();};
    panel.querySelector('[data-setup="grade"]').onclick=()=>{
      if(selected.length!==task.answer.length){
        feedback.textContent=['Pick one command.','Pick two commands.','Pick all three commands.'][step];
        return;
      }
      const wrong=task.answer.findIndex((line,i)=>task.unordered?!selected.includes(line):line!==selected[i]);
      if(wrong!==-1){
        if(task.ordered) selected.splice(wrong);
        else selected.splice(0);
        update();
        feedback.textContent=task.ordered?'Try step '+(wrong+1)+' again.':'Try again.';
        return;
      }
      if(step===tasks.length-1) showBadge(3);
      else {step++;quickCheck();}
    };
  }
  return {number:3,pages,example:n=>pages[n][2],begin,quickCheck};
})();

export { levelThree };
