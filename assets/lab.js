'use strict';
const byId=id=>document.getElementById(id);
const scenario=byId('scenario'), mode=byId('mode');
for(const [select,choices] of [[scenario,model.scenarios],[mode,model.modes]]){
  for(const [key,name] of Object.entries(choices)) select.add(new Option(name,key));
}
byId('description').textContent=model.describe;
byId('chart-title').textContent=model.chart;
for(const [label,unit] of model.metrics){
  const card=document.createElement('div');
  card.className='metric';
  card.innerHTML='<div class="metric-label"></div><div class="metric-value"><span></span><small class="metric-unit"></small></div>';
  card.querySelector('.metric-label').textContent=label;
  card.querySelector('small').textContent=unit;
  byId('metrics').append(card);
}
const numbers=[...document.querySelectorAll('.metric-value span')];
const format=(value,places=2)=>typeof value==='number'?value.toLocaleString('ru-RU',{maximumFractionDigits:places}):value;
const timeLabel=min=>String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0');
let min=0,state,timer,history;
function graph(){
  const canvas=byId('chart'), width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=width*dpr; canvas.height=height*dpr;
  const c=canvas.getContext('2d');
  c.scale(dpr,dpr);
  const left=40,right=width-33,top=10,bottom=height-33;
  const [lo,hi]=model.range;
  const x=t=>left+(right-left)*t/1440, y=v=>bottom-(bottom-top)*(v-lo)/(hi-lo);
  c.font='12px ui-monospace, monospace';
  c.fillStyle='#53645d';c.strokeStyle='#dce5dd';c.textAlign='right';
  for(let i=0;i<=3;i++){
    const v=Math.round(lo+(hi-lo)*i/3);
    c.fillText(String(v),left-7,y(v)+4);
    c.beginPath();c.moveTo(left,y(v));c.lineTo(right,y(v));c.stroke();
  }
  c.textAlign='center';
  for(const hour of [0,6,12,18,24])c.fillText(timeLabel(hour*60),x(hour*60),height-10);
  c.lineWidth=2.25;c.strokeStyle='#377e66';c.beginPath();
  history.forEach((sample,i)=>i?c.lineTo(x(i*5),y(model.signal(sample))):c.moveTo(x(0),y(model.signal(sample))));
  c.stroke();c.fillStyle='#376a55';c.beginPath();c.arc(x(min),y(model.signal(state)),3.5,0,Math.PI*2);c.fill();
  canvas.setAttribute('aria-label',model.chart+'. В '+timeLabel(min)+' значение '+format(model.signal(state)));
}
function rows(id,items,compact=false){
  const parent=byId(id);parent.replaceChildren();
  for(const [name,value] of items){
    const row=document.createElement(compact?'span':'div');
    if(!compact)row.className='result';
    row.append(document.createTextNode(name+' '));
    const strong=document.createElement('b');strong.textContent=format(value);row.append(strong);
    parent.append(row);
  }
}
function render(){
  const end=min>=1440;
  byId('clock').textContent=timeLabel(min);
  byId('status').textContent=end?'Сутки завершены':timer?'Идёт опыт':min?'На паузе':'Готова к запуску';
  byId('play').textContent=timer?'Пауза':min&&!end?'Продолжить':'Запустить';
  byId('play').disabled=end;
  byId('step').disabled=end||Boolean(timer);
  byId('finish').disabled=end;
  model.values(state).forEach((v,i)=>numbers[i].textContent=format(v,i===2?2:1));
  rows('states',model.state(state),true);rows('summary',model.summary(state));
  drawScene(byId('scene'),model.id,state);graph();
}
function pause(){ clearInterval(timer);timer=null; }
function reset(){
  pause();min=0;state=model.initial();history=[state];render();
}
function advance(){
  if(min>=1440)return;
  state=model.step(state,min,scenario.value,mode.value);
  history.push(state);min+=5;
  if(min===1440)pause();
}
byId('play').onclick=()=>{
  if(timer)pause();
  else timer=setInterval(()=>{advance();render();},170);
  render();
};
byId('step').onclick=()=>{advance();render();};
byId('finish').onclick=()=>{pause();while(min<1440)advance();render();};
byId('reset').onclick=reset;scenario.onchange=reset;mode.onchange=reset;
reset();
new ResizeObserver(()=>{drawScene(byId('scene'),model.id,state);graph();}).observe(byId('scene'));
