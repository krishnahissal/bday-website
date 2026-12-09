(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const toys=$('toys'),effects=$('effects'),note=$('note'),sound=$('sound');
  const colors=['#ff6082','#705eff','#ffc43d','#36b9a5','#ec6753','#48a8de'];
  let audio,master,enabled=false,timer,lastSpark=0,tracking=0,mouseX=0,mouseY=0;
  const ease='cubic-bezier(.23,1,.32,1)';
  // The browser creates audio only after an explicit tap on the sound control.
  function tone(hz,end,length,delay=0,volume=.12,type='sine'){
    if(!enabled)return;
    const start=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type=type;osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(end,start+length*.74);
    gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(gain).connect(master);osc.start(start);osc.stop(start+length+.02);
    osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
  function bells(notes,spacing=.12){
    notes.forEach((hz,i)=>{tone(hz,hz,.64,i*spacing,.14);tone(hz*2,hz*2,.3,i*spacing,.036)});
  }
  window.partySound=(kind,i=0)=>{
    if(!enabled)return;
    switch(kind){
      case 'balloons': [0,.07,.14].forEach((t,j)=>tone(610+j*140,68,.14,t,.22));break;
      case 'ginger':tone(430,900,.22,0,.11,'triangle');tone(870,370,.42,.13,.12,'triangle');break;
      case 'silver':tone(312,466,.45,0,.09,'sawtooth');tone(392,587,.39,.04,.06,'triangle');break;
      case 'gift':bells([523,659,784,1047]);break;
      case 'blow':{const hz=[523,587,659,784,880][i];tone(hz,hz,.46);break}
      case 'finish': [392,392,440,392,523,494,392,392,440,392,587,523].forEach((hz,j)=>{
        const t=[0,.18,.3,.6,.9,1.2,1.78,1.96,2.08,2.38,2.68,2.98][j];
        tone(hz,hz,j===11?1.35:.58,t,.15);tone(hz*2,hz*2,.35,t,.03)
      });break;
    }
  };
  sound.onclick=async()=>{
    if(enabled){
      enabled=false;master.gain.setTargetAtTime(0,audio.currentTime,.01);
      // Disconnect queued notes when muted, even if sound is quickly re-enabled.
      const old=master;setTimeout(()=>old.disconnect(),90);
    }else{
      try{
        audio??=new AudioContext();await audio.resume();
        master=audio.createGain();master.connect(audio.destination);enabled=true;bells([659,988]);
      }catch{sound.title='Sound is unavailable in this browser';return}
    }
    sound.setAttribute('aria-pressed',String(enabled));sound.title=enabled?'Mute sounds':'Turn sounds on';
  };
  function particle(x,y,size,color,kind,frames,duration){
    if(reduce.matches||effects.childElementCount>=140)return;
    const el=document.createElement('i');el.className=kind;
    Object.assign(el.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',
      height:(kind?size:size*.49)+'px',background:color});
    effects.append(el);
    const action=el.animate(frames,{duration,easing:'linear'});
    action.onfinish=action.oncancel=()=>el.remove();
  }
  function burst(x,y,hearts=false){
    if(reduce.matches)return;
    const scale=Math.min(1,innerWidth/720+.36);
    for(let i=0;i<(hearts?19:46);i++){
      const angle=Math.random()*Math.PI*2,v=(50+Math.random()*170)*scale;
      const vx=Math.cos(angle)*v,vy=Math.sin(angle)*v-(hearts?100:45);
      const spin=(Math.random()-.5)*(hearts?100:720);
      const frames=[0,.16,.35,.56,.8,1].map(t=>{
        const u=1-(1-t)**2,fall=hearts?-60:175*scale;
        return {offset:t,opacity:t<.8?1:(1-t)*5,
          transform:'translate('+vx*u+'px,'+(vy*u+fall*t*t)+'px) rotate('+spin*t+'deg) scale('+(1-.5*t)+')'};
      });
      particle(x,y,hearts?13+Math.random()*20:7+Math.random()*9,
        hearts?['#ff6082','#ef235b','#c04485'][i%3]:colors[i%6],hearts?'love':i%4?'':'glint',frames,790+Math.random()*540);
    }
  }
  function react(key){
    const el=$(key),r=el.getBoundingClientRect(),base=effects.getBoundingClientRect();
    const x=r.left-base.left+r.width*.5,y=r.top-base.top+r.height*.43;
    window.partySound(key);
    if(key==='gift'){note.showModal();return}
    const heart=key==='ginger',pop=key==='balloons';
    burst(key==='silver'?r.left-base.left+r.width*.1:x,y+(key==='silver'?r.height*.11:0),heart);
    const label=$('reaction');
    label.textContent=pop?'Pop!':heart?'Sending love!':'Happy birthday!';
    label.style.left=Math.max(60,Math.min(base.width-60,x))+'px';
    label.style.top=(pop?r.bottom-base.top+28:Math.max(50,r.top-base.top-6))+'px';
    clearTimeout(timer);timer=setTimeout(()=>label.textContent='',1250);
    if(!reduce.matches){
      el.getAnimations().filter(a=>a.id==='reaction').forEach(a=>a.cancel());
      const frames=pop?[
        {transform:'scale(1)',opacity:1},{offset:.12,transform:'scale(1.12)',opacity:1},
        {offset:.16,transform:'scale(.95)',opacity:0},{offset:.39,transform:'translateY(36%) scale(.93)',opacity:0},
        {transform:'none',opacity:1}
      ]:heart?[{transform:'none'},{transform:'translateY(-3%) rotate(4deg) scale(1.06)'},{transform:'none'}]:
        [-1,1,-1,1,0].map(v=>({transform:'rotate('+v*4+'deg)'}));
      el.animate(frames,{id:'reaction',duration:pop?1100:510,easing:pop?'linear':ease});
    }
  }
  for(const key of ['balloons','gift','ginger','silver'])$(key).onclick=()=>react(key);
  $('closeNote').onclick=()=>note.close();
  note.onclick=e=>{
    const r=note.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)note.close();
  };
  note.addEventListener('close',()=>{if(!toys.hidden)burst(innerWidth*.5,innerHeight*.47,true)});
  function follow(){
    tracking=0;
    if(toys.hidden||reduce.matches||note.open)return;
    for(const [id,depth] of [['balloons',12],['gift',8],['ginger',4],['silver',4]]){
      $(id).style.translate=mouseX*depth+'px '+mouseY*depth*.6+'px';
    }
  }
  document.addEventListener('pointermove',e=>{
    if(toys.hidden||note.open||reduce.matches||e.pointerType!=='mouse')return;
    mouseX=e.clientX/innerWidth*2-1;mouseY=e.clientY/innerHeight*2-1;
    if(!tracking)tracking=requestAnimationFrame(follow);
    const now=performance.now();if(now-lastSpark<65)return;lastSpark=now;
    const rect=effects.getBoundingClientRect();
    particle(e.clientX-rect.left,e.clientY-rect.top,7+Math.random()*8,colors[Math.floor(Math.random()*6)],'glint',
      [{opacity:.85,transform:'translateY(3px) rotate(0deg)'},{opacity:0,transform:'translateY(23px) rotate(75deg) scale(.25)'}],440);
  },{passive:true});
  window.resetSurprises=home=>{
    toys.hidden=!home;effects.replaceChildren();clearTimeout(timer);$('reaction').textContent='';
    if(note.open)note.close();
    for(const el of toys.querySelectorAll('button')){
      el.style.translate='none';el.getAnimations().filter(a=>a.id==='reaction').forEach(a=>a.cancel());
    }
  };
  reduce.addEventListener('change',()=>window.resetSurprises(!toys.hidden));
})();
