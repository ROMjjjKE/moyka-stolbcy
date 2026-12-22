
(function(){
  'use strict';

  /* ---- меню ---- */
  var dr=document.querySelector('.dr'), open=document.querySelector('.bg'), close=document.querySelector('.dr__x');
  function lock(on){document.body.classList.toggle('lock',on);}
  function openDr(){ if(!dr) return; dr.setAttribute('open',''); lock(true); if(close) close.focus(); }
  function closeDr(){ if(!dr) return; dr.removeAttribute('open'); lock(false); if(open) open.focus(); }
  if(open) open.addEventListener('click',openDr);
  if(close) close.addEventListener('click',closeDr);
  if(dr){
    dr.addEventListener('click',function(e){ if(e.target===dr||e.target.classList.contains('dr__b')) closeDr(); });
    dr.addEventListener('keydown',function(e){
      if(e.key==='Escape'){ closeDr(); return; }
      if(e.key!=='Tab') return;
      var f=dr.querySelectorAll('a[href],button:not([disabled])');
      if(!f.length) return;
      var first=f[0], last=f[f.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    });
  }
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && dr && dr.hasAttribute('open')) closeDr(); });

  /* ---- подбор обработки ---- */
  var pick=document.getElementById('pick');
  if(!pick) return;

  var SURF={roof:'Крыша',zabor:'Забор',fasad:'Фасад',dom:'Деревянный дом',terrasa:'Терраса',banya:'Баня или сауна'};
  var PROB={moss:'мох и налёт',plesen:'плесень и грибок',seroe:'посерело и выгорело',kraska:'старая краска',obnovit:'просто обновить'};

  var state={s:'roof',p:'moss',a:60};

  function rec(s,p){
    var wood = (s==='dom'||s==='terrasa'||s==='banya');
    if(wood){
      var items=['очистка и подготовка поверхности','обработка от влаги, плесени и грибка','защитный состав для древесины','продление срока службы древесины'];
      var t='Обработка дерева';
      if(s==='banya') t='Обработка бани или сауны';
      if(s==='terrasa') t='Обработка террасы';
      if(s==='dom') t='Обработка деревянного дома';
      if(p==='plesen') items.splice(2,0,'биозащита от плесени и грибка');
      return {k:'Защита древесины',t:t,items:items,
        note:'Составы безопасные, работаем аккуратно, не пачкаем стены и пол. Обработку делаем по сухой погоде, чтобы состав лег ровно.'};
    }
    var items2=[], t2='', k2='Мойка';
    var paint = (p==='kraska'||p==='seroe');
    if(s==='roof'){
      t2 = paint ? 'Мойка и покраска крыши' : (p==='moss'||p==='plesen' ? 'Мойка крыши с обработкой от мха' : 'Мойка крыши');
      items2=['мойка кровли от грязи и налёта','удаление мха и плесени'];
      if(paint) items2.push('покраска крыши');
      items2.push('покрытие не повреждаем');
      if(paint) k2='Мойка и покраска';
    } else if(s==='zabor'){
      t2 = paint ? 'Мойка и покраска забора' : 'Мойка забора';
      items2=['мойка забора от грязи, мха и налёта'];
      if(paint) items2.push('покраска забора');
      items2.push('чистый и ухоженный участок');
      if(paint) k2='Мойка и покраска';
    } else {
      t2 = paint ? 'Мойка и покраска фасада' : 'Мойка фасада';
      items2=['мойка фасада от грязи, мха и налёта','безопасно для поверхности'];
      if(paint) items2.push('покраска фасада и других поверхностей');
      items2.push('чистый фасад — красивый дом');
      if(paint) k2='Мойка и покраска';
    }
    return {k:k2,t:t2,items:items2,note:'Моем профессиональным оборудованием, грязь, мох, плесень и налёт удаляем полностью. Работаем быстро, качественно и с гарантией.'};
  }

  function draw(){
    var r=rec(state.s,state.p);
    var k=document.getElementById('p-k'), t=document.getElementById('p-t'), l=document.getElementById('p-l'), n=document.getElementById('p-n');
    if(k) k.textContent=r.k;
    if(t) t.textContent=r.t;
    if(l) l.innerHTML=r.items.map(function(x){return '<li>'+x+'</li>';}).join('');
    if(n) n.textContent=r.note;
    pick.dataset.rec=r.t;
  }

  [].forEach.call(pick.querySelectorAll('.opts[data-grp]'),function(g){
    var grp=g.getAttribute('data-grp');
    g.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      [].forEach.call(g.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed', String(x===b));});
      state[grp]=b.getAttribute('data-v');
      draw();
    });
  });

  var area=document.getElementById('p-a');
  if(area){
    area.addEventListener('input',function(){
      var v=parseInt(area.value,10);
      state.a = (isNaN(v)||v<0) ? 0 : v;
    });
  }

  var cp=document.getElementById('p-copy'), msg=document.getElementById('p-msg');
  function text(){
    var r=rec(state.s,state.p);
    var parts=['Здравствуйте! Нужна услуга: '+r.t+'.','Поверхность: '+SURF[state.s]+'.','Проблема: '+PROB[state.p]+'.'];
    if(state.a>0) parts.push('Площадь примерно: '+state.a+' м².');
    parts.push('Объект в Минской области.');
    return parts.join(' ');
  }
  var out=document.getElementById('p-out');
  if(cp) cp.addEventListener('click',function(){
    var s=text();
    if(out){ out.hidden=false; out.value=s; out.focus(); out.select(); }
    if(msg) msg.textContent='Текст ниже — скопируйте его и вставьте в Viber или Telegram.';
    function ok(){ if(msg) msg.textContent='Текст скопирован — вставьте его в Viber или Telegram.'; }
    function fb(){ if(msg) msg.textContent='Текст ниже — скопируйте его и вставьте в Viber или Telegram.'; }
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(s).then(ok,function(){
          if(out){ out.focus(); out.select(); }
          var done=false;
          try{ done=document.execCommand('copy'); }catch(e){ done=false; }
          if(done) ok(); else fb();
        });
      } else {
        var done=false;
        try{ done=document.execCommand('copy'); }catch(e){ done=false; }
        if(done) ok(); else fb();
      }
    }catch(e){ fb(); }
  });

  draw();
})();
