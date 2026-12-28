import { markAnswer, afterCorrect } from './answer.js';
import { display, panel, dialog } from './dialog.js';
import { simulations } from '../levels/simulations.js';
import { shuffled } from '../core/checks.js';
import { checkpoint, position } from '../services/storage.js';
import { summary } from './summary.js';

export function practical(n,finish){
  if(n===9)return summary(finish);
  const steps=simulations[n];
  const saved=position(n);
  let message='';
  function draw(i){
    const step=steps[i];
    checkpoint(n,saved.page,'practical',i);
    display('Practice here · Simulation · '+(i+1)+'/'+steps.length,step.title,
      '<div class="lab"><pre></pre><form></form><p role="status"></p>'+
      '<details><summary>Hint</summary>Compare the goal with the current state.<details><summary>More help</summary><span></span></details></details>'+
      '<button class="reset">Restart exercise</button></div>');
    dialog.classList.add('assignment');
    const form=panel.querySelector('form'),status=panel.querySelector('[role=status]');
    panel.querySelector('pre').textContent=(message&&i===steps.length-1?message+'\n':'')+step.state;
    panel.querySelector('details span').textContent=step.hint;
    panel.querySelector('.reset').onclick=()=>{message='';draw(0)};
    form.oninput=()=>{markAnswer(form,null);status.textContent=''};
    function attempt(ok,target=form){
      markAnswer(target,ok);
      if(!ok){status.textContent=step.hint;return}
      status.textContent='Correct!';
      afterCorrect(panel.querySelector('.lab'),()=>{
        if(i+1===steps.length)finish({completed:n});
        else draw(i+1);
      });
    }
    function button(label,action){
      const b=document.createElement('button');
      b.type='button';
      b.className='choice';
      b.textContent=label;
      b.onclick=()=>action(b);
      form.append(b);
    }
    if(step.fields){
      const controls=Object.entries(step.fields).map(([name,value])=>{
        const label=document.createElement('label');
        const input=document.createElement(value===false?'input':'textarea');
        if(value===false)input.type='checkbox';
        else{input.value=value;input.rows=value.includes('\n')?6:2;input.maxLength=500}
        label.append(input,name);
        if(value!==false)label.prepend(label.lastChild);
        form.append(label);
        return input;
      });
      form.insertAdjacentHTML('beforeend','<button class="btn primary">Check work</button>');
      form.onsubmit=e=>{
        e.preventDefault();
        const values=controls.map(el=>el.type==='checkbox'?el.checked:el.value.trim());
        const ok=step.validate(values);
        if(ok&&n===4)message=values[0];
        attempt(ok);
      };
      if(step.abort)button('git merge --abort',()=>draw(step.abort));
    }else for(const choice of shuffled(step.choices||[step.answer,step.other])){
      button(choice,b=>attempt(choice===step.answer,b));
    }
  }
  draw(saved.stage==='practical'&&steps[saved.step]?saved.step:0);
}
