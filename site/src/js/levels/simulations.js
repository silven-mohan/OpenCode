// Each accepted action is the only transition to the next snapshot.
// The cursor therefore identifies a complete, deterministic repository state.
const choose=(title,state,answer,other,hint)=>({title,state,answer,other,hint});
const edit=(title,state,fields,hint,validate)=>({title,state,fields,hint,validate});
const line='puts("Hello, World!");';
const fix=edit('Repair hello.c','Edit the text between the quotes. Leave the C punctuation intact.',
  {'Greeting line':'puts("Hello, Word!");'},'Compare Word with World.',([s])=>/^puts\s*\(\s*"Hello, World!"\s*\)\s*;$/.test(s));
const commit=edit('Describe this commit','Staged · hello.c only\nUnstaged · README.md, notes.txt',
  {'Commit message':''},'Name the greeting or spelling change, for example “Restore the missing l in World”.',
  ([s])=>s.split(/\s+/).length>=2 && /greet|spell|typo|world|hello|miss|letter|word|print|output|text|message|character|punctuation|string/i.test(s)
    && !/^(?:test|wip|temp|placeholder|hello world|stuff|misc)\b/i.test(s));
const order=['Edit','Stage','Commit','Push'];
const branches='team/hello:main',head='you/hello:fix-hello';
const identity='Practice only · No installation is verified.';
const specific=s=>s.length>=8&&s.split(/\s+/).length>1&&!/^(test|done|update|stuff|changes?)(\s+(test|done|update|stuff|changes?))*$/i.test(s);
export const simulations={
  2:[
    ...order.map((action,i)=>({...choose('Send a new greeting',order.slice(0,i).join(' → ')||'Start with a clean copy. Choose the first action.',action,
      order[(i+1)%4],'Edit the file, select its contents, save locally and then send.'),choices:order})),
    choose('What does a teammate see online?','GitHub · World\nLocal commit · Sam\nWorking folder · Mira','World','Sam','Only a push changes GitHub.'),
    choose('Push now, without committing again','Working · Mira → staged · Sam → history · Sam → GitHub · World','Send Sam','Send Mira','Push sends commits. The working edit stays local.')
  ],
  3:[
    choose('Recognise a working Git command',identity,'git version 2.46.0.windows.1','gcc version 13.2','Read the tool name before the version.'),
    choose('Find the project','pwd → /home/lee\nls → hello-world  Downloads','cd hello-world','cd hello.c','Enter the directory listed by ls.'),
    choose('Predict the run','hello-world/hello.c\n'+line+'\nBuild succeeded.','Hello, World!','Hello, Word!','puts prints exactly the quoted text.'),
    choose('What is missing?','Fictional git config output\nuser.name → Sky\nuser.email → (blank)','Email','Name','The blank field needs a project or default value.')
  ],
  4:[
    choose('Predict a partial commit','Last commit of hello.c prints “Hello, World!”\ngit diff --staged · “Hello, World!” → “Hello, Sam!”\ngit diff · “Hello, Sam!” → “Hello, Mira!”','Save Sam','Save Mira','The second edit has not been staged.'),
    choose('Keep Mira, remove Sam from staging','Greeting in hello.c\nWorking copy: Hello, Mira!\nStaging area: Hello, Sam!\nLast commit: Hello, World!','git restore --staged hello.c','git restore hello.c','Change only the index (staging area).'),
    choose('Inspect a separate throwaway edit','Clean index · one reported typo in hello.c','git diff -- hello.c','git restore hello.c','See exactly what would be lost before restoring.'),
    choose('Discard only this disposable edit','− Hello, World!\n+ Hello, Word!','git restore hello.c','git restore --staged hello.c','The typo is in the working folder.'),
    {...fix,state:'Fresh folder · three tracked edits\n M hello.c prints “Hello, Word!”\n M README.md · new tip\n M notes.txt · draft\nLast commit printed “Hello, Wold!”'},
    edit('Stage the greeting fix','git diff · Wold → World, new tip, draft\nChoose files for this commit.',
      {'hello.c':false,'README.md':false,'notes.txt':false},'Keep the tip and draft in your working folder.',([a,b,c])=>a&&!b&&!c),
    commit,
    choose('Inspect the result','[main] Greeting correction · 1 file changed, hello.c\nStatus\n M README.md · new tip\n M notes.txt · draft','Both unrelated edits remain','Working tree clean','The two M entries are still unstaged.')
  ],
  5:[
    choose('Set origin for you/hello-world','Empty HTTPS repository · main\nLocal commit · hello.c, README.md, .gitignore','https://github.com/you/hello-world.git','https://github.com/team/hello-world.git','Match both owner and project.'),
    choose('Publish the saved project','git remote -v → origin https://github.com/you/hello-world.git','git push -u origin main','git fetch origin','Send main and set its tracking branch.'),
    choose('Which result confirms publication?','Check the remote file list.','GitHub · hello.c, README.md, .gitignore','Local · working tree clean','Inspect all three committed files online.'),
    choose('Check for changes without editing','GitHub README · Run hello\nLocal README and origin/main · Hello\nClean main, one commit behind','git fetch origin','git pull','Refresh the remote-tracking information first.'),
    choose('Update the clean folder','origin/main · Run hello\nWorking README · Hello','git pull --ff-only','git push','Only the remote has an extra commit.'),
    choose('Compare both copies','Fast-forward complete · main = origin/main','Both say Run hello','Only GitHub says Run hello','The fast-forward updated the working file.')
  ],
  6:[
    choose('Receive wave on main','main A · wave A–B (greeting) · note A–C (tip)\nWhich branch should be active for git merge wave?','main','wave','Switch to the receiving branch.'),
    choose('Receive note after the fast-forward','main A–B · note A–C\nWhich branch should change with git merge note?','main','note','Stay on main. A merge commit will join B and C.'),
    choose('Combine two new greetings','Previous merge complete · main has greeting and tip.\nFresh repo · on main (Ada). Bring in lee (Lee).','git merge lee','git switch lee','Merge into the current branch.'),
    {...edit('Resolve hello.c','Keep both names in one puts line.',
      {'Conflict block':'<<<<<<< HEAD\nputs("Hello, Ada!");\n=======\nputs("Hello, Lee!");\n>>>>>>> lee'},
      'Remove all markers. Use puts("Hello, Ada and Lee!");',
      ([s])=>/^puts\s*\(\s*"Hello, (Ada( and |, | & )Lee|Lee( and |, | & )Ada)!"\s*\)\s*;$/.test(s)),abort:2},
    choose('Mark the resolution','Working file greets Ada and Lee · unmerged index','git add hello.c','git merge lee','Stage the corrected file.'),
    choose('Finish the merge','All conflicts fixed but still merging','git commit','git push','Save the merge before sending it.'),
    choose('Recover a rejected push','Merge complete · working tree clean\nSeparate project · your push is behind, local greeting committed.','git fetch origin','Repeat push','Download remote history before deciding.'),
    choose('Inspect the divergence','Fetch complete · working files unchanged','git log --left-right HEAD...origin/main','git diff','Compare the commits unique to both histories.'),
    choose('Keep both commits','Local A–G · greeting\nRemote A–T · README tip','git merge origin/main','git merge --ff-only origin/main','Neither tip contains the other. Join them with a merge commit.'),
    choose('Check the merge','Merge commit M contains G and T','Run greeting and inspect README','Push immediately','Verify both changes first.'),
    choose('Publish the tested merge','Hello, World! ✓ · README tip ✓ · clean main','git push origin main','git push origin note','Send the integrated branch.')
  ],
  7:[
    choose('Read team/hello','README · Expected Hello, World!\nCONTRIBUTING · Comment to request work, wait for assignment. /claim is project-specific.','Greeting · available','Artwork · assigned to Jo','Look for unassigned work.'),
    choose('Request the greeting issue','Issue #4 · open · no assignee','Comment “May I fix this?”','Start editing','Follow CONTRIBUTING before editing.'),
    choose('Request sent','Assignees · none','Wait for assignment','Assume it is yours','Wait until your account appears.'),
    choose('Assigned to you','team/hello · issue #4','Fork to you/hello','Push to team/main','Create your own online copy.'),
    choose('Clone your fork','team/hello → you/hello','Clone you/hello','Clone team/hello','Clone your own copy so origin is yours.'),
    choose('Check remotes','Local hello · clean main','origin → you, upstream → team','origin → team, upstream → you','The clone source is origin.'),
    choose('Sync main','Upstream has a new build note.','Fetch upstream, fast-forward main, push origin main','Push origin main first','Get team changes before branching.'),
    choose('Start a focused fix','main is current','git switch -c fix-hello','Edit main','Give this change its own branch.'),
    choose('Reproduce on fix-hello','Issue #4 · Word instead of World','Build and run before editing','Edit before running','Confirm the original failure.'),
    {...fix,state:'Actual · Hello, Word!\nExpected · Hello, World!'},
    choose('Test the edited greeting',line,'Rebuild and run','Run old binary','Build the new code first.'),
    choose('Select the intended file','Hello, World! ✓\n M hello.c\n M README.md · unrelated note','git add -- hello.c','Stage both files','README would add an unrelated change to Files changed.'),
    choose('Publish fix-hello','Staged · hello.c only. README remains local.','Commit greeting and push fix-hello','Commit and push main','Push the same branch you worked on.'),
    choose('Choose the PR direction','Base receives ← head sends',branches+' ← '+head,head+' ← '+branches,'Reversed branches would send team changes to your fork.'),
    edit('Open one pull request',branches+' ← '+head+'\nFiles changed · hello.c\n− Hello, Word!\n+ Hello, World!',
      {'PR title':'','What changed':'','How you tested':'','I named the problem and checked that only hello.c changed':false},
      'Use a specific subject such as “Restore missing letter in greeting”. Describe the edit and run separately.',
      ([title,change,test,checked])=>checked&&[title,change,test].every(specific)&&change!==test&&/hello|world|greet|typo|spell|letter|word/i.test(title)),
    choose('PR #12 · revision 1 passed','Reviewer · Please use a period. This is an ordinary edit.','Change ! to . on fix-hello, test and commit','Open a second PR','Keep the existing review on fix-hello.'),
    choose('A teammate edited the same line','Your commit · Hello, World.\nUpstream now uses Hi. Keep both requests.','Fetch upstream and merge upstream/main into fix-hello','Merge fix-hello into main','Integrate team changes on your PR branch.'),
    edit('Resolve competing greetings','Git cannot choose between two edits to the same line. Keep Hi and the period.',
      {'Merged line':'<<<<<<< HEAD\nputs("Hello, World.");\n=======\nputs("Hi, World!");\n>>>>>>> upstream/main'},
      'Replace the entire block with puts("Hi, World.");',([s])=>/^puts\s*\(\s*"Hi, World\."\s*\)\s*;$/.test(s)),
    choose('Check the resolution','Working · Hi, World.','Rebuild and run','Reuse revision 1 result','The previous test used different code.'),
    choose('Update PR #12','Hi, World. ✓ · hello.c resolved','Stage hello.c, commit and push fix-hello','Open another PR','The existing PR follows fix-hello.'),
    choose('PR #12 updated','Revision 1 ✓ · Revision 2 running','Wait for revision 2','Accept revision 1','Only the newest checks apply.'),
    edit('PR #12 · revision 2 passed','Compare “Done” with “Thanks! I changed the punctuation and ran the greeting again.”',
      {'Review response':'','I thanked the reviewer, described the change and reported my test':false},
      'Mention what changed and what you saw when you ran it.',([s,checked])=>checked&&specific(s)&&s.split(/\s+/).length>=5)
  ]
};
