import {helloSource} from './hello.js';

export default [
  {
    id:'files',title:'Make your first C file',
    intro:'You’ll make a program that says hello. You can also follow the examples here without installing anything.',
    actions:[
      ['Create a folder named hello-world. Open it in a text editor like VS Code.','You should see an empty folder.'],
      ['Create hello.c inside it. Copy this code into the file and save.','puts prints the words in quotes. Leave the other lines as they are.',helloSource],
      ['Find hello.c in your folder. The .c ending tells you it is a C file.','hello-world/\n  hello.c']
    ],
    hint:'If you see hello.c.txt, show file extensions in your file manager and remove .txt.',
    checks:[['Which file holds the C program?',['hello-world/hello.c','hello-world/hello.c.txt'],0,'Look for the .c ending.']]
  },
  {
    id:'terminal',title:'Run Hello World',
    intro:'A terminal is a window where you type instructions. Open one inside hello-world using your editor’s Terminal menu.',
    actions:[
      ['Check whether Git is installed. Type the line below and press Enter.','You should see git version and a number. If Git is missing, pick your system below.', 'git --version'],
      ['Check which folder you are in. Use Git Bash or PowerShell on Windows, or Terminal on macOS or Linux.','The first line shows your folder. The list should include hello.c.','pwd\nls'],
      ['A compiler turns your C file into a program you can run. If you have the selected compiler, type this line.','No error? Look for a new file named hello or hello.exe.','gcc hello.c -o hello'],
      ['Run the program with the selected shell.','Hello, World!','./hello']
    ],
    hint:'Missing GCC? Use the preview here. To run it later, install a C compiler for your system. If hello.c is missing, reopen the terminal in hello-world.',
    checks:[
      ['Which message means Git is ready?',['Command not found','git version 2.45.1'],1,'Look for a version number.'],
      ['What should our program print?',['Hello, Word!','Hello, World!'],1,'Read the words inside puts.']
    ]
  },
  {
    id:'identity',title:'Put your name on your work',
    intro:'Git adds a name and email to each commit. People may see both when you share it.',
    actions:[
      ['Check your name and email privately. Run one line at a time.','Already correct? Keep them. A blank result means no value was found.','git config --get user.name\ngit config --get user.email'],
      ['Only if you want a default name for all your projects, replace Sam with your name.','Git will use that name for new commits.','git config --global user.name "Sam"'],
      ['To set a default email, replace the example. For privacy, use the no-reply address in GitHub Settings → Emails.','You never need to paste your email here.','git config --global user.email "sam@example.com"'],
      ['Inside a repository, use --local instead of --global for just that project. Local values override global defaults. Check both effective values privately.','You should see both values.','git config --get user.name\ngit config --get user.email']
    ],
    commitExample:'Fix the missing l in Hello, World!',
    hint:'If the terminal cannot find git, reopen it after installing Git. If it cannot find hello.c, check your folder.',
    checks:[
      ['What does Git put on your work?',['Your name and email','Your GitHub sign-in only'],0,'A commit shows who made the change.'],
      ['Git works, but hello.c is missing. What should you check?',['My Git version','Which folder I opened'],1,'Look inside hello-world.'],
      ['The terminal cannot find Git. What should you try?',['Check that Git is installed','Run git init'],0,'Check installation and reopen the terminal so it can find Git.']
    ]
  }
];
