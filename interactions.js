(() => {
 'use strict';
 const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const all=window.memoryItems;
 const selected=[71,77,68,32,56,78,29,70,60,79,80,81].map(i=>all.find(p=>p.src==='photos/'+MEDIA.photos[i])).filter(Boolean).filter(photo=>{
  if(photo.src.endsWith('20.08.42.jpeg'))return false;
  const dimensions=MEDIA.sizes?.[photo.src.slice(7)];
  return !dimensions||dimensions[1]>=dimensions[0];
 });
 window.reelsStarted=false;
 window.cameraBusy=false;
 let shot=0,busy=false,releaseCrop;
 $('cameraShutter').onclick=async()=>{
  if(busy)return;busy=true;window.cameraBusy=true;
  const button=$('cameraShutter');button.disabled=true;
  try{
   $('cameraStatus').textContent='Say cheese…';
   if(!reduce.matches)await document.querySelector('.shutter-leaf').animate([
    {transform:'scale(.03)',opacity:0},{transform:'scale(1)',opacity:1,offset:.5},{transform:'scale(.03)',opacity:0}
   ],{duration:440,easing:'ease-in-out'}).finished;
   window.reelsStarted=true;window.dispatchEvent(new Event('camera-ready'));
   window.partySound?.('gift');
   releaseCrop?.();const item=selected[shot%selected.length],print=document.createElement('button');
   print.className='printed-photo';print.type='button';print.setAttribute('aria-label','Open '+item.label);
   const image=new Image();image.src=item.preview;image.alt=item.label;image.decoding='async';print.append(image);
   print.style.transform=reduce.matches?'none':'translateY(-102%)';
   $('cameraPrint').replaceChildren(print);releaseCrop=fitScreenshot(image,item);
   print.onclick=()=>openMemory([item],0,print);
   $('cameraStatus').textContent='Printing your memory…';
   await image.decode().catch(()=>{});
   document.querySelector('.memory-printer').classList.add('is-printing');
   if(!reduce.matches)await print.animate([
    {transform:'translateY(-102%)'},{transform:'translateY(-25%)',offset:.7},{transform:'translateY(0)'}
   ],{duration:2100,easing:'linear'}).finished;
   print.style.transform='none';
   document.querySelector('.memory-printer').classList.remove('is-printing');
   shot++;$('cameraStatus').textContent='Memory '+String(shot).padStart(2,'0')+' · tap the camera for another.';
  }finally{busy=false;window.cameraBusy=false;button.disabled=false;document.querySelector('.memory-printer').classList.remove('is-printing')}
 };
 let popIndex=0,slots=new Map();
 const popItems=all.filter(p=>!p.src.includes('WhatsApp'));
 function pop(){
  const board=$('popBoard'),mobile=matchMedia('(max-width:650px)').matches,slot=popIndex%6;
  const positions=mobile?[[25,86],[75,86],[25,62],[75,62],[25,38],[75,38]]:[[19,82],[50,82],[81,82],[19,47],[50,47],[81,47]];
  const point=positions[slot],item=popItems[(popIndex*7)%popItems.length],card=document.createElement('button');
  card.type='button';card.className='pop-photo';card.style.left=point[0]+'%';card.style.top=point[1]+'%';card.setAttribute('aria-label','Open '+item.label);
  const img=new Image();img.src=item.preview;img.alt=item.label;img.decoding='async';card.append(img);
  card.onclick=e=>{e.stopPropagation();openMemory([item],0,card)};
  slots.get(slot)?.remove();slots.set(slot,card);board.append(card);
  if(!reduce.matches){
   const distance=board.clientHeight*point[1]/100+180,angle=(slot%2?1:-1)*2;
   const transform=(y,r)=>'translate(-50%,calc(-50% + '+y+'px)) rotate('+r+'deg)';
   const frames=[0,.2,.4,.6,.78].map(t=>({offset:t,opacity:Math.min(1,t*6+.1),transform:transform(-distance*(1-(t/.78)**2),angle*(1-t))}));
   frames.push({offset:.89,opacity:1,transform:transform(-16,angle)},{offset:1,opacity:1,transform:transform(0,0)});
   card.animate(frames,{duration:1000,easing:'linear'});
  }
  popIndex++;$('popStatus').textContent='Memory '+popIndex+' revealed.';
 }
 $('popMemory').onclick=pop;
 $('popBoard').addEventListener('click',e=>{if(e.target===$('popBoard'))pop()});
 $('resetPops').onclick=()=>{slots.forEach(card=>card.remove());slots.clear();popIndex=0;$('popStatus').textContent='Ready for a new memory.'};
 window.addEventListener('resize',()=>{
  const mobile=matchMedia('(max-width:650px)').matches;
  const positions=mobile?[[25,86],[75,86],[25,62],[75,62],[25,38],[75,38]]:[[19,82],[50,82],[81,82],[19,47],[50,47],[81,47]];
  slots.forEach((card,i)=>{card.style.left=positions[i][0]+'%';card.style.top=positions[i][1]+'%'});
 });
 const links=[...document.querySelectorAll('.memory-links a')];
 const navigation=document.querySelector('.memory-nav');
 new ResizeObserver(()=>{
  document.documentElement.style.setProperty('--nav-offset',(navigation.getBoundingClientRect().height+16)+'px');
 }).observe(navigation);
 const sections=links.map(a=>document.querySelector(a.hash));
 let frame=0;
 function mark(){frame=0;let current='';sections.forEach(s=>{const r=s.getBoundingClientRect();if(r.top<innerHeight*.4&&r.bottom>innerHeight*.4)current=s.id});links.forEach(a=>{if(a.hash==='#'+current)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
 window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(mark)},{passive:true});
})();
