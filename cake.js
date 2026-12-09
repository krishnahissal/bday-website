(() => {
  'use strict';
  // The same coordinates drive the artwork, hit testing and slice guide.
  const flames = [[181,87],[240,48],[300,27],[360,48],[419,87]];
  const bases = [180,164,151,164,173];
  window.candlePoints = flames;
  window.cutLine = [[300,190],[386,361]];
  const tau = 2*Math.PI, a = Math.acos(86/189), b = -Math.asin(18/58);
  const fy = 190+58*Math.sin(a), rx = 300+189*Math.cos(b);
  const candy = ['#f9526e','#39bdaa','#ffc543','#9173eb','#fa7862','#75c6ec'];
  const candles = ['#fa6480','#40bfae','#ffb932','#9681e1','#ef556b'];
  const cache = new Map();
  let c, seed;
  function rand(){ seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  function fill(p,color){ c.fillStyle=color;c.fill(typeof p==='string'?new Path2D(p):p) }
  function line(p,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke(typeof p==='string'?new Path2D(p):p)}
  function oval(x,y,u,v,color,angle=0){
    c.beginPath();c.ellipse(x,y,u,v,angle,0,tau);c.fillStyle=color;c.fill();
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function at(x,y,fn){c.save();c.translate(x,y);fn();c.restore()}
  function crop(p,fn){c.save();c.clip(typeof p==='string'?new Path2D(p):p);fn();c.restore()}
  function shadow(color,x,y,blur,draw){
    c.save();c.shadowColor=color;c.shadowOffsetX=x*3;c.shadowOffsetY=y*3;c.shadowBlur=blur*3;draw();c.restore()
  }
  function arc(y){
    const p=new Path2D();p.ellipse(300,y,189,58,0,Math.PI,0,true);return p
  }
  function lid(part){
    const p=new Path2D();
    if(part==='whole')p.ellipse(300,190,189,58,0,0,tau);
    else{p.moveTo(300,190);p.ellipse(300,190,189,58,0,b,part==='slice'?a:a-tau,part!=='slice')}
    p.closePath();return p;
  }
  const wall=arc(190);
  wall.ellipse(300,310,189,58,0,0,Math.PI);wall.closePath();

  function plate(){
    shadow('#78406145',4,5,8,()=>oval(300,351,239,54,'#a3b9bf'));
    oval(300,349,240,54,'#c7dbe0');
    oval(300,344,241,54,'#fffefa');
    oval(300,344,237,51,'#c99c58');
    oval(300,344,235,49,'#f1f7f8');
    oval(300,341,216,45,'#b8cfd6');
    oval(300,344,214,44,'#dce9ea');
    line('M72 351 Q95 377 189 389 M208 391 l30 2','#ffffff',2.5);
    line('M400 392 Q484 381 516 362','#b6874a',1.4);
    line('M107 375 Q137 388 197 395','#f9ffff',2);
  }
  function sprinkle(x,y,angle,size,color){
    at(x,y,()=>{
      c.rotate(angle);c.scale(size,size);
      line('M-3 1 L3 1','#60262332',3.6);line('M-3 0 L3 0',color,3.1);
      line('M-2.9 -.65 L.8 -.65','#ffffff83',.8);
    });
  }
  function crumbs(w,y,h){
    for(let i=0;i<w*h*.16;i++){
      const x=rand()*w, v=y+rand()*h, r=.2+rand()**4*1.6;
      oval(x,v,r,r*(.4+rand()*.7),['#a0592680','#ffefbda0','#cd773589','#fff8c6c0'][i%4],rand()*3);
      if(r>1.1)oval(x,v+.9,r*.65,.32,'#fff4c8bb')
    }
  }
  function layer(w,y,h,color){
    const p=new Path2D();p.moveTo(-1,y);
    for(let x=0;x<=w+4;x+=3)p.lineTo(x,y+(rand()-.5)*1.7);
    p.lineTo(w+4,y+h);
    for(let x=w+4;x>=-3;x-=3)p.lineTo(x,y+h+(rand()-.5)*1.7);
    p.closePath();fill(p,color);
  }
  function interior(x,y,inside){
    at(300,190,()=>{
      const w=x-300;c.transform(1,(y-190)/w,0,1,0,0);
      const face=new Path2D();face.rect(0,0,w,120);
      crop(face,()=>{
        rect(0,0,w,120,'#fff0cd');
        for(const top of [12,48,84]){
          layer(w,top-1,28,'#c77d3f');layer(w,top,25,'#f0bc71');
          crumbs(w,top,25);
          if(top===84)continue;
          layer(w,top+26,5,'#b9203a');layer(w,top+26,2.8,'#f14b5d');
          for(let j=0;j<w/6;j++)oval(rand()*w,top+27+rand()*3,rand()*2+.3,rand()+.4,j%2?'#7b102d':'#ff9c76');
          layer(w,top+32,2,'#fffcec');
        }
        layer(w,0,6,'#592718');
        if(inside){
          rect(0,0,w,120,'#62251647');
          shadow('#4c1a1080',12,1,18,()=>rect(-16,0,16,125,'#6c2822'));
        }else line('M0 6 H'+w,'#ffeed6',1.4)
      });
      line(face,'#7b432a75',.8)
    });
  }
  // Fluted buttercream folds with warm reflected light on their lower edges.
  function cream(x,y,s,rot=0){
    at(x,y,()=>{
      c.scale(s,s);c.rotate(rot);
      const puff='M-24 3 C-26 -3 -21 -8 -16 -10 C-17 -18 -4 -18 0 -29 C8 -25 11 -20 12 -16 C18 -14 22 -10 20 -5 C29 0 22 10 13 11 C5 16 -5 13 -9 13 Q-22 13 -24 3Z';
      shadow('#45231375',2,3,4,()=>fill(puff,'#dcb797'));
      fill('M-23 4 Q-26 -4 -14 -11 Q-16 -17 0 -27 Q-1 -18 10 -16 Q17 -12 17 -6 Q23 -4 20 4 Q13 12 -7 10 Q-19 12 -23 4Z','#ffebd0');
      fill('M-23 2 Q-21 -7 -14 -9 Q-1 -15 0 -27 Q7 -16 -9 -6 Q-19 1 -17 9 Q-23 7 -23 2Z','#fffdf4');
      fill('M-14 10 C-15 -1 7 -6 6 -19 C15 -7 -6 0 -6 12Z','#fffdf7');
      fill('M-1 12 C0 3 13 1 16 -11 C23 -1 12 8 4 12Z','#fffdf6');
      fill('M10 11 Q20 5 22 -3 Q27 7 10 11Z','#fff7eb');
      line('M-18 5 Q-18 0 -12 -4 M-6 6 Q-5 2 0 -1 M8 6 l4 -4','#e6c4a3',1.1);
    });
  }
  function cherry(x,y,lean,s=1){
    at(x,y,()=>{
      c.scale(s,s);
      const fruit='M0 -11 C-10 -17 -19 -8 -16 2 C-14 11 -7 17 1 16 C12 16 19 5 16 -5 Q12 -16 0 -11Z';
      shadow('#6c13205e',2,3,3,()=>fill(fruit,'#950f2a'));
      fill('M0 -11 Q11 -15 14 -5 C16 7 4 14 -7 12 Q-18 6 -15 -5 Q-12 -16 0 -11Z','#d31837');
      fill('M-14 1 Q-16 -11 -6 -12 Q-3 -12 0 -9 Q5 -13 10 -9 Q0 -8 0 -3 Q-6 4 -14 1Z','#f33d41');
      fill('M3 13 Q14 9 15 1 Q14 11 3 13Z','#ff5960');
      oval(-8,-6,4,2.2,'#ffb0a1',-.68);oval(-9,-7,2.4,1.35,'#fff9e5',-.67);
      oval(-12,-2,1,1.4,'#fff5ea');oval(9,6,1.5,.65,'#ff9b84',-.7);
      oval(0,-9,3.5,1.6,'#810d23');
      c.scale(lean,1);
      line('M0 -9 Q-1 -28 14 -37','#604324',2.2);
      line('M-.4 -11 Q-1 -27 13 -37','#82913d',1);
      line('M13 -36 l2 -2','#58421e',2.8);
    })
  }
  function side(){
    fill(wall,'#f4d6b0');
    crop(wall,()=>{
      // Spatula marks follow the same curve as the cake.
      rect(128,180,312,200,'#ffe5c7');rect(163,180,215,200,'#fff0d7');
      for(let i=0;i<430;i++){
        const t=rand()*Math.PI,y=191+rand()*117;
        const p=new Path2D();p.ellipse(300,y,189,58,0,t,Math.min(Math.PI,t+.04+rand()*.32));
        line(p,i%3?'#fffcec4a':'#b86e4420',.45+rand()*2.1);
      }
      for(let i=0;i<800;i++){
        const t=rand()*Math.PI;oval(300+189*Math.cos(t),198+rand()*110+58*Math.sin(t),.15+rand()*.7,.25+rand()*.55,i%3?'#ae754123':'#fffef6a8');
      }
      for(let i=0;i<180;i++){
        const t=rand()*Math.PI, x=300+187*Math.cos(t), y=308+58*Math.sin(t)-rand()**2*49;
        sprinkle(x,y,rand()*Math.PI,.42+rand()*.44,candy[i%6])
      }
      const drip='M100 144 H498 V224 Q485 231 479 222 C470 216 475 261 462 258 C450 256 460 233 447 238 C435 243 445 270 432 270 C420 270 429 249 415 252 C395 257 409 294 394 295 C380 296 392 258 376 259 C361 261 369 276 358 277 C348 277 355 263 340 264 C321 266 334 300 319 301 C305 302 316 267 301 267 C284 267 294 282 280 283 C268 283 275 264 261 264 C241 263 255 310 239 308 C224 306 241 261 222 259 C209 257 216 274 203 273 C193 272 201 253 186 250 C173 248 180 288 166 283 C154 279 164 243 151 238 C140 234 144 255 134 250 C126 245 131 222 122 218 Q112 215 107 226Z';
      shadow('#7c33176b',2,4,4,()=>fill(drip,'#482117'));
      crop(drip,()=>{
        at(-3,-4,()=>fill(drip,'#692f24'));
        at(-8,-8,()=>fill(drip,'#753729'));
        line('M129 222 q-1 7 1 11 M161 256 q-1 7 0 13 M200 258 l1 6 M234 276 q-1 11 0 19 M275 270 l1 5 M313 277 l0 13 M389 268 l0 14 M427 252 l0 9 M457 238 l0 8','#cc8060',2.3);
        for(const [x,y] of [[162,274],[235,298],[315,293],[390,286],[458,249]])oval(x,y,1.5,2.3,'#ffcfaa');
      });
    });
    for(let i=0;i<31;i++){
      const t=(i+.5)*Math.PI/31;
      at(300-188*Math.cos(t),305+58*Math.sin(t),()=>{
        c.scale(.4+.58*Math.sin(t),.82);cream(0,0,.53,-.68)
      })
    }
  }
  function top(part){
    const p=lid(part);
    fill(p,'#703427');
    crop(p,()=>{
      oval(295,187,182,55,'#803d2d');
      oval(292,186,172,49,'#713528');
      line('M119 195 C126 217 184 233 232 239 M240 240 l17 2','#d98b65',2.6);
      line('M145 211 Q165 224 213 233 M377 239 Q416 234 445 219','#ffbd8d',1.1);
      for(let i=0;i<160;i++){
        const t=rand()*tau,rad=Math.sqrt(rand());
        const x=300+183*rad*Math.cos(t),y=190+54*rad*Math.sin(t);
        if(i%4)sprinkle(x,y,rand()*3,.48+rand()*.48,candy[i%6]);
        else{oval(x,y,2.1,1.8,'#d29b51');oval(x-.5,y-.6,.8,.65,'#fff0b4')}
      }
    })
  }
  function wax(i){
    const [x,y]=flames[i],h=bases[i]-y;
    at(x,y,()=>{
      oval(6,h,17,3.5,'#2f120f71',.12);
      const body='M-9 28 Q0 25 9 28 V'+h+' q-9 5 -18 0Z';
      fill(body,candles[i]);
      crop(body,()=>{
        for(let k=30;k<h+24;k+=20)line('M-13 '+k+' l27 -15','#fff6da',8);
        rect(4,24,6,h,'#5b252631');rect(7,24,3,h,'#50172529');
        rect(-7,24,2.5,h,'#ffffff59');rect(-4,24,1,h,'#fff4ca59');
      });
      oval(0,28,9,2.7,'#fff2cd');
      fill('M-9 28 Q-6 31 -3 30 C1 30 -3 41 1 41 C5 41 1 31 5 30 L9 28Z','#fff2cd');
      line('M0 28 q-1 -7 0 -12','#493227',2.4);
      oval(0,16,1.45,1.7,'#6e4c41')
    })
  }
  function decorate(part){
    // A single rosette travels with the served wedge.
    if(part!=='slice'){
      for(const [x,y,s] of [[202,152,.69],[268,141,.65],[334,141,.65],[399,151,.69]])cream(x,y,s);
      [2,1,3,0,4].forEach(wax);
      for(const [x,y,s,lean] of [[141,180,.87,-1],[454,167,.79,1],[168,215,1,-1],[229,232,1,1],[300,240,1.05,-1],[353,236,.87,1]]){
        cream(x,y,s);if(x!==353&&x!==141)cherry(x,y-21*s,lean,s)
      }
    }
    if(part!=='main'){
      cream(419,219,1);cherry(419,198,1);cream(464,197,.78)
    }
  }
  // Bake the detailed still artwork once. Only flames, smoke and serving move.
  function sprite(part){
    if(cache.has(part))return cache.get(part);
    const image=document.createElement('canvas');image.width=1800;image.height=1260;
    const target=c;c=image.getContext('2d');c.scale(3,3);c.lineCap=c.lineJoin='round';
    if(part==='plate')plate();
    else{
      seed=42;
      if(part!=='whole')interior(part==='main'?rx:386,part==='main'?172:fy,part==='main');
      const clip=part==='slice'?'M386 0 H600 V420 H386Z':'M0 0 H'+(part==='main'?386:600)+' V420 H0Z';
      seed=19;crop(clip,side);
      seed=37;top(part);decorate(part)
    }
    c=target;cache.set(part,image);return image;
  }
  function fire(i,time,lit,smoke,wind){
    const [x,y]=flames[i];
    at(x,y,()=>{
      if(lit){
        const flicker=Math.sin(time*5.3+i*2.4);
        // Anchor the base at the wick while the tip bends downwind.
        c.translate(0,17);c.transform(1,0,.08*flicker-.84*wind,1+.04*flicker-.23*Math.abs(wind),0,0);
        const flame='M0 1 C-20 -2 -8 -20 1 -39 C1 -25 13 -20 11 -9 Q10 0 0 1Z';
        shadow('#ffb51aaa',0,0,5,()=>fill(flame,'#ff8825'));
        fill('M0 0 C-13 -4 -7 -17 0 -30 C1 -20 12 -12 7 -5 Q5 0 0 0Z','#ffce39');
        fill('M0 -1 Q-10 -5 0 -20 Q10 -4 0 -1Z','#fffbe0');
        oval(0,0,2,1.6,'#ff6940')
      }else if(smoke>=0&&smoke<1){
        const t=smoke, ember=Math.max(0,1-t*4);
        if(ember){
          oval(0,16,2*ember,2*ember,'#ff8035');
          for(let j=0;j<5;j++){
            const d=(1-ember)*(18+6*j);
            oval(wind*d+6*Math.sin(j*4),10-d*(.25+j%3*.22),1.8*ember,2.5*ember,j%2?'#ffb31b':'#ff7145');
          }
        }
        c.globalAlpha*=1-t;
        c.translate(40*wind*t+4*Math.sin(t*6),15-29*t);
        c.transform(1+t*.6,0,-wind*(.42+.18*Math.cos(t*5)),.48+t*.65,0,0);
        line('M0 0 C-15 -16 13 -15 3 -27 Q0 -31 4 -36','#8e818a',2.6);
        line('M2 0 C-10 -14 16 -15 5 -27','#fff8f5',1.3)
      }
    })
  }
  window.drawCake=(context,{lit=[],time=0,cut=0,smoke=[],wind=[]}={})=>{
    c=context;c.save();c.lineCap=c.lineJoin='round';
    const t=Math.max(0,Math.min(1,cut));
    c.drawImage(sprite('plate'),0,0,600,420);
    at(-52*t,-5*t,()=>{
      oval(299,327,194,49,'#583b2829');
      c.drawImage(sprite(t?'main':'whole'),0,0,600,420);
      for(let i=0;i<5;i++)fire(i,time,lit[i],smoke[i],wind[i]||0);
      if(t)at(133*t,37*t,()=>{
        fill('M300 312 L386 369 Q480 350 488 309 L479 288Z','#52302836');
        c.drawImage(sprite('slice'),0,0,600,420);
      })
    });
    c.restore()
  };
})();
