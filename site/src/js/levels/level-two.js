import {typo} from './hello.js';

export default [
  {
    id:'versions',title:'Bring back a missing letter',
    intro:'Practice history · You’re on version 2 of hello.c, but version 1 had the right greeting. Git is a tool that tracks changes so you can easily bring back an earlier version.',
    actions:[
      ['Compare version 2 with version 1. Where did the “l” go?',typo],
      ['Choose Restore version 1 to bring back the letter.',typo]
    ],
    hint:'Read the last word slowly. Word and World look almost the same.',
    checks:[
      ['You want “Hello, World!” back. What should you do?',['Restore version 2','Restore version 1','Commit version 2 again'],1,'The first copy has the missing letter.']
    ]
  },
  {
    id:'journey',title:'Share your fix',
    intro:'Git saves your work on your computer. GitHub is a website where others can see the work you share.',
    actions:[
      ['Start a fresh repository with no history. Tell Git to track the new file hello.c. The command below also picks this version for your next commit. That’s called staging.','Ready for the next commit → hello.c','git add hello.c'],
      ['Save the fix in Git. This save is called a commit.','Saved on your computer, even without Wi-Fi.'],
      ['Go online and send the commit to GitHub. This is called a push.','Your friend can now see “Hello, World!”'],
      ['Imagine you change World to Sam and commit, but stop before pushing.','Your computer → Hello, Sam!\nGitHub → Hello, World!']
    ],
    hint:'A commit stays on your computer until you push it.',
    checks:[
      ['What can you do without Wi-Fi?',['Send a change to GitHub','Save a commit on my computer'],1,'Only sending the change needs a connection.'],
      ['You saved “Hello, Sam!” but did not push. What does your friend see on GitHub?',['Hello, World!','Hello, Sam!'],0,'Your friend sees the last copy you sent.'],
      ['How do you share your change?',['Edit, commit, select, push','Edit, select, commit, push'],1,'Make the change first. Send it last.']
    ]
  }
];
