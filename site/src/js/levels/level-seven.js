import { portfolioLevel } from '../components/portfolio.js';

// A fictional public project. All choices stay in the lesson.
const levelSeven = (() => {
  const clone='git clone FORK_URL', upstream='git remote add upstream PROJECT_URL';
  const branch='git switch -c fix-link', stage='git add README.md';
  const commit='git commit -m "Fix setup link"', push='git push -u origin fix-link';
  const title='Fix the setup link in README';
  const pages = [
    ['Pick a small issue',
      'An <strong>issue</strong> tracks a bug or a request. Read <strong>CONTRIBUTING.md</strong>, then look for an unassigned task with the <strong>good first issue</strong> label.'],
    ['Fork and clone',
      'Choose <strong>Fork</strong> to make a copy on GitHub. Clone that copy to your computer. Call your fork <strong>origin</strong> and the original project <strong>upstream</strong>.'],
    ['Fix the broken link',
      'Create a branch called <strong>fix-link</strong>. The README points to start.md, but the file is called <strong>setup.md</strong>. Change the link, test it, then stage, commit and push to your fork.'],
    ['Open a pull request',
      'A <strong>pull request</strong> (PR) asks the team to review your change. Choose <strong>Compare &amp; pull request</strong> on GitHub. Give it a clear title and say what you tested.']
  ];
  const reference=rows=>'<dl class="git-reference">'+rows.map(([name,meaning])=>
    '<div><dt><code>'+name+'</code></dt><dd>'+meaning+'</dd></div>'
  ).join('')+'</dl>';
  const note=text=>'<div class="setup-note">'+text+'</div>';
  const repoPreview=`<div class="issue-sample">
    <div class="repo-views" role="group" aria-label="Explore the practice project">
      <button data-view="issues" aria-pressed="true">Issues</button>
      <button data-view="files" aria-pressed="false">Files</button>
      <button data-view="community" aria-pressed="false">Community</button>
    </div>
    <section data-preview="issues">
      <div><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="3" fill="currentColor"/></svg>team/hello · Issue #12</div>
      <b>Setup link in README is broken</b>
      <div><span>good first issue</span> Unassigned</div>
    </section>
    <section data-preview="files" hidden>
      <div><b>CONTRIBUTING.md</b> How to help</div>
      <div><b>CODE_OF_CONDUCT.md</b> How to treat others</div>
      <div><b>LICENSE</b> What you can reuse</div>
    </section>
    <section data-preview="community" hidden>
      <div><b>Discussions</b> Ask questions or share ideas</div>
      <div><b>Releases</b> Find published versions</div>
      <div><b>Contributors</b> See who helped</div>
    </section>
  </div>`;
  document.querySelector('#git-copy').addEventListener('click',event=>{
    const tab=event.target.closest('.repo-views button');
    if(!tab) return;
    const preview=tab.closest('.issue-sample');
    for(const button of preview.querySelectorAll('[data-view]'))
      button.setAttribute('aria-pressed',String(button===tab));
    for(const section of preview.querySelectorAll('[data-preview]'))
      section.hidden=section.dataset.preview!==tab.dataset.view;
  });
  const examples=[
    repoPreview+note('Check the comments too. Someone may already be working on it.'),
    reference([[clone,'Copy your fork'],['cd hello','Open the project folder'],[upstream,'Connect the original project']])+
      note('Copy each URL from <strong>Code</strong>. Use you/hello for FORK_URL and team/hello for PROJECT_URL.'),
    reference([[branch,'Start your fix'],[stage,'Stage the edit'],[commit,'Save the fix'],[push,'Send the branch to origin']]),
    reference([['Base · team/hello','main receives the fix'],['Compare · you/hello','fix-link has your edit'],['Conversation','Read and reply to comments']])+
      note('Your fork is the <strong>head</strong> repository. GitHub Actions can run checks on your PR.')
  ];
  const rounds=[
    [
      ['team/hello · Public','Which file tells you how to contribute?',['LICENSE','CONTRIBUTING.md','CODE_OF_CONDUCT.md'],'CONTRIBUTING.md'],
      ['#12 · Setup link broken\nGood first issue · Unassigned\n\n#15 · Add dark mode\nAssigned to Jo','Pick an open task for a beginner.',['#12 · Fix the setup link','#15 · Add dark mode'],'#12 · Fix the setup link'],
      ['#12 · No one has started yet','Choose a comment to offer help.',['Please close this issue.','Can I fix the setup link?'],'Can I fix the setup link?']
    ],
    [
      ['#12 · Assigned to you\nteam/hello · Read access','Make your own copy on GitHub.',['Download ZIP','Fork','Watch'],'Fork'],
      ['you/hello · Your fork\nteam/hello · Original project','Copy your fork to your computer.',['git clone PROJECT_URL',clone,'git pull'],clone],
      ['Inside hello · git remote -v\norigin    you/hello','Connect the original project.',[upstream,'git remote add upstream FORK_URL','git remote remove origin'],upstream]
    ],
    [
      ['Current branch · main','Start a new branch for the fix.',['git switch main',branch,'git merge fix-link'],branch],
      ['Files · README.md   setup.md\nREADME.md\n[Setup](start.md)','Pick the working link.',['[Setup](README.md)','[Setup](start.md)','[Setup](setup.md)'],'[Setup](setup.md)'],
      ['README.md · Link tested ✓\n- [Setup](start.md)\n+ [Setup](setup.md)','Stage the file you edited.',[stage,'git add setup.md','git diff'],stage],
      ['README.md · Staged','Save the fix with a clear message.',['git commit -m "Update"',commit],commit],
      ['fix-link · One new commit\norigin    you/hello\nupstream  team/hello','Push your branch to your fork.',['git push -u upstream fix-link','git push origin main',push],push]
    ],
    [
      ['Compare & pull request\nteam/hello · main\nyou/hello · fix-link','Which branch should receive the fix?',['team/hello · main','you/hello · fix-link'],'team/hello · main'],
      ['Base · team/hello · main\nHead fork · you/hello','Which branch has your edit?',['main','fix-link'],'fix-link'],
      ['README.md · 1 file changed\n- [Setup](start.md)\n+ [Setup](setup.md)','Pick a clear PR title.',['Update files',title,'Add a new setup guide'],title],
      [title+'\n\nCloses #12. I changed the link to setup.md and checked that it opens.','Send the practice PR for review.',['Close issue','Create pull request'],'Create pull request'],
      ['PR #18 · Open\nReviewer left a comment.','Where can you read the discussion?',['Files changed','Checks','Conversation'],'Conversation'],
      ['Reviewer · Does the link open the setup guide?','Choose a reply about your test.',['Yes, I clicked it and the guide opened.','I changed the title.'],'Yes, I clicked it and the guide opened.']
    ]
  ];
  return portfolioLevel(7,pages,n=>examples[n],rounds,'hello');
})();

export { levelSeven };
