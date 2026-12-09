(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas=$('drawing'), ctx=canvas.getContext('2d'), button=$('cake');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const [a,b]=cutLine, dx=b[0]-a[0],dy=b[1]-a[1];
  let phase='home',lit=[],out=[],splitAt=0,drag=null,progress=0,previous=null,frame=0,particles=[];
  let gust=null,returnAt=0,returnFrom=0,servedFrom=0;
  const drift=Array(5).fill(0);
  const opening=p=>.55*p*p;
  const easeBack=t=>(1-clamp(t))**3;
  const ink='#705EFF',pink='#FF6082',paper='#FFE4F6',lilac='#B26CFF';
  function resize(){
    paintParty($('decor'),phase==='home');
    if(phase==='home')paintAccent($('flourish'),'name');
    const d=Math.min(devicePixelRatio||1,2.5);
    const r=canvas.getBoundingClientRect();
    canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));
    const f=$('confetti');f.width=Math.round(f.clientWidth*d);f.height=Math.round(f.clientHeight*d);
    redraw();
  }
  function announce(){
    const n=lit.filter(Boolean).length;
    if(phase==='blow'){
      $('count').textContent=n===1?'One more wish!':n+' candles left';
      button.setAttribute('aria-label','Blow out a candle. '+n+' remaining. Press Enter or Space.');
    }else if(phase==='cut'){
      $('count').textContent='The first slice is yours!';
      button.setAttribute('aria-label','Cut the cake. Drag along the line or press Enter or Space.');
    }
  }
  function go(next){
    servedFrom=next==='done'?opening(progress):0;
    gust=null;returnAt=0;
    phase=next;drag=null;progress=0;previous=null;
    const home=phase==='home',done=phase==='done';
    window.resetSurprises?.(home);
    $('hello').hidden=!home;$('ritual').hidden=home;
    $('replay').hidden=!done;$('count').hidden=done;button.disabled=done;
    if(home){
      particles=[];$('start').focus({preventScroll:true});
    }else{
      if(phase==='blow'){
        lit=Array(5).fill(true);out=Array(5).fill(-Infinity);
        drift.fill(0);
        $('heading').textContent='Make a wish!';
        $('hint').textContent='Sweep across the flames or tap each one to blow it out.';
      }else if(phase==='cut'){
        $('heading').textContent='Time for cake!';
        $('hint').textContent='Drag along the dotted line to cut your slice.';
      }else{
        splitAt=performance.now();
        $('heading').textContent='All yours, Namrata!';
        $('hint').textContent='Here’s to big wishes, silly laughs and extra frosting.';
        button.setAttribute('aria-label','A birthday cake with the first slice served.');
        celebrate();
        window.partySound?.('finish');
      }
      announce();
      $('heading').focus({preventScroll:true});
    }
    resize();
  }
  function blow(i,direction=0){
    if(phase!=='blow'||!lit[i])return;
    lit[i]=false;out[i]=performance.now();
    drift[i]=direction || (i%2?-.45:.45);
    window.partySound?.('blow',i);
    if(lit.some(Boolean))announce();else go('cut');
    redraw();
  }
  function guide(cut){
    ctx.save();ctx.lineCap='round';
    // Keep the guide midway between the two moving faces.
    ctx.translate(14.5*cut,13.5*cut);
    const segment=(p,q,width,color,dash=[])=>{
      ctx.beginPath();ctx.moveTo(a[0]+p*dx,a[1]+p*dy);ctx.lineTo(a[0]+q*dx,a[1]+q*dy);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()
    };
    segment(0,1,9,paper);segment(0,1,5,ink,[5,12]);
    if(progress)segment(0,progress,6,pink);
    const x=a[0]+dx*progress,y=a[1]+dy*progress;
    ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,15,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
    ctx.lineWidth=4;ctx.strokeStyle=paper;ctx.stroke();
    ctx.translate(x,y);ctx.rotate(-Math.atan2(dx,dy));ctx.beginPath();ctx.moveTo(-5,-2);ctx.lineTo(0,4);ctx.lineTo(5,-2);ctx.stroke();
    ctx.restore();
  }
  function breeze(now){
    if(!gust||phase!=='blow')return 0;
    const fade=easeBack((now-gust.at)/360);
    if(!fade)return 0;
    ctx.save();ctx.translate(gust.x,gust.y);
    if(gust.dir<0)ctx.scale(-1,1);
    ctx.globalAlpha=.78*fade;ctx.lineCap='round';ctx.lineWidth=2.8;
    ctx.strokeStyle=ink;
    ctx.stroke(new Path2D('M-39 -8 H-12 C3 -8 -3 -25 -12 -18 M-47 0 H0 M-30 8 H-10 Q1 8 -4 15 Q-7 19 -11 15'));
    ctx.restore();
    return fade;
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0;
    const reduce=motion.matches;
    if(phase!=='home'){
      ctx.setTransform(canvas.width/600,0,0,canvas.height/420,0,0);
      ctx.clearRect(0,0,600,420);
      const smoke=out.map(t=>reduce?1:clamp((now-t)/850));
      const strength=gust&&!reduce?easeBack((now-gust.at)/480):0;
      const wind=candlePoints.map(([x,y],i)=>{
        if(!lit[i])return drift[i];
        if(!strength)return 0;
        return gust.dir*strength*clamp(1-Math.hypot(x-gust.x,y-gust.y)/145);
      });
      if(returnAt){
        progress=reduce?0:returnFrom*easeBack((now-returnAt)/240);
        if(!progress)returnAt=0;
      }
      const cut=phase==='done'?(reduce?1:1-(1-servedFrom)*easeBack((now-splitAt)/660)):opening(progress);
      drawCake(ctx,{lit,time:reduce?0:now/1000,cut,smoke,wind});
      if(phase==='cut')guide(cut);
      if(!reduce)breeze(now);
      if(!reduce&&(phase==='blow'||returnAt||smoke.some(v=>v<1)||(phase==='done'&&cut<1)))redraw();
    }
    const f=$('confetti'),g=f.getContext('2d');
    if(particles.length){
      const w=f.clientWidth,h=f.clientHeight;
      g.setTransform(f.width/w,0,0,f.height/h,0,0);g.clearRect(0,0,w,h);
      const t=Math.max(0,(now-splitAt)/1000);
      if(reduce||t>2.6){particles=[];return}
      for(const p of particles){
        g.save();g.translate(w*(.5+p.vx*t),h*(.62-p.vy*t+.68*t*t));g.rotate(p.r+t*p.spin);
        g.fillStyle=p.color;g.fillRect(-4,-6,8*Math.cos(t*5+p.r),13);g.restore();
      }
      redraw();
    }else g.clearRect(0,0,f.width,f.height);
  }
  function celebrate(){
    particles=motion.matches?[]:Array.from({length:138},(_,i)=>({
      vx:(Math.random()-.5)*1.14,vy:.45+Math.random()*1.12,spin:Math.random()*11-5,
      r:Math.random()*6.28,color:[pink,lilac,ink,'#ffc43d','#36b9a5','#ec6753','#48a8de'][i%7]
    }));
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*420/r.height];
  }
  // Test the whole mouse path so fast swipes cannot jump over a flame.
  function sweep(p,q){
    const x=q[0]-p[0],y=q[1]-p[1];
    const direction=Math.abs(x)>1?Math.sign(x):(gust?.dir||1);
    gust={x:q[0],y:q[1],dir:direction,at:performance.now()};
    const radius=Math.max(32,Math.min(45,20*600/canvas.clientWidth));
    candlePoints.forEach(([cx,cy],i)=>{
      const t=clamp(((cx-p[0])*x+(cy-p[1])*y)/(x*x+y*y||1));
      if(Math.hypot(cx-p[0]-t*x,cy-p[1]-t*y)<radius)blow(i,direction)
    });
  }
  function moveCut(p){
    const x=p[0]-a[0],y=p[1]-a[1],length=Math.hypot(dx,dy);
    if(Math.abs(x*dy-y*dx)/length>80)return;
    progress=clamp((x*dx+y*dy)/(length*length));
    if(progress>=.82)go('done');
    redraw();
  }
  button.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    const p=point(e);
    if(phase==='blow'){previous=p;sweep(p,p)}
    else if(phase==='cut'&&Math.min(Math.hypot(p[0]-a[0],p[1]-a[1]),Math.hypot(p[0]-a[0]-dx*progress,p[1]-a[1]-dy*progress))<80){
      returnAt=0;
      drag=e.pointerId;button.setPointerCapture(drag);moveCut(p)
    }
  });
  button.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    const p=point(e);
    if(phase==='blow'){sweep(previous||p,p);previous=p}
    else if(phase==='cut'&&drag===e.pointerId)moveCut(p);
  });
  button.addEventListener('pointerleave',()=>{previous=null});
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(type,e=>{
      previous=null;if(e.pointerId!==drag)return;
      if(type==='pointerup')moveCut(point(e));
      drag=null;
      if(phase==='cut'&&progress){returnFrom=progress;returnAt=performance.now()}
      redraw();
    });
  }
  button.addEventListener('click',e=>{
    if(e.detail!==0)return;
    if(phase==='blow')blow(lit.indexOf(true));else if(phase==='cut')go('done')
  });
  $('start').onclick=()=>go('blow');
  $('back').onclick=()=>go('home');
  $('replay').onclick=()=>window.launchUniverse();
  window.returnToCake=()=>go('home');
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&phase!=='home')go('home')});
  motion.addEventListener('change',redraw);
  new ResizeObserver(resize).observe($('party'));
  window.addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  resize();
})();
