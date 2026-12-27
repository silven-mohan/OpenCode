const dialog = document.querySelector('dialog');
const panel = document.querySelector('#panel');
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

export { button, dialog, display, panel };
