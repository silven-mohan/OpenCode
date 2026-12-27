import { certificateArt } from './download.js';
import { dialog, panel, display } from '../components/dialog.js';

// Keep the personalised image on this device. Prepare it before the click so
// file sharing can use the browser's short-lived user activation immediately.
const prepareCertificateShare=(()=>{
  const trigger=document.querySelector('#share-card');
  const link=document.querySelector('link[rel=canonical]').href;
  let current;

  function handoff(post){
    const url=new URL('https://www.linkedin.com/feed/');
    url.searchParams.set('shareActive','true');
    url.searchParams.set('text',post.text);
    display('OpenCodeX','Post on LinkedIn',
      '<div class="share-post"><img alt="Your certificate" hidden>'+
      '<p class="caption"></p><p class="steps"></p>'+
      '<div class="post-tools"><a download="OpenCodeX-Certificate.png" hidden>Save image</a>'+
      '<button type="button">Copy post</button></div>'+
      '<a class="btn primary" target="_blank" rel="noopener noreferrer">Open LinkedIn</a></div>');
    const box=panel.querySelector('.share-post');
    const caption=box.querySelector('.caption'),steps=box.querySelector('.steps');
    const save=box.querySelector('a[download]'),img=box.querySelector('img');
    const copy=box.querySelector('button');
    caption.textContent=post.text;
    box.querySelector('.primary').href=url.href;
    if(post.file){
      const src=URL.createObjectURL(post.file);
      img.src=save.href=src;
      img.hidden=save.hidden=false;
      steps.textContent='Save the image, then attach it to your LinkedIn post. If the text is missing, paste the copied post.';
      dialog.addEventListener('close',()=>URL.revokeObjectURL(src),{once:true});
    }else{
      steps.textContent='The image could not be created. You can still copy the post or download the PDF.';
    }
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(post.text);
        copy.textContent='Copied!';
      }catch{
        const selection=window.getSelection();
        selection.selectAllChildren(caption);
        copy.textContent='Text selected';
        steps.textContent='Use your device’s Copy command, then paste the post on LinkedIn.';
      }
    };
  }
  trigger.addEventListener('click',async()=>{
    const post=current;
    if(!post)return;
    const payload={files:[post.file],text:post.text};
    try{
      if(post.file && navigator.share && navigator.canShare?.(payload)){
        await navigator.share(payload);
        return;
      }
    }catch(error){
      if(error.name==='AbortError')return;
    }
    if(current===post)handoff(post);
  });
  return function prepare(paper,complete){
    const caption=complete?'I completed all nine levels of OpenCodeX and submitted an open source contribution on GitHub!':
      'I’m learning Git and GitHub with OpenCodeX. I’ve earned '+paper.querySelectorAll('.earned li > div').length+' of 9 badges!';
    const post={text:caption+'\n\n'+link,file:null};
    current=post;
    trigger.disabled=true;
    certificateArt.image(paper).then(file=>{post.file=file}).catch(()=>{}).finally(()=>{
      if(current===post)trigger.disabled=false;
    });
  };
})();

export { prepareCertificateShare };
