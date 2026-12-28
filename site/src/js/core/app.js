import { markAnswer } from '../components/answer.js';
import { guideStep } from '../components/guidance.js';
import { lessonText } from '../components/lesson-text.js';
import { ocWeb } from '../services/github.js';
import { dialog, panel, display, button } from '../components/dialog.js';
import { showProjects, gradeProjects } from '../levels/level-one.js';
import { githubExamples } from '../components/github-images.js';
import { courseRecord, styleMedal } from '../certificate/finish.js';
import { levelRoutes } from './routes.js';
import { reflection } from '../components/summary.js';
import { curriculum } from './curriculum.js';
import { checkFor, shuffled } from './checks.js';
import { change, read, nextLevel, position, checkpoint, recalled, savedIssues } from '../services/storage.js';
import { portfolioLevel, followAlong } from '../components/portfolio.js';
import { issueBoard } from '../levels/level-eight.js';

const levelTwo=portfolioLevel(2), levelThree=portfolioLevel(3), levelFour=portfolioLevel(4);
const levelFive=portfolioLevel(5), levelSix=portfolioLevel(6), levelSeven=portfolioLevel(7);
const levelEight=portfolioLevel(8,()=>issueBoard.contribution(true)), levelNine=portfolioLevel(9);

const byte = document.querySelector('#byte');
const bubble = document.querySelector('#bubble');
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
let course, page, action;
function startTopics(level){
  course = level;
  const state=read();
  const pending=level.number===8&&!state.badges[8]&&
    (state.panelOpen||(!state.positions[8]&&(Number(recalled('issue'))>0||savedIssues().length)));
  const point=position(level.number);
  course.begin(point);
  // Keep the last guided action behind a resumed check for quick reference.
  const last=level.pages[point.page].actions.length-1;
  teach(point.page,false,['check','practical'].includes(point.stage)?last:point.step);
  if(pending)issueBoard.contribution();
  else if(point.stage==='practical')course.finish();
  else if(point.stage==='check')course.quickCheck(point.page);
}
function teach(n,focus=true,index=0,animate=true){
  page = n;
  action=index;
  checkpoint(course.number,n,'lesson',index);
  const current=course.pages[n];
  const last=index===current.actions.length-1;
  const {title,intro}=current;
  topics.innerHTML = '<div class="page-count">Level '+course.number+' · '+(n+1)+' of '+course.pages.length+'</div>'+
    '<h2 tabindex="-1">'+title+'</h2><p></p><div class="practice-slot"></div>'+
    '<div class="topic-actions">'+(n||index ? '<button data-lesson="back">Back</button>' : '')+
    '<button class="btn primary" data-lesson="next">'+(last&&course.checkDue(n)?'Quick check':last&&n===course.pages.length-1?'Resume activity':'Next')+'</button></div>';
  lessonText(topics.querySelector('p'),intro);
  followAlong(topics.querySelector('.practice-slot'),course.number,current,index);
  const next=topics.querySelector('[data-lesson=next]');
  if(course.checkDue(n))guideStep(topics.querySelector('.practice-slot'),current.id,index,next);
  if(current.id==='verify'&&index<6){
    const skip=document.createElement('button');
    skip.textContent='Go to verification step';
    skip.onclick=()=>teach(n,true,6,false);
    topics.querySelector('.practice-slot').append(skip);
  }
  githubExamples(course.number,n);
  if(focus){
    topics.querySelector('h2').focus({preventScroll:true});
    const top = speech.getBoundingClientRect().top;
    if(top < 0) window.scrollBy(0, top - 12);
    if(animate)typeExplanation();
  }
}
topics.addEventListener('click',e=>{
  const target=e.target.closest('[data-lesson]');
  if(!target||target.disabled) return;
  if(target.dataset.lesson==='back'){
    if(action)teach(page,true,action-1,false);
    else teach(page-1,true,course.pages[page-1].actions.length-1);
  }else if(action+1<course.pages[page].actions.length)teach(page,true,action+1,false);
  else if(course.checkDue(page)) course.quickCheck(page);
  else if(page===course.pages.length-1)course.finish();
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
  '#linkedin': {title:'Share Your Contribution', level:levelNine}
};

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
  if(!git){copies=shuffled(permission.options);checkpoint(1,0)}
  intro.hidden = guide.hidden = true;
  lesson.hidden = true;
  main.classList.add('learning');
  topic.setAttribute('aria-label',title);
  // Reset the entrance on replay.
  void lesson.offsetWidth;
  exitLesson.hidden = lesson.hidden = false;
  typeTitle(title);
  if(git)startTopics(git.level);
  else if(position(1).stage==='check')openPanel('check');
  else if(position(1).stage==='projects')showProjects();
  document.title = title + ' · OpenCodeX';
  window.scrollTo(0,0);
  topic.focus({preventScroll:true});
}
function updateStart(){
  const state=read(),level=nextLevel(state);
  intro.querySelector('[data-panel="learn"]').lastChild.textContent=level===10?'View certificate':
    state.name||Object.keys(state.badges).length||Object.keys(state.positions).length?
      'Continue learning — Level '+level+(level===9?' · Share Your Contribution':''):'Start learning';
}
window.addEventListener('storage',updateStart);
function navigate() {
  updateStart();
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
  } else if(!lesson.hidden || document.title!==homeTitle) {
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

const permission=checkFor(curriculum[1][0],0);
let copies;
const tour = [
  ['Find a small issue','Start with a project you use. Read its contribution guide and look for an open issue labeled <b>good first issue</b>. Check whether someone is already working on it.'],
  ['Make one change','Fork the project on GitHub, clone your copy, and create a branch. Fix the issue, test your change, and save it with a Git commit.'],
  ['Open a pull request','Push your branch to your fork. On GitHub, open a pull request to the original project. Explain the problem, link the issue, and show how you tested your fix.']
];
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
      if(!read().name)courseRecord.ask(false);
      else {
        dialog.close();
        location.hash=levelRoutes[nextLevel(read())-1]||'certificate';
      }
      break;
    case 'certificate':
      courseRecord.ask(true);
      break;
    case 'projects':showProjects();break;
    case 'check':
      if(position(1).stage==='projects'){showProjects();break}
      checkpoint(1,0,'check');
      display('Practice here · Open source',permission.prompt,
        '<p>Both copies are free. Which one lets you change World to Sam and share the new program?</p>'+
        copies.map(o=>button(o.label,o.correct?'correct':'hint','choice')).join('')+
        '<p id="feedback" role="status"></p>');
      break;
    case 'hint':
      markAnswer(panel.querySelector('[data-panel=hint]'),false);
      change(s=>{s.first['permissions.0']??=false});
      document.querySelector('#feedback').textContent =
        permission.options.find(o=>!o.correct).reason+' Check the licence for permission to change and share the code.';
      break;
    case 'correct':
      markAnswer(panel.querySelector('[data-panel=correct]'),true);
      change(s=>{s.first['permissions.0']??=true});
      panel.querySelector('#feedback').textContent='Correct · '+permission.options.find(o=>o.correct).reason;
      panel.querySelectorAll('.choice').forEach(b=>b.disabled=true);
      panel.insertAdjacentHTML('beforeend',button('Continue','projects'));
      panel.querySelector('[data-panel=projects]').focus();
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

function showBadge(level = 1, proof){
  if(level===8 && !proof?.verified) return;
  if(!courseRecord.award(level,proof))return;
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
    panel.querySelector('.award-copy p:last-child').innerHTML='You earned the <strong>Contribution Summary</strong> badge. You’re ready to share your work.';
    panel.querySelector('.award').insertAdjacentHTML('beforeend',button('View certificate','certificate','btn primary continue-level'));
  }else if(level===8){
    panel.querySelector('#panelTitle').textContent = 'Level 8 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Open Source Contributor</strong> badge. Your fix passed the tests!';
    const receipt=document.createElement('a');
    receipt.className='proof-link';
    receipt.href=ocWeb+'/pull/'+proof.pr;
    receipt.target='_blank';
    receipt.rel='noopener noreferrer';
    receipt.textContent='@'+proof.login+' · PR #'+proof.pr+(proof.merged?' · Merged':' · Verified');
    panel.querySelector('.award-copy').append(receipt);
    reflection(panel.querySelector('.award-copy'),proof.pr);
  } else if(level===7){
    panel.querySelector('#panelTitle').textContent = 'Level 7 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>GitHub Collaboration</strong> badge by fixing the greeting in a practice pull request.';
  } else if(level===6){
    panel.querySelector('#panelTitle').textContent = 'Level 6 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Branching &amp; Merging</strong> badge by merging two features and fixing a conflict.';
  } else if(level===5){
    panel.querySelector('#panelTitle').textContent = 'Level 5 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>GitHub Fundamentals</strong> badge by learning to share Hello World and get updates.';
  } else if(level===4){
    panel.querySelector('#panelTitle').textContent = 'Level 4 complete';
    panel.querySelector('.award-copy p:last-child').innerHTML =
      'You earned the <strong>Basic Git Commands</strong> badge by committing just the greeting fix.';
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

export { showBadge, teach };
