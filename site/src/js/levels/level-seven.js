export default [
  {
    id:'rules',title:'Find a small fix',
    intro:'A team has its own Hello World project. Try the tabs here. Nothing you do in this lesson goes online.',
    actions:[
      ['Open README to see what the program should say.','The program should print Hello, World!'],
      ['Open Contributing to see how the team asks for help.','Leave a comment and wait for the team to give you the task.'],
      ['Open Issues. An issue is a task someone reported. Pick one nobody has taken.','Greeting says Word instead of World · Available\nNew picture · Taken by Mira']
    ],
    hint:'Check the rules for each project. The /claim command works only where a project has set it up.',
    checks:[
      ['Which task is free?',['New picture','Fix the greeting'],1,'Mira already took the picture.'],
      ['What do this team’s rules say?',['Ask to help and wait','Start after commenting'],0,'Check the Contributing tab.']
    ]
  },
  {
    id:'fork',title:'Get your own copy',
    intro:'A fork is your copy of someone else’s project on GitHub. Imagine the team has given you the greeting task.',
    actions:[
      ['Choose Fork on the team’s page.','Team’s copy → team/hello\nYour copy → you/hello'],
      ['Clone your copy to your computer. Git calls your online copy origin.','origin → you/hello'],
      ['Give the team’s project a short name too. We’ll call it upstream.','upstream → team/hello','git remote add upstream TEAM_URL'],
      ['Before you edit, bring the team’s latest work into your clean main and send it to your fork.','Both copies now start with the same code.','git fetch upstream\ngit merge --ff-only upstream/main\ngit push origin main']
    ],
    hint:'Think of origin as yours and upstream as the team’s. Use git remote -v to check the links.',
    checks:[
      ['Which name points to your own fork?',['upstream','origin'],1,'Your copy is origin.'],
      ['The team has a new change. What comes first?',['Get their change, then update my fork','Send my older copy first'],0,'Look at the team’s latest work first.']
    ]
  },
  {
    id:'pull-request',title:'Ask the team to check your fix',
    intro:'A pull request, or PR, asks someone to look at your change and add it to their project.',
    actions:[
      ['Start a branch for your fix.','Your work goes on fix-hello.','git switch -c fix-hello'],
      ['In hello.c put the missing l back into Word.','Before → puts("Hello, Word!");\nAfter → puts("Hello, World!");'],
      ['Build and run the program again. Check the spelling.','Hello, World!'],
      ['Save the fix and send your branch to your fork.','Your fork now has fix-hello.','git add hello.c\ngit commit -m "Fix greeting typo"\ngit push -u origin fix-hello'],
      ['Choose Compare & pull request. Check where your change goes.','Base = team/hello main (receives it)\nHead = you/hello fix-hello (sends it)'],
      ['Check Files changed. Choose a short title and say how you tested the fix.','Only hello.c changed. You ran it and saw Hello, World!']
    ],
    hint:'If you see other changes, check the two branch names before opening the PR.',
    checks:[
      ['Where should the fix go?',['The team’s main','My own main'],0,'The team receives your fix.'],
      ['Which branch has your fix?',['main','fix-hello'],1,'You made a branch for this task.'],
      ['Which file should have changed?',['README.md','hello.c'],1,'The greeting is in the C file.'],
      ['Which title says what you fixed?',['Fix greeting typo','Changes'],0,'Name the small problem you solved.']
    ]
  },
  {
    id:'review',title:'Reply to a suggestion',
    intro:'A teammate reads your PR and asks for a small change. You can update the same PR.',
    actions:[
      ['The team asks for a period instead of an exclamation mark. Stay on fix-hello.','The new goal is Hello, World.'],
      ['This is a normal review edit. Replace the exclamation mark and save.','puts("Hello, World.");'],
      ['Run it again. Save the change and push to the same branch.','The original PR now shows the new version.','git add hello.c\ngit commit -m "Use a period"\ngit push'],
      ['Check the latest result and reply to your teammate.','Compare “Done” with “Thanks! I ran the program again. It now prints Hello, World. with a period.”']
    ],
    hint:'If the PR looks unchanged, check you pushed fix-hello. You can keep the same PR.',
    checks:[
      ['How do you show the new fix?',['Open a second PR','Push to fix-hello again'],1,'The open PR follows your branch.'],
      ['When should you ask for another look?',['After checking the new greeting','Before saving the edit'],0,'Run the program to see what changed.']
    ]
  }
];
