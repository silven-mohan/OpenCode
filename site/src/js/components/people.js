import { apiRoot } from '../services/github.js';

(()=>{
  const list=document.querySelector('.people ul');
  const details=list.parentElement;
  const heart=document.querySelector('.heart');
  const count=document.querySelector('#person-count');
  const tip=document.createElement('span');
  tip.className='handle';
  tip.hidden=true;
  document.body.append(tip);
  const small=matchMedia('(max-width:680px)');
  const palette=['#5b459f','#a13d60','#135e91','#386a3e','#814021','#10706a'];
  function hideError(e){if(e.target.matches?.('.portrait img'))e.target.hidden=true}
  document.addEventListener('error',hideError,true);
  document.querySelectorAll('.portrait img').forEach(img=>{if(img.complete&&!img.naturalWidth)img.hidden=true});

  // Each GitHub user gets one slot. The remaining circles are decorative.
  const initialOrder=new Map([...list.querySelectorAll("img")].map((img,i)=>[Number(img.src.match(/\/u\/(\d+)/)[1]),i]));
  function render(){
    const people=[...list.querySelectorAll('a')];
    count.textContent=people.length;
    const compact=small.matches&&people.length<=100;
    const rows=compact?
      [[3,4],[5,2],[6,1],13,13,12,11,9,7,5,3,1]:
      [[5,8],[8,5],[10,3],[11,1],25,25,25,24,24,22,21,20,19,17,15,13,12,10,8,6,3,1];
    const total=rows.reduce((sum,r)=>sum+(Array.isArray(r)?2*r[0]:r),0);
    const scale=Math.ceil(Math.sqrt(people.length/total))||1;
    const cols=Math.max(...rows.filter(Number.isInteger))*scale;
    heart.style.setProperty('--cols',cols);
    const slots=[];
    const body=document.createDocumentFragment();
    for(const shape of rows){
      const [side,gap]=Array.isArray(shape)?shape:[shape,0];
      const width=(gap?side*2+gap:side)*scale;
      for(let j=0;j<scale;j++){
        const row=document.createElement('div');
        row.className='heart-row';
        for(let i=0;i<width;i++){
          const circle=document.createElement('i');
          circle.setAttribute('aria-hidden','true');
          row.append(circle);
          if(gap&&i>=side*scale&&i<(side+gap)*scale)continue;
          circle.className='vacant';
          slots.push(circle);
        }
        body.append(row);
      }
    }
    // A stable spread keeps the first few contributors visible throughout
    // the heart and leaves room to grow without moving existing portraits.
    const order=[.04,.093,.235,.363,.47,.575,.708,.82,.945].map(f=>Math.floor(f*slots.length));
    const available=slots.map((_,i)=>i).filter(i=>!order.includes(i));
    let seed=71;
    while(available.length){
      seed=seed*16807%2147483647;
      order.push(available.splice(Math.floor(seed/2147483647*available.length),1)[0]);
    }
    people.forEach((profile,i)=>{
      const a=profile.cloneNode(true);
      const name=a.lastElementChild.textContent;
      a.lastElementChild.remove();
      a.dataset.name=name;
      a.setAttribute('aria-label',name);
      a.firstElementChild.style.background=palette[i%palette.length];
      slots[order[i]].replaceWith(a);
    });
    heart.replaceChildren(body);
    heart.hidden=false;
    tip.hidden=true;
  }
  function show(e){
    const a=e.target.closest('a');
    if(!a)return;
    const r=a.getBoundingClientRect();
    tip.textContent=a.dataset.name;
    tip.hidden=false;
    const x=Math.max(6,Math.min(innerWidth-tip.offsetWidth-12,r.left+(r.width-tip.offsetWidth)/2));
    tip.style.left=x+'px';
    tip.style.top=(r.top>tip.offsetHeight+10?r.top-tip.offsetHeight-7:r.bottom+7)+'px';
  }
  for(const type of ['pointerover','focusin'])heart.addEventListener(type,show);
  const hide=()=>tip.hidden=true;
  for(const type of ['pointerout','focusout'])heart.addEventListener(type,hide);
  window.addEventListener('scroll',hide,{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  small.addEventListener('change',render);
  render();
  details.open=false;

  async function refresh(){
    const records=new Map();
    for(let page=1;page<=5;page++){
      const response=await fetch(apiRoot+'/contributors?per_page=100&page='+page,{credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)return;
      const batch=await response.json();
      if(!Array.isArray(batch))return;
      for(const p of batch){
        if(p.type==='User'&&/^[a-zA-Z0-9-]+$/.test(p.login)&&Number.isSafeInteger(p.id))records.set(p.id,p.login);
      }
      if(batch.length<100)break;
    }
    if(!records.size)return;
    const active=document.activeElement?.href;
    const ordered=[...records].sort(([a],[b])=>(initialOrder.get(a)??Infinity)-(initialOrder.get(b)??Infinity));
    const people=document.createDocumentFragment();
    for(const [id,login] of ordered){
      const li=list.firstElementChild.cloneNode(true),a=li.querySelector('a');
      a.href='https://github.com/'+login;
      a.lastElementChild.textContent='@'+login;
      li.querySelector('b').textContent=login[0].toUpperCase();
      const img=li.querySelector('img');
      img.hidden=false;
      img.src='https://avatars.githubusercontent.com/u/'+id+'?s=144';
      people.append(li);
    }
    const focused=heart.contains(document.activeElement)?heart:list.contains(document.activeElement)?list:null;
    list.replaceChildren(people);
    render();
    if(focused)[...focused.querySelectorAll('a')].find(a=>a.href===active)?.focus({preventScroll:true});
  }
  let lastSync=0;
  function sync(){
    if(document.hidden||Date.now()-lastSync<60000)return;
    lastSync=Date.now();
    heart.setAttribute('aria-busy','true');
    refresh().catch(()=>{}).finally(()=>heart.removeAttribute('aria-busy'));
  }
  sync();
  document.addEventListener('visibilitychange',sync);
  setInterval(sync,300000);
})();
