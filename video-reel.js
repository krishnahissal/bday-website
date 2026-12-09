(() => {
 'use strict';
 const section=document.getElementById('videos'),reel=section.querySelector('.simple-videos');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 section.querySelector('h2').textContent='The Namrata channel.';
 section.querySelector(':scope > p:not(.video-ribbon)').textContent='Good days. Great company. All on repeat.';
 reel.querySelectorAll('video').forEach(v=>v.pause());
 reel.replaceChildren();reel.nextElementSibling?.classList.contains('row-navigation')&&reel.nextElementSibling.remove();
 reel.classList.add('auto-video-reel');reel.removeAttribute('tabindex');
 reel.setAttribute('aria-label','Birthday video memories, playing automatically');reel.setAttribute('aria-roledescription','video slideshow');
 const television=document.createElement('div');television.className='memory-television';
 reel.before(television);television.append(reel);
 const panel=document.createElement('div');panel.className='television-panel';panel.setAttribute('aria-hidden','true');
 panel.innerHTML='<span class="television-brand">NAMRATA<br>TV / 19</span><span class="television-dial"></span><span class="television-dial small"></span><span class="television-speaker"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="television-live"><i></i> ON AIR</span>';
 television.append(panel);
 const caption=document.createElement('p');caption.className='television-caption';caption.textContent='NOW SHOWING · OUR FAVOURITE MEMORIES';television.after(caption);
 let current=0,front=0,visible=false,timer=null,busy=false;
 const faces=[0,1].map(i=>{
  const face=document.createElement('div');face.className='video-reel-face';face.hidden=i===1;
  const video=document.createElement('video');video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.controls=false;video.preload='auto';
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('disablepictureinpicture','');video.tabIndex=-1;
  video.setAttribute('aria-label','A video from Namrata’s memories');face.append(video);reel.append(face);return {face,video};
 });
 function prepare(slot,index){
  const video=faces[slot].video;video.pause();video.src='videos/'+MEDIA.videos[index];
  video.poster='previews/'+MEDIA.photos[(index*8)%MEDIA.photos.length]+'.webp';
  video.dataset.clip=String(index);video.load();
 }
 prepare(0,0);prepare(1,1%MEDIA.videos.length);
 function play(){if(visible&&!document.hidden&&!document.getElementById('universe').hidden)faces[front].video.play().catch(()=>{})}
 async function flip(){
  if(busy||!visible||document.hidden)return;busy=true;
  const next=(current+1)%MEDIA.videos.length,back=1-front,out=faces[front],incoming=faces[back];
  incoming.face.hidden=false;incoming.video.currentTime=0;incoming.video.play().catch(()=>{});
  try{
   if(!reduce.matches){
    await Promise.all([
     out.face.animate([{transform:'rotateY(0deg)',opacity:1},{transform:'rotateY(-90deg)',opacity:0}],{duration:180,easing:'ease-in-out',fill:'forwards'}).finished,
     incoming.face.animate([{transform:'rotateY(90deg)',opacity:0},{transform:'rotateY(0deg)',opacity:1}],{duration:360,delay:140,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'}).finished
    ]);
   }
   out.video.pause();out.face.hidden=true;
   out.face.getAnimations().forEach(a=>a.cancel());incoming.face.getAnimations().forEach(a=>a.cancel());
   front=back;current=next;reel.dataset.current=String(current);
   prepare(1-front,(current+1)%MEDIA.videos.length);
   if(!visible||document.hidden)faces[front].video.pause();
  }finally{busy=false}
 }
 function sync(){
  clearInterval(timer);timer=null;
  if(visible&&!document.hidden&&!document.getElementById('universe').hidden){play();timer=setInterval(flip,3000)}
  else faces.forEach(item=>item.video.pause());
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.25}).observe(reel);
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.getElementById('universe'),{attributes:true,attributeFilter:['hidden']});
 reel.dataset.current='0';
})();
