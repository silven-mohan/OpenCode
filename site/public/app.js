const byte = document.querySelector('#byte');
const bubble = document.querySelector('#bubble');
const dialog = document.querySelector('dialog');
const panel = document.querySelector('#panel');
let greetingTimer;
let interacted = false;

function greet(show) {
  interacted = true;
  clearTimeout(greetingTimer);
  byte.setAttribute('aria-expanded',String(show));
  bubble.hidden = !show;
  document.querySelector('#announce').textContent = show ? 'Hey, I’m Byte! Want a quick tour?' : '';
  if (show) byte.classList.add('hop');
}
window.addEventListener('load', () => {
  if (!interacted) greetingTimer = setTimeout(() => greet(true),3000);
}, {once:true});
byte.addEventListener('animationend', e => {
  if (e.animationName === 'hop') byte.classList.remove('hop');
});
byte.addEventListener('click', () => greet(bubble.hidden));
bubble.querySelector('.close').addEventListener('click', () => {
  greet(false);
  byte.focus({preventScroll:true});
});
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape' || dialog.open) return;
  if(!lesson.hidden){
    location.hash = 'home';
  }else if(!bubble.hidden){
    if(bubble.contains(document.activeElement)) byte.focus();
    greet(false);
  }
});

const main = document.querySelector('main');
const intro = document.querySelector('.intro');
const guide = document.querySelector('.guide');
const lesson = document.querySelector('.lesson');
const exitLesson = document.querySelector('.exit-lesson');
const topic = document.querySelector('#topic');
const letters = topic.querySelector('.type');
const homeTitle = document.title;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Reserve the finished title's width. The caret moves between measured glyph
// boundaries, so it stays aligned even when the heading changes size.
function typeTitle(title) {
  const glyphs = Array.from(title, (char, index) => {
    const span = document.createElement('span');
    span.textContent = char;
    if (index < (title === 'Open Source' ? 5 : title === 'Git Setup' ? 4 : title === 'Branching & Merging' ? 9 : title === 'Your First GitHub Task' ? 10 : 6)) span.className = 'ink';
    return span;
  });
  const caret = document.createElement('i');
  caret.className = 'typing-caret';
  letters.replaceChildren(...glyphs, caret);
  if (reducedMotion.matches) return;

  const width = letters.getBoundingClientRect().width;
  const steps = [{left:'100%', opacity:0, at:0}, {left:'100%', opacity:1, at:90}];
  let time = 210;
  for (const glyph of glyphs.reverse()) {
    const pos = (glyph.offsetLeft / width * 100) + '%';
    steps.push({left:pos,opacity:1,at:time});
    glyph.animate([
      {opacity:0, transform:'translateY(.12em) scale(.88)'},
      {opacity:1, transform:'translateY(-.02em) scale(1.03)', offset:.72},
      {opacity:1, transform:'none'}
    ], {duration:145, delay:time-30, fill:'backwards', easing:'ease-out'});
    time += glyph.textContent === ' ' ? 185 : 90;
    steps.push({left:pos,opacity:1,at:time-62});
  }
  const end = time + 330;
  steps.push({left:'0%',opacity:0,at:time+70},{left:'0%',opacity:1,at:time+185},
    {left:'0%',opacity:0,at:end});
  caret.animate(steps.map(({at,...frame}) => ({...frame,offset:at/end})),
    {duration:end,easing:'linear',fill:'backwards'});
}

// Reveal only Byte’s explanation. A highlight hides the unread text without
// changing line breaks, moving controls or interrupting screen readers.
const speech = lesson.querySelector('.speech');
let typingFrame;
function finishExplanation(){
  cancelAnimationFrame(typingFrame);
  CSS.highlights?.delete('unread');
  speech.classList.remove('typing','waiting-for-note');
}
function typeExplanation(){
  finishExplanation();
  if(reducedMotion.matches || !CSS.highlights || lesson.hidden || dialog.open) return;
  const nodes = [];
  const times = [];
  let elapsed = 0;
  const lines = speech.querySelectorAll('#git-copy:not([hidden]) > p, #open-copy:not([hidden]) > p, #open-copy:not([hidden]) li');
  for(const line of lines){
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const node = walker.currentNode;
      nodes.push({node, start:times.length, line});
      for(const ch of node.data){
        elapsed += ch==='.' || ch==='?' ? 135 : ch===',' ? 75 : 22;
        times.push(elapsed);
      }
    }
  }
  if(!nodes.length) return;
  const range = new Range();
  range.setStart(nodes[0].node,0);
  const end = nodes.at(-1).node;
  range.setEnd(end,end.length);
  CSS.highlights.set('unread',new Highlight(range));
  speech.classList.add('typing');
  const start = performance.now();
  let index = 0, part = 0;
  function tick(now){
    while(index < times.length && now - start >= times[index]) index++;
    if(index === times.length) return finishExplanation();
    while(part+1<nodes.length && index>=nodes[part+1].start) part++;
    const current = nodes[part];
    range.setStart(current.node,index-current.start);
    speech.classList.toggle('waiting-for-note',lines.length>1 && current.line===lines[0]);
    typingFrame = requestAnimationFrame(tick);
  }
  tick(start);
}
speech.addEventListener('animationstart',e=>{
  if(e.target===speech && e.animationName==='explain') typeExplanation();
});
// Catch the first press before either lesson navigation or the quiz sees it.
speech.addEventListener('click',event=>{
  if(!speech.classList.contains('typing')) return;
  finishExplanation();
  if(event.target.closest('[data-lesson="next"],[data-panel="check"]')){
    event.preventDefault();
    event.stopPropagation();
  }
},true);
reducedMotion.addEventListener('change',finishExplanation);

// All Git levels share the same speech bubble, controls and typing rules.
const topics = document.querySelector('#git-copy');
let course, page;
function startTopics(level){
  course = level;
  course.begin();
  teach(0,false);
}
function checkDue(n){
  return course.checkDue ? course.checkDue(n) : n===course.pages.length-1;
}
function teach(n,focus=true){
  page = n;
  const [title,explanation] = course.pages[n];
  topics.innerHTML = '<div class="page-count">Level '+course.number+' · '+(n+1)+' of '+course.pages.length+'</div>'+
    '<h2 tabindex="-1">'+title+'</h2><p>'+explanation+'</p>'+course.example(n)+
    '<div class="topic-actions">'+(n ? '<button data-lesson="back">Back</button>' : '')+
    '<button class="btn primary" data-lesson="next">'+(checkDue(n)?'Quick check':'Next')+'</button></div>';
  githubExamples(course.number,n);
  if(focus){
    topics.querySelector('h2').focus({preventScroll:true});
    const top = speech.getBoundingClientRect().top;
    if(top < 0) window.scrollBy(0, top - 12);
    typeExplanation();
  }
}
topics.addEventListener('click',e=>{
  const target=e.target.closest('[data-lesson]');
  if(!target) return;
  if(target.dataset.lesson==='back') teach(page-1);
  else if(checkDue(page)) course.quickCheck(page);
  else teach(page+1);
});

const gitLessons = {
  '#git': {title:'Git & Version Control', level:levelTwo},
  '#git-setup': {title:'Git Setup', level:levelThree},
  '#git-commands': {title:'Basic Git Commands', level:levelFour},
  '#github': {title:'GitHub Fundamentals', level:levelFive},
  '#branching': {title:'Branching & Merging', level:levelSix},
  '#collaboration': {title:'GitHub Collaboration', level:levelSeven},
  '#issues': {title:'Your First GitHub Task', level:levelEight},
  '#linkedin': {title:'LinkedIn', level:levelNine}
};

const levelRoutes = ['open-source','git','git-setup','git-commands','github','branching','collaboration','issues','linkedin'];

function showLesson() {
  finishExplanation();
  if (dialog.open) dialog.close();
  greet(false);
  const git = gitLessons[location.hash];
  const title = git ? git.title : 'Open Source';
  main.classList.toggle('level-nine',git?.level===levelNine);
  main.classList.toggle('level-eight', git?.level===levelEight);
  if(git?.level===levelEight) issueBoard.open();
  else issueBoard.close();
  main.classList.toggle('level-three', git?.level===levelThree);
  main.classList.toggle('level-four', [levelFour,levelFive,levelSix,levelSeven].includes(git?.level));
  main.classList.toggle('level-two', !!git);
  document.querySelector('#open-copy').hidden = !!git;
  topics.hidden = !git;
  if(git) startTopics(git.level);
  intro.hidden = guide.hidden = true;
  lesson.hidden = true;
  main.classList.add('learning');
  topic.setAttribute('aria-label',title);
  // Reset the entrance on replay.
  void lesson.offsetWidth;
  exitLesson.hidden = lesson.hidden = false;
  typeTitle(title);
  document.title = title + ' · OpenCodeX';
  window.scrollTo(0,0);
  topic.focus({preventScroll:true});
}
function navigate() {
  if (location.hash==='#certificate' && courseRecord.earned(9)){
    finishExplanation();
    issueBoard.close();
    if(dialog.open) dialog.close();
    main.hidden=true;
    courseRecord.render();
    return;
  }
  main.hidden=false;
  document.querySelector('#certificate').hidden=true;
  if (location.hash === '#open-source' || gitLessons[location.hash]) {
    showLesson();
  } else if (!lesson.hidden) {
    finishExplanation();
    if (dialog.open) dialog.close();
    issueBoard.close();
    main.classList.remove('learning','level-two','level-three','level-four','level-eight','level-nine');
    lesson.hidden = exitLesson.hidden = true;
    intro.hidden = guide.hidden = false;
    document.title = homeTitle;
    intro.querySelector('button').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
window.addEventListener('hashchange',navigate);
lesson.querySelector('.teacher').addEventListener('click',showLesson);

const tour = [
  ['Find a small issue','Start with a project you use. Read its contribution guide and look for an open issue labeled <b>good first issue</b>. Check whether someone is already working on it.'],
  ['Make one change','Fork the project on GitHub, clone your copy, and create a branch. Fix the issue, test your change, and save it with a Git commit.'],
  ['Open a pull request','Push your branch to your fork. On GitHub, open a pull request to the original project. Explain the problem, link the issue, and show how you tested your fix.']
];
const button = (label,action,style='btn primary') =>
  '<button class="'+style+'" data-panel="'+action+'">'+label+'</button>';
function display(label,title,body,actions=''){
  dialog.classList.remove('project-check','awarded','assignment');
  panel.innerHTML = '<div class="kicker"><img src="byte-panda.png" alt="">'+label+'</div>'+
    '<h2 id="panelTitle" tabindex="-1">'+title+'</h2>'+body+
    (actions ? '<div class="actions">'+actions+'</div>' : '');
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  document.querySelector('#panelTitle').focus({preventScroll:true});
}
function openPanel(action){
  if(action.startsWith('tour')){
    const n = Number(action.slice(4));
    const [title,body] = tour[n];
    display('Quick tour · '+(n+1)+' of 3',title,'<p>'+body+'</p>',
      (n ? button('Back','tour'+(n-1),'back') : '') +
      (n < 2 ? button('Next','tour'+(n+1)) : button('Start learning','learn')));
    return;
  }
  switch(action){
    case 'git':
    case 'git-setup':
    case 'git-commands':
    case 'github':
    case 'branching':
    case 'collaboration':
    case 'issues':
    case 'linkedin':
      dialog.close();
      location.hash = action;
      break;
    case 'learn':
      courseRecord.ask(false);
      break;
    case 'certificate':
      courseRecord.ask(true);
      break;
    case 'check':
      display('Quick check · Open source','Which app is open source?',
        '<p>Both apps are free to download. What makes one of them open source?</p>'+
        button('App A lets you see the code but forbids sharing changes.','hint','choice')+
        button('App B lets you use, modify, and share its code under its license.','correct','choice')+
        '<p id="feedback" role="status"></p>');
      break;
    case 'hint':
      document.querySelector('#feedback').textContent =
        'Seeing the code is only part of it. Look for permission to share your changes, too.';
      break;
    case 'correct':
      showProjects();
      break;
    case 'grade':
      gradeProjects();
      break;
  }
}
document.addEventListener('click',e => {
  const control = e.target.closest('[data-panel]');
  if(!control) return;
  if (!dialog.open) {
    if(bubble.contains(control)) byte.focus({preventScroll:true});
    greet(false);
  }
  openPanel(control.dataset.panel);
});
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return;
  const rect=dialog.getBoundingClientRect();
  if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close();
});

// Each classification describes the whole product, not its individual libraries.
const projects = [
  {
    name:'Linux kernel', kind:'Operating system core', open:true,
    clue:'Its GPL license lets you share modified kernels.',
    art:'<path fill="#14274a" d="M5 1h6v1h1v5h1v2h1v4H2V9h1V7h1V2h1z"/><path fill="#fff" d="M5 4h2v2H5zm4 0h2v2H9zM6 7h4v1h1v2h1v3H4v-3h1V8h1z"/><path fill="#ffb91a" d="M6 6h4v2H6zM2 13h5v2H1v-1h1zm7 0h5v1h1v1H9z"/>'
  },
  {
    name:'Windows 11', kind:'Operating system', open:false,
    clue:'Microsoft doesn’t let you publish your own modified edition.',
    art:'<path fill="#208afc" d="M1 1h6v6H1zm8 0h6v6H9z"/><path fill="#1257e6" d="M1 9h6v6H1zm8 0h6v6H9z"/>'
  },
  {
    name:'Photoshop', kind:'Image editor', open:false,
    clue:'Adobe lets you edit images but keeps its editor’s source code private.',
    art:'<path fill="#082e58" d="M1 1h14v14H1z"/><path fill="#4bc0ff" d="M3 4h5v1h1v4H5v3H3zm7 2h4v1h-3v1h3v4h-4v-1h3V9h-3z"/><path fill="#082e58" d="M5 5h2v3H5z"/>'
  },
  {
    name:'Firefox', kind:'Web browser', open:true,
    clue:'Mozilla lets you modify and share the browser’s source code.',
    art:'<path fill="#573adf" d="M4 4h8v1h2v7h-2v2H4v-2H2V6h2z"/><path fill="#ff6b19" d="M2 2h1v2h3V3h2v2H7v2H5v3h2v2h4v-1h1V6h-1V4h-1V1h1v2h2v2h2v7h-2v2h-2v1H5v-1H3v-2H1V6h1z"/><path fill="#ffba1b" d="M1 6h2v4h2v2h3v2H4v-1H3v-1H2v-2H1z"/>'
  },
  {
    name:'Blender', kind:'3D creation tool', open:true,
    clue:'Its GPL license allows anyone to build and share new versions.',
    art:'<path fill="#fa7811" d="M5 1h4v1h2v2h2v2h2v6h-2v2H6v-1H4v-3H3v1H1V9h2V7h2V6H1V4h7V3H6V2H5z"/><path fill="#fff" d="M7 6h5v1h1v4h-1v1H7v-1H6V7h1z"/><path fill="#1a75c5" d="M8 7h3v1h1v2h-1v1H8v-1H7V8h1z"/>'
  },
  {
    name:'Excel', kind:'Spreadsheet app', open:false,
    clue:'You can share workbooks, but you can’t distribute a modified Excel app.',
    art:'<path fill="#25b274" d="M5 1h10v14H5z"/><path fill="#0b8755" d="M10 1h5v7h-5zM5 8h5v7H5z"/><path fill="#075a43" d="M10 8h5v7h-5zM0 3h10v10H0z"/><path fill="#fff" d="M2 5h2v2h2V5h2v2H7v2h1v2H6V9H4v2H2V9h1V7H2z"/>'
  }
];

function showProjects(){
  const options = projects.map((project,i) => `
    <label class="project">
      <input type="checkbox" value="${i}" aria-label="${project.name}" aria-describedby="detail-${i}">
      <svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">${project.art}</svg>
      <span class="product">${project.name}</span>
      <span class="detail" id="detail-${i}">${project.kind}</span>
    </label>`).join('');
  display('Project challenge','Which projects are open source?',
    '<p>Select all that apply.</p>'+
    '<div class="projects" role="group" aria-labelledby="panelTitle">'+options+'</div>'+
    '<p class="result" role="status"></p>',
    '<button id="clues" aria-pressed="false">Show clues</button>'+button('Check answers','grade'));
  dialog.classList.add('project-check');
  const clues = panel.querySelector('#clues');
  const rows = panel.querySelectorAll('.project');
  function updateDetail(row,i) {
    row.querySelector('.detail').textContent = clues.getAttribute('aria-pressed') === 'true'
      ? projects[i].clue : projects[i].kind;
  }
  clues.addEventListener('click',()=>{
    const show = clues.getAttribute('aria-pressed') === 'false';
    clues.setAttribute('aria-pressed',String(show));
    clues.textContent = show ? 'Hide clues' : 'Show clues';
    rows.forEach((row,i)=>{ if(!row.classList.contains('review')) updateDetail(row,i); });
  });
  rows.forEach((row,i)=>row.addEventListener('change',()=>{
    row.classList.remove('review');
    updateDetail(row,i);
    panel.querySelector('.result').textContent = '';
  }));
}

function gradeProjects(){
  const rows = panel.querySelectorAll('.project');
  const result = panel.querySelector('.result');
  let mistakes = 0;
  rows.forEach((row,i)=>{
    const wrong = row.querySelector('input').checked !== projects[i].open;
    row.classList.toggle('review',wrong);
    if(wrong){
      mistakes++;
      row.querySelector('.detail').textContent = 'Review · ' + projects[i].clue;
    }
  });
  if(mistakes){
    result.textContent = mistakes === 1 ? 'One choice needs another look.' : mistakes+' choices need another look.';
    panel.querySelector('[data-panel="grade"]').textContent = 'Check again';
    panel.querySelector('.review input').focus();
    return;
  }
  showBadge();
}

function showBadge(level = 1, proof){
  if(level===8 && !proof?.verified) return;
  courseRecord.award(level,proof);
  dialog.classList.remove('project-check','assignment');
  dialog.classList.add('awarded');
  panel.replaceChildren(document.querySelector('#level-one-award').content.cloneNode(true));
  const next = levelRoutes[level];
  if (next) {
    panel.querySelector('.award').insertAdjacentHTML('beforeend',
      button('Continue to Level '+(level+1),next,'btn primary continue-level'));
  }
  if(level===9){
    panel.querySelector('#panelTitle').textContent='Level 9 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML='You earned the <strong>LinkedIn Basics</strong> badge. You’re ready to share your work.';
    panel.querySelector('.award').insertAdjacentHTML('beforeend',button('View certificate','certificate','btn primary continue-level'));
  }else if(level===8){
    panel.querySelector('#panelTitle').textContent = 'Level 8 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Open Source Contributor</strong> badge. Your fix passed the tests!';
    const receipt=document.createElement('a');
    receipt.className='proof-link';
    receipt.href='https://github.com/silven-mohan/OpenCode/pull/'+proof.pr;
    receipt.target='_blank';
    receipt.rel='noopener noreferrer';
    receipt.textContent='@'+proof.login+' · PR #'+proof.pr+(proof.merged?' · Merged':' · Verified');
    panel.querySelector('.award-copy').append(receipt);
  } else if(level===7){
    panel.querySelector('#panelTitle').textContent = 'Level 7 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>GitHub Collaboration</strong> badge by fixing a broken link and opening a practice pull request.';
  } else if(level===6){
    panel.querySelector('#panelTitle').textContent = 'Level 6 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Branching &amp; Merging</strong> badge by merging two features and fixing a conflict.';
  } else if(level===5){
    panel.querySelector('#panelTitle').textContent = 'Level 5 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>GitHub Fundamentals</strong> badge by practising how to share a portfolio and keep it up to date.';
  } else if(level===4){
    panel.querySelector('#panelTitle').textContent = 'Level 4 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Basic Git Commands</strong> badge by making two practice commits and undoing a test edit.';
  } else if(level===3){
    panel.querySelector('#panelTitle').textContent = 'Level 3 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Git Setup</strong> badge by practising the commands to set up Git.';
  } else if(level===2){
    panel.querySelector('#panelTitle').textContent = 'Level 2 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Git &amp; Version Control</strong> badge by mapping a change from your computer to GitHub.';
  }
  styleMedal(panel.querySelector('.medal'),level);
  dialog.scrollTop = 0;
  panel.querySelector('#panelTitle').focus({preventScroll:true});
}

navigate();
