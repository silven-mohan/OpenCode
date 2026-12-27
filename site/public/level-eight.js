// The quick check is practice only. Actual claims happen in the GitHub issue.
const levelEight = portfolioLevel(8,[
  ['Pick an available issue',
    'Choose an issue below to open <strong>My contribution</strong>. Follow the issue link to GitHub and comment <strong>/claim</strong>. Once the bot assigns it to you, come back here to submit and check your fix.']
],()=>'', [[
  ['#1 · Claimed\n#2 · Available\n#3 · Claimed','Which issue can you claim?',['#1','#2','#3'],'#2'],
  ['Open issue · No assignee','Which comment asks GitHub to assign it to you?',['I can help','/claim','/start'],'/claim'],
  ['Claim confirmed on GitHub','Which filter shows your assigned issue?',['Available','Claimed'],'Claimed']
]],'OpenCode',()=>issueBoard.contribution(true));

const issueBoard=(()=>{
  const repo='silven-mohan/OpenCode';
  const base='https://github.com/'+repo+'/issues';
  const endpoint='https://api.github.com/repos/'+repo+'/issues';
  const board=document.getElementById('issue-board');
  const el=id=>document.getElementById(id);
  const rows=el('issue-rows'),notice=el('issue-notice'),refresh=el('refresh-board');
  const search=el('issue-query'),filter=el('issue-filter');
  const names={c:'C',python:'Python',cpp:'C++',javascript:'JavaScript',typescript:'TypeScript',java:'Java',csharp:'C#'};
  const repoLink=el('issue-repo');
  repoLink.href=base;
  repoLink.textContent=repo;
  const day=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  function node(tag,css,text){
    const n=document.createElement(tag);
    if(css) n.className=css;
    if(text!=null) n.textContent=text;
    return n;
  }
  function normalize(raw){
    if(!raw || raw.state!=='open' || raw.pull_request || !Number.isSafeInteger(raw.number) || raw.number<=0) return null;
    const labels=Array.isArray(raw.labels)?raw.labels.map(l=>typeof l==='string'?l:l?.name)
      .filter(l=>typeof l==='string' && l.trim()):[];
    const langs=labels.map(l=>l.match(/^language:(.+)$/i)?.[1].trim().toLowerCase()).filter(Boolean);
    const title=typeof raw.title==='string' && raw.title.trim() || 'Untitled issue';
    const file=typeof raw.body==='string' ? raw.body.match(/\[([^\]\n]{1,120}\/[^\]\n]{1,120}\.\w+)\]/)?.[1] : '';
    const people=Array.isArray(raw.assignees)?raw.assignees:null;
    const who=people?.map(p=>p?.login).filter(v=>typeof v==='string' && v);
    const status=!people?'Check GitHub':
      people.length?'Claimed':'Available';
    const created=Date.parse(raw.created_at);
    return {number:raw.number,title,file,status,langs,who,
      date:Number.isFinite(created)?day.format(created):'',
      tags:labels.filter(l=>!/^language:|^claimed$/i.test(l)),
      match:[title,file,'#'+raw.number].join(' ').toLowerCase()};
  }
  async function fetchIssues(signal){
    const list=new Map();
    for(let page=1;;page++){
      const url=new URL(endpoint);
      url.search=new URLSearchParams({state:'open',per_page:100,sort:'created',direction:'desc',page});
      const response=await fetch(url,{signal,cache:'no-store',credentials:'omit',headers:{Accept:'application/vnd.github+json'}});
      if(response.status===429 || (response.status===403 && (response.headers.get('X-RateLimit-Remaining')==='0'||response.headers.has('Retry-After')))){
        throw new Error('limit');
      }
      if(!response.ok) throw new Error('network');
      const batch=await response.json();
      if(!Array.isArray(batch)) throw new Error('format');
      for(const item of batch){
        const issue=normalize(item);
        if(issue) list.set(issue.number,issue);
      }
      const links=response.headers.get('Link');
      if(links?!/rel="next"/.test(links):batch.length<100) break;
    }
    return [...list.values()];
  }
  let data=[],request,warning='',hasData=false,returning=false;
  const languageName=k=>Object.hasOwn(names,k)?names[k]:k[0].toUpperCase()+k.slice(1);
  function row(issue){
    const a=node('a','issue-row');
    // Construct destinations from the configured repository and verified number.
    a.href=base+'/'+issue.number;
    a.dataset.issue=issue.number;
    a.target='_blank';
    a.rel='noopener noreferrer';
    const info=node('div','issue-info');
    const meta=node('div','issue-meta');
    meta.append(node('b','','#'+issue.number));
    for(const k of issue.langs){
      const chip=node('span','lang',languageName(k));
      chip.dataset.lang=k;
      meta.append(chip);
    }
    if(issue.date) meta.append(node('span','',issue.date));
    info.append(meta,node('strong','issue-name',issue.file?.split('/').pop()||issue.title));
    if(issue.file) info.append(node('span','issue-title',issue.title));
    const tags=node('div','issue-tags');
    for(const label of issue.tags){
      const chip=node('span','',label);
      chip.dataset.tag=label.toLowerCase();
      tags.append(chip);
    }
    const status=node('div','issue-status');
    status.dataset.state=issue.status;
    status.append(node('b','',issue.status));
    const person=issue.who?.length?issue.who.map(name=>'@'+name).join(', '):
      issue.status==='Claimed'||!issue.who?'See GitHub':'Unassigned';
    status.append(node('span','',person));
    const selectable=Boolean(ocFiles[issue.number]);
    if(selectable){
      a.removeAttribute('target');
      a.setAttribute('aria-haspopup','dialog');
    }
    a.append(info,tags,status,node('span','view-issue',selectable?'My contribution →':'View issue ↗'));
    return a;
  }
  function render(){
    const q=search.value.trim().toLowerCase();
    const view=filter.value;
    const filtered=data.filter(issue=>{
      if(!issue.match.includes(q)) return false;
      if(view==='claimed') return issue.status==='Claimed';
      if(issue.status!=='Available') return false;
      return view==='available'||issue.langs.includes(view.slice(5));
    });
    rows.setAttribute('aria-busy',String(Boolean(request)));
    if(request&&!hasData){
      const placeholders=Array.from({length:4},()=>{
        const stub=node('div','loading-issue');
        stub.setAttribute('aria-hidden','true');
        stub.append(node('i'),node('i'),node('i'));
        return stub;
      });
      rows.replaceChildren(...placeholders);
    }else rows.replaceChildren(...filtered.map(row));
    notice.toggleAttribute('data-warning',Boolean(warning));
    notice.textContent=request?(hasData?'Refreshing issues…':'Loading issues from GitHub…'):warning;
    if(!request&&hasData&&!filtered.length){
      const empty=node('div','issue-empty',!data.length?'No open issues right now.':view==='claimed'&&!q?'No open issues have been claimed yet.':'No issues match this filter.');
      if(data.length){
        const clear=node('button','','Clear filters');
        clear.onclick=()=>{reset();render();search.focus()};
        empty.append(clear);
      }
      rows.append(empty);
    }
    if(!request&&hasData) notice.append(node('span','sr',' '+filtered.length+(filtered.length===1?' issue shown.':' issues shown.')));
  }
  function setData(list){
    data=list.sort((a,b)=>b.number-a.number);
    hasData=true;
    const chosen=filter.value;
    const languages=[...new Set(data.flatMap(i=>i.langs))].sort();
    filter.replaceChildren(new Option('Available','available'),
      ...languages.map(l=>new Option(languageName(l),'lang:'+l)),new Option('Claimed','claimed'));
    if([...filter.options].some(option=>option.value===chosen)) filter.value=chosen;
  }
  async function load(){
    if(request || board.hidden) return;
    const controller=new AbortController();
    request=controller;
    const timer=setTimeout(()=>controller.abort(),18000);
    refresh.disabled=true;
    render();
    try {
      const issues=await fetchIssues(controller.signal);
      if(request!==controller) return;
      setData(issues);
      warning='';
    } catch(error){
      if(request!==controller) return;
      const message=error.message==='limit'?'GitHub’s request limit was reached. Try later.':'Couldn’t refresh from GitHub. Try again.';
      if(!hasData){
        try {
          const cache=await (await fetch('issues-snapshot.json')).json();
          if(request!==controller) return;
          if(cache.repo===repo) setData(cache.issues.map(normalize).filter(Boolean));
        } catch { /* The public repository link and refresh control remain available. */ }
      }
      if(request!==controller) return;
      warning=message+(hasData?' Showing saved issues. Check availability on GitHub.':' Open the repository above to see issues.');
    } finally {
      clearTimeout(timer);
      if(request===controller){
        request=null;
        refresh.disabled=false;
        render();
      }
    }
  }
  function reset(){
    search.value='';
    filter.value='available';
  }
  search.oninput=render;
  filter.onchange=()=>{
    render();
    // The contributor may have returned before GitHub Actions finished.
    if(filter.value==='claimed') load();
  };
  refresh.onclick=load;
  let picked;
  rows.addEventListener('click',e=>{
    const link=e.target.closest('a[data-issue]');
    if(!link)return;
    returning=true;
    const id=Number(link.dataset.issue);
    if(!ocFiles[id]||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    picked=id;
    contribution();
  });
  function contribution(practice=false){
    contributionPanel(data,picked,practice);
    picked=undefined;
  }
  el('my-contribution').onclick=()=>contribution();
  function resume(){
    if(returning&&!board.hidden&&!document.hidden){
      returning=false;
      load();
    }
  }
  window.addEventListener('focus',resume);
  document.addEventListener('visibilitychange',resume);
  return {
    contribution,
    open(){board.hidden=false;reset();load()},
    close(){board.hidden=true;returning=false;request?.abort();request=null}
  };
})();
