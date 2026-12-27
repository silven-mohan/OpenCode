export default [
  {
    id:'create',title:'Make a home on GitHub',
    intro:'Give your Hello World project a place online. You can follow the pictures here or use your own GitHub account.',
    context:'On GitHub',
    actions:[
      ['Sign in on GitHub. Choose + and then New repository.','Look for the Repository name box.'],
      ['Name it hello-world. Choose Private if you want to keep it to yourself.','Public means anyone can see the files.'],
      ['Leave the extra files off and choose Create repository.','You already have a README and .gitignore on your computer.'],
      ['Find the HTTPS link under Quick setup.','It ends with /hello-world.git']
    ],
    hint:'If you see files instead of Quick setup, check that you opened your new empty project.',
    checks:[['You already made a README. Should GitHub add another one?',['Yes','No'],1,'Your own README will arrive with hello.c.']]
  },
  {
    id:'publish',title:'Send hello.c to GitHub',
    intro:'Git needs the address of your online project. We’ll give that address a short name, origin.',
    actions:[
      ['Copy the HTTPS link from GitHub. In your hello-world terminal, replace URL with that link.','Git remembers the address as origin.','git remote add origin URL'],
      ['Check the address.','Look for your GitHub name and hello-world.','git remote -v'],
      ['Send your saved work. Sign in through GitHub if asked.','After this first push, you can usually just type git push.','git push -u origin main'],
      ['Refresh the project page on GitHub.','You should see hello.c, README.md and .gitignore.'],
      ['Open hello.c on GitHub. Find the greeting.','puts("Hello, World!");']
    ],
    hint:'If Git says origin already exists, check git remote -v. Only if the link is wrong, use git remote set-url origin URL with your own link.',
    checks:[
      ['Which link should you use?',['My hello-world project','Someone else’s project'],0,'Check your username in the link.'],
      ['What shows the push worked?',['I saved hello.c on my computer','I can see hello.c on GitHub'],1,'Look at the online copy.']
    ]
  },
  {
    id:'sync',title:'Get the latest changes',
    intro:'A clone is another copy of the project. Try keeping two copies of Hello World up to date.',
    actions:[
      ['Go up one folder. Replace URL with your GitHub link to make a second copy.','You now have hello-world and hello-copy.','cd ..\ngit clone URL hello-copy'],
      ['On GitHub, open README.md. Choose the pencil, add “Made with C” and select Commit changes.','The note appears online. Your computer still has the old note.'],
      ['Enter the second folder. Fetch means check for new work without changing your files.','Your local README is still the same.','cd hello-copy\ngit fetch origin'],
      ['Pull the new work into the folder.','Your README now says Made with C.','git pull --ff-only'],
      ['Practice here. Imagine you also changed the program on your computer. Git refuses to push because GitHub has a newer note.','Keep both changes. First check what changed online.','git fetch origin\ngit log --oneline HEAD..origin/main'],
      ['Practice here. With your edits committed, merge means bring the two sets of changes together.','Check both files before you push again. If Git asks which text to keep, see the next level.','git merge origin/main'],
      ['Return to hello-world. Fetch downloads the latest changes. Merge brings those changes into your files.','Open README.md. Both copies should now say “Made with C”.','cd ../hello-world\ngit fetch origin\ngit merge --ff-only origin/main']
    ],
    hint:'If a push fails, check the online copy first. Keep any new work before trying again.',
    checks:[
      ['Which command checks for updates without changing your files?',['git fetch','git pull'],0,'Fetch lets you look first.'],
      ['GitHub has a new note. Your computer has a new greeting. What should you do?',['Keep pushing the old copy','Check both changes, combine them, test and push'],1,'Keep the greeting and the note.']
    ]
  }
];
