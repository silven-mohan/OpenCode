// GitHub Actions grades the submitted code. Only the public marker goes into
// the PR. The browser remembers its random seed and derives a marker per issue.
const ocProject='silven-mohan/OpenCode';
const ocWeb='https://github.com/'+ocProject;
const ocFiles={"1":"C/Armstrong.c","2":"C/Palindrome.c","3":"C/StrPalindrome.c","4":"C/Date2Day.c","5":"C/LuhnAlgorithm.c","6":"C/TemperatureConverter.c","7":"C/AsciiValues.c","8":"C/PrimeNumberDetector.c","9":"C/EvenNOddFinder.c","10":"C/CombinationsCalculator.c","11":"C/CombinationsCalculator.c","12":"Python/AsciiSort.py","13":"Python/PrimeSeries.py","14":"Python/CombinationsCalc.py","15":"Python/EvenOddChecker.py","16":"Python/FactorsCalculator.py"};
const ocStorage='ocx.level8.';
function remember(key,value){
  try{localStorage.setItem(ocStorage+key,String(value));return true}catch{return false}
}
function recalled(key){
  try{return localStorage.getItem(ocStorage+key)}catch{return null}
}
async function markerFor(issue){
  let seed=recalled('seed');
  if(!seed){
    seed=crypto.randomUUID();
    if(!remember('seed',seed)) throw Error('storage');
  }
  const bytes=new TextEncoder().encode(seed+'/'+ocProject+'/'+issue);
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const code=Array.from(digest.slice(0,16),v=>v.toString(16).padStart(2,'0')).join('');
  return '<!-- OpenCodeX: '+code+' -->';
}
async function githubRead(path,signal){
  const r=await fetch('https://api.github.com/repos/'+ocProject+path,{
    signal,cache:'no-store',credentials:'omit',headers:{Accept:'application/vnd.github+json'}
  });
  if(r.status===429||r.status===403) throw Error('limit');
  if(!r.ok) throw Error(r.status===404?'missing':'network');
  return r.json();
}
async function verifySubmission(issue,marker,read){
  const saved=Number(recalled('pr.'+issue));
  const matches=p=>p.base?.repo?.full_name===ocProject && p.base.ref==='main' &&
    p.body?.split(/\r?\n/).some(line=>line.trim()===marker);
  let candidate;
  // Older contributions can be checked again without scanning the full history.
  if(Number.isSafeInteger(saved)&&saved>0){
    try{
      const known=await read('/pulls/'+saved);
      if(matches(known)&&(known.state==='open'||known.merged_at)) candidate=known;
    }catch(error){
      if(error.message!=='missing') throw error;
    }
  }
  if(!candidate){
    for(let page=1;page<=5;page++){
      const list=await read('/pulls?state=all&sort=updated&direction=desc&per_page=100&page='+page);
      candidate=list.find(matches);
      if(candidate||list.length<100) break;
    }
  }
  if(!candidate) return {message:'No matching PR yet. Paste both lines into your PR description on GitHub, save it and try again.'};
  const pr=candidate.number;
  const result=message=>({message,pr});
  const current=await read('/pulls/'+pr);
  if(!matches(current)) return result('The PR changed. Check the two lines in its description.');
  const refs=[...current.body.matchAll(/^[ \t]*fixes[ \t]+#([1-9]\d*)[ \t]*\r?$/gim)];
  if(refs.length!==1 || Number(refs[0][1])!==issue)
    return result('Use just one Fixes line for issue #'+issue+'. Copy the text again.');
  if(current.state!=='open'&&!current.merged_at)
    return result('This PR closed without a merge. Reopen it or submit a new fix.');
  const task=await read('/issues/'+issue);
  if(task.pull_request||task.assignees?.length!==1||task.assignees[0].id!==current.user.id)
    return result('The PR author must be the person assigned to issue #'+issue+'. Check the assignment on GitHub.');
  if(task.state!=='open'&&!current.merged_at) return result('The issue closed before the PR was merged. Ask the maintainer to check it.');
  if(!ocFiles[issue]||!task.body?.includes('['+ocFiles[issue]+']'))
    return result('The exercise file changed. Please ask the maintainer to check it.');
  const files=await read('/pulls/'+pr+'/files?per_page=2');
  if(files.length!==1||files[0].status!=='modified'||files[0].filename!==ocFiles[issue])
    return result('Only change '+ocFiles[issue]+'. Undo the other changes and push again.');
  const sha=current.head.sha;
  if(!/^[a-f0-9]{40}$/.test(sha)) throw Error('revision');
  remember('pr.'+issue,pr);
  const runs=await read('/actions/workflows/469508874/runs?event=pull_request&head_sha='+sha+'&per_page=100');
  const run=runs.workflow_runs.filter(r=>r.head_sha===sha && r.event==='pull_request' &&
    r.workflow_id===469508874 && r.path==='.github/workflows/verify.yml' &&
    r.display_title==='OpenCodeX PR #'+pr).sort((a,b)=>b.run_number-a.run_number)[0];
  if(!run) return result('Waiting for GitHub to start the checks. A maintainer may need to approve the first run.');
  const feedback=message=>({...result(message),run:run.id});
  if(run.status!=='completed') return feedback('GitHub is checking your latest changes. Try again in a minute.');
  if(run.conclusion!=='success')
    return feedback('The checks didn’t pass. Open the run, read the failed step and push your fix to the same branch.');
  const report=await read('/actions/runs/'+run.id+'/attempts/'+run.run_attempt+'/jobs');
  const passed=name=>report.jobs.some(job=>job.name===name&&job.conclusion==='success'&&job.head_sha===sha);
  if(!passed('Check issue and changed files')||!passed('Test issue #'+issue))
    return feedback('The checks for this issue are incomplete. Check your Fixes line and run the checks again.');
  const latest=await read('/pulls/'+pr);
  if(latest.head.sha!==sha||latest.body!==current.body||latest.base.ref!=='main'||
      (latest.state!=='open'&&!latest.merged_at)) return result('The PR changed while we were checking it. Try again.');
  return {verified:true,pr,login:latest.user.login,merged:Boolean(latest.merged_at),run:run.id};
}

function contributionPanel(issues,picked,practice){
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
  const last=Number(recalled('issue'));
  const options=issues.filter(i=>ocFiles[i.number]).sort((a,b)=>Number(b.status==='Claimed')-Number(a.status==='Claimed'));
  // Preserve access to a learner's last receipt after the issue leaves the board.
  if(ocFiles[last]&&!options.some(i=>i.number===last)) options.push({number:last,status:'Saved'});
  choice.add(new Option('Choose an issue',''));
  for(const item of options){
    const who=item.who?.[0]?' · @'+item.who[0]:'';
    choice.add(new Option('#'+item.number+' · '+ocFiles[item.number].split('/').pop()+who,item.number));
  }
  choice.value=String(picked||last||'');
  function link(label,path){
    const a=document.createElement('a');
    a.href=ocWeb+path;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  }
  let check,marker;
  dialog.addEventListener('close',()=>check?.abort(),{once:true});
  async function select(){
    check?.abort();
    check=null;
    const issue=Number(choice.value);
    steps.hidden=true;
    status.replaceChildren();
    tip.replaceChildren();
    if(!issue){
      tip.textContent=options.length?'Choose an issue on the board. Comment /claim on GitHub and wait for the bot to assign it to you.':'Refresh the board to load the issues, then try again.';
      const back=document.createElement('button');
      back.className='btn primary';back.textContent='Back to issues';back.onclick=()=>dialog.close();
      tip.append(back);
      return;
    }
    const task=options.find(i=>i.number===issue);
    tip.append(link('Open issue #'+issue+' on GitHub ↗','/issues/'+issue),document.createElement('br'),task.who?.[0]?'Assigned to @'+task.who[0]+'.':
      task.status==='Saved'?'Last selected on this browser.':'Comment /claim and wait for the bot to assign it to you.');
    let nextMarker;
    try{nextMarker=await markerFor(issue)}
    catch{status.textContent='Allow site storage in this browser to link your PR.';return}
    if(Number(choice.value)!==issue) return;
    marker=nextMarker;
    remember('issue',issue);
    find('.pr-text b').textContent='Fixes #'+issue;
    find('details').open=false;
    code.textContent='Fixes #'+issue+'\n\n'+marker;
    copy.textContent='Copy PR text';
    steps.hidden=false;
    verify.disabled=false;
    verify.removeAttribute('aria-busy');
  }
  choice.onchange=select;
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
      const proof=await verifySubmission(issue,marker,path=>githubRead(path,controller.signal));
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
      if(check===controller){verify.disabled=false;verify.removeAttribute('aria-busy')}
      if(check===controller&&status.isConnected) status.scrollIntoView({block:'nearest'});
    }
  };
}
