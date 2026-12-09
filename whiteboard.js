(() => {
 const board=document.getElementById('popBoard'),envelope=document.createElement('div');
 envelope.className='whiteboard-envelope';board.replaceWith(envelope);envelope.append(board);
 const ribbon=document.createElement('span');ribbon.className='board-ribbon';ribbon.textContent='A board full of memories';ribbon.setAttribute('aria-hidden','true');envelope.prepend(ribbon);
 document.getElementById('popMemory').textContent='Tap the whiteboard';
 document.getElementById('popMemory').setAttribute('aria-label','Drop a photo onto the whiteboard');
 const colors=['#ec537d','#f4bd3e','#41ae9e','#617fe0','#a477cd'];
 for(let i=0;i<28;i++){
  const piece=document.createElement('i');piece.className='board-confetti';piece.setAttribute('aria-hidden','true');
  const edge=i%4,along=8+((i*29)%84);
  Object.assign(piece.style,{
   left:(edge===0?1:edge===1?98:along)+'%',
   top:(edge===2?1:edge===3?97:along)+'%',
   background:colors[i%colors.length],rotate:((i*37)%140-70)+'deg',
   animationDelay:(-i*.27)+'s',animationDuration:(2.5+(i%4)*.5)+'s'
  });
  envelope.append(piece);
 }
})();
