import { dialog, display, panel } from './dialog.js';
import { read, change } from '../services/storage.js';
import { ocWeb } from '../services/github.js';

const privateText=s=>/<!--|opencodex\s*:|\b[\da-f]{32,}\b|\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b|@|github_pat_|gh[pousr]_/i.test(s);
export function reflection(parent,pr){
  parent.insertAdjacentHTML('beforeend','<details class="lab"><summary>What caused the bug? · Optional reflection saved locally</summary>'+
    '<label>What caused the bug?<textarea maxlength="400"></textarea></label>'+
    '<label>Which test showed your fix worked?<textarea maxlength="400"></textarea></label>'+
    '<div role="status"></div></details>');
  const fields=parent.querySelectorAll('textarea');
  const notes=read().reflection;
  if(notes?.pr===pr)fields.forEach((field,i)=>field.value=notes.answers[i]);
  for(const field of fields)field.oninput=()=>{
    const answers=Array.from(fields,f=>f.value.trim());
    const unsafe=answers.some(privateText);
    parent.querySelector('[role=status]').textContent=unsafe?'Remove private details and browser codes.':'Saved in this browser.';
    change(s=>{
      if(s.pr!==pr)return false;
      if(unsafe||!answers.some(Boolean))delete s.reflection;
      else s.reflection={pr,answers};
    });
  };
}

export function summary(finish){
  const {pr,badges,proof,reflection}=read();
  const verified=badges[8]&&pr;
  const link=verified?ocWeb+'/pull/'+pr:'';
  const merged=verified&&proof?.merged===true;
  display('Practice here · LinkedIn or portfolio','Contribution Summary',
    '<div class="lab"><p>No posting required. Keep names, contact details and browser codes out.</p>'+
    '<label>Problem<textarea maxlength="500"></textarea></label>'+
    '<label>Change<textarea maxlength="500"></textarea></label>'+
    '<label>Test and result<textarea maxlength="500"></textarea></label>'+
    '<label>Status and PR link<textarea maxlength="500"></textarea></label>'+
    '<div class="known"></div><button id="preview">Preview</button><button id="clear">Clear</button>'+
    '<pre hidden></pre><button hidden id="copy">Copy</button><button hidden id="edit">Edit</button>'+
    '<label><input type="checkbox">I checked the problem, change and test against my PR.</label>'+
    '<label><input type="checkbox">I removed private details and checked the link and status.</label>'+
    '<p role="status"></p><button class="btn primary" id="complete">Finish summary</button></div>');
  dialog.classList.add('assignment');
  const find=s=>panel.querySelector(s);
  const fields=[...panel.querySelectorAll('textarea')];
  const status=find('[role=status]'),preview=find('pre');
  const opened='I opened PR #'+pr+' '+link;
  const accepted='The team merged PR #'+pr+' '+link;
  if(verified){
    if(reflection?.pr===pr&&!reflection.answers.some(privateText)){
      fields[0].value=reflection.answers[0];
      fields[2].value=reflection.answers[1];
    }
    fields[3].value=merged?accepted:opened;
    find('.known').textContent=(merged?'Merged at verification. ':proof?'Open at verification. ':'Last status unavailable. ')+fields[3].value;
  }else{
    find('.known').innerHTML='Preview only. <a href="#issues">Verify your PR in Level 8</a> to finish.';
  }
  const values=()=>fields.map(f=>f.value.trim());
  const reviewed=[...panel.querySelectorAll('.lab input')];
  function invalidate(){
    preview.hidden=find('#copy').hidden=find('#edit').hidden=true;
    preview.textContent=status.textContent='';
    reviewed.forEach(c=>c.checked=false);
  }
  fields.forEach(field=>field.oninput=invalidate);
  find('#clear').onclick=()=>{
    fields.forEach(f=>f.value='');
    change(s=>{if(s.pr===pr)delete s.reflection});
    invalidate();
    fields[0].focus();
  };
  function valid(){
    const parts=values();
    if(parts.some(privateText))return 'Remove private details or browser markers.';
    if(parts.slice(0,3).some(s=>/https?:\/\/|\bPR\s*#\d+/i.test(s)))return 'Keep the PR link in the status field only.';
    if(!merged&&parts.some(s=>/\b(merged|landed|shipped|deployed)\b|\b(accepted|integrated) (my |the |this )?(PR|fix|patch|change)\b/i.test(s)))return 'Passing checks do not prove a merge. Use the opened status.';
    const supported=[opened,'I submitted PR #'+pr+' '+link];
    if(merged)supported.push(accepted,'PR #'+pr+' was merged '+link);
    if(verified&&!supported.includes(parts[3].replace(/\s+/g,' ')))return 'Use the verified PR number and link exactly as shown.';
    return '';
  }
  find('#preview').onclick=()=>{
    status.textContent=valid();
    if(status.textContent)return;
    preview.textContent=values().join('\n\n');
    preview.hidden=find('#copy').hidden=find('#edit').hidden=false;
  };
  find('#edit').onclick=()=>fields[0].focus();
  find('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(preview.textContent);status.textContent='Copied.'}
    catch{window.getSelection().selectAllChildren(preview);status.textContent='Use Copy on the selected preview.'}
  };
  find('#complete').onclick=()=>{
    status.textContent=!verified?'Verify your OpenCode PR first.':valid()||
      (values().some(s=>s.length<4)?'Fill out all four parts.':
        reviewed.some(c=>!c.checked)?'Review both checklist items.':'');
    if(!status.textContent)finish({completed:9,pr});
  };
}
