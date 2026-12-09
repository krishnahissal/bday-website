(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const labels={her:'Just Namrata',together:'The two of us',friends:'Our people',moments:'The little things'};
 document.querySelectorAll('.simple-gallery,.simple-videos').forEach((row,i)=>{
  const videos=row.classList.contains('simple-videos'),count=row.children.length;
  const label=videos?'Videos':labels[row.dataset.group];
  row.id='categoryRow'+i;row.tabIndex=0;row.setAttribute('role','region');
  row.setAttribute('aria-label',label+'. '+count+(videos?' videos':' photos')+'. Scroll horizontally to browse.');
  const navigation=document.createElement('div');navigation.className='row-navigation';
  const info=document.createElement('span');info.className='row-description';
  const position=document.createElement('span');position.className='row-number';
  const hint=document.createElement('span');hint.className='row-hint';hint.textContent='Swipe or drag to browse';
  info.append(position,hint);
  const arrows=document.createElement('div');arrows.className='row-arrows';
  const previous=document.createElement('button'),next=document.createElement('button');
  previous.type=next.type='button';previous.textContent='‹';next.textContent='›';
  previous.setAttribute('aria-label','Scroll '+label+' left');next.setAttribute('aria-label','Scroll '+label+' right');
  previous.setAttribute('aria-controls',row.id);next.setAttribute('aria-controls',row.id);
  const scroll=direction=>row.scrollBy({left:direction*row.clientWidth*.8,behavior:reduce.matches?'instant':'smooth'});
  previous.onclick=()=>scroll(-1);next.onclick=()=>scroll(1);
  arrows.append(previous,next);navigation.append(info,arrows);row.after(navigation);
  if(!videos){
   let paused=false,visible=false,animation=0,last=0,carry=0;
   const toggle=document.createElement('button');toggle.type='button';toggle.className='auto-scroll-toggle';arrows.prepend(toggle);
   const sync=()=>{
    const playing=!paused&&!reduce.matches;
    toggle.textContent=playing?'Pause':'Play';
    toggle.setAttribute('aria-pressed',String(playing));
    toggle.setAttribute('aria-label',(playing?'Pause':'Resume')+' '+label);
    hint.textContent='Continuous · left to right';
   };
   function request(){if(!animation)animation=requestAnimationFrame(tick)}
   function tick(time){
    animation=0;
    if(paused||reduce.matches||!visible||document.hidden||document.getElementById('universe').hidden){last=0;return}
    row.style.scrollSnapType='none';
    const elapsed=last?Math.min(time-last,50):0;last=time;
    const gap=parseFloat(getComputedStyle(row).columnGap)||0;
    if(row.scrollLeft<2&&row.scrollWidth>row.clientWidth+1){
     const tail=row.lastElementChild,width=tail.getBoundingClientRect().width+gap;
     const left=row.scrollLeft;row.prepend(tail);row.scrollLeft=left+width;
    }
    carry+=elapsed*.096;const pixels=Math.floor(carry);carry-=pixels;
    if(pixels)row.scrollLeft-=pixels;
    request();
   }
   toggle.onclick=()=>{if(reduce.matches)return;paused=!paused;last=0;sync();request()};
   new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;request()},{threshold:.05}).observe(row);
   new MutationObserver(()=>{last=0;request()}).observe(document.getElementById('universe'),{attributes:true,attributeFilter:['hidden']});
   document.addEventListener('visibilitychange',()=>{last=0;request()});
   reduce.addEventListener('change',()=>{last=0;sync();request()});sync();
  }
  let scheduled=0;
  function update(){
   scheduled=0;previous.disabled=row.scrollLeft<3;next.disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-3;
   if(!videos){position.textContent=count+' photos · endless reel';return}
   const r=row.getBoundingClientRect(),visible=[...row.children].map((card,index)=>({r:card.getBoundingClientRect(),index:index+1})).filter(card=>card.r.right>r.left+8&&card.r.left<r.right-8);
   position.textContent=visible.length?visible[0].index+(visible.length>1?'–'+visible.at(-1).index:'')+' of '+count+' '+(videos?'videos':'photos'):count+' '+(videos?'videos':'photos');
  }
  function schedule(){if(!scheduled)scheduled=requestAnimationFrame(update)}
  row.addEventListener('scroll',schedule,{passive:true});new ResizeObserver(schedule).observe(row);
  row.addEventListener('keydown',event=>{
   if(videos&&event.target.tagName==='VIDEO')return;
   if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();scroll(event.key==='ArrowRight'?1:-1)}
   if(event.key==='Home'&&event.target===row){event.preventDefault();row.scrollTo({left:0,behavior:'instant'})}
   if(event.key==='End'&&event.target===row){event.preventDefault();row.scrollTo({left:row.scrollWidth,behavior:'instant'})}
  });
  let drag=null,dragged=false;
  row.querySelectorAll('img').forEach(img=>img.draggable=false);
  row.addEventListener('pointerdown',event=>{
   if(event.pointerType!=='mouse'||event.button!==0||event.target.closest('video'))return;
   drag={x:event.clientX,start:row.scrollLeft,id:event.pointerId};dragged=false;
  });
  row.addEventListener('pointermove',event=>{
   if(!drag||drag.id!==event.pointerId)return;
   const distance=event.clientX-drag.x;
   if(Math.abs(distance)>6){dragged=true;row.setPointerCapture(event.pointerId);row.style.scrollSnapType='none'}
   if(dragged)row.scrollLeft=drag.start-distance;
  });
  const stop=()=>{drag=null;row.style.scrollSnapType=''};
  row.addEventListener('pointerup',stop);row.addEventListener('pointercancel',stop);row.addEventListener('lostpointercapture',stop);
  row.addEventListener('pointerleave',event=>{if(drag&&!row.hasPointerCapture(event.pointerId))stop()});
  row.addEventListener('click',event=>{if(dragged){event.preventDefault();event.stopImmediatePropagation();dragged=false}},true);
  schedule();
 });
})();
