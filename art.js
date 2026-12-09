// All the illustrations are drawn directly on HTML canvases.
(() => {
  const ink='#705EFF', red='#FF6082', lilac='#B26CFF';
  let c;
  function shape(d, fill, width=5, stroke=ink) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  const line=(d,w=5,color=ink)=>shape(d,null,w,color);
  function oval(x,y,a,b,color,w=0,angle=0) {
    const p=new Path2D(); p.ellipse(x,y,a,b,angle,0,Math.PI*2);shape(p,color,w)
  }
  function at(x,y,s,r,draw){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()
  }
  function heart(color=red,w=0){
    shape('M0 20 C-8 12 -30 -1 -20 -15 C-14 -24 -3 -20 0 -11 C7 -27 26 -20 22 -5 Q20 4 0 20Z',color,w)
  }

  // The four cutouts share a transparent atlas. The stepped edges keep
  // the kittens' hat pompoms separate from the ribbon ends above them.
  const atlas=new Image();
  const expressions=new Image();
  expressions.src='namrata-expressions.png';
  expressions.onload=()=>{document.querySelectorAll('#toys canvas').forEach(tile=>delete tile.dataset.ready);window.dispatchEvent(new Event('resize'))};
  atlas.onload=()=>window.dispatchEvent(new Event('resize'));
  atlas.src='party-art.png';
  const pieces={
    balloons:[30,0,550,610,'M30 0H580V610H234V569H30Z'],
    gift:[641,0,596,607,'M641 0H1237V568H1030V607H641Z'],
    ginger:[41,574,540,666,'M41 574H234V620H581V1240H41Z'],
    silver:[602,574,638,666,'M602 612H1030V574H1240V1240H602Z']
  };
  let interactive=false;
  function photo(key,x,y,height,rotation=0){
    if(!atlas.naturalWidth)return;
    const [sx,sy,sw,sh,mask]=pieces[key];
    if(interactive){
      // Position each real button in the same coordinate system as the artwork.
      const button=document.getElementById(key), tile=button.querySelector('canvas');
      const d=c.canvas.width/c.canvas.clientWidth;
      const m=c.getTransform().translate(x,y).rotate(rotation*180/Math.PI);
      const h=height*Math.hypot(m.a,m.b)/d,w=h*sw/sh;
      Object.assign(button.style,{width:w+'px',height:h+'px',left:(m.e/d-w/2)+'px',
        top:(m.f/d-h/2)+'px',rotate:Math.atan2(m.b,m.a)+'rad'});
      const tw=Math.min(sw,Math.round(w*d*1.2)),th=Math.min(sh,Math.round(h*d*1.2));
      if(tile.width!==tw||tile.height!==th||!tile.dataset.ready){
        tile.width=tw;tile.height=th;
        const g=tile.getContext('2d');
        g.imageSmoothingQuality='high';
        if((key==='ginger'||key==='silver')&&expressions.naturalWidth){
          const half=expressions.naturalWidth/2;
          g.drawImage(expressions,key==='ginger'?0:half,0,half,half,0,th-tw,tw,tw);
        }else{
          g.scale(tw/sw,th/sh);g.translate(-sx,-sy);g.clip(new Path2D(mask));g.drawImage(atlas,0,0);
        }
        tile.dataset.ready='true';
      }
      return;
    }
    at(x,y,height/sh,rotation,()=>{
      c.translate(-sx-sw/2,-sy-sh/2);
      c.clip(new Path2D(mask));
      c.imageSmoothingQuality='high';
      c.drawImage(atlas,sx,sy,sw,sh,sx,sy,sw,sh);
    });
  }
  function balloons(){photo('balloons',0,45,282,-.015)}
  function gift(){photo('gift',0,-7,188,-.055)}
  function star(){
    shape('M0 -25 Q4 -5 20 0 Q4 4 0 26 Q-4 5 -20 0 Q-5 -4 0 -25Z','#ffb400',0);
    shape('M0 -25 Q4 -5 20 0 H0 L-20 0 Q-5 -4 0 -25Z','#ffda48',0);
    shape('M0 0 L20 0 Q4 4 0 26Z','#ef831b',0);
    line('M-6 -2 L-2 -6',1.9,'#fff6ca');
  }
  function curl(color){
    // Alternating faces of a folded, curling strip of gift ribbon.
    shape('M-37 -25 C-14 -46 16 -37 14 -18 C12 -4 -14 5 -10 -10 L-4 -15 C-6 -4 10 -14 8 -20 C5 -30 -19 -29 -34 -16Z',color,0);
    shape('M-10 -10 C-10 -24 10 -32 14 -18 Q11 -24 4 -18 Q-6 -11 -5 -6Z','#9b345b',0);
    shape('M-10 -10 C-11 10 17 25 41 17 L39 28 C16 35 -13 14 -10 -10Z',color,0);
    line('M-28 -26 Q-20 -31 -11 -31 M10 18 Q16 21 21 21',2,'#ffffffa0');
  }
  function resize(canvas,w,h){
    const d=Math.min(devicePixelRatio||1,2.5);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);c.lineCap='round';c.lineJoin='round';
  }
  window.paintParty=(canvas,home)=>{
    interactive=home;
    const {width:w,height:h}=canvas.getBoundingClientRect();if(!w||!h)return;
    resize(canvas,w,h);
    const mobile=w/h<.86, u=Math.min(w/1320,h/800), t=mobile?Math.min(w/400,h/790):u;
    const put=(x,y,s,r,fn)=>at(w*x,h*y,t*s,r,fn);
    if(home){
      if(mobile){
        put(.15,.102,.46,-.13,balloons);put(.87,.132,.44,.24,gift);
        photo('ginger',65*t,h-95*t,213*t);
        photo('silver',w-78*t,h-94*t,212*t);
      }else{
        const a=Math.min(w/1320,h/770);
        put(.112,.159,.98,-.16,balloons);put(.884,.211,1.00,.27,gift);
        photo('ginger',114*a,h-167*a,380*a);
        photo('silver',w-138*a,h-164*a,374*a);
      }
    }
    if(mobile&&!home){
      put(.88,.085,.34,.24,gift);put(.12,.90,.32,-.1,balloons);
      put(.84,.92,.40,.14,()=>star());put(.24,.12,.28,-.3,()=>heart(red));
      put(.93,.80,.27,.45,()=>curl(lilac));return;
    }
    const marks=mobile?[
      [.46,.09,.4,0,0],[.67,.18,.39,.22,1],[.12,.31,.36,.2,3],[.944,.28,.35,.2,0],
      [.07,.51,.36,-.2,0],[.9,.55,.32,.1,3],[.37,.83,.38,.3,1],[.48,.935,.4,-.3,0],
      [.28,.2,.28,.5,2],[.88,.68,.38,-.3,1],[.11,.64,.33,-.6,2],[.64,.035,.24,-.5,3]
    ]:[
      [.265,.115,.88,.14,0],[.367,.081,.67,-.4,3],[.7,.115,.85,-.35,2],[.778,.245,.7,.24,1],
      [.039,.47,.68,.06,0],[.151,.48,.73,.55,3],[.259,.655,.9,-.25,2],[.335,.793,.68,-.24,1],
      [.66,.824,.85,.2,0],[.776,.68,.86,.3,3],[.864,.491,.82,.28,2],[.948,.422,.72,-.14,0],
      [.425,.927,.55,-.3,3],[.58,.945,.67,.1,1],[.029,.31,.46,.18,1],[.966,.085,.59,-.4,3]
    ];
    const colors=[red,'#09b8bb','#f39a16',red,ink];
    marks.forEach(([x,y,s,r,k],i)=>{
      if(!home && ((x>.20&&x<.80)||x<.2&&y<.57))return;
      const color=colors[i%5];
      put(x,y,s,r,()=>{
        if(k===0)star();
        if(k===1)heart(color);
        if(k===2)curl([red,ink,'#ef9811'][i%3]);
        if(k===3){shape('M-11 -8 L-3 -13 L10 8 L2 12Z',color,0);line('M-4 -5 L1 3',1.6,'#ffffff80')}
      })
    });
    const dots=mobile?[[.28,.06],[.8,.24],[.04,.345],[.94,.46],[.18,.59],[.73,.79],[.46,.9],[.59,.14]]:
      [[.038,.052],[.205,.266],[.28,.168],[.57,.075],[.75,.068],[.946,.315],[.839,.365],[.092,.416],[.212,.565],[.725,.585],[.913,.601],[.286,.85],[.37,.89],[.63,.91],[.736,.76],[.519,.958]];
    dots.forEach(([x,y],i)=>{if(home||x<.17||x>.82)oval(x*w,y*h,4*t,4*t,colors[i%5])});
    if(!home&&!mobile){
      put(.10,.31,.74,-.12,balloons);put(.888,.76,.82,.23,gift);
    }
  };
  window.paintAccent=(canvas,kind)=>{
    const {width:w,height:h}=canvas.getBoundingClientRect();if(!w||!h)return;
    resize(canvas,w,h);c.scale(w/400,h/120);
    if(kind==='name'){
      line('M76 105 Q170 91 319 101 Q249 101 185 113',4,red);
      at(22,54,.62,-.39,()=>heart(red));at(380,40,.59,.34,()=>heart(red));
    }else{
      line('M23 39 L3 17 M17 63 L0 60 M378 39 L396 17 M383 63 L400 60',6,red)
    }
  };
})();
