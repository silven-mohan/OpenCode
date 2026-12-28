export default [
  {
    id:'init',title:'Let Git remember hello.c',
    intro:'A Git repository is a folder with a history of your work. Let’s start one for Hello World.',
    actions:[
      ['Open your terminal in hello-world. Check the file list.','You should see hello.c. If you need it, open the code below.','ls'],
      ['Start Git in this folder. We’ll call the main line of work main.','Git creates a place to keep your history.','git init -b main'],
      ['Make a new text file called README.md. Save this short note in it.','A README tells people what a project does.','# Hello World\nThis C program prints a greeting.'],
      ['Create a file named .gitignore. Add these two lines to tell Git which files to ignore.','Git ignores hello and hello.exe. You can still save hello.c in Git.','hello\nhello.exe'],
      ['Ask Git what it sees.','Untracked means Git sees the file but has never saved it.','git status'],
      ['Find the three files you want to save.','hello.c\nREADME.md\n.gitignore']
    ],
    hint:'If hello.c is missing, save it in your editor and run git status again in hello-world.',
    checks:[
      ['Git calls hello.c untracked. Has Git saved it yet?',['Yes','No'],1,'Git has only noticed the new file.'],
      ['Which file contains the greeting?',['README.md','hello.c'],1,'The C program is in the file ending in .c.']
    ]
  },
  {
    id:'stage',title:'Pick what to save',
    intro:'Think of staging as picking files for a photo. Only the ones you pick go into the next commit.',
    actions:[
      ['Choose just the C file. The add command selects it.','hello.c is ready. README.md is still waiting.','git add hello.c'],
      ['Look at what you picked. A diff shows what changed.','Look for a line with puts("Hello, World!").','git diff --staged'],
      ['Compare that with edits you have not picked.','A blank result is fine. You already picked hello.c. Untracked files appear in status but not in this diff.','git diff'],
      ['Run git status in hello-world. If you want every change listed, use git add . to stage changes in this folder and its subfolders.','The dot means “here”. Check that only hello.c, README.md and .gitignore are staged.','git status\ngit add .\ngit diff --staged']
    ],
    hint:'To pick only specific files, name them explicitly, like git add README.md .gitignore. Leave out secrets and unrelated edits.',
    checks:[
      ['You picked only hello.c. Which file would Git save?',['All files','Only hello.c'],1,'Git saves only the files you picked.'],
      ['Which command shows what you picked?',['git diff --staged','git diff'],0,'The word staged means selected for the next save.']
    ]
  },
  {
    id:'history',title:'Save and look back',
    intro:'A commit is a saved version. The message in quotes tells you what changed.',
    actions:[
      ['Make your first commit.','Git saves the three files together.','git commit -m "Add Hello World"'],
      ['In hello.c change World to Sam. Save the file, then run these lines one at a time.','Your second version says Hello, Sam!','git add hello.c\ngit commit -m "Greet Sam"'],
      ['Change Sam back to World, save and make one more commit.','Your program says Hello, World! again.','git add hello.c\ngit commit -m "Greet the world again"'],
      ['Look at your three saves. Which is newest?','Greet the world again\nGreet Sam\nAdd Hello World','git log --oneline']
    ],
    hint:'The newest save is at the top. If Git says nothing to commit, save hello.c and select it again.',
    checks:[
      ['You changed World to Sam. Which note explains the change?',['Update program','Greet Sam'],1,'Choose the note that names the change.'],
      ['Where does Git show the newest save?',['At the top','At the bottom'],0,'Read the list from newest to oldest.']
    ]
  },
  {
    id:'restore',title:'Undo a small mistake',
    intro:'Try this with a throwaway edit only. First we’ll keep the edit, then we’ll remove it.',
    actions:[
      ['Start with a clean git status. Change World to Word in hello.c, save it and select it.','The spelling mistake is ready to be saved in Git.','git add hello.c'],
      ['Unstage the file. This takes it off the list for the next commit.','Word is still in your editor.','git restore --staged hello.c'],
      ['Compare the saved line (−) with your edit (+). If anything else changed, stop before undoing it.','- puts("Hello, World!");\n+ puts("Hello, Word!");','git diff -- hello.c'],
      ['Only if you see just that typo, undo it.','Open hello.c again. World is back.','git restore hello.c'],
      ['One more trick. If the last commit’s message has a typo, amend means edit that last save. Only do this before sharing it, with no other changes selected.','Optional example for a private practice commit.','git commit --amend -m "Restore Hello World"'],
      ['Check whether any edits remain.','Git should say working tree clean. That means everything is saved.','git status']
    ],
    hint:'Use --staged to keep your edit. Check the difference before you discard anything.',
    checks:[
      ['Keep your edit but take it off the list.',['git restore hello.c','git restore --staged hello.c'],1,'Use --staged to change only the list.'],
      ['You checked the diff. Undo just the throwaway typo.',['git restore hello.c','git add hello.c'],0,'Restore brings back the saved text.'],
      ['When can you amend the last save here?',['After everyone has copied it','Before sharing it'],1,'Keep shared history as it is.']
    ]
  }
];
