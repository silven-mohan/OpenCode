import { challenges } from './challenges.js';
import { recalled, remember } from './storage.js';

const ocProject='silven-mohan/OpenCode';
const ocWeb='https://github.com/'+ocProject;
function issueFile(raw){
  return typeof raw.body==='string' ? raw.body.match(/\[([^\]\n]{1,120}\/[^\]\n]{1,120}\.\w+)\]/)?.[1] : '';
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
const apiRoot='https://api.github.com/repos/'+ocProject;
let retryAt=0;
// Share GitHub's cooldown between polling and the multi-request PR check.
async function githubRequest(url,signal,cache='no-store'){
  if(Date.now()<retryAt) throw Error('limit');
  const r=await fetch(url,{signal,cache,credentials:'omit',headers:{Accept:'application/vnd.github+json'}});
  const limited=r.status===429||r.status===403;
  if(limited||r.headers.get('X-RateLimit-Remaining')==='0'){
    const delay=Number(r.headers.get('Retry-After'))*1000;
    const reset=Number(r.headers.get('X-RateLimit-Reset'))*1000;
    retryAt=Math.max(retryAt,Date.now()+(delay||60000),reset||0);
    if(limited) throw Error('limit');
  }
  if(!r.ok) throw Error(r.status===404?'missing':'network');
  return r;
}
async function githubRead(path,signal){
  return (await githubRequest(apiRoot+path,signal)).json();
}
/**
 * Check a live receipt against the assigned author, exercise, exact revision
 * and workflow jobs. Saved PR numbers only narrow the search.
 */
async function verifySubmission(issue,marker,expectedFile,read){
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
  const file=issueFile(task);
  if(!file||file!==challenges[issue]?.file||(expectedFile&&file!==expectedFile))
    return result('The exercise file changed. Please ask the maintainer to check it.');
  const files=await read('/pulls/'+pr+'/files?per_page=2');
  if(files.length!==1||files[0].status!=='modified'||files[0].filename!==file)
    return result('Only change '+file+'. Undo the other changes and push again.');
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
  return {verified:true,issue,pr,login:latest.user.login,merged:Boolean(latest.merged_at),run:run.id};
}

export { apiRoot, githubRead, githubRequest, issueFile, markerFor, ocProject, ocWeb, verifySubmission };
