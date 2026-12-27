import { dialog, panel, display } from './dialog.js';
import { recalled, remember, savedIssues, checkpoint } from '../services/storage.js';
import { markerFor, verifySubmission, githubRead, ocWeb } from '../services/github.js';
import { showBadge } from '../core/app.js';

function contributionPanel(getIssues,picked,practice,refresh,warning){
  display('Level 8 · '+(practice?'Quick check passed':'OpenCodeX'),'My contribution',
    '<div class="submission">'+
    '<label for="task-choice">Your issue</label><select id="task-choice"></select>'+
    '<p id="claim-tip"></p>'+
    '<div class="submit-steps" hidden>'+
      '<p>Fix only the linked file in your fork. <a id="test-guide" target="_blank" rel="noopener noreferrer">See what to test</a></p>'+
      '<p>Paste the text below into your pull request (PR) description. Send the PR to <b>OpenCode</b> on <b>main</b>.</p>'+
      '<div class="pr-text"><div><b></b><span> + browser code</span></div><button id="copy-pr">Copy PR text</button></div>'+
      '<details class="device-tip"><summary>What gets copied?</summary><code></code></details><p>Come back to this browser after you open your PR.</p>'+
      '<button class="btn primary" id="verify-pr">Verify my contribution</button>'+
    '</div><p id="validation-status" role="status"></p></div>');
  const find=s=>panel.querySelector(s);
  const choice=find('#task-choice'),copy=find('#copy-pr'),verify=find('#verify-pr');
  const status=find('#validation-status'),code=find('.device-tip code'),steps=find('.submit-steps');
  const tip=find('#claim-tip');
  find('#test-guide').href=ocWeb+'/blob/main/CONTRIBUTING.md#what-to-test';
  let selected=Number(picked||recalled('issue'));
  if(!Number.isSafeInteger(selected)||selected<1) selected=0;
  const notice=document.createElement('small');
  choice.after(notice);
  // Refresh just the menu and assignment text. Keep the marker and any
  // in-flight verification intact when a poll replaces the list.
  function update(message){
    if(!choice.isConnected||!dialog.open)return;
    notice.textContent=message;
    const options=getIssues().slice();
    for(const number of [selected,...savedIssues()]){
      if(number&&!options.some(i=>i.number===number)) options.push({number,status:'Saved',langs:[]});
    }
    choice.replaceChildren(new Option('Choose an issue',''));
    for(const item of options){
      const label=['#'+item.number,item.file,item.title,...item.langs,item.status,...(item.who||[]).map(n=>'@'+n)];
      choice.add(new Option(label.filter(Boolean).join(' · '),item.number));
    }
    choice.value=String(selected||'');
    describe();
  }
  function link(label,path){
    const a=document.createElement('a');
    a.href=ocWeb+path;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  }
  let check,marker;
  dialog.addEventListener('close',()=>check?.abort(),{once:true});
  function describe(){
    const issue=selected;
    tip.replaceChildren();
    if(!issue){
      tip.textContent=choice.options.length>1?'Choose an issue on the board. Comment /claim on GitHub and wait for the bot to assign it to you.':'Refresh the board to load the issues, then try again.';
      const back=document.createElement('button');
      back.className='btn primary';back.textContent='Back to issues';back.onclick=()=>dialog.close();
      tip.append(back);
      return;
    }
    const task=getIssues().find(i=>i.number===issue)||{status:'Saved'};
    tip.append(link('Open issue #'+issue+' on GitHub ↗','/issues/'+issue),document.createElement('br'),task.who?.length?'Assigned to '+task.who.map(name=>'@'+name).join(', ')+'.':
      task.status==='Available'?'Comment /claim and wait for the bot to assign it to you.':'Check current status on GitHub.');
  }
  async function select(event){
    check?.abort();
    check=null;
    const issue=selected=Number(choice.value);
    if(picked||event){
      remember('issue',issue||'');
      if(issue)checkpoint(8,0,'selection');
    }
    steps.hidden=true;
    status.replaceChildren();
    describe();
    if(!issue)return;
    let nextMarker;
    try{nextMarker=await markerFor(issue)}
    catch{status.textContent='Allow site storage in this browser to link your PR.';return}
    if(Number(choice.value)!==issue) return;
    marker=nextMarker;

    find('.pr-text b').textContent='Fixes #'+issue;
    find('details').open=false;
    code.textContent='Fixes #'+issue+'\n\n'+marker;
    copy.textContent='Copy PR text';
    steps.hidden=false;
    verify.disabled=false;
    verify.removeAttribute('aria-busy');
  }
  choice.onchange=select;
  update(warning);
  select();
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(code.textContent);copy.textContent='Copied!'}
    catch{
      find('details').open=true;
      window.getSelection().selectAllChildren(code);
      status.textContent='Copy the selected lines and paste them into the PR description.';
    }
  };
  verify.onclick=async()=>{
    const issue=Number(choice.value);
    const controller=new AbortController();
    check=controller;
    const timer=setTimeout(()=>controller.abort(),25000);
    verify.disabled=true;
    verify.setAttribute('aria-busy','true');
    status.textContent='Checking your pull request on GitHub…';
    try{
      const proof=await verifySubmission(issue,marker,getIssues().find(i=>i.number===issue)?.file,path=>githubRead(path,controller.signal));
      if(!dialog.open||!choice.isConnected||controller.signal.aborted) return;
      if(proof.verified){showBadge(8,proof);return}
      status.textContent=proof.message;
      if(proof.pr) status.append(' ',link('PR #'+proof.pr,'/pull/'+proof.pr));
      if(proof.run) status.append(' · ',link('View checks','/actions/runs/'+proof.run));
    }catch(error){
      if(check===controller&&Number(choice.value)===issue) status.textContent=error.message==='limit'?
        'GitHub’s request limit was reached. Try again later.':'Couldn’t reach GitHub. Check your connection and try again.';
    }finally{
      clearTimeout(timer);
      if(check===controller)refresh();
      if(check===controller){verify.disabled=false;verify.removeAttribute('aria-busy')}
      if(check===controller&&status.isConnected) status.scrollIntoView({block:'nearest'});
    }
  };
  return update;
}

export { contributionPanel };
