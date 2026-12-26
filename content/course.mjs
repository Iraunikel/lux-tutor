import {textbook} from './inll.mjs';
import {writingTasks} from './homework.mjs';
import {cast} from './dialogues.mjs';
import {blockCards} from './training.mjs';
import {extendCourse} from './units.mjs';
import {addParadigms} from './paradigms.mjs';
import {structure} from './structures.mjs';
import {turns} from './turns.mjs';
import {timelines} from './timelines.mjs';
import {introductions} from './introductions.mjs';
import {prepareReading,preparePractice} from './bridges.mjs';
import {plan} from './plans.mjs';
import {listening} from './listening.mjs';
import {guide} from './guidance.mjs';
import {prepareLessons} from './study.mjs';
import {setReadingTasks} from './reading.mjs';
import {applyRules} from './rules.mjs';
import {chapterLessons} from './chapter-lessons.mjs';
import {microtexts} from './microtexts.mjs';
import {grammar} from './grammar.mjs';
import lloLinks from './llo-links.json' with {type:'json'};
const inll='https://sdl.inll.lu/book-a1-2017-2018-2020-2021';
const llo='https://llo.lu/en/learn/lessons/';
const provenance={source:'INLL, Schwätzt Dir Lëtzebuergesch? A1, official 2026 PDF',url:inll,license:'Protected source, linked only; original digital exercises',verification:'Source spelling checked; Russian explanations are original and need teacher review',commentary:'INLL Commentaire 2017–2021, pp. 2–6, 8–11'};
const phrase=(lb,ru,term=lb)=>({lb,ru,term,provenance});

export const lessons=[
  {
    id:'cours',chapter:0,title:'Sprooch am Cours',subtitle:'Язык, который помогает учиться',pages:'5',minutes:15,tag:'Первый разговор',
    goal:'Попросить о помощи, понять команды и обратиться к соседу по курсу.',
    intro:'На первом занятии не нужно понимать каждое слово. Нужны несколько фраз, с которыми можно спокойно попросить о помощи. Сегодня вы попробуете их в трёх ситуациях: с преподавателем, с соседом и во время задания.',
    prepare:{title:'Представьте первое занятие',situation:'Преподаватель что-то объясняет. Одно слово вам незнакомо. Какую задачу нужно решить?',options:['Узнать значение слова','Назвать свой адрес','Рассказать о работе'],answer:0,feedback:'Сначала выбираем цель общения. Сейчас учимся останавливать разговор и уточнять смысл.'},
    listen:{title:'Услышьте намерение',instruction:'Прослушайте короткую фразу. Чего хочет говорящий? Текст появится после ответа.',text:'Kënnt Dir dat widderhuelen, wannechgelift?',options:['Просит повторить','Благодарит','Спрашивает имя'],answer:0,feedback:'widderhuelen — повторять. Dir здесь означает вежливое «Вы».'},
    discover:{title:'Как устроена вежливая просьба?',pairs:[['Kënnt Dir mir hëllefen?','Можете Вы мне помочь?'],['Kanns du mir hëllefen?','Можешь ты мне помочь?']],question:'В какой фразе обращаются на «Вы»?',options:['Kënnt Dir …','Kanns du …'],answer:0,feedback:'Dir — вежливое обращение к одному человеку; du — обращение на «ты». Сравните с французскими vous и tu.'},
    explanation:'Сначала вы узнаёте фразу целиком, затем замечаете её устройство. Wat heescht …? помогает спросить о значении. Wéi seet een … op Lëtzebuergesch? — о том, как что-то сказать. Для вежливой просьбы добавляйте wannechgelift. Не нужно пока выводить все формы глаголов: используйте готовые конструкции.',
    phrases:[phrase('Wat heescht dat?','Что это означает?','heeschen'),phrase('Ech verstinn dat net.','Я этого не понимаю.','verstoen'),phrase('Kënnt Dir dat widderhuelen, wannechgelift?','Не могли бы Вы повторить это, пожалуйста?','widderhuelen'),phrase('Kanns du mir hëllefen?','Можешь мне помочь?','hëllefen'),phrase('Merci!','Спасибо!','merci'),phrase('Gär geschitt!','Пожалуйста! / Не за что.','gär'),phrase('Lauschtert!','Слушайте!','lauschteren'),phrase('Liest!','Читайте!','liesen'),phrase('Schwätzt!','Говорите!','schwätzen'),phrase('Schreift!','Пишите!','schreiwen'),phrase('Kombinéiert!','Соедините! / Сопоставьте!','kombinéieren'),phrase('Kräizt un!','Отметьте крестиком!','ukräizen'),phrase('Ënnersträicht!','Подчеркните!','ënnersträichen'),phrase('Hues du e Blat fir mech?','У тебя есть для меня лист бумаги?','Blat'),phrase('Kann ech eng Kopie kréien, wannechgelift?','Можно мне получить копию, пожалуйста?','Kopie')],
    practice:{kind:'match',title:'Команда и действие',instruction:'Выберите перевод для каждой команды.',items:[['Lauschtert!','Слушайте!'],['Liest!','Читайте!'],['Schwätzt!','Говорите!'],['Schreift!','Пишите!']]},
    guided:{title:'Соберите просьбу',tokens:['widderhuelen,','Dir','wannechgelift?','Kënnt','dat'],answer:'Kënnt Dir dat widderhuelen, wannechgelift?'},
    speaking:{title:'Теперь произнесите просьбу',instruction:'Обратитесь к преподавателю и попросите повторить. Сначала послушайте образец, затем запишите свой голос.',expected:'Kënnt Dir dat widderhuelen, wannechgelift?'},
    transfer:{title:'На настоящем занятии',instruction:'Вы не поняли слово в объяснении. Запишите свой ответ: можно спросить о значении, сказать, что вы не поняли, или попросить повторить.',cue:'Выберите подходящую фразу сами.',model:'Wat heescht dat?',accepted:['wat heescht','ech verstinn','widderhuelen'],feedback:'Для этой ситуации подходят несколько разных ответов. Проверьте, передаёт ли ваша фраза нужный смысл, и сравните с образцом. Свободный ответ здесь не получает автоматической оценки.'},
    takeaway:'Можно не понимать всё и при этом продолжать разговор. В следующий раз на курсе попробуйте одну из этих фраз.',
    sources:[{title:'INLL · Sprooch am Cours, p. 5',url:inll},{title:'Commentaire · методика',url:'https://sdl.inll.lu/wp-content/uploads/2023/03/inl-a1_2021-commentaire-1.1.pdf'}],
    faq:[['Почему Dir с большой буквы?','В этих примерах Dir обозначает вежливое обращение «Вы». Для обращения к другу используем du.'],['Нужно ли учить каждое слово?','Сначала узнавайте намерение и запоминайте готовые фразы. Активный словарь на этом шаге может быть меньше того, что вы понимаете.'],['Можно ли попросить ещё раз?','Да. В учебной практике повторяйте сколько нужно. Для проверки аудирования попробуйте сначала обойтись двумя или тремя прослушиваниями.']]
  },
  {
    id:'moien',chapter:1,title:'Moien an Äddi',subtitle:'Поздороваться и попрощаться',pages:'8–9',minutes:12,tag:'Знакомство',
    goal:'Поздороваться, выбрать подходящее прощание и начать короткий разговор.',
    intro:'Вы встречаете соседку утром и прощаетесь с ней у двери. Сегодня важны две маленькие, но законченные задачи: начать контакт и доброжелательно его завершить. Сначала слушаем, затем пробуем сами.',
    prepare:{title:'Утро у входа в школу',situation:'Вы встречаете человека впервые за день. Что уместно сделать сначала?',options:['Поздороваться','Пожелать спокойной ночи','Сразу попрощаться'],answer:0,feedback:'Ситуация подсказывает намерение ещё до того, как вы узнали все слова.'},
    listen:{title:'Встреча или прощание?',instruction:'Прослушайте фразу и определите, начинается разговор или заканчивается.',text:'Moien! Wéi geet et?',options:['Начинается разговор','Разговор заканчивается','Называют адрес'],answer:0,feedback:'Moien — приветствие. Оно подходит не только для утра.'},
    discover:{title:'Узнайте знакомое',pairs:[['Gudde Moien!','Доброе утро!'],['Gutt Nuecht!','Спокойной ночи!']],question:'Что вы скажете перед сном?',options:['Gutt Nuecht!','Gudde Moien!'],answer:0,feedback:'Moien в коротком приветствии и Gudde Moien — не совсем одна и та же формула: второе явно обозначает утро.'},
    explanation:'Moien — универсальное приветствие в течение дня. Gudde Moien, Gudde Mëtteg и Gudden Owend привязаны к времени суток. Äddi и Awar завершают разговор. В этом уроке запоминаем формулы целиком; изменение gudde / gudden подробно разберём с n-Reegel.',
    phrases:[phrase('Moien!','Здравствуйте! / Привет!','moien'),phrase('Gudde Moien!','Доброе утро!','Moien'),phrase('Gudde Mëtteg!','Добрый день!','Mëtteg'),phrase('Gudden Owend!','Добрый вечер!','Owend'),phrase('Äddi!','До свидания!','äddi'),phrase('Awar!','До свидания!','awar'),phrase('Gutt Nuecht!','Спокойной ночи!','Nuecht'),phrase('Wéi geet et?','Как дела?','goen')],
    practice:{kind:'match',title:'Выберите ситуацию',instruction:'Сопоставьте выражения и их смысл.',items:[['Moien!','Приветствие'],['Äddi!','Прощание'],['Gutt Nuecht!','Перед сном'],['Gudden Owend!','Вечером при встрече']]},
    guided:{title:'Приветствие вечером',tokens:['Owend!','Gudden'],answer:'Gudden Owend!'},
    speaking:{title:'Первый контакт',instruction:'Поздоровайтесь и спросите, как дела. Это образец для повторения; свой вариант вы попробуете на следующем шаге.',expected:'Moien! Wéi geet et?'},
    transfer:{title:'На улице в Люксембурге',instruction:'Вы выходите из небольшого магазина. Попрощайтесь голосом. После записи прослушайте себя.',cue:'Разговор заканчивается.',model:'Äddi!',accepted:['äddi','awar','awuer'],feedback:'Обычное короткое прощание — Äddi или Awar. Автоматическое распознавание коротких слов бывает нестабильным: если текст неожиданный, сначала переслушайте запись.'},
    takeaway:'Попробуйте поздороваться и попрощаться на люксембургском во время следующей небольшой покупки.',
    sources:[{title:'INLL · Kapitel 1, аудио 01–02',url:inll+'/kapitel-1/'},{title:'LOD · moien',url:'https://lod.lu/artikel/MOIEN2'}],
    faq:[['Moien можно говорить после полудня?','Да, короткое Moien используется как приветствие в течение дня. Gudde Moien буквально означает «доброе утро».'],['Почему здесь gudden?','Перед Owend конечное n сохраняется. На этом шаге запомните Gudden Owend целиком; подробная n-Reegel относится к теме Wien ass dat?'],['Как услышать носителя?','Откройте словарь, найдите moien и воспроизведите аудио LOD. В разделе источников также есть оригинальное аудио INLL на его сайте.']]
  },
  {
    id:'alphabet',chapter:1,title:'D’Alphabet',subtitle:'Услышать, назвать, продиктовать',pages:'12',minutes:18,tag:'Буквы и имена',
    goal:'Различать названия букв и продиктовать короткое имя.',
    intro:'В Люксембурге часто просят продиктовать имя или адрес. Сначала соотнесём буквы с их названиями, затем запишем короткое имя на слух и попробуем произнести его сами. Для букв особенно полезна оригинальная запись INLL или видео LLO: синтез отдельных букв может ошибаться.',
    prepare:{title:'Имя не расслышали',situation:'Сотрудник записывает ваше имя и спрашивает, как оно пишется. Что поможет?',options:['Продиктовать по буквам','Назвать день недели','Повторить адрес'],answer:0,feedback:'Мы учимся не только произносить слово, но и передавать его написание.'},
    listen:{title:'Короткое имя на слух',instruction:'В синтезированной фразе называют имя. Услышьте и выберите его написание. Это проверка понимания целой фразы, не проверка названий букв.',text:'Ech heeschen Tom.',options:['Tom','Tim','Tam'],answer:0,feedback:'В этом примере нужно узнать имя в контексте. Затем переходите к оригинальному алфавиту по ссылке LLO ниже.'},
    discover:{title:'Буква и её название',pairs:[['B · bee','Как называется буква B'],['D · dee','Как называется буква D']],question:'Какая буква называется dee?',options:['D','B','T'],answer:0,feedback:'Название буквы нужно отличать от звука в слове. Сравните B и D в оригинальной записи.'},
    explanation:'Названия букв в люксембургском не совпадают полностью ни с английскими, ни с французскими. Например, J — jott, Y — igrek, W — wee. Ä, Ë, Ö, Ü называют с уточнением mat Trema; É — E mat Accent aigu. В таблице приведены написания названий из учебника. Не используйте синтез отдельной буквы как единственный эталон.',
    phrases:[phrase('Wéi schreift een dat?','Как это пишется?','schreiwen'),phrase('Kënnt Dir dat buschtawéieren, wannechgelift?','Не могли бы Вы продиктовать это по буквам?','buschtawéieren'),phrase('Mäin Numm ass Tom.','Меня зовут Том.','Numm'),phrase('Mäi Virnumm ass Tom.','Моё имя — Том.','Virnumm'),phrase('Mäi Familljennumm ass Weber.','Моя фамилия — Вебер.','Familljennumm')],
    practice:{kind:'alphabet',title:'Названия букв',instruction:'Откройте оригинальный урок LLO или аудио INLL и сопоставляйте запись с таблицей. Затем выберите нужные буквы.',items:[['bee','B'],['jott','J'],['wee','W'],['igrek','Y']]},
    guided:{title:'Как это пишется?',tokens:['dat?','een','schreift','Wéi'],answer:'Wéi schreift een dat?'},
    speaking:{title:'Попросите продиктовать',instruction:'Произнесите вопрос. Затем прослушайте себя и сравните с образцом.',expected:'Wéi schreift een dat?'},
    transfer:{title:'Продиктуйте своё имя',instruction:'Назовите своё имя и произнесите его по буквам. Отдельные буквы и имена ASR распознаёт нестабильно: расшифровка здесь справочная. Сверьте последовательность самостоятельно с таблицей.',cue:'Mäi Virnumm ass …',model:'Mäi Virnumm ass Tom.',accepted:[],feedback:'Проверьте себя: назвали ли вы имя, затем каждую букву в правильном порядке? Здесь нет автоматического фонетического оценивания.'},
    takeaway:'Запишите произнесённые буквы своего имени. На следующем занятии попробуйте продиктовать его без таблицы.',
    sources:[{title:'LLO · D’Alphabet, видео и 4 упражнения',url:llo+'LB_LU_A1_VOCABULARY_D_ALPHABET_PARTIE_1'},{title:'INLL · аудио 10–15 и Zousazmaterial',url:inll+'/kapitel-1/'}],
    faq:[['Почему распознавание букв ошибается?','Одиночная буква почти не даёт контекста модели ASR. Модель может записать её как слово или пропустить. Это не доказывает ошибку в вашем произношении.'],['Можно ли слушать буквы через синтез?','Для вопроса и фразы синтез полезен. Для эталона отдельных букв пока используйте оригинальную запись INLL и видео LLO.'],['Как назвать диакритику?','В учебнике указано: Ä — A mat Trema; Ë — E mat Trema; É — E mat Accent aigu; È — E mat Accent grave; Ö и Ü — mat Trema.']]
  }
];
lessons.push(...chapterLessons);
const relatedLLO={cours:['Basesch Instruktiounen'],moien:['Begréissungen'],feeling:['Wéi geet et?','Wéi geet et ...? Personalpronomen: Dativ'],name:['Säin Numm soen','Sech virstellen','Reegelméisseg Verben: heeschen'],alphabet:["D'Alphabet",'Alphabet'],who:['Artikel + Virnumm','n-Reegel'],origin:["D'Faarwen",'Lokal Prepositioune fir Länner an Uertschaften'],languages:["Iwwer d'Nationalitéit an d'Sprooche schwätzen",'Nationalitéit: männlech a weiblech Formen'],school:['Sech virstellen','Negatioun mat „keen/keng“ an „net“'],overview1:['Onreegelméisseg Verben: sinn','Onreegelméisseg Verben: kommen'],country:['Interessant Informatiounen iwwer Lëtzebuergesch'],seasons:['Deeg, Méint, Joreszäiten'],numbers:["D'Zuelen",'Zuelen'],phone:['Zuelen'],days:['Deeg, Méint, Joreszäiten'],birthday:['Ordinalzuelen','W-Fro: Wéini ...?'],address:['Lokal Prepositioune fir Länner an Uertschaften','W-Fro: Wou ...?'],email:["D'Alphabet"],family:['D’Famill virstellen','Onreegelméisseg Verben: hunn'],citizen:['Sech virstellen'],overview2:['W-Froen: Widderhuelung','Onreegelméisseg Verben: hunn'],festivals:['Feierdeeg']};
for(const lesson of lessons){
 for(const name of relatedLLO[lesson.id]||[]){const item=lloLinks.find(x=>x.name.trim().replace(/\s+/g,' ')===name);if(item&&!lesson.sources.some(s=>s.url===item.url))lesson.sources.push({title:`LLO · ${item.name.trim()}`,url:item.url});}
}

export const alphabet=[['A','a'],['B','bee'],['C','tsee'],['D','dee'],['E','ee'],['F','eff'],['G','gee'],['H','ha'],['I','i'],['J','jott'],['K','ka'],['L','ell'],['M','emm'],['N','enn'],['O','o'],['P','pee'],['Q','ku'],['R','är'],['S','ess'],['T','tee'],['U','u'],['V','fau'],['W','wee'],['X','iks'],['Y','igrek'],['Z','tsett']];

export const roadmap=[
 {chapter:0,title:'Перед первым занятием',range:'стр. 5',topics:[['cours','Sprooch am Cours','5']]},
 {chapter:1,title:'Знакомиться и рассказывать о себе',range:'стр. 8–21',topics:[['moien','Moien an Äddi','8–9'],['feeling','Wéi geet et?','10'],['name','Wéi heescht Dir?','11'],['alphabet','D’Alphabet','12'],['who','Wien ass dat? · n-Reegel','13'],['origin','Vu wou kommt Dir? · Faarwen','14–15'],['languages','Länner, Leit a Sproochen','16–17'],['school','An der Sproocheschoul','18'],['overview1','Op ee Bléck','19'],['country','D’Land Lëtzebuerg','20–21']]},
 {chapter:2,title:'Числа, даты и личные данные',range:'стр. 22–35',topics:[['seasons','1, 2, 3… · Joreszäiten','22–23'],['numbers','D’Zuelen','24'],['phone','Wéi ass d’Telefonsnummer?','25'],['days','Wat fir en Dag ass haut?','26'],['birthday','Wéini hutt Dir Gebuertsdag?','27'],['address','Wou wunnt Dir?','28'],['email','Wéi ass Är E-Mail-Adress?','29'],['family','Sidd Dir bestuet? · ue–ou–o','30–31'],['citizen','Um Bierger-Center','32'],['overview2','Op ee Bléck','33'],['festivals','Fester a Feierdeeg zu Lëtzebuerg','34–35']]},
 {chapter:3,title:'Op der Aarbecht',range:'стр. 36–49',topics:[]},
 {chapter:4,title:'Aarbecht a Fräizäit',range:'стр. 50–67',topics:[]},
 {chapter:5,title:'Am Supermarché',range:'стр. 68–81',topics:[]},
 {chapter:6,title:'Famill a Frënn',range:'стр. 82–99',topics:[]}
];

export const sourceCatalog=[
 {id:'book',name:'Учебник INLL A1',state:'Официальное издание',scope:'Введение и главы 1–6. Новые занятия следуют темам страниц 36–99 официального издания. Упражнения и диалоги адаптированы для самостоятельного обучения. Справочные приложения не выделены в уроки.',url:'https://sdl.inll.lu/wp-content/uploads/2026/12/SDL-A1-2026-%C2%A9-INLL-All-Rechter-virbehalen.pdf',license:'Страницы не включены в приложение. Ссылка ведёт на официальную редакцию для личного некоммерческого использования.'},
 {id:'commentary',name:'INLL Commentaire 2017–2021',state:'Прочитан официальный PDF',scope:'Приоритет устной речи; подготовка → понимание → практика → перенос в личную ситуацию; раздельное развитие рецептивных и продуктивных навыков.',url:'https://sdl.inll.lu/wp-content/uploads/2023/03/inl-a1_2021-commentaire-1.1.pdf',license:'Официальная публикация; открытая лицензия не обнаружена'},
 {id:'speech',name:'Sproochmaschinn',state:'Реальные TTS и ASR проверены',scope:'Сессия без API-ключа. Голоса Claude, Max, Maxine. Распознавание в режиме verbatim. Фонетическая оценка не предоставляется.',url:'https://sproochmaschinn.lu/',license:'API — некоммерческое использование. 10 TTS запросов в минуту на сессию.'},
 {id:'lod',name:'LOD · словарь и аудио',state:'API и запись слова проверены',scope:'Написание, IPA, переводы, формы и грамматика из статьи. Данные API — CC0. Для аудио примеров нужно отдельно проверять набор и лицензию; они здесь не импортируются.',url:'https://data.public.lu/en/datasets/letzebuerger-online-dictionnaire-lod-linguistesch-daten/',license:'Данные CC0; примеры: женский голос CC0, мужской CC BY-NC'},
 {id:'llo',name:'LLO · программа A1',state:'Алфавит и каталог проверены',scope:'16 тематических блоков A1. Алфавит: видео и четыре упражнения. Дополнительные занятия открываются на LLO. Основные задания доступны прямо в курсе. Встраивание не подтверждено.',url:'https://llo.lu/en/learn/PROGRESS_IN_THE_LANGUAGE_LB_LU/A1',license:'Копирование запрещено без письменного разрешения; только ссылки'},
 {id:'inll-audio',name:'INLL · аудио и дополнительные задания',state:'Проверены каталоги шести глав',scope:'156 записей INLL распределены по страницам и упражнениям шести глав и двух разделов повторения. В мини-тестах глав 3–6 звучат авторские диалоги Max и Maxine. Есть Zousazmaterial и ответы. Транскрипции — в конце учебника. Прямая публикация копий не разрешена.',url:inll,license:'Записи загружаются напрямую с сайта INLL по нажатию. Копии в приложение не включены.'},
 {id:'lod-mcp',name:'LOD-MCP · OpenSprooch',state:'Код проверен, сервер не установлен',scope:'Сторонняя MIT-обёртка над официальным LOD API. В приложении используется прямой REST API; установка MCP не нужна.',url:'https://github.com/OpenSprooch/lod-mcp',license:'MIT (код обёртки)'},
 {id:'models',name:'Локальные речевые модели ZLS',state:'Model cards проверены',scope:'Max: CC BY-NC 4.0; Maxine: MIT; Whisper Luxembourgish: MIT. Coqui/Synthesizer и faster-whisper/CTranslate2. Минимальная RAM/VRAM не указана; локальный запуск и производительность не проверены.',url:'https://huggingface.co/ZLSCompLing',license:'Лицензия зависит от модели'}
];

applyRules(grammar);
setReadingTasks(microtexts);prepareReading(microtexts);
prepareLessons(lessons,alphabet,microtexts);lessons.forEach(guide);lessons.forEach(listening);lessons.forEach(plan);lessons.forEach(preparePractice);lessons.forEach(structure);
for(const l of lessons){addParadigms(l);l.introduction=introductions[l.id];l.timeline=timelines[l.id].map((t,i)=>({...t,prompt:turns[l.id]?.[i+1]}));l.blocks[0].title="Вступление и план";}
lessons.sort((a,b)=>parseInt(a.pages)-parseInt(b.pages));
const seenCards=new Set();
export const cards=[];
// Register each batch completely, including block-only phrases. Later units
// can then reuse existing review IDs without stealing their progress.
function registerCards(units,texts,rules){
cards.push(...[...units.flatMap(l=>l.phrases.map((p,i)=>({...p,id:`${l.id}:${i}`,kind:'phrase',lessonId:l.id,topic:l.title}))),...texts.flatMap(t=>t.lines.map((line,i)=>({...line,id:`text:${t.id}:${i}`,kind:'phrase',lessonId:t.lessonId,topic:t.title,term:line.lb,provenance:t.source})))].filter(p=>{const key=p.lb.toLocaleLowerCase('lb').replace(/[’‘]/g,"'");if(seenCards.has(key))return false;seenCards.add(key);return true;}));
cards.push(...rules.flatMap(g=>g.checks.map((c,i)=>({id:`grammar:${g.id}:${i}`,kind:'grammar',lessonId:g.lessonIds[0],topic:g.title,lb:c.answer,ru:c.prompt,task:c.task,term:c.answer,provenance:{source:g.source,url:inll,license:'Original teaching exercise',verification:'Source-based example'}}))));
for(const l of units)for(const block of l.blocks){
 for(const item of block.items||[]){
  const key=item.lb.toLocaleLowerCase('lb');
  const letter=!!item.symbol;
  let card=!letter&&cards.find(c=>c.lb.toLocaleLowerCase('lb')===key);
  if(!card){
   card={...item,id:letter?'letter:'+item.symbol:l.id+':extra:'+l.blocks.indexOf(block)+':'+block.items.indexOf(item),lessonId:l.id,topic:l.title,kind:'phrase',provenance,term:item.lb};
   cards.push(card);
   if(!letter)seenCards.add(key.replace(/[’‘]/g,"'"));
  }
  item.cardId=card.id;
 }
}
}
registerCards(lessons,microtexts,grammar);
const counts=[lessons.length,microtexts.length,grammar.length];
extendCourse({lessons,roadmap,microtexts,grammar,inll});
registerCards(lessons.slice(counts[0]),microtexts.slice(counts[1]),grammar.slice(counts[2]));
for(const l of lessons)if(/^overview[1-6]$/.test(l.id))l.reviewChapters=[l.chapter];
import a2 from './a2/lessons.json' with {type:'json'};
import a2Audio from './a2/audio.json' with {type:'json'};
import b1 from './b1/lessons.json' with {type:'json'};
import b1Audio from './b1/audio.json' with {type:'json'};

import reviews from './reviews/lessons.json' with {type:'json'};
import reviewAudio from './reviews/audio.json' with {type:'json'};

// Keep the original question, reply and grammar card IDs. A review has
// its own lesson progress, but recalling an item updates its existing history.
function reviewUnit(r,units){
 const [first,second,practice]=r.fromLessons.map(id=>units.find(u=>u.id===id));
 const items=[...first.items.slice(0,2),...second.items.slice(0,2),...practice.items.slice(4)];
 const [,b,c,d,,,g]=items;
 const textbook=r.textbook??[];
 return {...r,items,textbook,grammarRef:practice.id,topic:practice.topic,rule:practice.rule,focus:practice.focus,
  first:first.title,second:second.title,more:practice.title,scene:first.title+' / '+second.title,
  question:c.lb,gloss:c.ru,options:[d.lb,b.lb,g.lb],evidence:3,reply:[3],
  task:'Ответьте на вопрос по памяти. Затем измените одну деталь в своём ответе. '+c.lb,
  prep:'Это два отдельных разговора. Прочитайте каждый вопрос и подберите к нему ответ.',
  inllTrack:textbook[0]?.first,listenFor:textbook[0]?.prompt,reviewPages:r.reviewChapters.length>1?r.pages:undefined};
}
function addLevel(level,units,audio,inll,titles){
 const timings={...audio,...reviewAudio};
 const batch=units.flatMap((u,i)=>{
  if(units[i+1]?.chapter===u.chapter)return [u];
  const end=reviews.filter(r=>r.id.startsWith(level.toLowerCase()+'-')&&r.chapter===u.chapter);
  return [u,...end.map(r=>reviewUnit(r,units))];
 });
 const chapters=titles.map((title,i)=>{
  const group=batch.filter(u=>u.chapter===i+1);
  return {level,chapter:i+1,title,range:group[0].pages.split('–')[0]+'–'+group.at(-1).pages.split('–').at(-1),topics:[]};
 });
 const before=[lessons.length,microtexts.length,grammar.length];
 extendCourse({lessons,roadmap:chapters,microtexts,grammar,inll,batch,timings,level});
 registerCards(lessons.slice(before[0]),microtexts.slice(before[1]),grammar.slice(before[2]));
 roadmap.push(...chapters);
 sourceCatalog.push({id:'book-'+level.toLowerCase(),name:'INLL · Schwätzt Dir Lëtzebuergesch? '+level,state:'Главы 1–'+titles.length,scope:'Авторские занятия по темам учебника. Страницы и номера записей указаны по материалам INLL.',url:inll+'/',license:'© INLL'});
}
addLevel('A2',a2,a2Audio,'https://sdl.inll.lu/book-a2-2017',
 ['An der Stad','Wunnen','Mäin Dag','Kleeder a Charakter','Vakanz a Pläng','Am Quartier','Gesondheet','Widderhuelung']);
addLevel('B1',b1,b1Audio,'https://sdl.inll.lu/book-b1-2020-2021',
 ['Liewensetappen','Erausgoen a soziaalt Liewen','Preventioun a Gesondheet','Aarbecht a Projeten','Wunnen a Mobilitéit','Politik a Gesellschaft']);
// Keep the listener’s preferred voice outside a dialogue, except for
// phrases where the speaker explicitly introduces themselves.
for(const t of microtexts)cast(t);
for(const item of [...cards,...lessons.flatMap(l=>l.blocks.flatMap(b=>b.items??[]))]){
 const identity=/(?:Ech heeschen|Ech sinn|Mäin Numm ass) (?:den |d[’'])?(Tom|Anna)\b/i.exec(item.lb);
 if(identity)item.voice=identity[1].toLowerCase()==='tom'?'max':'maxine';
}
// A translation alone cannot distinguish synonymous constructions during mixed review.
for(const c of cards){
 if(/^Mäin Numm ass (Anna|Tom)\.$/.test(c.lb))c.task='Представьтесь через «моё имя».';
 if(/^Ech heeschen (Anna|Tom)\.$/.test(c.lb))c.task='Используйте глагол «зваться».';
 if(c.lb==='Wéi ass Ären Numm?')c.task='Спросите буквально «Как Ваше имя?».';
 if(c.lb==='Wéi heescht Dir?')c.task='Задайте вопрос с глаголом «зваться».';
 if(c.lb==='T, O, M.')c.task='Продиктуйте имя Tom названиями букв. Сверьте порядок букв.';
}
export const course={lessons,alphabet,roadmap,microtexts,grammar,cards,sources:sourceCatalog,stage:'learning-preview',note:'Курс A1, A2 и B1 · 20 глав, микротексты, карточки и практика вслух. После смысловых блоков — вспоминание и применение грамматики к новому примеру. Фонетические оценки и свободный AI-диалог не входят в текущий объём. Это не полная цифровая копия всех упражнений учебника.'};

// Include shared phrases once per lesson, regardless of which lesson first
// introduced them. The account totals use unique card IDs across lessons.
for(const l of lessons)l.cardIds=[...new Set(l.blocks.flatMap(b=>blockCards(course,l,b)))];

for(const l of lessons){l.homework=writingTasks(course,l);if(!l.textbook)l.textbook=textbook(l)}
