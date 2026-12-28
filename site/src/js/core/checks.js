// One row per objective. The alternate case uses the same skill in a new setting.
const cases={
  permissions:[['A public demo has no licence. Can you redistribute edits?','Check permission first','Yes, it is visible','Visibility alone grants no redistribution rights.']],
  versions:[['Save 4 broke a working build from save 3.','Restore save 3','Restore save 4','That restores the broken version.','Another commit preserves the typo.']],
  journey:[
    ['Offline on a train, what can you do?','Commit a note','Push a note','GitHub needs a connection.'],
    ['Pushed Red, committed Blue. Online colour?','Red','Blue','The newer commit is only local.'],
    ['After editing a tracked file, what comes before a plain commit?','Stage','Push','The snapshot needs selecting before commit.']
  ],
  files:[['Which source can GCC build directly?','demo.c','demo.c.txt','The last extension is .txt.']],
  terminal:[
    ['Which response identifies Git?','git version 2.47.0','gcc 13.2','Look for Git and its version number.'],
    ['What does puts("Hi!"); print?','Hi!','Hi','Copy every character inside the quotes.']
  ],
  identity:[
    ['What travels with a shared commit?','Author email','Browser login','Git records author fields separately from authentication.'],
    ['ls shows Downloads instead of src. Check…','pwd','git --version','The tool version cannot locate your file.'],
    ['git is not recognized after setup.','Reopen the shell','Initialize main','The shell must find Git before running any Git command.']
  ],
  init:[
    ['Is an untracked sketch in history?','No','Yes','Status can list files outside history.'],
    ['Where would you edit puts?','demo.c','README.md','README explains the program.']
  ],
  stage:[
    ['Only notes.md staged. Which edit is committed?','notes.md','Also demo.c','A working edit alone is excluded.'],
    ['Inspect the next snapshot against HEAD.','git diff --staged','git diff','Plain diff compares working edits to staging.']
  ],
  history:[
    ['Changed a colour. Which subject helps?','Make links blue','Update UI','Name the actual change.'],
    ['Default log lists A then B. Most recent?','A','B','The last entry is older.']
  ],
  restore:[
    ['Keep a staged README edit out of the commit.','Unstage it','Restore working file','Working restore leaves staging intact.'],
    ['Discard a checked, unstaged test typo.','Restore file','Stage file','Staging selects the mistake.'],
    ['Correct a private commit subject?','Amend before push','Amend shared main','Amending rewrites history others may rely on.']
  ],
  create:[['Local history exists. Add a remote licence commit at creation?','Leave empty','Initialize online','A separate initial commit creates independent history.']],
  publish:[
    ['Where should origin point for your personal demo?','you/demo','team/demo','Check the owner as well as the project.'],
    ['Confirm a README upload.','Read it online','Check local status','A clean folder can still have unpushed commits.']
  ],
  sync:[
    ['Inspect a remote branch without updating main.','Fetch','Pull','Pull also integrates changes.'],
    ['Behind by two, no edits or extra commits.','Pull --ff-only','Push','Push sends local commits outward.']
  ],
  features:[
    ['Only branch blue changed styles. Where are they?','blue','main','Main has not received the change.'],
    ['A docs commit lives on tip. Find it on…','tip','blue','An independent branch has its own commits.']
  ],
  merge:[
    ['Bring docs into release. Switch to…','release','docs','The active branch receives changes.'],
    ['Merge separate CSS and docs additions. Result?','Both','Only docs','Independent files coexist.'],
    ['Inspect a merge tree.','log --graph','status','Status shows working changes.']
  ],
  conflict:[
    ['Keep Ana and Bo in one greeting.','Hi Ana and Bo','Hi Ana','A single name loses one change.'],
    ['Resolved notes.md. Next?','Stage notes.md','Merge again','Finish the pending merge first.'],
    ['Cancel an active conflict.','merge --abort','merge main','A new merge cannot cancel this one.']
  ],
  rules:[
    ['Docs assigned, typo free. Request…','Typo','Docs','Leave assigned work to its owner.'],
    ['Guide says wait for approval. Comment sent.','Wait for approval','Start immediately','A request does not grant assignment.']
  ],
  fork:[
    ['After cloning your fork, where do you push?','origin','upstream','Upstream names the team repository here.'],
    ['Upstream gained a test. First step?','Fetch upstream','Push main','Pushing does not download team changes.']
  ],
  'pull-request':[
    ['Send a fix to library/main. Base?','library/main','you/main','Your fork cannot receive changes for the team.'],
    ['You pushed typo-fix. Head?','typo-fix','main','Main lacks the branch edit.'],
    ['Only docs requested. Include…','README.md','main.c','Keep unrelated files out.'],
    ['Title for a broken link fix?','Repair help link','Update','A reviewer needs a specific purpose.']
  ],
  review:[
    ['Reviewer asks for clearer docs.','Push to PR branch','Start another PR','A second PR splits the discussion.'],
    ['When to report a corrected link?','After opening it','Before testing','Confirm the result first.']
  ],
  claim:[
    ['Task 4 assigned, 6 empty. Request…','6','4','Check assignees first.'],
    ['OpenCode issue 12 is free. Comment?','/claim','/assign','Use the project’s specific command.'],
    ['Your name appears as assignee. Which filter?','Claimed','Available','Assigned tasks leave Available.']
  ],
  reproduce:[['Several errors follow a missing quote. Start where?','First error','Last error','Later errors can be consequences.']],
  submit:[['Select a Python fix.','Only the linked .py','Also cache files','Generated files fail the one-file rule.']],
  verify:[['Revision B follows green A. Which needs checks?','B','A','Old checks cover old code.']],
  post:[['Tests passed, PR still open. Say…','I opened a PR','It merged','Checks do not merge a PR.']]
};

// Extra alternatives where a third misconception is distinct.
const alternatives={
  'journey.2':['Edit, stage, push, commit','The pending snapshot has to become a commit before push can send it.'],
  'terminal.0':['GitHub CLI version 2.50','GitHub CLI is a separate program. Check git itself.'],
  'stage.1':['git status --short','Status lists files but does not show the selected lines.'],
  'restore.0':['git add hello.c','Adding selects the current version again.'],
  'publish.1':['origin has the right URL','The URL identifies the destination before anything has been uploaded.'],
  'sync.0':['git push','Push sends your commits instead of downloading theirs.'],
  'merge.2':['git branch','Branch names alone do not show the commit graph.'],
  'conflict.2':['git restore --staged hello.c','Unstaging one file does not cancel the merge.'],
  'fork.0':['main','Main names a branch, not a remote.'],
  'pull-request.1':['upstream/main','That is the team’s history before it receives the fix.'],
  'claim.1':['/assign','The OpenCode bot listens for /claim.'],
  'verify.0':['Checks on main','Check the newest PR revision, which may differ from main.']
};
export function checkFor(topic,index){
  const [prompt,labels,right,why]=topic.checks[index];
  const [question,answer,mistake,...errors]=cases[topic.id][index];
  let wrong=0;
  const options=labels.map((label,i)=>({label,correct:i===right,reason:i===right?why:errors[wrong++]}));
  const id=topic.id+'.'+index;
  const extra=alternatives[id];
  if(extra)options.push({label:extra[0],correct:false,reason:extra[1]});
  return {id,skill:topic.id,prompt,options,review:{question,answer,mistake}};
}
export function shuffled(items){
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
