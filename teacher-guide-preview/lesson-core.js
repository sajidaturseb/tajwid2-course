// Sessions 7–15. Content is kept in one bilingual source for the guide.
(() => {
  const L = window.METHOD_LESSONS;
  const P = window.METHOD_PRESENTATION;
  const decisions = window.METHOD_DECISIONS = {};
  const labels = {
    ru: {outcomeTitle:'Что должен уметь ученик', startTitle:'Смотрим и слушаем', answerLabel:'Показать объяснение', schemaTitle:'Находим причину и читаем', flowTitle:'Ход занятия', practiceTitle:'Устная практика', mistakesTitle:'Как исправить ошибку', checkTitle:'Проверяем чтение', homeTitle:'После занятия'},
    tt: {outcomeTitle:'Укучы нәрсә эшли алырга тиеш', startTitle:'Күрәбез һәм тыңлыйбыз', answerLabel:'Аңлатманы күрсәтү', schemaTitle:'Сәбәбен табып укыйбыз', flowTitle:'Дәрес барышы', practiceTitle:'Телдән күнегү', mistakesTitle:'Хатаны ничек төзәтәбез', checkTitle:'Укуны тикшерәбез', homeTitle:'Дәрестән соң'}
  };
  function add(n, sources, content) {
    L[n] = {sources}; P[n] = {}; decisions[n] = {};
    for (const lang of ['tt','ru']) {
      const c = content[lang]; decisions[n][lang] = c.decision;
      L[n][lang] = {...labels[lang], title:c.title,
        rules:c.rules.map(([title,ar])=>({title,ar})),
        flow:c.flow.map(([title])=>({title})),
        practices:c.practice.map(([title,ar])=>({title,ar}))};
      P[n][lang] = {
        outcome:c.outcome, start:{ar:c.start[0],question:c.start[1],answer:c.start[2]},
        rules:c.rules.map(([, ,points,teacher])=>({points,teacher})),
        flow:c.flow.map(([,teacher,student])=>[teacher,student]),
        practice:c.practice.map(([, ,instruction])=>instruction),
        answers:c.practice.map(([, , ,answer])=>answer),
        mistakes:c.mistakes,checks:c.checks,home:c.home
      };
    }
  }

  window.METHOD_ADD = add;
})();
