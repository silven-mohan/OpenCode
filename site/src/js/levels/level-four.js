import { portfolioLevel } from '../components/portfolio.js';

// The portfolio is a simulation. No commands are sent to a shell.
const levelFour = (() => {
  const init='git init', status='git status', all='git add .', add='git add index.html';
  const diff='git diff', staged='git diff --staged', history='git log --oneline';
  const commit='git commit -m "Add portfolio files"', update='git commit -m "Add About heading"';
  const unstage='git restore --staged style.css', restore='git restore style.css';
  const pages = [
    ['Start a project',
      'Open <strong>my-portfolio</strong> in your terminal. This folder is your working directory. New files are <strong>untracked</strong>. Add them to Git to track them.',
      [[init,'Start a repository'],[status,'See which files changed'],['.gitignore','A file that lists what to ignore, like test.log']]],
    ['Choose what to save',
      'Imagine you edited your home page. Look at the changes first. Then <strong>stage</strong> the edits you want in your next commit.',
      [[diff,'See edits you haven’t staged'],[add,'Stage just the home page'],[all,'Stage all changes in this folder'],[staged,'Review staged changes']]],
    ['Save a version',
      '<strong>git commit</strong> saves a snapshot of what you staged. Add <strong>-m</strong> to write a short message saying what changed.',
      [[commit,'Save with a message'],['git log','Read the commit history'],[history,'See a short list of commits'],['git show','See the latest commit and its changes']]],
    ['Undo a mistake',
      'Staged the wrong file? Unstage it to keep your edit. Only discard changes you’re sure you don’t need. Practise with a test edit in <strong>style.css</strong>.',
      [[unstage,'Unstage but keep the edit'],[restore,'Discard the unstaged edit'],['git commit --amend','Update your last commit before sharing it']]]
  ];
  function example(n){
    return '<dl class="git-reference">'+pages[n][2].map(([command,description])=>
      '<div><dt><code>'+command+'</code></dt><dd>'+description+'</dd></div>'
    ).join('')+'</dl>';
  }

  // Each entry gives the current project state, the task, choices and answer.
  const rounds = [
    [
      ['index.html   style.css   README.md','Start Git in this folder.',[status,init,all],init],
      ['Repository created','Check which files are new.',[status,'git log',diff],status],
      ['New file · test.log','Which file should list test.log so Git ignores it?',['README.md','.gitignore','style.css'],'.gitignore']
    ],
    [
      ['Untracked files\nindex.html   style.css   README.md   .gitignore','Stage all four files.',[add,commit,all],all],
      ['index.html · Edited after staging','See the latest edit before staging it.',[diff,staged,'git show'],diff],
      ['index.html\n+ <h1>My portfolio</h1>','Stage only the home page edit.',[staged,'git add style.css',add],add],
      ['Staged files\nindex.html   style.css   README.md   .gitignore','Review the staged changes.',[diff,staged,'git log'],staged]
    ],
    [
      ['Staged files\nindex.html   style.css   README.md   .gitignore','Save your first commit.',[history,commit,staged],commit],
      ['New edit staged · index.html\n+ <h2>About</h2>','Save the change with a clear message.',[update,'git commit -m "Stuff"','git commit -m "Edit styles"'],update],
      ['2 commits · No changes left','Which command shows a short list of your commits?',['git show','git status',history],history]
    ],
    [
      ['Staged · style.css (test edit)','Unstage the test edit. Keep the change.',[restore,'git add style.css',unstage],unstage],
      ['Unstaged · style.css (test edit)','Discard the test edit in style.css.',[restore,unstage,staged],restore]
    ]
  ];
  return portfolioLevel(4,pages,example,rounds);
})();

export { levelFour };
