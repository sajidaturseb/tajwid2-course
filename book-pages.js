(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  const set=(id,text)=>{if($(id))$(id).textContent=text};
  const dict={
    tt:{brand:'Тәҗвид 2 · Электрон уку әсбабы',eyebrow:'Электрон уку әсбабы',title:'Тәҗвид 2',subtitle:'Коръәнне дөрес уку кагыйдәләре — 25 дәрес бер китапта.',fact1:'25 дәрес',fact2:'Татарча · Русча',start:'Эчтәлекне ачарга',noteEyebrow:'Бу китап турында',noteTitle:'Кагыйдәдән — дөрес укуга',noteText:'Һәр дәрестә кагыйдәне укыгыз, Коръәндәге мисалларны табыгыз һәм укытучы белән әйтелешне тикшерегез.',noteSmall:'Дәрес ахырындагы сораулар белемне кабатларга ярдәм итә. Тестлар аерым реестрда саклана.',contentsEyebrow:'Электрон китап',contentsTitle:'Эчтәлек',search:'Дәресне эзләргә',lesson:'нче дәрес',checkEyebrow:'ҮЗЕҢНЕ ТИКШЕР',checkTitle:'Уйлап җавап бирегез',checkText:'Җавапны күрер алдыннан сорауга үзегез җавап биреп карагыз.',prev:'← Алдагы дәрес',next:'Киләсе дәрес →',top:'↑ Эчтәлеккә',back:'← Эчтәлеккә кайтырга',closing:'Аллаһ файдалы гыйлем бирсен. Әлхәмдүлилләһи Раббил-галәмин.',parts:['Мәдд һәм сузу','Нун һәм тәнвин','Мим һәм идгам','Хәрефләрнең укылышы','Туктау һәм кабатлау']},
    ru:{brand:'Таджвид 2 · Электронное пособие',eyebrow:'Электронное пособие',title:'Таджвид 2',subtitle:'Правила правильного чтения Корана — 25 уроков в одной книге.',fact1:'25 уроков',fact2:'Русский · Татарча',start:'Открыть содержание',noteEyebrow:'О КНИГЕ',noteTitle:'От правила — к чтению',noteText:'В каждом уроке изучите правило, найдите примеры в Коране и проверьте произношение с преподавателем.',noteSmall:'Вопросы в конце урока помогут повторить материал. Тесты находятся в отдельном реестре.',contentsEyebrow:'Электронная книга',contentsTitle:'Содержание',search:'Найти урок',lesson:'урок',checkEyebrow:'ПРОВЕРЬТЕ СЕБЯ',checkTitle:'Ответьте на вопросы',checkText:'Сначала подумайте над ответом, затем откройте подсказку.',prev:'← Предыдущий урок',next:'Следующий урок →',top:'↑ К содержанию',back:'← К содержанию',closing:'Пусть Аллах дарует нам полезное знание. Альхамдулилляхи Раббиль-аламин.',parts:['Мадд и удлинение','Нун и танвин','Мим и идгам','Чтение букв','Остановка и повторение']}
  };
  const ranges=[[1,7],[8,14],[15,17],[18,21],[22,25]];
  const params=new URLSearchParams(location.search);
  const number=Math.min(25,Math.max(1,Number.parseInt(params.get('n')||'1',10)||1));
  const page=document.body.dataset.page;
  let lang=params.get('lang')==='ru'?'ru':'tt';
  const bookUrl=l=>'book.html'+(l==='ru'?'?lang=ru':'');
  const lessonUrl=(n,l)=>'lesson.html?n='+n+(l==='ru'?'&lang=ru':'');
  function renderParagraph(text){
    const trimmed=text.trim();if(!trimmed)return null;let cls='';
    if(/^(Мисал|Мисаллар|Пример|Примеры)\s*:/i.test(trimmed)||(/[\u0600-\u06ff]/.test(trimmed)&&trimmed.length<230))cls='example';
    else if(/^(Мөһим|Важно|Важное)/i.test(trimmed))cls='important';
    else if(/^(Сәбәбе|Причина)/i.test(trimmed))cls='explain';
    else if(/^(2 хәрәкәт\.?|2 движения\.?)/i.test(trimmed))cls='key-rule';
    const numbered=trimmed.match(/^(\d+[.)]\s*[^\n:]{3,100}:?)\s*(?:\n|$)/);
    if(numbered){const box=make('div','prose-item');box.append(make('h3','',numbered[1]));const rest=trimmed.slice(numbered[0].length).trim();if(rest)box.append(make('p',cls,rest));return box}
    if(trimmed.length<95&&trimmed===trimmed.toLocaleUpperCase()&&!/[.?!]/.test(trimmed))return make('p','subhead',trimmed);
    return make('p',cls,trimmed);
  }
  function filter(q){document.querySelectorAll('.part li').forEach(li=>li.hidden=!!q&&!li.textContent.toLocaleLowerCase().includes(q));document.querySelectorAll('.part').forEach(part=>part.hidden=!!q&&![...part.querySelectorAll('li')].some(li=>!li.hidden))}
  function renderIndex(t,data){
    [['heroEyebrow','eyebrow'],['heroTitle','title'],['heroSubtitle','subtitle'],['fact1','fact1'],['fact2','fact2'],['noteEyebrow','noteEyebrow'],['noteTitle','noteTitle'],['noteText','noteText'],['noteSmall','noteSmall'],['contentsEyebrow','contentsEyebrow'],['contentsTitle','contentsTitle']].forEach(([id,key])=>set(id,t[key]));
    $('startLink').replaceChildren(document.createTextNode(t.start+' '),make('span','', '↓'));
    $('tocSearch').placeholder=t.search;$('tocSearch').setAttribute('aria-label',t.search);
    const root=$('parts');root.replaceChildren();
    ranges.forEach(([first,last],p)=>{const part=make('section','part');const head=make('div','part-head');head.append(make('span','part-num',String(p+1).padStart(2,'0')),make('h3','',t.parts[p]));part.append(head);const list=make('ol');for(let n=first;n<=last;n++){const item=make('li');const link=make('a');link.href=lessonUrl(n,lang);link.append(make('b','',String(n).padStart(2,'0')),make('span','',data[n-1].title));item.append(link);list.append(item)}part.append(list);root.append(part)});
    filter($('tocSearch').value.trim().toLocaleLowerCase());
  }
  function renderLesson(t,data){
    const lesson=data[number-1];
    set('backLink',t.back);$('backLink').href=bookUrl(lang)+'#contents';
    set('lessonCount',lang==='ru'?`${number} / 25 уроков`:`${number} / 25 дәрес`);
    const root=$('lessonRoot');root.replaceChildren();
    const article=make('article','lesson');
    const head=make('header','lesson-head');const kicker=make('div','lesson-kicker');kicker.append(make('b','',String(number).padStart(2,'0')),make('span','',lang==='ru'?`${t.lesson} ${number}`:`${number} ${t.lesson}`));head.append(kicker,make('h1','',lesson.title));if(lesson.goal)head.append(make('p','',lesson.goal));article.append(head);
    const body=make('div','lesson-body');
    (lesson.sections||[]).forEach((section,j)=>{const sec=make('section','lesson-section');const h2=make('h2');h2.append(make('span','sec-num',String(j+1).padStart(2,'0')),make('span','',section.title));sec.append(h2);const prose=make('div','prose');(section.paragraphs||[]).forEach(p=>{const node=renderParagraph(p);if(node)prose.append(node)});sec.append(prose);body.append(sec)});
    if(lesson.study?.length){const check=make('section','selfcheck');check.append(make('span','eyebrow',t.checkEyebrow),make('h2','',t.checkTitle),make('p','',t.checkText));lesson.study.forEach(pair=>{const d=make('details');d.append(make('summary','',pair.q),make('div','answer',pair.a));check.append(d)});body.append(check)}
    article.append(body);
    const nav=make('nav','lesson-nav');nav.setAttribute('aria-label',lang==='ru'?'Навигация по урокам':'Дәресләр буйлап күчү');const prev=make('a','',number>1?t.prev:t.top);prev.href=number>1?lessonUrl(number-1,lang):bookUrl(lang)+'#contents';const next=make('a','',number<25?t.next:t.top);next.href=number<25?lessonUrl(number+1,lang):bookUrl(lang)+'#contents';nav.append(prev,next);article.append(nav);root.append(article);
    document.title=`${lesson.title} · ${t.brand}`;
  }
  function render(){
    const t=dict[lang],data=lang==='ru'?window.COURSE_DATA_RU:window.COURSE_DATA;
    document.documentElement.lang=lang;
    if(page==='lesson')document.body.dataset.palette=['amber','rose','sage','lilac','sea'][(number-1)%5];
    if(page==='index')document.title=t.brand;
    const description=document.querySelector('meta[name=description]');if(description)description.content=t.subtitle;
    document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
    set('brandText',t.brand);set('closing',t.closing);
    if(!Array.isArray(data)||data.length!==25){const root=page==='index'?$('parts'):$('lessonRoot');root.replaceChildren(make('p','',lang==='ru'?'Не удалось открыть уроки. Обновите страницу.':'Дәресләр ачылмады. Битне яңартыгыз.'));return}
    if(page==='index')renderIndex(t,data);else renderLesson(t,data);
  }
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;const query=page==='lesson'?`?n=${number}${lang==='ru'?'&lang=ru':''}`:(lang==='ru'?'?lang=ru':'');history.replaceState(null,'',location.pathname+query+location.hash);render()}));
  if(page==='index')$('tocSearch').addEventListener('input',e=>filter(e.target.value.trim().toLocaleLowerCase()));
  render();
})();
