// Show progress only while a real page load is pending, including when a
// visitor navigates from the heart to feedback. Never block interaction.
(()=>{
  const root=document.documentElement;
  const stop=()=>root.classList.remove('page-loading');
  if(document.readyState!=='complete')root.classList.add('page-loading');
  window.addEventListener('load',stop,{once:true});
  window.addEventListener('pageshow',stop);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||
      event.shiftKey||event.altKey||a.target||a.hasAttribute('download')||
      a.origin!==location.origin||a.pathname===location.pathname)return;
    root.classList.add('page-loading');
    setTimeout(stop,12000);
  });
})();
