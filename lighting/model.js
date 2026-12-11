const model = {
  name:'Освещение университета', title:'Освещение университета', number:'07', id:'lighting',
  intro:'Проверьте, как датчики присутствия и дневного света меняют мощность освещения аудитории.',
  scenarios:{normal:'Учебный день',cloud:'Пасмурный день',evening:'Вечерние занятия'},
  modes:{adaptive:'По датчикам',schedule:'По расписанию с 08:00 до 18:00'},
  metrics:[['Освещённость','лк'],['Мощность ламп','%'],['Расход энергии','кВт·ч']],
  chart:'Освещённость аудитории, лк',range:[0,1000],
  describe:'Виртуальные датчики измеряют присутствие людей и суммарный свет. В режиме обратной связи контроллер корректирует мощность светильников до цели 500 лк. Пустая аудитория гаснет. Для сравнения режим расписания даёт полную мощность с 08:00 до 18:00. При 100 % лампы дают 600 лк и потребляют 0,24 кВт. Допустимый уровень в занятой аудитории для этого опыта — от 450 лк.',
  initial:()=>({lux:0,power:0,energy:0,people:0,daylight:0,occupied:0,dim:0,on:0}),
  step(s,min,scenario,mode) {
    const h=min/60;
    const lesson=h>=8&&h<18&&(min-480)%100<80;
    const evening=scenario==='evening'&&h>=18&&h<21;
    const people=lesson?14+(Math.floor((min-480)/100)*7)%17:evening?12:0;
    const sun=h>6&&h<18?Math.sin(Math.PI*(h-6)/12):0;
    const daylight=Math.round(sun*(scenario==='cloud'?85:390));
    const measured=daylight+6*s.power;
    let power;
    if(mode==='schedule') power=h>=8&&h<18?100:0;
    else power=people?Math.min(100,Math.max(0,Math.round(s.power+(500-measured)/6))):0;
    const lux=daylight+6*power;
    return {lux,power,people,daylight,energy:s.energy+0.24*power/100/12,
      occupied:s.occupied+5*Number(people>0),dim:s.dim+5*Number(people>0&&lux<450),on:s.on+5*Number(power>0)};
  },
  values:s=>[s.lux,s.power,s.energy],signal:s=>s.lux,
  state:s=>[['В аудитории',s.people+' чел.'],['Дневной свет',s.daylight+' лк'],['Светильники',s.power?'Включены':'Выключены']],
  summary:s=>[['Занятия, мин',s.occupied],['Свет включён, мин',s.on],['Ниже 450 лк на занятиях, мин',s.dim]]
};
