import { dialog, panel, display } from './dialog.js';

const githubExamples=(()=>{
  const sources={"new":"repository/repo-create-global-nav-update","files":"repository/code-button","clone":"repository/https-url-clone-cli","quick":"repository/copy-remote-repository-url-quick-setup","repo":"repository/os-repo-with-topics","issues":"repository/repo-tabs-issues-global-nav-update","label":"issues/issue-with-label","compare":"pull_requests/pull-request-compare-pull-request","pr":"pull_requests/choose-head-fork-compare-branch","checks":"pull_requests/checks-summary-for-various-commits","preview":"repository/edit-readme-preview-changes","changes":"pull_requests/pr-files-changed-example","assigned":"issues/issue-assignees","fork":"repository/fork-button"};
  const shots={
    repo:['Repository overview','The repository page shows the project’s files, folders and description.'],
    files:['The Code button','On the Code tab, look for the green Code button above the file list.'],
    new:['New repository','Use the + menu and choose New repository. Give your project a name.'],
    quick:['Copy the remote URL','In an empty repository, find Quick setup. Copy the address with the button on the right.'],
    clone:['Copy the HTTPS URL','Choose Code, select HTTPS and copy the address for your own repository.'],
    issues:['The Issues tab','Select Issues beside Code to see the tasks people have reported.'],
    label:['Issue labels','Check Labels on the right. Look for a task marked good first issue.'],
    fork:['The Fork button','Choose Fork at the top of the original project to make a copy in your account.'],
    changes:['Files changed','On a pull request, Files changed shows removed lines in red and added lines in green.'],
    compare:['Compare & pull request','After you push your new branch, GitHub can show this banner. Choose Compare & pull request.'],
    pr:['Check the branches','The base is where you want the fix to go. Choose your fork and your branch on the right.'],
    assigned:['Issue assignees','After you comment /claim, look under Assignees on the right for your GitHub username.'],
    checks:['Pull request checks','Open Checks on your pull request. Select the latest commit and open a failed step to learn what to fix.'],
    preview:['Preview a README','When editing on GitHub, open Preview to see how your README looks. Try the link.']
  };
  const pages={
    '2-1':['repo','files'], '5-0':['new','quick'], '5-1':['quick','repo','files'], '5-2':['clone','preview'],
    '7-0':['issues','label'], '7-1':['fork','clone'], '7-2':['preview','compare','pr','changes'],
    '7-3':['changes','checks'], '8-0':['issues','assigned'], '8-1':['fork','clone'],
    '8-2':['compare','pr','changes'], '8-3':['checks']
  };
  function open(items,i=0){
    const key=items[i], [title,desc]=shots[key];
    const src='github/'+key+'.png';
    display('GitHub · '+(i+1)+' of '+items.length,title,
      '<figure class="github-example"><a href="'+src+'" target="_blank" rel="noopener" aria-label="Open full-size screenshot">'+
      '<img src="'+src+'" alt=""></a><figcaption></figcaption></figure>'+
      '<div class="image-credit"><a target="_blank" rel="noopener" href="https://github.com/github/docs/blob/main/assets/images/help/'+sources[key]+'.png">GitHub Docs</a> · '+
      '<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></div>',
      (i?'<button class="shot-prev">Previous</button>':'')+
      '<button class="btn primary shot-next">'+(i+1===items.length?'Back to lesson':'Next image')+'</button>');
    panel.querySelector('.github-example img').alt=title;
    panel.querySelector('figcaption').textContent=desc;
    if(i) panel.querySelector('.shot-prev').onclick=()=>open(items,i-1);
    panel.querySelector('.shot-next').onclick=()=>i+1<items.length?open(items,i+1):dialog.close();
  }
  return function add(level,n){
    const items=pages[level+'-'+n];
    if(!items) return;
    const preview=document.createElement('button');
    preview.className='gh-peek';
    preview.setAttribute('aria-haspopup','dialog');
    preview.innerHTML='<img src="github/'+items[0]+'.png" alt=""><span>GitHub images</span>'+
      '<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/></svg>';
    preview.setAttribute('aria-label','GitHub images · '+shots[items[0]][0]);
    preview.onclick=()=>open(items);
    document.querySelector('#git-copy .topic-actions .primary').before(preview);
  };
})();

export { githubExamples };
