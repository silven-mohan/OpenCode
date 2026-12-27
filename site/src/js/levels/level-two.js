import { dialog, panel, display } from '../components/dialog.js';
import { checkpoint, position } from '../services/storage.js';
import { showBadge } from '../core/app.js';

// Level 2 uses the same stage, Quick Check dialog and badge as Open Source.
const levelTwo = (() => {
  const copy = document.querySelector('#git-copy');
  const pages = [
    ['What is version control?',
     'Version control keeps a history of your files. If a change breaks your website, you can go back to a version that worked.'],
    ['Git and GitHub',
     '<strong>Git</strong> tracks changes on your computer, even offline. <strong>GitHub</strong> lets you share your project online so friends can review your work.',
     'One change, two tools', 'You save a change in Git as a commit. You share it on GitHub.'],
    ['Where is your project?',
     'A <strong>repository</strong>, or repo, holds your files and their history. The copy on your computer is <strong>local</strong>. A copy on GitHub is <strong>remote</strong>.',
     'On your laptop', 'You can make a commit offline. Your friend on GitHub still sees the older version.'],
    ['How changes reach GitHub',
     'Edit a file in your working directory. <strong>Stage</strong> the changes you want to save. <strong>Commit</strong> to save them on your computer. <strong>Push</strong> to send them to GitHub.']
  ];
  const paths = {
    1:'<path d="M4 10h23m-5-5 5 5-5 5M28 22H5m5 5-5-5 5-5"/>',
    2:'<path d="M5 7h22v15H5zM2 26h28M12 12l-3 3 3 3m8-6 3 3-3 3"/>'
  };
  const snapshots = ['My portfolio', 'My portfolio · About me', 'My portfolio · About me · Contact'];
  let answers, diagram;
  const nodes = ['Working directory', 'Staging area', 'Local repository', 'GitHub remote'];
  const links = ['Stage','Commit','Push'];
  const icon = n => '<svg class="sample-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths[n]+'</svg>';
  function flow(order){
    return '<ol class="git-flow">'+order.map((id,i)=>
      '<li>'+(i ? '<span>'+links[i-1]+'</span>' : '')+'<b>'+nodes[id]+'</b></li>'
    ).join('')+'</ol>';
  }
  function example(n){
    if(n===0) return '<div class="example snapshots"><div role="group" aria-label="Preview a saved version">'+
      snapshots.map((_,i)=>'<button data-version="'+i+'" aria-pressed="'+(i===0)+'">v'+(i+1)+'</button>').join('')+
      '</div><div><b>Preview a saved version</b><p aria-live="polite">'+snapshots[0]+'</p></div></div>';
    if(n===pages.length-1) return flow([0,1,2,3]);
    const [,,label,sample] = pages[n];
    return '<div class="example">'+icon(n)+'<div><b>'+label+'</b><p>'+sample+'</p></div></div>';
  }
  copy.addEventListener('click', e=>{
    const target=e.target.closest('[data-version]');
    if(!target) return;
    copy.querySelectorAll('[data-version]').forEach(el=>el.setAttribute('aria-pressed',String(el===target)));
    copy.querySelector('.snapshots p').textContent=snapshots[Number(target.dataset.version)];
  });
  function begin(){
    answers = rounds.map(round => round.questions.map(() => ''));
    diagram = [];
  }

  function check(step,title,body,actions){
    checkpoint(2,pages.length-1,'check',step-1);
    display('Level 2 · Quick check '+step+' of 3',title,body,actions);
    dialog.classList.add('assignment');
  }
  const action=(text,id,style='btn primary')=>'<button class="'+style+'" data-task="'+id+'">'+text+'</button>';
  const back=(id,label='Back')=>action(label,id,'back');
  const feedback='<p role="status" id="feedback"></p>';
  const rounds = [
    {
      title: 'Git or GitHub?',
      options: ['Git','GitHub'],
      questions: [
        ['Where can you share your project online with a friend?', 'GitHub'],
        ['Which tool tracks changes on your computer, even when you’re offline?', 'Git']
      ]
    },
    {
      title: 'Local or remote?',
      options: ['Local','Remote'],
      questions: [
        ['You make a commit on your laptop while offline. Where is it saved?', 'Local'],
        ['Your friend opens the project on GitHub. Which copy do they see?', 'Remote']
      ]
    }
  ];
  function quiz(step){
    const {title,options,questions}=rounds[step];
    const choices=answers[step];
    const fields=questions.map(([question],i)=>
      '<fieldset><legend>'+(i+1)+'. '+question+'</legend><div class="pair">'+options.map(name=>
        '<label><input type="radio" name="choice'+i+'" value="'+name+'" '+(choices[i]===name?'checked':'')+'>'+name+'</label>'
      ).join('')+'</div></fieldset>'
    ).join('');
    check(step+1,title,fields+feedback,(step ? back('tools') : '')+action('Check answers','check-'+step));
    panel.querySelectorAll('fieldset').forEach((set,i)=>{
      set.onchange=e=>{
        choices[i]=e.target.value;
        panel.querySelector('#feedback').textContent='';
      };
    });
  }
  function grade(step){
    const choices=answers[step];
    const wrong=rounds[step].questions.findIndex(([,correct],i)=>choices[i]!==correct);
    if(wrong<0){
      if(step===0) quiz(1);
      else draw();
      return;
    }
    panel.querySelector('#feedback').textContent=choices[wrong]
      ? 'Try question '+(wrong+1)+' again.'
      : 'Pick an answer for question '+(wrong+1)+'.';
    const group=panel.querySelectorAll('fieldset')[wrong];
    (group.querySelector('input:checked') || group.querySelector('input')).focus();
  }
  function draw(){
    check(3,'From your computer to GitHub',
      '<p>Pick the four steps in order.</p>'+
      '<div class="node-options">'+[2,0,3,1].map(id=>'<button data-node="'+id+'">'+nodes[id]+'</button>').join('')+
      '</div><div class="draft" aria-live="polite"></div>'+back('undo','Undo last')+feedback,
      back('previous')+action('Check order','finish'));
    refresh();
  }
  function refresh(){
    panel.querySelectorAll('[data-node]').forEach(el=>{el.disabled=diagram.includes(Number(el.dataset.node));});
    panel.querySelector('.draft').innerHTML = diagram.length ? flow(diagram) : '<p>Where do you edit the file?</p>';
    panel.querySelector('[data-task="undo"]').disabled=!diagram.length;
    panel.querySelector('#feedback').textContent='';
  }
  function finish(){
    if(diagram.length!==4){
      panel.querySelector('#feedback').textContent='Pick all four steps first.';
      return;
    }
    const index=diagram.findIndex((v,i)=>v!==i);
    if(index<0){showBadge(2);return;}
    diagram.splice(index);
    refresh();
    panel.querySelector('#feedback').textContent='Try step '+(index+1)+' again.';
  }
  document.querySelector('#panel').addEventListener('click',e=>{
    const item=e.target.closest('button');
    if(!item) return;
    if(item.hasAttribute('data-node')){
      diagram.push(Number(item.dataset.node));
      refresh();
      return;
    }
    switch(item.dataset.task){
      case 'tools': quiz(0);break;
      case 'check-0': grade(0);break;
      case 'check-1': grade(1);break;
      case 'previous': quiz(1);break;
      case 'undo': diagram.pop();refresh();break;
      case 'finish': finish();break;
    }
  });
  return {number:2, pages, example, begin, quickCheck:()=>position(2).step===2?draw():quiz(position(2).step===1?1:0)};
})();

export { levelTwo };
