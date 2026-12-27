import { portfolioLevel } from '../components/portfolio.js';

// Continue the simulated portfolio. Only the practice branches have a conflict.
const levelSix = (() => {
  const list='git branch', create='git branch feature/about', about='git switch feature/about';
  const main='git switch main', contact='git switch -c feature/contact';
  const saveAbout='git commit -m "Add About page"', saveContact='git commit -m "Add Contact page"';
  const mergeAbout='git merge feature/about', mergeContact='git merge feature/contact';
  const remove='git branch -d feature/about', stage='git add README.md', finish='git commit';
  const pages = [
    ['Create a branch',
      'A <strong>branch</strong> lets you try an idea without changing <strong>main</strong>, the main version of your project. Give it a clear name like <strong>feature/about</strong> for your About page.',
      [[list,'List branches. A star marks the current one.'],[create,'Create the branch and stay on main'],[about,'Move to the new branch']]],
    ['Work on two features',
      'Commit your About page first. Then switch back to <strong>main</strong> to start the Contact page. That way, each branch has just one new page.',
      [[main,'Go back to main'],[contact,'Create and switch in one step']]],
    ['Merge into main',
      'A <strong>merge</strong> brings changes into the branch you’re on. Once both pages are committed, switch to <strong>main</strong> and merge each branch.',
      [[mergeAbout,'Add the About page'],[mergeContact,'Add the Contact page'],[remove,'Delete the merged About branch']],
      'If only About changed, main moves ahead (fast-forward). For Contact, Git compares both branches with their shared starting point (three-way merge).'],
    ['Fix a merge conflict',
      'Two branches changed the same line in <strong>README.md</strong>. Git paused the merge. Keep the words you want, remove the markers and save the file.',
      [['&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD','Your version starts here'],['=======','The other version starts here'],['&gt;&gt;&gt;&gt;&gt;&gt;&gt;','The other version ends here']],
      'Run <code>git add README.md</code> to stage the fix. Then run <code>git commit</code> to finish the merge.']
  ];
  function example(n){
    const [,,commands,note]=pages[n];
    const rows=commands.map(([command,meaning])=>
      '<div><dt><code>'+command+'</code></dt><dd>'+meaning+'</dd></div>'
    ).join('');
    const diagram = n===1 ? `<svg style="display:block;width:100%;height:auto;max-width:22rem;margin:.7em auto .9em" viewBox="0 0 310 76" role="img" aria-label="Both feature branches start at the same commit on main.">
      <g fill="none" stroke-width="3">
        <path d="M16 38H74C98 38 92 14 122 14H145" stroke="#205de2"/>
        <path d="M74 38C98 38 92 62 122 62H145" stroke="#0c8599"/>
        <circle cx="74" cy="38" r="6" fill="white" stroke="#173767"/>
        <circle cx="145" cy="14" r="5" fill="white" stroke="#205de2"/>
        <circle cx="145" cy="62" r="5" fill="white" stroke="#0c8599"/>
      </g>
      <g font-family="monospace" font-weight="bold" font-size="15">
        <text x="16" y="28" fill="#173767">main</text>
        <text x="160" y="19" fill="#164dbd">feature/about</text>
        <text x="160" y="67" fill="#08677b">feature/contact</text>
      </g></svg>` : '';
    return diagram+'<dl class="git-reference">'+rows+'</dl>'+(note?'<div class="setup-note">'+note+'</div>':'');
  }

  const rounds = [
    [
      ['Current branch · main','Create the About branch. Stay on main.',[about,create,list],create],
      ['* main\n  feature/about','Switch to the About branch.',[about,main,create],about],
      ['feature/about · about.html staged','Save the About page.',[list,main,saveAbout],saveAbout]
    ],
    [
      ['feature/about · About page committed','Switch back to main before you start Contact.',[about,main],main],
      ['* main\n  feature/about','Create the Contact branch and switch to it.',[contact,'git branch feature/contact',about],contact],
      ['feature/contact · contact.html staged','Save the Contact page.',[saveAbout,main,saveContact],saveContact]
    ],
    [
      ['feature/contact · Contact page committed','Switch to the branch that will get both pages.',[main,about,list],main],
      ['* main\n  feature/about\n  feature/contact','Merge the About page first.',[mergeContact,mergeAbout,remove],mergeAbout],
      ['main · Fast-forward complete\n+ about.html','Bring in the Contact page too.',[contact,mergeAbout,mergeContact],mergeContact],
      ['main · Merge complete\nabout.html   contact.html','Delete the merged About branch.',[remove,create,about],remove]
    ],
    [
      ['test/title · # My portfolio\ntest/name  · # Sam\nCurrent branch · test/title','Merge the two test branches.',[main,'git merge test/name','git switch test/name'],'git merge test/name'],
      ['README.md\n<<<<<<< HEAD\n# My portfolio\n=======\n# Sam\n>>>>>>> test/name','Choose one heading that keeps the name and the title.',['# Sam','# My portfolio','# My portfolio by Sam'],'# My portfolio by Sam'],
      ['README.md · Saved\n# My portfolio by Sam','Stage the fix.',[stage,'git add about.html',finish],stage],
      ['README.md · Fix staged\nMerge in progress','Finish the merge.',[list,finish,main],finish]
    ]
  ];
  return portfolioLevel(6,pages,example,rounds);
})();

export { levelSix };
