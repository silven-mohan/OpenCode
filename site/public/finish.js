// The certificate and the level dialogs share the same original badge artwork.
const medalPaths=[null,null,
  'M77 74V115M77 100C77 87 123 103 123 74',
  'M61 72 83 94 61 116M101 116H140',
  'M49 95H73M127 95H151M100 68A27 27 0 1 1 100 122A27 27 0 1 1 100 68Z',
  'M100 108V59M76 83L100 59L124 83M58 102V124H142V102',
  'M76 69V100M76 74C76 100 128 77 128 100M63 78L76 65L89 78M64 116a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M116 116a12 12 0 1 0 24 0a12 12 0 1 0 -24 0',
  'M69 90V108M131 108V87Q131 70 114 70H103M115 57L102 70L115 83M57 72a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M57 120a12 12 0 1 0 24 0a12 12 0 1 0 -24 0M119 120a12 12 0 1 0 24 0a12 12 0 1 0 -24 0',
  'M121 85a32 32 0 1 1 -64 0a32 32 0 1 1 64 0M114 109L137 132M75 85L85 95L103 76',
  'M64 85V122M64 65V68M90 85V122M90 101C90 79 131 77 131 101V122'
];
function styleMedal(svg,level,unique=false){
  if(medalPaths[level]) svg.querySelector('#code').setAttribute('d',medalPaths[level]);
  if(level===2){
    for(const [x,y] of [[77,66],[123,66],[77,122]]){
      const ring=document.createElementNS('http://www.w3.org/2000/svg','circle');
      for(const [k,v] of Object.entries({cx:x,cy:y,r:10,fill:'#1153cd',stroke:'white','stroke-width':7})) ring.setAttribute(k,v);
      svg.querySelector('#code').parentNode.append(ring);
    }
  }
  if(!unique) return;
  const prefix='award-'+level+'-';
  svg.querySelectorAll('[id]').forEach(el=>el.id=prefix+el.id);
  for(const node of svg.querySelectorAll('*')){
    for(const attr of ['href','fill','clip-path']){
      const value=node.getAttribute(attr);
      if(value&&(attr==='href'||value.startsWith('url(#'))) node.setAttribute(attr,value.replace('#','#'+prefix));
    }
  }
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

const courseRecord=(()=>{
  const names=['Open Source Foundations','Git & Version Control','Git Setup','Basic Git Commands',
    'GitHub Fundamentals','Branching & Merging','GitHub Collaboration','Open Source Contributor','LinkedIn Basics'];
  const container=document.querySelector('#certificate');
  const storageKey='opencodex.course.v1';
  let state={badges:{}};
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved?.badges && typeof saved.badges==='object') state=saved;
  }catch{}
  function save(){
    try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}
  }
  function earned(n){
    return Boolean(state.badges[n]) && (n!==8||(Number.isSafeInteger(state.pr)&&state.pr>0));
  }
  const complete=()=>names.every((_,i)=>earned(i+1));
  function award(n,proof){
    if(n===8){
      if(!proof?.verified) return;
      state.pr=proof.pr;
    }
    state.badges[n]=true;
    if(complete()&&!state.date) state.date=Date.now();
    save();
  }
  function ask(final){
    display(final?'OpenCodeX · Certificate':'Welcome to OpenCodeX',final?'Your certificate details':'What’s your name?',
      '<form id="learner-form">'+
      '<p>'+(final?'Add your LinkedIn profile if you want it on the certificate. You can leave it blank.':'Use the name you’d like to see on your certificate.')+'</p>'+
      '<label for="learner-name">Your name</label>'+
      '<input id="learner-name" autocomplete="name" required maxlength="70" placeholder="Enter your name" dir="auto">'+
      (final?'<label for="learner-profile">LinkedIn profile <span>(optional)</span></label>'+
        '<input id="learner-profile" inputmode="url" autocapitalize="none" spellcheck="false" autocomplete="url" placeholder="https://www.linkedin.com/in/your-name" maxlength="500">':'')+
      '<small>Saved in this browser only. <a href="/privacy/" target="_blank" rel="noopener">Privacy policy</a></small>'+
      '<button class="btn primary" type="submit">'+(final?'Show certificate':'Continue')+'</button></form>');
    const form=panel.querySelector('form');
    const name=form.querySelector('#learner-name');
    const profile=form.querySelector('#learner-profile');
    name.value=state.name||'';
    if(profile) profile.value=state.profile||'';
    form.oninput=e=>e.target.setCustomValidity('');
    form.onsubmit=e=>{
      e.preventDefault();
      const learner=name.value.trim().replace(/\s+/g,' ');
      if(!learner){
        name.setCustomValidity('Please enter your name.');
        return name.reportValidity();
      }
      if(profile){
        const url=linkedinProfile(profile.value);
        if(url===null){
          profile.setCustomValidity('Paste a personal LinkedIn link like linkedin.com/in/your-name, or leave this blank.');
          return profile.reportValidity();
        }
        state.profile=url;
      }
      state.name=learner;
      save();
      dialog.close();
      if(final && location.hash==='#certificate') render();
      else location.hash=final?'certificate':'open-source';
    };
    (final && name.value?profile:name).focus();
  }
  function render(){
    container.hidden=false;
    const paper=container.querySelector('.paper');
    const ready=complete()&&Boolean(state.name);
    const heading=paper.querySelector('h1');
    heading.textContent=ready?'Certificate of Completion':'Certificate';
    document.title=heading.textContent+' · OpenCodeX';
    const name=paper.querySelector('h2');
    name.textContent=state.name||'Your name';
    name.classList.toggle('long-name',name.textContent.length>30);
    const count=names.filter((_,i)=>earned(i+1)).length;
    paper.querySelector('.milestone').textContent=ready?
      'Completed all nine levels of OpenCodeX and submitted a tested open source contribution on GitHub.':
      count+' of 9 badges earned in OpenCodeX';
    const note=container.querySelector('.progress-note');
    note.hidden=ready;
    note.textContent=count===9?'Add your name to finish your certificate.':'Choose a grey badge to finish that level. Earn all nine to unlock your certificate.';
    const row=paper.querySelector('.earned');
    row.replaceChildren();
    names.forEach((label,index)=>{
      const n=index+1;
      const item=document.createElement('li');
      const badge=document.createElement(earned(n)?'div':'a');
      if(!earned(n)){
        badge.href='#'+levelRoutes[index];
        badge.setAttribute('aria-label','Finish Level '+n+' · '+label);
      }
      const svg=document.querySelector('#level-one-award').content.querySelector('.medal').cloneNode(true);
      styleMedal(svg,n,true);
      const title=document.createElement('span');
      title.textContent=label;
      badge.append(svg,title);
      item.append(badge);
      row.append(item);
    });
    const [date,pr,profile]=paper.querySelector('.cert-footer').children;
    date.textContent=ready?'Issued '+new Date(state.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'OpenCodeX · Learning progress';
    pr.hidden=!earned(8);
    if(!pr.hidden){
      pr.href='https://github.com/silven-mohan/OpenCode/pull/'+state.pr;
      pr.textContent='GitHub PR #'+state.pr;
    }
    const link=linkedinProfile(state.profile||'');
    profile.hidden=!link;
    if(link){
      profile.href=link;
      profile.textContent='linkedin.com/in/'+decodeURIComponent(link.split('/').pop());
    }
    container.querySelector('#download-card').lastChild.textContent='Download PDF';
    container.querySelector('#download-note').textContent='';
    prepareCertificateShare(paper,ready);
    window.scrollTo(0,0);
    heading.focus({preventScroll:true});
    if(!state.name) ask(true);
  }
  container.querySelector('#edit-card').onclick=()=>ask(true);
  container.querySelector('#download-card').onclick=async e=>{
    const button=e.currentTarget, note=container.querySelector('#download-note');
    const paper=container.querySelector('.paper');
    button.disabled=true;
    note.textContent='Preparing your PDF…';
    try{
      const file=await certificateArt.pdf(paper);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(file);
      a.download='OpenCodeX-Certificate.pdf';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      note.textContent='';
    }catch{
      note.textContent='Could not download the PDF. ';
      const fallback=document.createElement('button');
      fallback.textContent='Print or save as PDF';
      fallback.onclick=()=>window.print();
      note.append(fallback);
    }finally{button.disabled=false}
  };
  return {ask,award,render,earned};
})();
