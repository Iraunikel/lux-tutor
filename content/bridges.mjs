// Preparation is visible before a question. Hide it when the learner recalls the answer.
const stories={
 help:['Ech — «я», léiere — «учу», Lëtzebuergesch — «люксембургский». Eng Fro — вопрос. Wéi geet et? спрашивает о делах, Wéi heescht Dir? — об имени.'],
 morning:['An dir? — «А у тебя?», och — «тоже». Различайте gutt («хорошо»), net gutt («плохо») и et geet («так себе»). Dem Tom означает «у Тома».',['Том','Анна','Том','Анна']],
 goodbye:['Seet — «говорит», nom Numm — «после имени». В первых двух репликах после Äddi называют того, с кем прощаются.',['Том','Анна','Том','Анна']],
 'how-are-you':['Madamm значит «госпожа», och — «тоже». Послушайте, как посетитель обращается к госпоже Вебер.',['Посетитель','Посетитель','Госпожа Вебер','Посетитель']],
 anna:['Weber, Wagner и Weiler — фамилии. Mäin и mäi означают «мой». Перед n в Numm сохраняем n, перед v в Virnumm и f в Familljennumm убираем. Wéi ass …? — «Какое …?» Здесь нужно узнать фамилию.'],
 spell:['Слушайте названия букв. Обратите внимание на разницу между emm (M) и enn (N), o (O) и i (I).',['Сотрудница','Том','Сотрудница','Том']],
 'meet-tom':['Emma и Anna — разные имена. An соединяет имена и значит «и», si здесь — «они». Сначала определите обоих людей, затем проверьте каждое имя.'],
 'from-metz':['Ech sinn — «я», elo — «сейчас», ech wunnen — «я живу». Вопрос Vu wou? относится к происхождению. Frankräich — Франция, d’Belsch — Бельгия, Däitschland — Германия.'],
 flag:['Fändel — флаг, Faarf — цвет, nom — после. Wéi ass …? здесь значит «Как выглядит …?». Сочетание vun Ärem Land означает «вашей страны». Вспомните разницу между hell («светлый») и donkel («тёмный»).'],
 languages:['Russesch — русский язык. Ech kann — «я умею», och — «тоже». Перед f у bëssen исчезает n. Elo — «сейчас», léiert — «учит», schwätzt — «говорит».'],
 'school-break':['Däitschland — Германия, Däitsch — немецкий язык. Ищите реплику о языках. В сочетании Däitsch an Englesch («немецкий и английский») сохраняется n перед гласной.',['Том','Анна','Том','Том']],
 'two-countries':['Nee — «нет». Сначала человек отвергает догадку, затем называет свою страну. Aus der Belsch — «из Бельгии».'],
 places:['Wou? — «где?». Ech wunnen — «я живу», den Tom wunnt — «Том живёт». Перед городом ставим zu. Следите за тем, о ком идёт речь.'],
 june:['Gebuertsdag — день рождения. Hunn, hutt и huet здесь передают «у меня есть», «у Вас есть», «у него или неё есть». Zwielef Méint — двенадцать месяцев.'],
 counting:['Wéi vill? — «сколько?». Ech hunn — «у меня есть», d’Anna huet — «у Анны есть». Bicher — книги, Bläistëfter — карандаши, Äppel — яблоки.'],
 'phone-again':['Ee Moment — «один момент», jo — «да», natierlech — «конечно». Widderhuelen — «повторить». Адрес — d’Adress, имя — de Virnumm, телефонный номер — d’Telefonsnummer.'],
 monday:['Поставьте на одну линию gëschter, haut, muer, iwwermuer. От названного сегодня дня отсчитайте два дня вперёд.'],
 birthday:['Обращаясь к другу, замените sidd Dir на bass du и hutt Dir на hues du. Различайте dräizéng (13), drësseg (30) и eenandrësseg (31).',['Подруга','Том','Подруга','Том']],
 living:['Arel — Арлон. Ech schaffen — «я работаю». Meng Famill — «моя семья», och — «тоже». Разделяйте место жительства и место работы.'],
 email:['Nei — «новый», et ass notéiert — «записано». При просьбе продиктовать адрес вы уже знаете глагол buschtawéieren.'],
 family:['Mäi Mann — «мой муж». Mir hunn — «у нас есть», si hunn — «у них есть». Вопрос Wéi vill? просит назвать количество.'],
 counter:['Ären Numm — «Ваше имя». Сравните «я хочу зарегистрироваться» (ech wëll mech umellen) и «зарегистрироваться» (sech umellen). En Ticket kafen — купить билет, eng Fro stellen — задать вопрос.',['Сотрудник','Анна','Сотрудник','Анна']],
 questions:['Huet d’Persoun …? — «Есть ли у человека …?». Jo и Nee означают «да» и «нет». Keng перед названием во множественном числе означает, что таких предметов или людей нет.'],
 christmas:['De Kleeschen — святой Николай, kënnt — «приходит». Перед k пропадает последняя n в Kleeschen. Kréie Kaddoen — «получают подарки». Различайте первое (éischten), шестое (sechsten) и двадцать пятое (fënnefanzwanzegsten) декабря.']
};
// Short authored reading alternatives, not transcriptions of INLL audio.
// The last field selects an already taught phrase for the transfer card.
const practice={
 cours:['Frot — «спрашиваете», d’Madamm — «госпожа». Een ëm Hëllef froen — «попросить кого-то о помощи». Решите, нужно обратиться на «ты» или на «Вы».','Kanns du mir hëllefen? · Kënnt Dir mir hëllefen?','Kënnt Dir dat widderhuelen, wannechgelift?'],
 moien:['Nom Numm — «после имени». Martine — имя, по нему можно найти нужную реплику.','Äddi, Martine! Bis muer! — Äddi!','Bis muer!'],
 feeling:['Der Madamm Schiltz значит «у госпожи Шильц». Как она отвечает?','Wéi geet et Iech? — Ganz gutt. An Iech?','Ganz gutt.'],
 name:['Paul, Tom и Marc — имена. Wirion — фамилия. Säi Virnumm — «его личное имя». В каждом варианте будет только имя, без фамилии.','Mäin Numm ass Paul Wirion.','de Virnumm'],
 alphabet:['Niels, Neils и Nils различаются гласными. Услышав названия букв, запишите их по порядку. Enn — N, ell — L, ess — S, ee — E, i — I.','Enn · i · ee · ell · ess.','Wéi schreift een dat?'],
 who:['Philip и Tom — имена. Virum Numm значит «перед именем». Ищите артикль, короткое слово прямо перед Tom.','Dat ass de Philip. Dat ass den Tom.','Dat ass den Tom.'],
 origin:['Spuenien — Испания. Faarwen — цвета. В сочетании двух цветов союз an («и») перед g и w превращается в a.','De Fändel vu Spuenien ass rout a giel.','giel'],
 languages:['Yuko — имя. Japanesch — японский язык. Перед языком отрицание звучит как kee или keen, в вопросе в конце стоит net.','D’Yuko schwätzt Japanesch an Englesch. Si schwätzt kee Franséisch.','Ech schwätze kee Spuenesch.'],
 school:['Isabel и Markus — имена. Wien seet …? — «кто говорит …?». Перед m в Markus слово heeschen теряет n — ech heesche Markus. Следите за именем говорящего.','Ech heesche Markus. An Dir? — Ech sinn d’Isabel. Komm, mir duzen eis.','Komm, mir duzen eis.'],
 overview1:['Обратите внимание на разницу между вопросом о стране и ответом. Nee и net обозначают отрицание.','Isabel, kënns du aus Italien? — Nee, ech kommen aus Portugal.','du kënns'],
 country:['Läit — «находится», am Norden — «на севере», am Süden — «на юге». Minett — название ещё одного региона.','D’Guttland läit am Süden. D’Éislek läit am Norden.','d’Éislek'],
 seasons:['Wat kënnt nom …? — «что идёт после …?». Найдите в ряду нужный месяц и запомните следующий.','Februar, Mäerz, Abrëll, Mee.','Abrëll'],
 numbers:['Kanner — дети, huet — «у неё есть». Wéi vill? — «сколько?». Следите за числом при слове Kanner.','D’Madamm Weber huet dräi Kanner.','dräi'],
 phone:['Déi éischt zwou Zifferen — «первые две цифры». Запомните их в исходном порядке.','Nach eng Kéier. Véier, siwen, néng, sechs …','Nach eng Kéier, wannechgelift.'],
 days:['Nom Dënschdeg — «после вторника». Нужен день сразу за ним.','Méindeg, Dënschdeg, Mëttwoch, Donneschdeg.','Mëttwoch'],
 birthday:['Den éischten — «первый». A wéi engem Mount? — «в каком месяце?». Déi éischt Persoun — «первый собеседник». Нужен месяц его рождения, число можно пока пропустить.','Ech hunn den éischten Abrëll Gebuertsdag. Den Tom huet am Juni Gebuertsdag.','Wéini hutt Dir Gebuertsdag?'],
 address:['Mailand — Милан. Имя в обращении указывает, кому задают вопрос. Ответ даёт собеседник.','Ech wunnen zu Mailand. An du, Marco? — Ech wunnen zu Esch.','Ech wunnen zu Esch.'],
 email:['Tëschent … an … — «между … и …». Здесь inter и net — две части адреса.','Inter, Bindestréch, net, Punkt, ell, u.','Bindestréch'],
 family:['Nadia — имя. После hunn слушайте сочетание целиком. В единственном числе «ребёнок» — Kand, во множественном «дети» — Kanner.','Ech heeschen Nadia. Ech hunn ee Kand.','Ech hunn ee Kand.'],
 citizen:['Sandy — имя. Huet — «у неё есть». Следите за числом перед Kanner. Даты рождения для ответа не понадобятся.','Ech sinn d’Sandy. Ech hunn zwee Kanner.','Äre Gebuertsdatum, wannechgelift.'],
 overview2:['Gebuer — «родилась» или «родился». Meng Kanner — «мои дети».','Ech sinn d’Sandy. Ech sinn am Januar gebuer. Meng Kanner hunn am August an am Dezember Gebuertsdag.','Ech hunn am Juni Gebuertsdag.'],
 festivals:['Wéini ass …? — «когда проходит …?». Найдите название праздника и относящуюся к нему дату.','De sechsten Dezember ass Kleeserchersdag. De fënnefanzwanzegsten Dezember ass Chrëschtdag.','de sechsten Dezember']
};
export function prepareReading(texts){
 for(const t of texts){
  const [note,roles]=stories[t.id];
  t.note=note;
  if(roles)t.lines.forEach((line,i)=>line.role=roles[i]);
 }
}
export function preparePractice(l){
 const [note,passage,sample]=practice[l.id];
 Object.assign(l.study,{note,passage,sample});
}
