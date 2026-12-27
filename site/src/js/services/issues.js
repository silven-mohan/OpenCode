import { challenges } from './challenges.js';
import { apiRoot, githubRequest, issueFile } from './github.js';

const day=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
/** Only GitHub's open issue records with a known empty assignee list are available. */
function normalize(raw){
  if(!raw || raw.state!=='open' || raw.pull_request || !Number.isSafeInteger(raw.number) || raw.number<=0) return null;
  const labels=Array.isArray(raw.labels)?raw.labels.map(l=>typeof l==='string'?l:l?.name)
    .filter(l=>typeof l==='string' && l.trim()):[];
  const langs=labels.map(l=>l.match(/^language:(.+)$/i)?.[1].trim().toLowerCase()).filter(Boolean);
  const title=typeof raw.title==='string' && raw.title.trim() || 'Untitled issue';
  const file=issueFile(raw);
  const task=challenges[raw.number];
  if(!task||task.file!==file)return null;
  const language=file.startsWith('C/')?'c':'python';
  if(langs.length&&!langs.includes(language))return null;
  langs.splice(0,langs.length,language);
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
    const url=new URL(apiRoot+'/issues');
    url.search=new URLSearchParams({state:'open',per_page:100,sort:'created',direction:'desc',page});
    const response=await githubRequest(url,signal,'no-cache');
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

export { fetchIssues, normalize };
