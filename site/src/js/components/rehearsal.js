import { markAnswer, afterCorrect } from './answer.js';
import { read, change } from '../services/storage.js';
import { greeting, typo } from '../levels/hello.js';

// Both examples use the same four saved steps. No learner code runs here.
export function rehearsal(container){
  const lab=document.createElement('section');
  lab.className='greeting-lab';
  container.append(lab);
  function line(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    lab.append(el);
    return el;
  }
  function draw(state){
    lab.replaceChildren();
    const {language='C',step=0}=state||{};
    const c=language==='C';
    const message=step>=3?greeting:typo;
    line('b',c?'hello.c':'hello.py');
    line('div','Simulation · Input: none · Expected: Hello, World! · Actual: Hello, Word! · Record the difference below. Practice earns no badge.');
    line('pre',c?'puts("'+message+'");':'print("'+message+'")');
    const tasks=[
      ['We want “Hello, World!” What does the code say now?',[greeting,typo],1,'Look at the word between the comma and the !'],
      ['Which letter is missing from Word?',['r','l','o'],1,'Read W-o-r-l-d. Look just before d.'],
      ['Which spelling fixes the greeting?',['Word','World'],1,'Put the missing l before d.'],
      ['Check the new greeting.',['Run example'],0]
    ];
    if(step===tasks.length){
      line('pre',message+' ✓');
      line('div','It matches! Choose a real issue below when you’re ready.');
    }else{
      const [question,choices,answer,hint]=tasks[step];
      line('div',question);
      choices.forEach((choice,i)=>{
        line('button',choice).onclick=e=>{
          markAnswer(e.currentTarget,i===answer);
          if(i!==answer){feedback.textContent=hint;return}
          feedback.textContent='Correct!';
          const next={language,step:step+1};
          change(record=>{record.rehearsal=next});
          afterCorrect(lab,()=>{
            draw(next);
            lab.querySelector('button').focus({preventScroll:true});
          });
        };
      });
      const feedback=line('span','');
      feedback.setAttribute('role','status');
    }
    if(step)line('button','Try again').onclick=()=>save({language,step:0});
    else line('button',c?'Use Python':'Use C').onclick=()=>save({language:c?'Python':'C',step:0});
  }
  function save(state){
    change(record=>{record.rehearsal=state});
    draw(state);
    lab.querySelector('button').focus({preventScroll:true});
  }
  draw(read().rehearsal);
}
