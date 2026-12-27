// A landscape PDF and PNG, created on the learner's device. The badge artwork is
// embedded from the live certificate so earned and preview badges stay in sync.
const certificateArt=(()=>{
  const width=2400,height=1580;
  async function artwork(svg){
    const copy=svg.cloneNode(true);
    copy.querySelector('.reflection')?.remove();
    copy.setAttribute('width','200');
    copy.setAttribute('height','210');
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
    await image.decode();
    return image;
  }
  function pdf(jpeg,links){
    const encode=s=>new TextEncoder().encode(s);
    const bytes=Uint8Array.from(atob(jpeg.split(',')[1]),v=>v.charCodeAt(0));
    const chunks=[],offsets=[0];
    let length=0;
    function append(s){
      const data=typeof s==='string'?encode(s):s;
      chunks.push(data);
      length+=data.length;
    }
    function start(){offsets.push(length);append((offsets.length-1)+' 0 obj\n')}
    function object(body){start();append(body+'\nendobj\n')}
    append('%PDF-1.4\n%âãÏÓ\n');
    object('<< /Type /Catalog /Pages 2 0 R >>');
    object('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    const a=links.map((_,i)=>(6+i)+' 0 R').join(' ');
    object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 840 553] /Resources << /XObject << /Art 4 0 R >> >> /Contents 5 0 R /Annots ['+a+'] >>');
    start();
    append('<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n');
    append(bytes);
    append('\nendstream\nendobj\n');
    const paint='q 840 0 0 553 0 0 cm /Art Do Q\n';
    object('<< /Length '+paint.length+' >>\nstream\n'+paint+'endstream');
    for(const [x,span,href] of links){
      const uri=Array.from(encode(href),v=>v.toString(16).padStart(2,'0')).join('');
      object('<< /Type /Annot /Subtype /Link /Rect ['+Math.round((x-span/2)*.35)+' 40 '+Math.round((x+span/2)*.35)+' 64] /Border [0 0 0] /A << /S /URI /URI <'+uri+'> >> >>');
    }
    const table=length;
    append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(const at of offsets.slice(1)) append(String(at).padStart(10,'0')+' 00000 n \n');
    append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+table+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  async function draw(paper){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d');
    const ink='#0c2656',blue='#124fc2',gold='#976822';
    const text=q=>paper.querySelector(q).textContent;
    const medals=[...paper.querySelectorAll('li')];
    const labels=medals.map(item=>[item.querySelector('span').textContent,!!item.querySelector('a')]);
    const footer=[...paper.querySelector('.cert-footer').children].filter(x=>!x.hidden).map(e=>[e.textContent,e.href]);
    const title=text('h1'),name=text('h2'),milestone=text('.milestone');
    const [mark,...emblems]=await Promise.all([paper.querySelector('.cert-brand img').decode().then(()=>paper.querySelector('.cert-brand img')),...medals.map(item=>artwork(item.querySelector('svg'))),document.fonts.ready]);
    c.fillStyle='#fff';c.fillRect(0,0,width,height);
    for(const [color,line,pad] of [[ink,25,13],['#bd954b',3,53]]){
      c.strokeStyle=color;c.lineWidth=line;c.strokeRect(pad,pad,width-pad*2,height-pad*2);
    }
    for(let i=0;i<2;i++){
      c.save();
      if(i){c.translate(width,height);c.rotate(Math.PI)}
      c.strokeStyle='#d7e8fc';c.lineWidth=1.8;
      c.beginPath();c.rect(55,55,465,430);c.clip();
      for(let r=100;r<=455;r+=16){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
      c.fillStyle=ink;c.beginPath();c.moveTo(54,54);c.lineTo(181,54);c.lineTo(54,181);c.fill();
      c.restore();
    }
    function print(s,y,size,color=ink,x=1200,max=2030,font='bold SIZEpx DM, sans-serif'){
      c.font=font.replace('SIZE',size);c.fillStyle=color;c.textAlign='center';
      c.fillText(s,x,y,max);
      return Math.min(c.measureText(s).width,max);
    }
    c.drawImage(mark,1001,127,79,58);print('OpenCodeX',175,53,ink,1251);
    print(title,370,120,ink,1200,2010,'SIZEpx Georgia,serif');
    print('P R E S E N T E D   T O',494,29,gold);
    c.fillStyle=gold;c.fillRect(740,484,205,2);c.fillRect(1455,484,205,2);
    c.font='bold 108px DM,sans-serif';
    if(c.measureText(name).width>2450){
      const words=Array.from(name),mid=Math.floor(words.length/2);
      const split=words.map((v,i)=>v===' '?i:0).filter(i=>i>mid*.55&&i<mid*1.45).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]||mid;
      print(words.slice(0,split).join('').trim(),600,76,blue);
      print(words.slice(split).join('').trim(),690,76,blue);
    }else print(name,650,108,blue);
    const lines=milestone.replace(' a tested','\na tested').split('\n');
    lines.forEach((s,i)=>print(s,785+i*58,42,'#35496a',1200,1960,'SIZEpx DM,sans-serif'));
    labels.forEach(([label,locked],i)=>{
      const x=236+i*241;
      c.save();
      if(locked){c.globalAlpha=.32;c.filter='grayscale(1)'}
      c.drawImage(emblems[i],x-84,967,168,176);c.restore();
      const words=label.split(' ');
      const line2=words.length>1?words.pop():'';
      print(words.join(' '),1208,31,ink,x,227);
      if(line2)print(line2,1249,31,ink,x,227);
    });
    c.fillStyle='#becde1';c.fillRect(195,1340,2010,2);
    const links=[];
    footer.forEach(([s,href],i)=>{
      const step=2110/footer.length,x=145+step*(i+.5);
      const span=print(s,1450,33,href?blue:ink,x,step-45);
      if(href)links.push([x,span,href]);
    });
    return {canvas,links};
  }
  return {
    async pdf(paper){
      const {canvas,links}=await draw(paper);
      return pdf(canvas.toDataURL('image/jpeg',.96),links);
    },
    async image(paper){
      const {canvas}=await draw(paper);
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(
        data=>data ? resolve(data) : reject(new Error('PNG unavailable')),'image/png'));
      return new File([blob],'OpenCodeX-Certificate.png',{type:blob.type});
    }
  };
})();

export { certificateArt };
