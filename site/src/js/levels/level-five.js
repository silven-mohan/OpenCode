import { portfolioLevel } from '../components/portfolio.js';

// All repository names, files and remote operations are simulated.
const levelFive = (() => {
  const connect='git remote add origin URL', remotes='git remote -v';
  const publish='git push -u origin main', push='git push';
  const clone='git clone URL', fetch='git fetch', pull='git pull';
  const pages = [
    ['Create a GitHub repository',
      'Sign up on GitHub or sign in. Your profile shows your work. On your dashboard, choose <strong>New</strong>. Name the repo <strong>my-portfolio</strong> and add a short description.',
      [['Public','Anyone can see your files'],['Private','Only people with access can see them'],['Start empty','Skip the README, license and .gitignore for now']]],
    ['Connect your portfolio',
      'Copy the repo’s HTTPS or SSH address. In your portfolio folder, replace <strong>URL</strong> below with that address. <strong>origin</strong> is a short name for the repo on GitHub.',
      [[connect,'Connect the two copies'],['git remote','See remote names'],[remotes,'Check the address']]],
    ['Share your commits',
      'Use <strong>push</strong> to send your commits to GitHub. Our branch is called <strong>main</strong>. The first push links it to the branch on GitHub.',
      [[publish,'Send your first commits'],['Code tab','Refresh GitHub and check your files'],[push,'Send new commits after your next edit']]],
    ['Keep both copies up to date',
      'Use <strong>clone</strong> to get a new copy in another folder. If someone edits the README on GitHub, use <strong>pull</strong> inside your local repo to bring in the change.',
      [[clone,'Copy the repo into a new folder'],[fetch,'Download updates without changing your files'],[pull,'Download updates and apply them']]]
  ];
  function example(n){
    const rows=pages[n][2].map(([term,meaning])=>
      '<div><dt><code>'+term+'</code></dt><dd>'+meaning+'</dd></div>'
    ).join('');
    const notes=[
      'Your local project already has files. A README introduces it. A license says how others can use it.',
      '<a href="https://docs.github.com/en/get-started/git-basics/about-remote-repositories" target="_blank" rel="noopener noreferrer">HTTPS</a> can use a personal access token. For <a href="https://docs.github.com/en/authentication/connecting-to-github-with-ssh" target="_blank" rel="noopener noreferrer">SSH</a>, add your public key to GitHub. Keep tokens and private keys secret.',
      '',
      'Replace URL with the address from the Code button on GitHub.'
    ];
    return '<dl class="git-reference">'+rows+'</dl>'+(notes[n]?'<div class="setup-note">'+notes[n]+'</div>':'');
  }
  const rounds = [
    [
      ['my-portfolio · New repository','Which setting lets anyone see your portfolio?',['Private','Public'],'Public'],
      ['On your computer\nREADME.md   index.html   style.css','Your files are ready. How should the new GitHub repo start?',['Add a new README','Start empty','Add a license'],'Start empty']
    ],
    [
      ['SSH setup · GitHub','Which key can you add to GitHub?',['My private key','My public key'],'My public key'],
      ['URL = your GitHub repo address','Connect your portfolio to GitHub.',[remotes,clone,connect],connect],
      ['Remote added · origin','Which command shows the saved address?',[remotes,'git remote','git status'],remotes]
    ],
    [
      ['Local branch · main\nGitHub · Empty repository','Send your first commits to GitHub.',[pull,publish,fetch],publish],
      ['Push complete · my-portfolio','Where can you check the files on GitHub?',['Code tab','Account settings','Notifications'],'Code tab'],
      ['New local commit\nUpdate portfolio title','Send the new commit to GitHub.',[clone,pull,push],push]
    ],
    [
      ['New folder · No local copy','Get a fresh copy of the portfolio.',[fetch,clone,push],clone],
      ['GitHub · README.md updated','Download the update without changing your files.',[pull,push,fetch],fetch],
      ['Local README.md · Old version\nGitHub README.md · New version','Bring the new README into your local files.',[push,pull,clone],pull]
    ]
  ];
  return portfolioLevel(5,pages,example,rounds);
})();

export { levelFive };
