const model = {
  name:'Имитационная модель умной парковки', title:'Умная парковка', number:'03', id:'parking',
  intro:'Управляйте въездом на парковку и проследите, как шлагбаум реагирует на очередь и занятые места.',
  scenarios:{normal:'Обычный поток',rush:'Высокий спрос',quiet:'Низкий спрос'},
  modes:{standard:'Все 12 мест',reserve:'Резерв 2 мест'},
  metrics:[['Свободные места','из 12'],['Очередь на въезд','авто'],['Всего въехало','авто']],
  chart:'Занятые места, авто',range:[0,12],
  describe:'Датчики передают контроллеру число занятых мест и длину очереди. После выезда машин шлагбаум пропускает до трёх автомобилей за шаг в пределах свободной ёмкости. В режиме резерва два места остаются свободными. Длительность стоянки составляет от 20 до 75 минут. Поток воспроизводим при повторном запуске сценария.',
  initial:()=>({slots:[0,0,25,0,40,0,15,0,0,35,0,50],queue:0,entered:0,exited:0,gate:false,peak:0,maxQ:0,arrived:0}),
  step(s,min,scenario,mode) {
    const n=min/5, hour=min/60, busy=(hour>=7&&hour<10)||(hour>=16&&hour<19);
    const pattern=[0,1,0,2,1,0,1,1,0,0,2,0];
    let incoming=pattern[n%12]+Number(busy);
    if(scenario==='rush') incoming+=Number(n%3!==0)+Number(busy);
    if(scenario==='quiet') incoming=Math.floor(incoming/2);
    const slots=s.slots.map(left=>Math.max(0,left-5));
    const departed=s.slots.filter(left=>left===5).length;
    const free=slots.filter(left=>!left).length;
    const waiting=s.queue+incoming;
    const admitted=Math.min(waiting,3,Math.max(0,free-(mode==='reserve'?2:0)));
    for(let i=0;i<admitted;i++) slots[slots.indexOf(0)]=20+5*((s.entered+i+n)%12);
    const queue=waiting-admitted;
    return {slots,queue,entered:s.entered+admitted,exited:s.exited+departed,gate:admitted>0,
      peak:Math.max(5,s.peak,12-free+admitted),maxQ:Math.max(s.maxQ,queue),arrived:s.arrived+incoming};
  },
  values:s=>[s.slots.filter(x=>!x).length,s.queue,s.entered],signal:s=>s.slots.filter(Boolean).length,
  state:s=>[['Въездной шлагбаум',s.gate?'Пропускает':'Закрыт'],['Датчики мест','12 на связи']],
  summary:s=>[['Всего прибыло, авто',s.arrived],['Всего выехало, авто',s.exited],['Максимальная очередь, авто',s.maxQ]]
};
