export default [
  {
    id:'features',title:'Try an idea on a branch',
    intro:'A branch is a place to try a change. Your usual version, main, stays as it was.',
    actions:[
      ['In hello-world, check that your work is saved.','On branch main\nworking tree clean','git status'],
      ['Make a branch called wave and switch to it.','You are now on wave.','git switch -c wave'],
      ['Add this line below the first puts in hello.c and save the file.','The program will print two lines.','puts("Hi, Sam!");'],
      ['Save the change in Git.','Only wave has the second greeting.','git add hello.c\ngit commit -m "Say hi to Sam"'],
      ['Switch back to main. Open hello.c.','The extra line is gone here. It is still safe on wave.','git switch main'],
      ['Start a second branch from main.','This one is for a note in the README.','git switch -c note'],
      ['Add “Run hello to see a greeting” to README.md. Save and commit it.','The note branch has the new sentence.','git add README.md\ngit commit -m "Add a run tip"']
    ],
    hint:'To see where you are, run git branch. The star marks your current branch.',
    checks:[
      ['Which branch says hi to Sam?',['main','wave'],1,'You added the second greeting on wave.'],
      ['Which branch has the new README sentence?',['note','wave'],0,'You put the run tip on note.']
    ]
  },
  {
    id:'merge',title:'Bring both changes together',
    intro:'A merge brings changes into the branch you’re on. We want both changes in main.',
    actions:[
      ['Go back to main.','Your original Hello World is here.','git switch main'],
      ['Bring in the extra greeting. A fast-forward moves main to wave because main had no separate changes.','hello.c now has two puts lines.','git merge wave'],
      ['Bring in the note. A merge commit joins the separate greeting and note histories. Accept the suggested message if an editor opens.','The README now has the run tip.','git merge note'],
      ['Look at the history.','The lines show where the two branches joined. Press q to leave the list.','git log --oneline --graph --all'],
      ['You can remove the wave branch now that its work is in main. Check hello.c again.','The second greeting stays in main.','git branch -d wave']
    ],
    hint:'If Git refuses to remove a branch, leave it alone and check whether its work reached main.',
    checks:[
      ['Where should you be before bringing wave into main?',['wave','main'],1,'Start on the branch that will receive the change.'],
      ['What does main have after both merges?',['The extra greeting and the note','Only the note'],0,'One change was in hello.c and the other in README.md.'],
      ['Which command shows how the branches joined?',['git status','git log --oneline --graph --all'],1,'Look for the word graph.']
    ]
  },
  {
    id:'conflict',title:'Two edits to the same line',
    intro:'When two people change the same line, Git may ask you to choose. This is a conflict.',
    context:'Practice here · Simulation',
    actions:[
      ['Imagine two friends editing a spare copy of hello.c.','Both start with puts("Hello, World!");'],
      ['Sam changes the greeting on one branch.','puts("Hello, Sam!");'],
      ['Mira changes the same line on another branch.','puts("Hello, Mira!");'],
      ['Look at how Git shows the two choices. The lines of symbols separate them.','<<<<<<< HEAD\nputs("Hello, Sam!");\n=======\nputs("Hello, Mira!");\n>>>>>>> mira'],
      ['Replace the whole block with one greeting for both friends. Remove the symbols too.','puts("Hello, Sam and Mira!");'],
      ['Tell Git you finished choosing.','You should see a clean status.','git add hello.c\ngit commit -m "Greet both friends"\ngit status'],
      ['Try the other choice. Imagine starting the merge again with no unsaved edits. Stop it before saving.','Use the button below to go back to the two separate greetings.']
    ],
    hint:'Finish the current merge or stop it with git merge --abort before starting another.',
    checks:[
      ['Which line greets both friends?',['puts("Hello, Sam!");','puts("Hello, Sam and Mira!");'],1,'Keep the greeting. Remove the symbols Git added.'],
      ['You saved the combined line. What next?',['Select hello.c and commit','Start another merge'],0,'Save the choice you just made in Git.'],
      ['Which command stops an unfinished merge?',['git merge --abort','git merge mira'],0,'Abort means stop.']
    ]
  }
];
