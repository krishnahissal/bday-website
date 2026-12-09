(() => {
 'use strict';
 // Edit these captions by filename; unlisted photos keep their original date labels.
 const photoCaptions={
  'IMG_20260226_124505315.jpg':'Uni gave me a best friend.',
  'IMG_20260730_141113228.jpg':'Putting up with my nonsense since uni.',
  'IMG_20260915_141646085.jpg':'Nineteen. Still very Namrata.',
  'IMG_20260625_143857516.jpg':'Birthday bestie, this one’s for you.',
  'IMG_20260224_125103122.jpg':'Our people. Our kind of chaos.',
  'IMG_20260307_124133101.jpg':'The little things deserve a place here too.'
 };
 const $=id=>document.getElementById(id),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const groups={her:[],together:[],friends:[],moments:[]};
 const names={her:'Namrata',together:'Together',friends:'With friends',moments:'Little moments'};
 MEDIA.photos.forEach((name,i)=>{
  const group=(i>=22&&i<=27)||(i>=68&&i<=70)?'together':(i>=56&&i<=59)||(i>=67&&i<=72)||i>=77?'her':i<22||(i>=28&&i<=42)||(i>=73&&i<=76)?'friends':'moments';
  const match=name.match(/IMG_(\d{4})(\d{2})(\d{2})/);
  const date=match?new Date(+match[1],+match[2]-1,+match[3]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'From the archive';
  groups[group].push({src:'photos/'+name,preview:'previews/'+name+'.webp',label:names[group]+' · '+date,caption:photoCaptions[name]||''});
 });
 let active=[],index=0,trigger,frame=0;
 const moving=new Set();
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  const img=e.target.querySelector('img');
  if(e.isIntersecting){
   moving.add(e.target);
  }else{moving.delete(e.target);img.float?.pause()}
 }),{rootMargin:'50px'});
 for(const [group,items] of Object.entries(groups)){
  const gallery=document.querySelector('[data-group="'+group+'"]');
  items.forEach((photo,i)=>{
   const button=document.createElement('button');button.className='simple-photo';button.type='button';
   button.setAttribute('aria-label','Open '+photo.label);button.dataset.direction=i%2?'1':'-1';
   const dimensions=MEDIA.sizes?.[photo.src.slice(7)];
   if(dimensions)button.style.setProperty('--photo-ratio',dimensions[0]/dimensions[1]);
   const wrap=document.createElement('span');wrap.className='image-wrap';
   const image=new Image();image.src=photo.preview;image.alt=photo.label;image.loading='lazy';image.decoding='async';
   const loaded=()=>{
    image.classList.add('loaded');button.classList.toggle('landscape',image.naturalWidth>image.naturalHeight*1.2||photo.src.endsWith('20.08.42.jpeg'));
    if(!button.dataset.cropped)button.style.setProperty('--photo-ratio',image.naturalWidth/image.naturalHeight);
   };
   image.onload=loaded;if(image.complete&&image.naturalWidth)loaded();
   image.onerror=()=>{if(!image.dataset.fallback){image.dataset.fallback='1';image.src=photo.src}else button.remove()};
   const caption=document.createElement('span');caption.className='photo-date';caption.textContent=photo.label;
   if(photo.caption){const note=document.createElement('span');note.className='friend-photo-caption';note.textContent=photo.caption;caption.prepend(note)}
   wrap.append(image);button.append(wrap,caption);gallery.append(button);observer.observe(button);
   fitScreenshot(image,photo);
   button.onclick=()=>{active=items;index=i;trigger=button;show();$('photoViewer').showModal()};
  });
 }
 let releaseCrop;
 function show(){
  releaseCrop?.();const photo=active[index],image=$('viewerImage'),parent=$('viewerFrame');
  parent.replaceChildren(image);image.removeAttribute('style');
  image.src=photo.src;image.alt=photo.label;$('viewerCaption').textContent=photo.caption?photo.caption+' · '+photo.label:photo.label;
  image.style.filter=window.photoLookFilter?.(trigger)||'none';
  releaseCrop=fitScreenshot(image,photo);
 }
 window.memoryItems=Object.values(groups).flat();
 window.openMemory=(items,i,source)=>{active=items;index=i;trigger=source;show();$('photoViewer').showModal()};
 function advance(direction){index=(index+direction+active.length)%active.length;show()}
 $('viewerPrev').onclick=()=>advance(-1);$('viewerNext').onclick=()=>advance(1);$('viewerClose').onclick=()=>$('photoViewer').close();
 $('photoViewer').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')advance(-1);if(e.key==='ArrowRight')advance(1)});
 $('photoViewer').addEventListener('close',()=>trigger?.focus({preventScroll:true}));
 $('photoViewer').addEventListener('click',e=>{if(e.target===$('photoViewer'))$('photoViewer').close()});
 let startX;
 $('viewerImage').addEventListener('touchstart',e=>startX=e.changedTouches[0].clientX,{passive:true});
 $('viewerImage').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45)advance(dx<0?1:-1)},{passive:true});
 MEDIA.videos.forEach((name,i)=>{
  const figure=document.createElement('figure'),video=document.createElement('video'),caption=document.createElement('figcaption');
  video.src='videos/'+name;video.controls=true;video.playsInline=true;video.preload='none';video.poster='previews/'+MEDIA.photos[(i*8)%MEDIA.photos.length]+'.webp';
  video.setAttribute('aria-label','Video memory '+(i+1));caption.textContent='Memory '+String(i+1).padStart(2,'0');
  video.addEventListener('play',()=>document.querySelectorAll('.simple-videos video').forEach(other=>{if(other!==video)other.pause()}));
  figure.append(video,caption);document.querySelector('.simple-videos').append(figure);
 });
 window.launchUniverse=()=>{$('party').hidden=true;$('universe').hidden=false;window.scrollTo(0,0);request()};
 $('returnCake').onclick=()=>{
  document.querySelectorAll('.simple-videos video').forEach(v=>v.pause());
  $('universe').hidden=true;$('party').hidden=false;window.returnToCake();window.scrollTo(0,0);
 };
 $('restartMemories').onclick=()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
 function request(){if(!frame)frame=requestAnimationFrame(update)}
 function update(){
  frame=0;if($('universe').hidden)return;
  moving.forEach(card=>{
   const rect=card.getBoundingClientRect(),progress=Math.max(-1,Math.min(1,(rect.top+rect.height/2-innerHeight/2)/innerHeight));
   const img=card.querySelector('img');
   img.style.translate='none';
   if(reduced.matches)img.float?.cancel();
  });
 }
 window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);reduced.addEventListener('change',request);
})();
