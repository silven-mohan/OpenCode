export function markAnswer(element,correct){
  if(correct==null)delete element.dataset.answer;
  else element.dataset.answer=correct?'correct':'incorrect';
}

// Keep automatic progression, but give learners time to see the result first.
export function afterCorrect(container,advance){
  for(const control of container.querySelectorAll('button,input,textarea,select'))control.disabled=true;
  const anchor=container.firstElementChild;
  setTimeout(()=>{
    const dialog=container.closest('dialog');
    if(container.isConnected&&container.contains(anchor)&&(!dialog||dialog.open))advance();
  },600);
}
