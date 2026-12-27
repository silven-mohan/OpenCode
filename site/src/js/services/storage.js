const ocStorage='ocx.level8.';
function remember(key,value){
  try{localStorage.setItem(ocStorage+key,String(value));return true}catch{return false}
}
function recalled(key){
  try{return localStorage.getItem(ocStorage+key)}catch{return null}
}

/** Keep pending PRs reachable even after GitHub stops listing their issues. */
function savedIssues(){
  try{
    return Object.keys(localStorage).filter(k=>/^ocx\.level8\.pr\.[1-9]\d*$/.test(k))
      .map(k=>Number(k.split('.').pop())).filter(Number.isSafeInteger);
  }catch{return []}
}

const key='opencodex.course.v1';
const validId=n=>Number.isSafeInteger(n)&&n>0;
const index=n=>Number.isInteger(n)&&n>=0&&n<100;
const stages=['lesson','selection','check','projects','contribution'];
let memory;

/** Read legacy badge-only records without ever writing the verification seed. */
function read(){
  let raw;
  try{raw=localStorage.getItem(key)}catch{return memory?.state||empty()}
  if(memory&&raw===memory.previous)return memory.state;
  try{raw=JSON.parse(raw)}catch{return empty()}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return empty();
  const state=empty();
  if(typeof raw.name==='string'&&raw.name.length<=70)state.name=raw.name.trim();
  if(typeof raw.profile==='string')state.profile=linkedinProfile(raw.profile)||'';
  if(validId(raw.pr)){
    state.pr=raw.pr;
    if(raw.proof?.verified===true&&raw.proof.pr===raw.pr)state.proof=raw.proof;
  }
  for(let n=1;n<=9;n++){
    if(raw.badges?.[n]===true&&(n!==8||state.pr))state.badges[n]=true;
    if(state.badges[n])continue;
    const point=raw.positions?.[n];
    if(!point||point.page>=(n===1||n>=8?1:4)||!index(point.page)||!index(point.step)||!stages.includes(point.stage))continue;
    // Levels 2 and 3 have a single multi-step check on the last page.
    if(point.stage==='check'&&(n===2||n===3)&&(point.page!==3||point.step>2))continue;
    if((n===1||n===9)&&point.step!==0)continue;
    if(point.stage!=='check'&&point.step!==0)continue;
    if((point.stage==='projects'&&n!==1)||(['selection','contribution'].includes(point.stage)&&n!==8))continue;
    state.positions[n]={page:point.page,step:point.step,stage:point.stage};
  }
  state.level=nextLevel(state);
  if(validId(raw.date)&&raw.date<=Date.now()&&Object.keys(state.badges).length===9)state.date=raw.date;
  state.updatedAt=validId(raw.updatedAt)&&raw.updatedAt<=Date.now()?raw.updatedAt:0;
  return state;
}
function empty(){return {version:2,level:1,badges:{},positions:{}}}
function nextLevel(state){
  for(let n=1;n<=9;n++)if(!state.badges[n])return n;
  return 10;
}
/** Apply only the current action to a fresh record, never a tab's old snapshot. */
function change(edit){
  const state=read();
  if(edit(state)===false)return state;
  state.level=nextLevel(state);
  state.updatedAt=Date.now();

  let previous;
  try{
    previous=localStorage.getItem(key);
    localStorage.setItem(key,JSON.stringify(state));
    memory=null;
  }catch{memory={state,previous}}
  return state;
}
function position(n){
  const state=read();
  return !state.badges[n]&&state.positions[n]||{page:0,step:0,stage:'lesson'};
}
// Earlier pages and earlier questions are complete by construction. A replay
// in another tab cannot move this frontier backwards.
function checkpoint(n,page,stage='lesson',step=0){
  change(state=>{
    if(state.badges[n])return false;
    const old=state.positions[n];
    const rank=p=>p.page*1000+stages.indexOf(p.stage)*100+p.step;
    const point={page,stage,step};
    if(old&&rank(old)>=rank(point))return false;
    state.positions[n]=point;
  });
}
/** Store the badge and next resume level together before showing the medal. */
function award(n,proof){
  change(state=>{
    if(state.badges[n])return false;
    if(n===8){
      if(proof?.verified!==true||!validId(proof.pr))return false;
      state.pr=proof.pr;
      state.proof=proof;
    }
    state.badges[n]=true;
    if(nextLevel(state)===10&&!state.date)state.date=Date.now();
    delete state.positions[n];
  });
}
function linkedinProfile(input){
  const raw=input.trim();
  if(!raw) return '';
  try{
    const url=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);
    if(!/^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/i.test(url.hostname) ||
       url.username||url.password||url.port||!/^\/in\/[^/]+\/?$/.test(url.pathname)) return null;
    const slug=decodeURIComponent(url.pathname.split('/')[2]);
    if(!/^[\p{L}\p{M}\p{N}_.-]+$/u.test(slug)) return null;
    return 'https://www.linkedin.com/in/'+encodeURIComponent(slug);
  }catch{return null}
}

export { award, change, checkpoint, linkedinProfile, nextLevel, position, read, recalled, remember, savedIssues };
