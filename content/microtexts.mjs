const make=(id,lessonId,title,level,lines,question,options,answer=0)=>({id,lessonId,title,level,lines:lines.map(([lb,ru])=>({lb,ru})),question,options,answer,source:{type:'original-course-text',basis:'Vocabulary and constructions from user-supplied INLL A1 pp. 5–35, current orthography',license:'Original teaching text',status:'Source-based draft; no native-speaker review yet'}});
export const microtexts=[
 make('help','cours','На первом занятии','Начало',[
  ['Moien! Ech léiere Lëtzebuergesch.','Здравствуйте! Я учу люксембургский.'],
  ['Ech hunn eng Fro. Wat heescht dat?','У меня вопрос. Что это означает?'],
  ['Kënnt Dir mir hëllefen, wannechgelift?','Не могли бы Вы мне помочь, пожалуйста?'],
  ['Merci!','Спасибо!']], 'Что нужно говорящему?',['Помощь с непонятным словом','Новый адрес','Номер телефона']),
 make('morning','moien','Маленький разговор утром','Kapitel 1',[
  ['Gudde Moien, Anna!','Доброе утро, Анна!'],['Moien, Tom! Wéi geet et?','Привет, Том! Как дела?'],['Mir geet et gutt. An dir?','У меня всё хорошо. А у тебя?'],['Och gutt. Merci!','Тоже хорошо. Спасибо!']], 'Как чувствует себя Том?',['Хорошо','Плохо','В тексте не сказано']),
 make('goodbye','moien','Вечер у выхода','Kapitel 1',[
  ['Äddi, Anna!','Пока, Анна!'],['Äddi, Tom! Bis muer!','Пока, Том! До завтра!'],['Schéinen Owend!','Хорошего вечера!'],['Merci, gläichfalls!','Спасибо, взаимно!']], 'В какой момент звучит этот разговор?',['При прощании','При знакомстве','При диктовке имени']),
 make('how-are-you','feeling','Вежливо спросить о делах','Kapitel 1',[
  ['Gudde Moien, Madamm Weber.','Доброе утро, госпожа Вебер.'],['Wéi geet et Iech?','Как у Вас дела?'],['Ganz gutt, merci. An Iech?','Очень хорошо, спасибо. А у Вас?'],['Mir geet et och gutt.','У меня тоже всё хорошо.']], 'Собеседники обращаются друг к другу…',['На «Вы»','На «ты»','Без обращения']),
 make('anna','name','Познакомьтесь: Анна','Kapitel 1',[
  ['Moien! Mäin Numm ass Anna Weber.','Здравствуйте! Меня зовут Анна Вебер.'],['Mäi Virnumm ass Anna.','Моё имя — Анна.'],['Mäi Familljennumm ass Weber.','Моя фамилия — Вебер.'],['Ech léiere Lëtzebuergesch.','Я учу люксембургский.']], 'Какова фамилия Анны?',['Weber','Anna','Tom']),
 make('spell','alphabet','Как это пишется?','Kapitel 1',[
  ['Wéi heescht Dir?','Как Вас зовут?'],['Ech heeschen Tom.','Меня зовут Том.'],['Wéi schreift een dat?','Как это пишется?'],['T, O, M.','T, O, M.']], 'Что просит уточнить собеседник?',['Написание имени','Место проживания','Возраст']),
 make('meet-tom','who','Два знакомых','Kapitel 1',[
  ['Wien ass dat?','Кто это?'],['Dat ass den Tom.','Это Том.'],['An dat ass d’Anna.','А это Анна.'],['Si léiere Lëtzebuergesch.','Они учат люксембургский.']], 'Кто учит люксембургский?',['Том и Анна','Только Том','Только Анна']),
 make('from-metz','origin','Переезд Анны','Kapitel 1',[
  ['Ech sinn d’Anna.','Я Анна.'],['Ech kommen aus Frankräich, vu Metz.','Я из Франции, из Меца.'],['Ech wunnen elo zu Lëtzebuerg.','Сейчас я живу в Люксембурге.'],['An Dir? Vu wou kommt Dir?','А Вы? Откуда Вы?']], 'Откуда приехала Анна?',['Из Франции','Из Бельгии','Из Германии']),
 make('flag','origin','Три цвета','Kapitel 1',[
  ['Dat ass de Fändel vu Lëtzebuerg.','Это флаг Люксембурга.'],['De Fändel ass rout, wäiss an hellblo.','Флаг красный, белый и светло-голубой.'],['Wéi ass de Fändel vun Ärem Land?','Как выглядит флаг Вашей страны?']], 'Какой цвет назван в тексте?',['hellblo','schwaarz','gréng']),
 make('languages','languages','Общий язык','Kapitel 1',[
  ['Wat fir Sprooche schwätzt Dir?','На каких языках Вы говорите?'],['Ech schwätze Russesch an Englesch.','Я говорю по-русски и по-английски.'],['Ech kann och e bësse Franséisch.','Я также немного знаю французский.'],['Elo léieren ech Lëtzebuergesch.','Сейчас я учу люксембургский.']], 'Какой язык сейчас учит говорящий?',['Люксембургский','Английский','Русский']),
 make('school-break','school','Перерыв на курсе','Kapitel 1',[
  ['Moien, ech sinn den Tom. An du?','Привет, я Том. А ты?'],['Ech sinn d’Anna. Vu wou kënns du?','Я Анна. Откуда ты?'],['Ech kommen aus Däitschland.','Я из Германии.'],['Ech schwätzen Däitsch an Englesch.','Я говорю по-немецки и по-английски.']], 'Какие языки называет Том?',['Немецкий и английский','Немецкий и испанский','Русский и французский']),
 make('two-countries','overview1','Уточнение','Kapitel 1',[
  ['Kommt Dir aus Italien?','Вы из Италии?'],['Nee, ech kommen net aus Italien.','Нет, я не из Италии.'],['Ech kommen aus der Belsch.','Я из Бельгии.'],['Ech schwätze Franséisch.','Я говорю по-французски.']], 'Из какой страны говорящий?',['Из Бельгии','Из Италии','Из Франции']),
 make('places','country','Знакомые названия','Kapitel 1',[
  ['Ech wunnen zu Lëtzebuerg.','Я живу в Люксембурге.'],['Den Tom wunnt zu Esch-Uelzecht.','Том живёт в Эш-сюр-Альзетте.'],['D’Anna wunnt zu Iechternach.','Анна живёт в Эхтернахе.']], 'Где живёт Том?',['В Эш-сюр-Альзетте','В Эхтернахе','В Меце']),
 make('june','seasons','Календарь на стене','Kapitel 2',[
  ['Ech hunn am Juni Gebuertsdag.','У меня день рождения в июне.'],['De Juni ass e Mount am Summer.','Июнь — летний месяц.'],['E Joer huet zwielef Méint.','В году двенадцать месяцев.'],['Wéini hutt Dir Gebuertsdag?','Когда у Вас день рождения?']], 'Когда день рождения говорящего?',['В июне','В январе','В декабре']),
 make('counting','numbers','Сколько предметов?','Kapitel 2',[
  ['Ech hunn zwee Bicher.','У меня две книги.'],['Den Tom huet dräi Bläistëfter.','У Тома три карандаша.'],['D’Anna huet véier Äppel.','У Анны четыре яблока.']], 'Сколько яблок у Анны?',['Четыре','Три','Два']),
 make('phone-again','phone','Повторите цифры','Kapitel 2',[
  ['Wéi ass Är Telefonsnummer?','Какой у Вас номер телефона?'],['Ee Moment, wannechgelift.','Один момент, пожалуйста.'],['Kënnt Dir d’Nummer widderhuelen?','Не могли бы Вы повторить номер?'],['Jo, natierlech.','Да, конечно.']], 'Почему человек просит повторить?',['Он уточняет номер','Он прощается','Он представляет друга']),
 make('monday','days','Сегодня и завтра','Kapitel 2',[
  ['Haut ass Méindeg.','Сегодня понедельник.'],['Muer ass Dënschdeg.','Завтра вторник.'],['Gëschter war Sonndeg.','Вчера было воскресенье.'],['Wat fir en Dag ass iwwermuer?','Какой день послезавтра?']], 'Какой день послезавтра в этом примере?',['Mëttwoch','Freideg','Samschdeg']),
 make('birthday','birthday','День рождения Тома','Kapitel 2',[
  ['Wéi al bass du, Tom?','Сколько тебе лет, Том?'],['Ech hunn drësseg Joer.','Мне тридцать лет.'],['Wéini hues du Gebuertsdag?','Когда у тебя день рождения?'],['Den éischte Juni.','Первого июня.']], 'Сколько лет Тому?',['30','13','31']),
 make('living','address','Жить и работать','Kapitel 2',[
  ['Ech wunnen an der Belsch, zu Arel.','Я живу в Бельгии, в Арлоне.'],['Ech schaffen zu Lëtzebuerg.','Я работаю в Люксембурге.'],['Meng Famill wunnt och an der Belsch.','Моя семья тоже живёт в Бельгии.']], 'В какой стране живёт говорящий?',['В Бельгии','В Люксембурге','Во Франции']),
 make('email','email','Новый электронный адрес','Kapitel 2',[
  ['Ech hunn eng nei E-Mail-Adress.','У меня новый электронный адрес.'],['Kënnt Dir d’Adress buschtawéieren?','Не могли бы Вы продиктовать адрес по буквам?'],['Jo, natierlech.','Да, конечно.'],['Merci, et ass notéiert.','Спасибо, записано.']], 'Что изменилось у говорящего?',['Электронный адрес','Имя','Национальность']),
 make('family','family','Семья Анны','Kapitel 2',[
  ['Ech sinn d’Anna. Ech si bestuet.','Я Анна. Я замужем.'],['Mäi Mann heescht Tom.','Моего мужа зовут Том.'],['Mir hunn zwee Kanner.','У нас двое детей.'],['Mir wunnen an der Stad.','Мы живём в городе Люксембурге.']], 'Сколько детей в семье?',['Двое','Один','Детей нет']),
 make('counter','citizen','У стойки регистрации','Kapitel 2',[
  ['Gudde Moien! Wéi kann ech Iech hëllefen?','Доброе утро! Чем я могу Вам помочь?'],['Ech wëll mech umellen.','Я хочу зарегистрироваться.'],['Wéi ass Ären Numm?','Как Вас зовут?'],['Mäin Numm ass Anna Weber.','Меня зовут Анна Вебер.']], 'Зачем пришла Анна?',['Зарегистрироваться','Купить билет','Узнать цену']),
 make('questions','overview2','Несколько вопросов','Kapitel 2',[
  ['Wou wunnt Dir?','Где Вы живёте?'],['Ech wunnen zu Lëtzebuerg.','Я живу в Люксембурге.'],['Hutt Dir Kanner?','У Вас есть дети?'],['Nee, ech hu keng Kanner.','Нет, у меня нет детей.']], 'Есть ли дети у отвечающего?',['Нет','Да, двое','В тексте не сказано']),
 make('christmas','festivals','В декабре','Kapitel 2',[
  ['Am Dezember ass Chrëschtdag.','В декабре — Рождество.'],['De Kleesche kënnt de sechsten Dezember.','Святой Николай приходит шестого декабря.'],['D’Kanner kréie Kaddoen.','Дети получают подарки.']], 'В каком месяце происходят события?',['В декабре','Календарь на стене','В августе'])
];
