const CONTENTS_TEXT = {
  ru: {
    contentsLink:'Содержание ↓', brand:'Электронное пособие', kicker:'АЛЬ-ВАКТ · ЭЛЕКТРОННОЕ ПОСОБИЕ',
    coverTitle:'Практикум', subject:'Тәҗвид 2', coverLead:'Учимся видеть правила чтения прямо в аятах.',
    coverFoot:'Короткие суры · Разбор по словам · Самопроверка', sampleLabel:'ПРИМЕР РАЗБОРА',
    sampleCaption:'Одно слово — объяснение его правил', introEyebrow:'ПРАКТИКА ЧТЕНИЯ',
    introTitle:'От короткого аята — к самостоятельному разбору',
    intro:'Откройте суру и прочитайте аят целиком. Затем переходите от слова к слову: найдите правило, откройте объяснение и проверьте, почему оно действует именно здесь. В режиме самопроверки сначала назовите правила самостоятельно.',
    tocEyebrow:'СОДЕРЖАНИЕ ПРАКТИКУМА', tocTitle:'Тринадцать сур для разбора',
    tocLead:'Начинаем с «Аль-Фатихи», затем идём по порядку учебной программы до «Аль-Филь». Каждую суру будем постепенно добавлять сюда.',
    seal:'сур', footer:'Практикум «Тәҗвид 2» · Разбор по учебной таблице',
    names:['Аль-Фатиха','Аль-Ихляс','Аль-Фаляк','Ан-Нас','Аль-Кафирун','Ан-Наср','Аль-Масад','Курайш','Аль-Маун','Аль-Каусар','Аль-Аср','Аль-Хумаза','Аль-Филь'],
    caption:n=>`СУРА ${n} · РАЗБОР ПО СЛОВАМ`, pendingCaption:n=>`СУРА ${n}`,
    status:'Открыть суру ↗', pending:'Разбор по словам готовится', closing:'СУРА 105 · ЗАВЕРШЕНИЕ'
  },
  tt: {
    contentsLink:'Эчтәлек ↓', brand:'Электрон уку әсбабы', kicker:'ӘЛ-ВАКТ · ЭЛЕКТРОН УКУ ӘСБАБЫ',
    coverTitle:'Практикум', subject:'Тәҗвид 2', coverLead:'Уку кагыйдәләрен аятьләрнең үзендә күрергә өйрәнәбез.',
    coverFoot:'Кыска сүрәләр · Сүзләп тикшерү · Үзеңне тикшерү', sampleLabel:'ТИКШЕРҮ ҮРНӘГЕ',
    sampleCaption:'Бер сүз — аның кагыйдәләренә аңлатма', introEyebrow:'УКУ ГАМӘЛИЯТЕ',
    introTitle:'Кыска аятьтән — мөстәкыйль тикшерүгә',
    intro:'Сүрәне ачыгыз һәм аятьне тулысынча укыгыз. Аннары сүздән сүзгә күчегез: кагыйдәне табыгыз, аңлатманы ачыгыз һәм ни өчен нәкъ монда кулланылганын тикшерегез. Үзегезне тикшерү режимында башта кагыйдәләрне үзегез әйтегез.',
    tocEyebrow:'ПРАКТИКУМ ЭЧТӘЛЕГЕ', tocTitle:'Тикшерү өчен унөч сүрә',
    tocLead:'Әл-Фатихадан башлыйбыз, аннары уку программасы тәртибендә Әл-Филгә кадәр барабыз. Һәр сүрәне монда әкренләп өстәрбез.',
    seal:'сүрә', footer:'«Тәҗвид 2» практикумы · Уку таблицасы буенча тикшерү',
    names:['Әл-Фатиха','Әл-Ихлас','Әл-Фәләк','Ән-Нәс','Әл-Кәфирун','Ән-Наср','Әл-Мәсәд','Курайш','Әл-Мәгун','Әл-Кәүсәр','Әл-Гасыр','Әл-Һүмәзә','Әл-Фил'],
    caption:n=>`${n} НЧЕ СҮРӘ · СҮЗЛӘП ТИКШЕРҮ`, pendingCaption:n=>`${n} НЧЕ СҮРӘ`,
    status:'Сүрәне ачу ↗', pending:'Сүзләп тикшерү әзерләнә', closing:'105 НЧЕ СҮРӘ · ТӘМАМЛАУ'
  }
};
const surahNumbers = [1,112,113,114,109,110,111,106,107,108,103,104,105];
const set = (selector,value) => {const node=document.querySelector(selector);if(node) node.textContent=value;};
const buttons = [...document.querySelectorAll('[data-language]')];
let language = 'ru';
try { language = localStorage.getItem('tajwid-practicum-language') === 'tt' ? 'tt' : 'ru'; } catch (_) {}
function renderContents() {
  const t = CONTENTS_TEXT[language];
  document.documentElement.lang = language;
  document.title = language === 'tt' ? '«Тәҗвид 2» практикумы · Электрон уку әсбабы' : 'Практикум «Тәҗвид 2» · Электронное пособие';
  set('.top-link',t.contentsLink);set('.brand small',t.brand);set('.cover-kicker',t.kicker);
  set('.cover h1 span',t.coverTitle);set('.cover h1 strong',t.subject);set('.cover-lead',t.coverLead);
  set('.cover-foot',t.coverFoot);set('.cover-sample-label',t.sampleLabel);set('.cover-sample-caption',t.sampleCaption);
  set('.intro .eyebrow',t.introEyebrow);set('.intro h2',t.introTitle);set('.intro p:last-child',t.intro);
  set('.contents-head .eyebrow',t.tocEyebrow);set('.contents-head h2',t.tocTitle);set('.contents-lead',t.tocLead);
  set('.contents-seal span',t.seal);set('.footer',t.footer);
  [...document.querySelectorAll('.toc-item')].forEach((item,index) => {
    setIn(item,'.toc-name h3',t.names[index]);
    const active = index < 7;
    setIn(item,'.toc-caption', index === 12 ? t.closing : active ? t.caption(surahNumbers[index]) : t.pendingCaption(surahNumbers[index]));
    setIn(item,'.toc-status',active ? t.status : t.pending);
    const link = item.querySelector('a.toc-card');
    if (link) link.setAttribute('aria-label',`${t.status.replace(' ↗','')}: ${t.names[index]}`);
  });
  buttons.forEach(button => {
    const active=button.dataset.language===language;
    button.classList.toggle('active',active);
    button.setAttribute('aria-pressed',String(active));
  });
}
function setIn(root,selector,value) {const node=root.querySelector(selector);if(node) node.textContent=value;}
buttons.forEach(button=>button.addEventListener('click',()=>{
  language=button.dataset.language;
  try { localStorage.setItem('tajwid-practicum-language',language); } catch (_) {}
  renderContents();
}));
renderContents();
