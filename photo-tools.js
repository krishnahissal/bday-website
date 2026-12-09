(() => {
 const crops={
  'WhatsApp Image 2026-12-09 at 20.08.39 (1).jpeg':{top:328,height:964},
  'WhatsApp Image 2026-12-09 at 20.08.39 (2).jpeg':{top:308,height:964},
  'WhatsApp Image 2026-12-09 at 20.08.39 (3).jpeg':{top:200,height:962},
  'WhatsApp Image 2026-12-09 at 20.08.39.jpeg':{top:230,height:1066},
  'WhatsApp Image 2026-12-09 at 20.08.42.jpeg':{top:274,height:484}
 };
 window.fitScreenshot=(image,photo)=>{
  const name=photo.src.slice(7),crop=crops[name];
  if(!crop)return;
  const wrap=document.createElement('span');wrap.className='cropped-photo';
  image.replaceWith(wrap);wrap.append(image);
  image.style.top=(-crop.top/crop.height*100)+'%';
  image.style.height=(1600/crop.height*100)+'%';
  const parent=wrap.parentElement;
  const card=parent.closest('.simple-photo');
  if(card){card.dataset.cropped='true';card.style.setProperty('--photo-ratio',722/crop.height)}
  const fit=()=>{
   const style=getComputedStyle(parent),ratio=722/crop.height;
   const availableWidth=parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
   const availableHeight=parent.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
   const width=Math.max(0,Math.min(availableWidth,availableHeight*ratio));
   wrap.style.width=width+'px';wrap.style.height=(width/ratio)+'px';
  };
  const resize=new ResizeObserver(fit);resize.observe(parent);fit();
  return ()=>resize.disconnect();
 };
})();
