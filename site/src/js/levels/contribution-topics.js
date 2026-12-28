export default [
  {
    id:'claim',title:'Try a fix, then pick a task',
    intro:'Try fixing Hello World here first. If you already have a real task, open My contribution below.',
    context:'Practice here',
    actions:[
      ['Find the missing letter in the greeting.','This practice won’t change anything on GitHub.'],
      ['For a real task, choose an available issue below. Open it on GitHub and read What to test.','Still free? Leave this comment on GitHub to ask for it.','/claim'],
      ['Wait until GitHub shows your name. Then find your issue under Claimed.','Picking an issue here does not give you the task.']
    ],
    hint:'If someone else’s name appears, pick another available issue. If none are free, try the example again and refresh later.',
    checks:[
      ['A is taken. B is free. Which can you ask for?',['A','B'],1,'Look for the free task.'],
      ['What should you comment on OpenCode?',['/start','/claim'],1,'Use the word claim with a slash in front.'],
      ['Where can you find the task after you get it?',['Available','Claimed'],1,'Look under Claimed for your name.']
    ]
  },
  {
    id:'reproduce',title:'See the problem yourself',
    intro:'Now use your real OpenCode task. Keep it in a different folder from Hello World.',
    actions:[
      ['On GitHub, choose Fork on silven-mohan/OpenCode. Already have a fork? Choose Sync fork.','You should see OpenCode under your own name.'],
      ['If you need a copy on your computer, replace URL with your fork’s link.','Inside OpenCode, git remote -v should show your fork as origin.','git clone URL\ncd OpenCode'],
      ['Check that git status shows no unsaved changes. Get the latest code and start a branch for your fix.','You are now on exercise-fix. If that name is taken, choose another.','git switch main\ngit pull --ff-only origin main\ngit switch -c exercise-fix'],
      ['Open a terminal in OpenCode. Use the steps below for your file.','If the program cannot run, look at the first error.'],
      ['Compare what you saw with What to test. Try a common input and one at the limit, like zero if allowed.','Try a wrong input only if the task asks for it. Keep your notes on your computer.']
    ],
    hint:'File missing? Run pwd and check you are in OpenCode. Keep the spelling and capital letters in the file name.',
    checks:[['The program won’t build. Where should you look first?',['The first error and its line number','The last line only'],0,'One mistake can cause several messages. Start at the top.']]
  },
  {
    id:'submit',title:'Fix one file and send it',
    intro:'Remember the missing letter? Change only what your own task needs.',
    actions:[
      ['Fix your file. Run the same test again, then test one boundary case.','Compare each answer with What to test.'],
      ['Run git diff to see your changes. Select only the file below.','Check with git diff --staged --name-only. You should see one file.'],
      ['Replace the sample message with what you fixed. Use your own branch name if it is different.','Find your new commit on GitHub.','git commit -m "Describe your fix"\ngit push -u origin exercise-fix'],
      ['Open My contribution and copy the PR text. Paste it below your summary and tests in the GitHub description.','Keep the Fixes line by itself and the browser code on its own line.'],
      ['Check Files changed. Send your PR to main in silven-mohan/OpenCode.','Only your task file should appear. Already have a PR? Update that one.']
    ],
    hint:'Picked an extra file? Run git restore --staged followed by its name. This keeps your edit on your computer.',
    checks:[['Which file should you send?',['The source and compiled program','Only the file in the issue'],1,'Leave the program you built on your computer.']]
  },
  {
    id:'verify',title:'Check your result',
    intro:'GitHub runs tests on your fix. Find the message that matches yours and follow the tip.',
    context:'On GitHub · Checks',
    actions:[
      ['Open Checks on your PR. Waiting for approval?','Wait for the project team to start the tests. Your place is saved.'],
      ['Task not assigned to you?','Check that only your GitHub name appears under Assignees. Ask the team if it looks wrong.'],
      ['Wrong file?','Open Files changed. Keep only the file named in the issue.'],
      ['Program won’t build?','Check the first error, fix that line and try running it again.'],
      ['Wrong answer?','Run the same example again. Compare the result with the task’s instructions.'],
      ['Made another fix? Save it in Git and push to the same branch.','Wait for the newest tests. The old result belongs to your earlier code.'],
      ['Come back to this browser. In My contribution, choose Verify my contribution.','A passing PR can earn your badge while it is still open. The team decides when to merge it.']
    ],
    hint:'Can’t find your PR? Copy the two lines again and check they are in the description.',
    checks:[['You just sent a new fix. Which result counts?',['Yesterday’s tests','The tests for the new fix'],1,'Every new commit gets its own tests.']]
  }
];
