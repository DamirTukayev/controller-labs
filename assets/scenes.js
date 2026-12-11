// Draw the virtual equipment in isometric coordinates on a resolution-independent canvas.
function drawScene(canvas, kind, s) {
  const rect=canvas.getBoundingClientRect();
  if(!rect.width || !rect.height) return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(rect.width*dpr);
  canvas.height=Math.round(rect.height*dpr);
  const c=canvas.getContext('2d');
  const annotated = canvas.id === 'scene';
  const scale = Math.min(rect.width / (annotated ? 425 : 325), rect.height / (kind === 'greenhouse' ? 225 : 205));
  c.setTransform(scale*dpr,0,0,scale*dpr,rect.width*dpr/2,rect.height*dpr*(kind === 'greenhouse' ? 0.65 : kind === 'parking' ? 0.5 : 0.60));
  const point=([x,y,z=0])=>[(x-y)*0.94,(x+y)*0.38-z];
  function shape(vertices,fill,stroke='#527072',width=1.3,close=true) {
    c.beginPath();
    vertices.map(point).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(close)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}
  }
  const line=(a,b,color,width=1.3)=>shape([a,b],null,color,width,false);
  function box(x,y,z,w,d,h,top,front,side,stroke) {
    shape([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],front,stroke);
    shape([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side,stroke);
    shape([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top,stroke);
  }
  const base=(w,d)=>box(-w/2,-d/2,-7,w,d,7,'#e6dfc8','#b7b39f','#cdc8b1','#575b50');
  if(kind==='greenhouse') {
    base(185,112);
    for(const y of [-45,-10,25]){
      box(-78,y,0,156,20,6,'#cfbc99','#a9a381','#bbb08e','#676958');
      for(let x=-68;x<78;x+=20){
        const m=y+10;
        line([x,m,6],[x,m,24],'#4d5d39',2);
        shape([[x,m,13],[x-9,m,23],[x-9,m,28],[x-2,m,24]],'#788667','#475c3f',0.8);
        shape([[x,m,17],[x+3,m,26],[x+9,m,29],[x+8,m,22]],'#a4ab88','#516443',0.8);
      }
    }
    const rafter=x=>[[x,-50,0],[x,-50,63],[x,0,93],[x,50,63],[x,50,0]];
    shape([[-86,-50,63],[86,-50,63],[86,0,93],[-86,0,93]],'rgba(178,200,186,.25)','#718079');
    shape([[-86,0,93],[86,0,93],[86,50,63],[-86,50,63]],'rgba(238,239,214,.18)','#576963');
    for(const x of [-86,-43,0,43,86])shape(rafter(x),null,'#38483f',1.6,false);
    for(const [y,z] of [[50,2],[50,63],[0,93],[-50,63]])line([-86,y,z],[86,y,z],'#344537',2);
    shape([[86,-13,0],[86,-13,47],[86,14,47],[86,14,0]],'rgba(213,226,203,.18)','#526255',1.6,false);
    if(s.pump)for(let x=-60;x<70;x+=18)line([x,44,34],[x-2,44,17],'#417e94',2);
    box(-82,53,0,28,10,15,s.heat?'#d55223':'#b9aa89','#b6aa92','#a59c84','#595c50');
  } else if(kind==='parking'){
    base(188,118);
    for(let i=0;i<6;i++){
      const x=-90+i*30;
      for(const y of [-56,13]){
        shape([[x,y+40,1],[x,y,1],[x+27,y,1],[x+27,y+40,1]],null,'#777a66',1.2,false);
        if(!s.slots[i+(y>0?6:0)])continue;
        const colors=['#c78561','#d7bd80','#91a49c','#a5aaa0'];
        const car=colors[i%4];
        box(x+4,y+3,2,19,32,6,car,'#ae9476','#988572','#586059');
        box(x+6,y+10,8,15,16,5,'#687b78','#7d8780','#5e706c',car);
      }
    }
    for(let x=-82;x<90;x+=25)line([x,5,1],[x+12,5,1],'#969b86',1.5);
    box(77,1,0,7,6,16,'#bd7247','#ab825a','#8b6f59','#6e604d');
    line([81,4,16],s.gate?[81,4,47]:[81,-29,16],'#a83c20',3.5);
  } else {
    base(162,114);
    shape([[-80,-56,0],[-80,56,0],[-80,56,65],[-80,-56,65]],'#d8d9c6','#535e53');
    shape([[-80,-56,0],[80,-56,0],[80,-56,65],[-80,-56,65]],'#e0ddcc','#535e53');
    for(let x=-68;x<62;x+=45){
      shape([[x,-55,23],[x+34,-55,23],[x+34,-55,55],[x,-55,55]],s.daylight>100?'#efe4aa':'#acbcb6','#55665a');
      line([x+17,-55,23],[x+17,-55,55],'#727e72');
    }
    for(const y of [-30,8,42])for(const x of [-56,-4,48]){
      for(const dx of [0,23])line([x+dx,y,0],[x+dx,y,12],'#5b5f52',2);
      box(x,y-8,12,24,15,3,'#d6be95','#af997d','#a18f72','#655f52');
      box(x+7,y+10,5,11,9,3,s.people?'#b17b56':'#a0a88f','#798074','#798074','#606859');
    }
    for(const y of [-25,24]){
      if(s.power)shape([[-50,y,52],[40,y,52],[57,y+17,1],[-67,y+17,1]],'rgba(246,174,42,'+(0.04+0.11*s.power/100)+')',null);
      box(-50,y,53,90,5,3,s.power?'#e6b453':'#afb29f','#b7b9a4','#b1b49e','#636b59');
    }
  }

  if (!annotated) return;

  // Leader lines terminate at the component so the key also works on narrow screens.
  const annotations = {
    greenhouse: [[[-70,58,15], -1, 'Нагреватель'], [[30,0,93], 1, 'Каркас']],
    parking: [[[-82,53,2], -1, 'Место'], [[81,4,16], 1, 'Шлагбаум']],
    lighting: [[[-35,-55,50], -1, 'Окно'], [[40,24,56], 1, 'Светильник']]
  };
  c.font = 'italic 14px Georgia, serif';
  c.lineWidth = 1;
  for (const [anchor, direction, label] of annotations[kind]) {
    const [x,y] = point(anchor);
    const edge = direction * (kind === 'greenhouse' && direction < 0 ? 191 : 176);
    const below = direction < 0 && kind === 'greenhouse';
    const baseline = below ? y + 43 : y - 28;
    c.strokeStyle = '#9a4427';
    c.fillStyle = '#9a4427';
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(edge-direction*38,baseline);
    c.lineTo(edge,baseline);
    c.stroke();
    c.beginPath();
    c.arc(x,y,2.3,0,Math.PI*2);
    c.fill();
    c.textAlign = direction < 0 ? 'left' : 'right';
    c.fillText(label,edge,baseline-4);
  }
}
