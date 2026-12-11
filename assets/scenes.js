// Draw the virtual equipment in isometric coordinates on a resolution-independent canvas.
function drawScene(canvas, kind, s) {
  const rect=canvas.getBoundingClientRect();
  if(!rect.width || !rect.height) return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(rect.width*dpr);
  canvas.height=Math.round(rect.height*dpr);
  const c=canvas.getContext('2d');
  const scale=Math.min(rect.width/540,rect.height/254);
  c.setTransform(scale*dpr,0,0,scale*dpr,rect.width*dpr/2,rect.height*dpr*0.64);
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
  const base=(w,d)=>box(-w/2,-d/2,-7,w,d,7,'#233a40','#192e35','#11262d','#537076');
  if(kind==='greenhouse') {
    base(185,112);
    for(const y of [-45,-10,25]){
      box(-78,y,0,156,20,6,'#3d4b39','#2c3830','#334439','#728569');
      for(let x=-68;x<78;x+=20){
        const m=y+10;
        line([x,m,6],[x,m,24],'#7fb47b',2);
        shape([[x,m,13],[x-9,m,23],[x-9,m,28],[x-2,m,24]],'#7eb483','#82c48b',0.8);
        shape([[x,m,17],[x+3,m,26],[x+9,m,29],[x+8,m,22]],'#99c67a','#a6cd8d',0.8);
      }
    }
    const rafter=x=>[[x,-50,0],[x,-50,63],[x,0,93],[x,50,63],[x,50,0]];
    shape([[-86,-50,63],[86,-50,63],[86,0,93],[-86,0,93]],'rgba(125,210,212,.14)','#83b5b8');
    shape([[-86,0,93],[86,0,93],[86,50,63],[-86,50,63]],'rgba(140,213,202,.14)','#9ecfc9');
    for(const x of [-86,-43,0,43,86])shape(rafter(x),null,'#9cc6c4',1.6,false);
    for(const [y,z] of [[50,2],[50,63],[0,93],[-50,63]])line([-86,y,z],[86,y,z],'#bdcfbf',2);
    shape([[86,-13,0],[86,-13,47],[86,14,47],[86,14,0]],'rgba(112,182,180,.12)','#a0c2bf',1.6,false);
    if(s.pump)for(let x=-60;x<70;x+=18)line([x,44,34],[x-2,44,17],'#79d8ff',2);
    box(-82,53,0,28,10,15,s.heat?'#ffb165':'#536669','#394c4e','#2b3c40','#879793');
  } else if(kind==='parking'){
    base(188,118);
    for(let i=0;i<6;i++){
      const x=-90+i*30;
      for(const y of [-56,13]){
        shape([[x,y+40,1],[x,y,1],[x+27,y,1],[x+27,y+40,1]],null,'#8ba39f',1.2,false);
        if(!s.slots[i+(y>0?6:0)])continue;
        const colors=['#99cabe','#f2bd7d','#8fa9db','#b2c2ca'];
        const car=colors[i%4];
        box(x+4,y+3,2,19,32,6,car,'#536a72','#455964','#8eaaa7');
        box(x+6,y+10,8,15,16,5,'#45636e','#66838a','#3e545e',car);
      }
    }
    for(let x=-82;x<90;x+=25)line([x,5,1],[x+12,5,1],'#a2aca6',1.5);
    box(77,1,0,7,6,16,'#d7ae70','#936b46','#71583c','#c49156');
    line([81,4,16],s.gate?[81,4,47]:[81,-29,16],'#edb77f',3.5);
  } else {
    base(162,114);
    shape([[-80,-56,0],[-80,56,0],[-80,56,65],[-80,-56,65]],'#294246','#73959b');
    shape([[-80,-56,0],[80,-56,0],[80,-56,65],[-80,-56,65]],'#2f484e','#73959b');
    for(let x=-68;x<62;x+=45){
      shape([[x,-55,23],[x+34,-55,23],[x+34,-55,55],[x,-55,55]],s.daylight>100?'#b2d6cf':'#4d6e7c','#91afb3');
      line([x+17,-55,23],[x+17,-55,55],'#76919a');
    }
    for(const y of [-30,8,42])for(const x of [-56,-4,48]){
      for(const dx of [0,23])line([x+dx,y,0],[x+dx,y,12],'#9ba7a2',2);
      box(x,y-8,12,24,15,3,'#bfab83','#817963','#777665','#a4977b');
      box(x+7,y+10,5,11,9,3,s.people?'#8eb9aa':'#627e84','#435b63','#435b63','#809693');
    }
    for(const y of [-25,24]){
      if(s.power)shape([[-50,y,52],[40,y,52],[57,y+17,1],[-67,y+17,1]],'rgba(255,222,145,'+(0.04+0.11*s.power/100)+')',null);
      box(-50,y,53,90,5,3,s.power?'#fff1b8':'#71888d','#a1a58a','#89968e','#bac7b6');
    }
  }
}
