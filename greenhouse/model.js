const model = {
  name: 'Автоматизированная теплица', title: 'Теплица', number: '02', id: 'greenhouse',
  intro: 'Исследуйте, как обогрев и полив поддерживают микроклимат в течение суток.',
  scenarios: {normal:'Обычные сутки', cold:'Похолодание на 7 °C', dry:'Ускоренное высыхание', outage:'Отказ датчиков с 02:00 до 06:00'},
  modes: {tuned:'Настроенный гистерезис', hysteresis:'Исходный гистерезис', threshold:'Один порог'},
  metrics: [['Температура воздуха','°C'],['Влажность почвы','%'],['Энергия нагревателя','кВт·ч']],
  chart: 'Температура воздуха, °C', range: [10,25],
  describe: 'Датчики измеряют температуру и влажность почвы. В настроенном режиме нагрев включается при 20,5 °C и выключается при 22 °C, а насос работает от 46 до 55 %. Между порогами устройства сохраняют состояние. При потере сигнала оба выключаются. Тепловой баланс и расход воды определяют следующие показания.',
  initial: () => ({t:21,w:52,heat:false,pump:false,energy:0,water:0,hs:0,ps:0,tOut:0,wOut:0,missing:false}),
  step(s, min, scenario, mode) {
    const hour = min / 60;
    const outside = 15 + 5 * Math.cos(2*Math.PI*(hour-15)/24) - (scenario==='cold' ? 7 : 0);
    const sun = hour>6 && hour<18 ? Math.sin(Math.PI*(hour-6)/12) : 0;
    const missing = scenario==='outage' && hour>=2 && hour<6;
    const thresholds = {tuned:[20.5,22,46,55],hysteresis:[20,22,45,55],threshold:[21,21,50,50]}[mode];
    function control(value, low, high, previous) {
      if (missing || value>=high) return false;
      return value<=low || previous;
    }
    const heat = control(s.t,thresholds[0],thresholds[1],s.heat);
    const pump = control(s.w,thresholds[2],thresholds[3],s.pump);
    const t = s.t + (4*heat+sun-0.16*(s.t-outside))/0.8/12;
    const w = Math.max(0,Math.min(100,s.w+(20*pump-(scenario==='dry'?2.2:1)*(0.8+1.6*sun))/12));
    return {t,w,heat,pump,missing,energy:s.energy+heat/3,water:s.water+8*pump/12,
      hs:s.hs+Number(heat&&!s.heat),ps:s.ps+Number(pump&&!s.pump),
      tOut:s.tOut+5*Number(t<20||t>24),wOut:s.wOut+5*Number(w<45||w>60)};
  },
  values:s=>[s.t,s.w,s.energy], signal:s=>s.t,
  state:s=>[['Обогрев',s.heat?'Включён':'Выключен'],['Насос',s.pump?'Включён':'Выключен'],['Датчики',s.missing?'Нет сигнала':'На связи']],
  summary:s=>[['Вода, л',s.water],['Пуски нагрева / полива',s.hs+' / '+s.ps],['За пределами нормы, мин (°C / %)',s.tOut+' / '+s.wOut]]
};
