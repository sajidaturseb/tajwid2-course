(() => {
  'use strict';
  const ayat = TAJWID_FATIHA_DATA.surah.ayat;
  const cards = window.FATIHA_COMPLETE;
  const pairNames = {
    ru:[['Хамс','Джахр'],['Шидда','Байния','Рахава'],['Истигаля','Истифаль'],['Итбак','Инфитах'],['Изляк','Исмат']],
    tt:[['Һәмс','Җәһр'],['Шиддә','Бәйния','Рахава'],['Истигълә','Истифаль'],['Итбак','Инфитәх'],['Изләк','Исмәт']]
  };
  const ui={
    ru:{verse:'Аят',previous:'← Предыдущий аят',next:'Следующий аят →',end:'К началу →',
      prompt:'Найдите букву с сукуном. Назовите её свойства и махрадж.',
      open:'Открыть разбор',seen:'Уже разбирали эту букву:',return:'← Вернуться к слову, откуда перешли',
      readAgain:'Произнесите найденную букву в этом слове из её махраджа.',
      paired:'Парные свойства',unpaired:'Непарные свойства',none:'Нет отдельного непарного свойства',
      group:'Махрадж',sukun:'Сукун',shadda:'Шадда: первая часть буквы без огласовки',
      qalqala:'Калькаля здесь названа как свойство буквы. При слитном чтении шадда не даёт отдельного отскока.'},
    tt:{verse:'Аять',previous:'← Алдагы аять',next:'Киләсе аять →',end:'Башына →',
      prompt:'Сәкенле хәрефне табыгыз. Аның сыйфатларын һәм мәхраҗын әйтегез.',
      open:'Тикшерүне ачу',seen:'Бу хәрефне инде тикшергән идек:',return:'← Килгән сүзгә кире кайту',
      readAgain:'Табылган хәрефне бу сүздә үз мәхраҗыннан әйтегез.',
      paired:'Парлы сыйфатлар',unpaired:'Парсыз сыйфатлар',none:'Аерым парсыз сыйфат юк',
      group:'Мәхраҗ',sukun:'Сәкен',shadda:'Шәһдә: хәрефнең беренче өлеше сәкенле',
      qalqala:'Калькаля монда хәрефнең сыйфаты буларак атала. Тоташ укыганда шәһдә аерым бәрелеш ясамый.'}
  };
  const $=id=>document.getElementById(id);
  let lang='ru';
  try{lang=localStorage.getItem('tajwid1-practicum-lang')==='tt'?'tt':'ru';}catch(e){}
  let verseIndex=0;
  let returnSpot=null;
  const byWord=new Map();
  const sourceByLetter=new Map();
  for(const card of cards){
    const verse=ayat.find(v=>v.number===card.verseNo);
    const wordIndex=verse.words.findIndex(w=>w.text===card.word);
    if(wordIndex<0)throw new Error('Card word not found: '+card.word);
    const key=card.verseNo+':'+wordIndex;
    if(!byWord.has(key))byWord.set(key,[]);
    byWord.get(key).push(card);
    if(!sourceByLetter.has(card.letter))sourceByLetter.set(card.letter,{
      verseIndex:ayat.findIndex(v=>v.number===card.verseNo),wordIndex,word:card.word,card
    });
  }
  function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
  function markedLetters(word){
    const groups=[];
    for(const ch of word){
      if(/\p{M}/u.test(ch)){if(groups.length)groups[groups.length-1].marks+=ch;}
      else groups.push({letter:ch,marks:''});
    }
    return [...new Set(groups.filter(g=>/[\u0651\u0652]/.test(g.marks)).map(g=>g.letter))];
  }
  function propertyLine(title,values){
    const row=el('div','property-line'); row.append(el('strong','property-label',title));
    const chips=el('div','property-chips'); values.forEach(v=>chips.append(el('span','property-chip',v)));
    row.append(chips);return row;
  }
  function renderLetter(card){
    const box=el('div','reading-letter');
    const heading=el('div','reading-letter-head');
    heading.append(el('span','reading-letter-symbol',card.letter));
    const name=el('div'); name.append(el('strong','',card.name[lang]));
    name.append(el('small','',card.kind==='sukun'?ui[lang].sukun:ui[lang].shadda));
    heading.append(name);box.append(heading);
    const sample=el('div','reading-letter-word arabic');sample.lang='ar';sample.innerHTML=card.wordHtml;box.append(sample);
    box.append(el('p','reading-again',ui[lang].readAgain));
    box.append(propertyLine(ui[lang].paired,card.pairs.map((n,i)=>pairNames[lang][i][n])));
    box.append(propertyLine(ui[lang].unpaired,card.unpaired.length?card.unpaired:[ui[lang].none]));
    const makhraj=el('div','reading-makhraj');
    makhraj.append(el('strong','',ui[lang].group+' · '+card.group[lang]));
    const arabic=el('span','mahraj-term',card.term);arabic.lang='ar';makhraj.append(arabic);
    makhraj.append(el('span','',card.makhraj[lang]));
    box.append(makhraj);
    if(card.kind==='shadda'&&card.unpaired.includes('Калькаля'))box.append(el('p','answer-note',ui[lang].qalqala));
    return box;
  }
  function renderWord(word,i,verse){
    const box=el('article','reading-word');
    box.id='word-'+verse.number+'-'+i;
    const arabic=el('div','reading-word-arabic arabic',word.text);arabic.lang='ar';box.append(arabic);
    const found=byWord.get(verse.number+':'+i)||[];
    if(found.length){
      box.append(el('p','reading-prompt',ui[lang].prompt));
      const details=el('details','word-detail');
      details.append(el('summary','',ui[lang].open));
      const content=el('div','word-detail-content');
      found.forEach(card=>content.append(renderLetter(card)));
      details.append(content);box.append(details);
    }
    const repeated=markedLetters(word.text).map(letter=>sourceByLetter.get(letter)).filter(source=>
      source&&(source.verseIndex<verseIndex||(source.verseIndex===verseIndex&&source.wordIndex<i))
    );
    if(repeated.length){
      const revisit=el('div','revisit');
      revisit.append(el('span','revisit-label',ui[lang].seen));
      for(const source of repeated){
        const link=el('a','revisit-link');link.href='#word-'+(source.verseIndex+1)+'-'+source.wordIndex;
        link.append(document.createTextNode(source.card.name[lang]+' ('+source.card.letter+') — '));
        const previousWord=el('span','arabic',source.word);previousWord.lang='ar';link.append(previousWord);
        link.append(document.createTextNode(' · '+ui[lang].verse+' '+(source.verseIndex+1)+' →'));
        link.addEventListener('click',event=>{
          event.preventDefault();returnSpot={verseIndex,wordIndex:i};
          goToWord(source.verseIndex,source.wordIndex,true);
        });
        revisit.append(link);
      }
      box.append(revisit);
    }
    return box;
  }
  function renderNav(){
    const nav=$('verse-nav');nav.replaceChildren();
    ayat.forEach((v,i)=>{
      const b=el('button',i===verseIndex?'verse-tab active':'verse-tab',String(i+1));
      b.type='button';b.setAttribute('aria-label',ui[lang].verse+' '+(i+1));
      if(i===verseIndex)b.setAttribute('aria-current','step');
      b.addEventListener('click',()=>go(i));nav.append(b);
    });
  }
  function render(){
    document.documentElement.lang=lang;
    document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('active',b.dataset.lang===lang));
    const verse=ayat[verseIndex];
    $('progress-copy').textContent=ui[lang].verse+' '+verse.number+' / '+ayat.length;
    $('progress-fill').style.width=((verseIndex+1)/ayat.length*100)+'%';
    $('verse-title').textContent=ui[lang].verse+' '+verse.number;
    $('number-tile').textContent=String(verse.number).padStart(2,'0');
    $('verse').textContent=verse.verse;
    renderNav();
    $('return-to-word').hidden=!returnSpot;
    $('return-to-word').textContent=ui[lang].return;
    const flow=$('word-flow');flow.replaceChildren();
    verse.words.forEach((word,i)=>flow.append(renderWord(word,i,verse)));
    $('prev-verse').textContent=ui[lang].previous;$('prev-verse').disabled=verseIndex===0;
    $('next-verse').textContent=verseIndex===ayat.length-1?ui[lang].end:ui[lang].next;
  }
  function go(i){returnSpot=null;verseIndex=i;render();$('practice').scrollIntoView({block:'start',behavior:'smooth'});}
  function goToWord(toVerse,toWord,open){
    verseIndex=toVerse;render();
    const target=$('word-'+(toVerse+1)+'-'+toWord);
    if(open){const details=target.querySelector('details');if(details)details.open=true;}
    target.scrollIntoView({block:'center',behavior:'smooth'});
  }
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
    lang=b.dataset.lang;try{localStorage.setItem('tajwid1-practicum-lang',lang);}catch(e){}render();
  }));
  $('prev-verse').addEventListener('click',()=>{if(verseIndex>0)go(verseIndex-1);});
  $('return-to-word').addEventListener('click',()=>{
    if(!returnSpot)return;
    const spot=returnSpot;returnSpot=null;goToWord(spot.verseIndex,spot.wordIndex,false);
  });
  $('next-verse').addEventListener('click',()=>{
    if(verseIndex<ayat.length-1)go(verseIndex+1);else location.href=window.READING_INDEX_URL||'complete-index.html';
  });
  render();
})();
