import { dialog, panel, display } from './dialog.js';
import { checkpoint } from '../services/storage.js';
import { showBadge, teach } from '../core/app.js';

// The Git and GitHub practice levels share a topic-by-topic portfolio exercise.
function portfolioLevel(number,pages,example,rounds,repo='my-portfolio', onFinish=level=>showBadge(level)){
  // Keep each check's place when the learner closes it or revisits a topic.
  let steps;
  function begin(point){
    steps=rounds.map((tasks,i)=>i<point.page?tasks.length:
      i===point.page&&point.step<tasks.length?point.step:0);
  }
  function checkDue(n){ return steps[n]<rounds[n].length; }
  function quickCheck(round){
    const tasks=rounds[round];
    const step=steps[round];
    checkpoint(number,round,'check',step);
    const [output,title,options,answer]=tasks[step];
    const progress=tasks.map((_,i)=>'<span class="'+(i<step?'done':i===step?'current':'')+'"></span>').join('');
    display('Level '+number+' · Quick check '+(round+1)+' of '+rounds.length,title,
      '<div class="practice"><div class="practice-bar"><strong></strong><span>Practice · '+(step+1)+' of '+tasks.length+'</span></div>'+
      '<div class="practice-progress" aria-hidden="true">'+progress+'</div><pre></pre></div>'+
      options.map(()=>'<button class="choice practice-option"><code></code></button>').join('')+
      '<p role="status" id="feedback"></p>');
    dialog.classList.add('assignment');
    panel.querySelector('.practice-bar strong').textContent=repo;
    panel.querySelector('pre').textContent=output;
    panel.querySelectorAll('.practice-option').forEach((button,i)=>{
      button.querySelector('code').textContent=options[i];
      button.onclick=()=>{
        if(options[i]!==answer){
          button.classList.add('retry');
          panel.querySelector('#feedback').textContent='Try another choice.';
          return;
        }
        steps[round]++;
        if(checkDue(round)){
          quickCheck(round);
        }else if(round===rounds.length-1){
          steps[round]=0;
          onFinish(number);
        }else{
          dialog.close();
          teach(round+1);
        }
      };
    });
  }
  return {number,pages,example,begin,checkDue,quickCheck};
}

export { portfolioLevel };
