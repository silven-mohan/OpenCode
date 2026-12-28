// Keep explanations as text nodes so Byte can still reveal them word by word.
// Only lesson prose gets emphasis. Commands and C examples stay verbatim.
const tags={git:'strong',github:'strong',commit:'em',push:'em',staging:'em','on branch main':'mark',
    terminal:'strong','vs code':'strong',macos:'em',linux:'em',windows:'em',powershell:'strong',
    gcc:'strong',fork:'em',origin:'em',upstream:'em',opencode:'strong'};
const terms=new RegExp('\\b('+Object.keys(tags).join('|')+')\\b','gi');

export function lessonText(element,text){
  const parts=text.split(terms);
  element.replaceChildren(...parts.map((part,i)=>{
    if(i%2===0)return part;
    const term=document.createElement(tags[part.toLowerCase()]);
    term.textContent=part;
    if(part==='GitHub')term.className='github-term';
    return term;
  }));
}
