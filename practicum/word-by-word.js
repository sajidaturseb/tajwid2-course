const {data, places, tatar, names, title} = window.WORD_PRACTICUM;
const {surah, rulebook} = data;
const steps = surah.ayat.flatMap(ayat => ayat.words.map((word, wordIndex) => ({ayat, word, wordIndex})));
const entriesFor = (table, ayat, word, wordIndex) => table[`${ayat.number}:${wordIndex}`] || table[word.text] || [];
const category = {
  1:'mad-basic', 2:'mad-basic', 4:'mad-stop', 5:'mad-basic', 8:'mad-stop', 9:'mad-stop', 10:'mad-stop', 11:'mad-lazim',
  14:'wasl', 16:'nun', 17:'nun', 18:'nun', 19:'nun', 21:'nun', 25:'mim', 26:'nun', 28:'nun',
  30:'article', 31:'article', 33:'ra', 34:'ra', 40:'ra',
  45:'allah', 46:'allah', 48:'stop', 52:'stop'
};
const ordinalRu = ['Первое', 'Второе', 'Третье', 'Четвёртое', 'Пятое', 'Шестое', 'Седьмое', 'Восьмое', 'Девятое'];
const ordinalTt = ['Беренче', 'Икенче', 'Өченче', 'Дүртенче', 'Бишенче', 'Алтынчы', 'Җиденче', 'Сигезенче', 'Тугызынчы'];
const ui = {
  ru: {
    contents:'← Содержание', brand:'Практикум «Тәҗвид 2»', hero: 'Прочитайте слово, найдите правило и откройте объяснение.',
    study:'С объяснением', practice:'Проверяю себя', verse:'АЯТ ЦЕЛИКОМ', word:'ТЕКУЩЕЕ СЛОВО',
    analysis:'Разбор слова', reveal:'Показать разбор', hide:'Скрыть разбор', boundary:'На стыке двух слов',
    noRule:'Прочитайте слово. Отдельного номера правила в этом слове по нашей таблице нет.',
    previous:'← Предыдущее слово', next:'Следующее слово →', conclusion:'Итог',
    local:'Номера правил приведены по учебной таблице «Тәҗвид 2».',
    progress:(a)=>`Аят ${a}`,
    position:(n)=>`${ordinalRu[n - 1] || `${n}-е`} слово`,
    eyebrow:(number,total)=>`СУРА ${number} · ${total} АЯТОВ`
  },
  tt: {
    contents:'← Эчтәлек', brand:'«Тәҗвид 2» практикумы', hero:'Сүзне укыгыз, кагыйдәне табыгыз һәм аңлатмасын ачыгыз.',
    study:'Аңлатма белән', practice:'Үзем тикшерәм', verse:'АЯТ ТУЛЫСЫНЧА', word:'ХӘЗЕРГЕ СҮЗ',
    analysis:'Сүзне тикшерү', reveal:'Аңлатманы күрсәтү', hide:'Аңлатманы яшерү', boundary:'Ике сүз кушылган урында',
    noRule:'Сүзне укыгыз. Безнең таблицада бу сүзгә аерым кагыйдә номеры куелмаган.',
    previous:'← Алдагы сүз', next:'Киләсе сүз →', conclusion:'Нәтиҗә',
    local:'Кагыйдә номерлары «Тәҗвид 2» уку таблицасы буенча бирелгән.',
    progress:(a)=>`${a} нче аять`,
    position:(n)=>`${ordinalTt[n - 1] || `${n} нче`} сүз`,
    eyebrow:(number,total)=>`${number} НЧЕ СҮРӘ · ${total} АЯТЬ`
  }
};
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

for (const {ayat,word,wordIndex} of steps) {
  const entries = entriesFor(places, ayat, word, wordIndex);
  const translated = entriesFor(tatar, ayat, word, wordIndex);
  if (entries.length !== translated.length) throw new Error(`Татарский разбор неполный: ${word.text}`);
  const expected = word.marks.map(mark => mark[0]).sort((a,b)=>a-b).join(',');
  const found = entries.flatMap(entry => entry[2]).sort((a,b)=>a-b).join(',');
  if (expected !== found) throw new Error(`Разбор неполный: ${word.text}`);
  for (const [fragment,,numbers] of entries) {
    if (!word.text.includes(fragment)) throw new Error(`Фрагмент отсутствует в слове: ${word.text} / ${fragment}`);
    if (numbers.some(number => !rulebook[number] || !names[number])) throw new Error(`Нет названия правила: ${word.text}`);
    if ((numbers.includes(30) || numbers.includes(31)) && !fragment.startsWith('ٱل')) {
      throw new Error(`Артикль не показан полностью: ${word.text}`);
    }
  }
}

const el = id => document.getElementById(id);
const progress = el('progress');
const wordPosition = el('wordPosition');
const verse = el('verse');
const currentWord = el('currentWord');
const wordAnalysis = el('wordAnalysis');
const previousWord = el('previousWord');
const nextWord = el('nextWord');
const studyMode = el('studyMode');
const practiceMode = el('practiceMode');
const wordCard = document.querySelector('.word-card');
const languageButtons = [...document.querySelectorAll('[data-language]')];
let current = 0;
let selfCheck = false;
let revealed = false;
let language = 'ru';
try { language = localStorage.getItem('tajwid-practicum-language') === 'tt' ? 'tt' : 'ru'; } catch (_) {}

const arabicClusters = value => String(value).match(/\P{M}\p{M}*/gu) || [];
const finalNasal = value => /(?:نْ?|[ًٌٍ]ا?)$/u.test(value);
const finalMim = value => /مْ$/u.test(value);

function boundaryFor(entry, stepIndex) {
  const [,,numbers,why] = entry;
  const {word} = steps[stepIndex];
  const before = steps[stepIndex - 1];
  const after = steps[stepIndex + 1];
  const number = numbers[0];
  if ((numbers.includes(14) && word.text.includes('ٱ') ||
       (numbers.some(n => n === 45 || n === 46) && /перед именем Аллаха/i.test(why))) && before) {
    return {first:before.word.text, second:word.text, number, direction:'previous'};
  }
  if (!after || after.ayat !== steps[stepIndex].ayat) return null;
  const crosses = numbers.includes(9) ||
    (numbers.includes(2) && /следующ/i.test(why)) ||
    (numbers.includes(3) && /следующ/i.test(why)) ||
    (numbers.includes(5) && /следующ/i.test(why)) ||
    (numbers.some(n => [16,17,18,19,21].includes(n)) && finalNasal(word.text)) ||
    (numbers.includes(25) && finalMim(word.text));
  return crosses ? {first:word.text, second:after.word.text, number, direction:'next'} : null;
}

function highlightedWord(value, which, boundary) {
  const clusters = arabicClusters(value);
  let indices = [];
  if (which === 'first') {
    if (boundary.number === 5 && boundary.direction === 'next') {
      const start = clusters.findLastIndex(cluster => cluster.includes('ه'));
      indices = clusters.map((_,i)=>i).filter(i=>i >= Math.max(0,start));
    } else if (boundary.direction === 'next' && [16,17,18,19,21].includes(boundary.number)) {
      const tanwin = clusters.findLastIndex(cluster => /[ًٌٍ]/u.test(cluster));
      const nun = clusters.findLastIndex(cluster => cluster.includes('ن'));
      indices = [tanwin >= 0 ? tanwin : nun >= 0 ? nun : clusters.length - 1];
    } else {
      indices = [clusters.length - 1];
    }
  } else {
    const wasl = clusters.findIndex(cluster => cluster.includes('ٱ'));
    indices = [boundary.direction === 'previous' && wasl >= 0 ? wasl : 0];
  }
  return clusters.map((cluster,i) => indices.includes(i)
    ? `<span class="contact-point">${escapeHtml(cluster)}</span>`
    : escapeHtml(cluster)).join('');
}

function renderPlace(entry, translated, index, stepIndex) {
  const [fragment, russianTitle, numbers, russianWhy] = entry;
  const [tatarTitle, tatarWhy] = translated[index];
  const heading = language === 'tt' ? tatarTitle : russianTitle;
  const why = language === 'tt' ? tatarWhy : russianWhy;
  const ruleName = number => language === 'tt' ? names[number] : rulebook[number].name;
  const chips = numbers.map(number => `<span class="rule-chip ${category[number] || 'mad-basic'}"><b>${number}</b>${escapeHtml(ruleName(number))}</span>`).join('');
  const result = numbers.map(number => `№ ${number} — ${ruleName(number)}`).join('; ');
  const boundary = boundaryFor(entry,stepIndex);
  const example = boundary
    ? `<div class="word-connection"><span class="connection-label">${ui[language].boundary}</span><span class="connection-pair" lang="ar" dir="rtl"><span>${highlightedWord(boundary.first,'first',boundary)}</span> <span>${highlightedWord(boundary.second,'second',boundary)}</span></span></div>`
    : `<span class="place-fragment" lang="ar" dir="rtl">${escapeHtml(fragment)}</span>`;
  return `<section class="place${boundary ? ' cross-word' : ''}">
    ${example}
    <div><div class="rule-chips">${chips}</div><h3 class="place-name">${escapeHtml(heading)}</h3>
    <p class="why">${escapeHtml(why)}</p>
    <p class="rule-conclusion"><span>${ui[language].conclusion}:</span> ${escapeHtml(result)}.</p></div>
  </section>`;
}

function render() {
  const labels = ui[language];
  const {ayat, word, wordIndex} = steps[current];
  const entries = entriesFor(places, ayat, word, wordIndex);
  const translated = entriesFor(tatar, ayat, word, wordIndex);
  document.documentElement.lang = language;
  document.title = `${title[language]} · ${labels.brand}`;
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = labels[node.dataset.i18n]; });
  el('surahName').textContent = title[language];
  el('surahEyebrow').textContent = labels.eyebrow(surah.number, surah.ayat.length);
  progress.textContent = labels.progress(ayat.number);
  wordPosition.textContent = labels.position(wordIndex + 1);
  verse.textContent = ayat.verse;
  currentWord.textContent = word.text;
  wordCard.classList.toggle('revealed', revealed);
  wordAnalysis.innerHTML = `<button type="button" class="reveal" aria-expanded="${revealed}">${revealed ? labels.hide : labels.reveal}</button>` +
    (entries.length
      ? `<div class="analysis"><h2 class="analysis-heading">${labels.analysis}</h2>${entries.map((entry,index) => renderPlace(entry,translated,index,current)).join('')}</div>`
      : `<p class="analysis no-rule">${labels.noRule}</p>`);
  previousWord.disabled = current === 0;
  nextWord.disabled = current === steps.length - 1;
  document.body.classList.toggle('self-check', selfCheck);
  studyMode.classList.toggle('active', !selfCheck);
  practiceMode.classList.toggle('active', selfCheck);
  studyMode.setAttribute('aria-pressed', String(!selfCheck));
  practiceMode.setAttribute('aria-pressed', String(selfCheck));
  languageButtons.forEach(button => {
    const active = button.dataset.language === language;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

wordAnalysis.addEventListener('click', event => {
  if (!event.target.closest('.reveal')) return;
  revealed = !revealed;
  render();
});
previousWord.addEventListener('click', () => {
  if (current === 0) return;
  current--;
  revealed = false;
  render();
  document.querySelector('.lesson').scrollIntoView({block:'start'});
});
nextWord.addEventListener('click', () => {
  if (current >= steps.length - 1) return;
  current++;
  revealed = false;
  render();
  document.querySelector('.lesson').scrollIntoView({block:'start'});
});
studyMode.addEventListener('click', () => { selfCheck = false; revealed = false; render(); });
practiceMode.addEventListener('click', () => { selfCheck = true; revealed = false; render(); });
languageButtons.forEach(button => button.addEventListener('click', () => {
  language = button.dataset.language;
  try { localStorage.setItem('tajwid-practicum-language', language); } catch (_) {}
  render();
}));
render();
