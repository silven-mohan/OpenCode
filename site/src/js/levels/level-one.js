import { markAnswer, afterCorrect } from '../components/answer.js';
import { dialog, panel, display, button } from '../components/dialog.js';
import { checkpoint } from '../services/storage.js';
import { showBadge } from '../core/app.js';

// Each classification describes the whole product, not its individual libraries.
const projects = [
  {
    name:'Linux kernel', kind:'Operating system core', open:true,
    clue:'You can share your own changes to this part of Linux.',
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
    clue:'You can make and share your own version.',
    art:'<path fill="#fa7811" d="M5 1h4v1h2v2h2v2h2v6h-2v2H6v-1H4v-3H3v1H1V9h2V7h2V6H1V4h7V3H6V2H5z"/><path fill="#fff" d="M7 6h5v1h1v4h-1v1H7v-1H6V7h1z"/><path fill="#1a75c5" d="M8 7h3v1h1v2h-1v1H8v-1H7V8h1z"/>'
  },
  {
    name:'Excel', kind:'Spreadsheet app', open:false,
    clue:'You can share workbooks, but you can’t distribute a modified Excel app.',
    art:'<path fill="#25b274" d="M5 1h10v14H5z"/><path fill="#0b8755" d="M10 1h5v7h-5zM5 8h5v7H5z"/><path fill="#075a43" d="M10 8h5v7h-5zM0 3h10v10H0z"/><path fill="#fff" d="M2 5h2v2h2V5h2v2H7v2h1v2H6V9H4v2H2V9h1V7H2z"/>'
  }
];

function showProjects(){
  checkpoint(1,0,'projects');
  const options = projects.map((project,i) => `
    <label class="project">
      <input type="checkbox" value="${i}" aria-label="${project.name}" aria-describedby="detail-${i}">
      <svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">${project.art}</svg>
      <span class="product">${project.name}</span>
      <span class="detail" id="detail-${i}">${project.kind}</span>
    </label>`).join('');
  display('Practice here · Project challenge','Which projects are open source?',
    '<p>Pick the ones you can change and share. Read the clues for each product.</p>'+
    '<div class="projects" role="group" aria-labelledby="panelTitle">'+options+'</div>'+
    '<fieldset class="lab"><legend>OpenCode · MIT</legend><a href="https://github.com/silven-mohan/OpenCode/blob/main/LICENSE.md" target="_blank" rel="noopener">LICENSE.md ↗</a><blockquote>“to use, copy, modify, merge, publish, distribute” … “The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.”</blockquote>'+
    '<label>Permission<select id="permission"><option value="">Choose one</option><option>Read only</option><option value="modify">Modify and distribute</option></select></label>'+
    '<label>Copies or substantial portions must include<select id="notice"><option value="">Choose one</option><option value="both">Copyright and permission notices</option><option>Only a link to the project</option></select></label></fieldset>'+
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
  clues.click();
  panel.querySelector('.actions').insertAdjacentHTML('afterbegin',button('Reset','projects','back'));
  rows.forEach((row,i)=>row.addEventListener('change',()=>{
    markAnswer(row,null);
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
    markAnswer(row,!wrong);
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
  for(const [id,value,tip] of [['permission','modify','Find the verbs after “copy”.'],['notice','both','Which two notices follow “above”?']]){
    const field=panel.querySelector('#'+id);
    markAnswer(field,field.value===value);
    field.onchange=()=>markAnswer(field,null);
    if(field.value!==value){result.textContent=tip;field.focus();return}
  }
  result.textContent='All answers correct!';
  afterCorrect(result.parentElement,()=>showBadge(1,{completed:1}));
}

export { gradeProjects, showProjects };
