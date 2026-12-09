(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const filters={original:'none',soft:'saturate(.86) brightness(1.05) contrast(.96)',film:'sepia(.2) saturate(.86) contrast(1.06)',bw:'grayscale(1) contrast(1.04)'};
 window.photoLookFilter=source=>filters[source?.closest('[data-look]')?.dataset.look]||'none';
 const ribbon=document.createElement('div');ribbon.className='birthday-ribbon';ribbon.textContent='Happy nineteenth, Namrata!';ribbon.setAttribute('aria-hidden','true');document.getElementById('party').append(ribbon);
 const strip=document.createElement('p');strip.className='video-ribbon';strip.textContent='A few moments in motion';document.getElementById('videos').prepend(strip);
 document.querySelectorAll('.memory-section,#flipbook,#surprisePhotos').forEach((section,offset)=>{
  section.dataset.look='original';
  const looks=['original','soft','film','bw'];let index=0,visible=false,last=performance.now();
  new IntersectionObserver(entries=>{
   visible=entries[0].isIntersecting;last=performance.now();
  },{threshold:.08}).observe(section);
  setInterval(()=>{
   const now=performance.now();
   if(!visible||document.hidden||reduce.matches||document.getElementById('universe').hidden||document.querySelector('dialog[open]')){last=now;return}
   if(now-last<6500+offset*250)return;
   last=now;index=(index+1)%looks.length;section.dataset.look=looks[index];
  },500);
  reduce.addEventListener('change',()=>{index=0;section.dataset.look='original';last=performance.now()});
 });
 const cat='<g class="pet-legs" fill="#cf8c57" stroke="#6e5145" stroke-width="2.5"><rect class="pet-leg" x="46" y="58" width="10" height="22" rx="5"/><rect class="pet-leg" x="79" y="58" width="10" height="22" rx="5"/><rect class="pet-leg" x="56" y="60" width="10" height="22" rx="5"/><rect class="pet-leg" x="89" y="57" width="10" height="23" rx="5"/></g><g class="pet-body" stroke="#6e5145" stroke-width="2.5" stroke-linejoin="round"><path d="M40 52C6 64 4 23 21 24C32 23 32 37 21 39" fill="none" stroke="#d8955c" stroke-width="10" stroke-linecap="round"/><ellipse cx="69" cy="51" rx="33" ry="22" fill="#e8ab74"/><circle cx="104" cy="36" r="21" fill="#e8ab74"/><path d="M87 23L89 7L102 16M108 16L122 8L124 29" fill="#e8ab74"/><path d="M93 12L95 22M118 13L117 22" stroke="#eab0b0" stroke-width="4"/><path d="M98 33h2M114 33h2M103 45q5 5 10 0" fill="none" stroke-linecap="round"/><path d="M105 38h7l-3 4z" fill="#b85e66"/><path d="M74 32l-2 9M62 31l-2 8" stroke="#cf8c57" stroke-width="5"/></g>';
 const bunny='<g class="pet-legs" fill="#e6d1cf" stroke="#8a7278" stroke-width="2.5"><ellipse class="pet-leg" cx="49" cy="72" rx="12" ry="7"/><ellipse class="pet-leg" cx="85" cy="73" rx="13" ry="7"/></g><g class="pet-body" fill="#fff4e9" stroke="#8a7278" stroke-width="2.5"><circle cx="31" cy="55" r="12"/><ellipse cx="66" cy="54" rx="31" ry="23"/><path d="M91 27C68-9 84-15 101 24M104 23C100-13 121-13 117 29" stroke-linejoin="round"/><circle cx="103" cy="39" r="21"/><path d="M95 20l-9-17M110 20l3-18" fill="none" stroke="#ecb8c4" stroke-width="5" stroke-linecap="round"/><path d="M107 36h2M118 40l5 2-5 2M107 48q5 5 10 1" fill="none" stroke-linecap="round"/><ellipse cx="96" cy="46" rx="5" ry="3" fill="#efbcc7" stroke="none"/></g>';
 const duck='<g class="pet-legs" fill="none" stroke="#bf804b" stroke-width="4" stroke-linecap="round"><path class="pet-leg" d="M55 68v12h12"/><path class="pet-leg" d="M81 66v13h12"/></g><g class="pet-body" stroke="#aa8046" stroke-width="2.5" stroke-linejoin="round"><ellipse cx="66" cy="50" rx="31" ry="23" fill="#f4da84"/><path d="M38 49L23 37L32 57" fill="#f4da84"/><circle cx="101" cy="30" r="20" fill="#f4da84"/><path d="M118 30l16 5-17 7" fill="#e6a25c"/><path d="M105 27h2" stroke="#62564d" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="50" rx="18" ry="12" fill="#e7c668"/><path d="M90 13q6-11 11-4" fill="none" stroke-linecap="round"/></g>';
 const pets=[cat,bunny,duck,cat];
 document.querySelectorAll('.memory-section').forEach((section,index)=>{
  const lane=document.createElement('div');lane.className='pet-lane';lane.setAttribute('aria-hidden','true');
  const pet=document.createElement('div');pet.className='walking-pet';pet.innerHTML='<svg viewBox="0 -8 140 100" xmlns="http://www.w3.org/2000/svg">'+pets[index%pets.length]+'</svg>';lane.append(pet);
  section.querySelector('.row-navigation').after(lane);
  let walk,visible=false;
  const build=()=>{
   walk?.cancel();if(reduce.matches)return;
   const end=Math.max(0,lane.clientWidth-pet.clientWidth);
   walk=pet.animate([{transform:'translateX(0) scaleX(1)',offset:0},{transform:'translateX('+end+'px) scaleX(1)',offset:.49},{transform:'translateX('+end+'px) scaleX(-1)',offset:.5},{transform:'translateX(0) scaleX(-1)',offset:.99},{transform:'translateX(0) scaleX(1)',offset:1}],{duration:24000+index*1500,iterations:Infinity,easing:'linear'});
   if(!visible)walk.pause();
  };
  new ResizeObserver(build).observe(lane);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;lane.classList.toggle('pet-visible',visible);if(walk)visible?walk.play():walk.pause()},{threshold:.1}).observe(lane);
  reduce.addEventListener('change',build);
 });
})();
