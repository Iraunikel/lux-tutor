// Short questions, a gloss on demand, and the line that justifies each answer.
const tasks={
 help:['Wat freet d’Persoun no «Ech hunn eng Fro»?','О чём человек спрашивает после слов «У меня вопрос»?',1,'Wat heescht dat?','Wéi geet et?','Wéi heescht Dir?'],
 morning:['Wéi geet et dem Tom?','Как дела у Тома?',2,'Gutt.','Net gutt.','Et geet.'],
 goodbye:['Wat seet d’Anna nom Numm Tom?','Что Анна говорит после имени Том?',1,'Bis muer!','Gudde Moien!','Gutt Nuecht!'],
 'how-are-you':['Wat héiert Dir an der Fro?','Какое обращение слышно в вопросе?',1,'Wéi geet et Iech?','Wéi geet et dir?','Wéi geet et him?'],
 anna:['Wéi ass de Familljennumm?','Какая фамилия у Анны?',2,'Weber','Wagner','Weiler'],
 spell:['Wéi schreift een den Numm?','Как пишется имя?',3,'T – O – M','T – O – N','T – I – M'],
 'meet-tom':['Wien ass dat?','Кого представляют?',2,'Den Tom an d’Anna.','Den Tom an d’Emma.','De Marc an d’Anna.'],
 'from-metz':['Vu wou kënnt d’Anna?','Откуда Анна родом?',1,'Aus Frankräich.','Aus der Belsch.','Aus Däitschland.'],
 flag:['Wéi eng Faarf kënnt nom Wäiss?','Какой цвет называют после белого?',1,'hellblo','donkelblo','gréng'],
 languages:['Wat fir eng Sprooch léiert d’Persoun elo?','Какой язык человек сейчас учит?',3,'Lëtzebuergesch','Englesch','Russesch'],
 'school-break':['Wat fir Sprooche schwätzt den Tom?','На каких языках говорит Том?',3,'Däitsch an Englesch','Däitsch a Spuenesch','Russesch a Franséisch'],
 'two-countries':['Vu wou kënnt d’Persoun?','Откуда собеседник?',2,'Aus der Belsch.','Aus Italien.','Aus Frankräich.'],
 places:['Wou wunnt den Tom?','Где живёт Том?',1,'Zu Esch-Uelzecht.','Zu Iechternach.','Zu Metz.'],
 june:['Wéini huet d’Persoun Gebuertsdag?','Когда у говорящего день рождения?',0,'Am Juni.','Am Juli.','Am Januar.'],
 counting:['Wéi vill Äppel huet d’Anna?','Сколько яблок у Анны?',2,'véier','dräi','zwee'],
 'phone-again':['Wat soll d’Persoun widderhuelen?','Что просят повторить?',2,'D’Telefonsnummer.','D’Adress.','De Virnumm.'],
 monday:['Wat fir en Dag ass iwwermuer?','Какой день послезавтра?',1,'Mëttwoch','Dënschdeg','Donneschdeg'],
 birthday:['Wéi al ass den Tom?','Сколько лет Тому?',1,'drësseg','dräizéng','eenandrësseg'],
 living:['Wou wunnt d’Famill?','Где живёт семья?',2,'An der Belsch.','Zu Lëtzebuerg.','A Frankräich.'],
 email:['Wat ass nei?','Что изменилось?',0,'D’E-Mail-Adress.','D’Telefonsnummer.','De Familljennumm.'],
 family:['Wéi vill Kanner hunn si?','Сколько у них детей?',2,'Zwee Kanner.','Ee Kand.','Keng Kanner.'],
 counter:['Wat wëll d’Anna maachen?','Зачем пришла Анна?',1,'Sech umellen.','En Ticket kafen.','Eng Fro stellen.'],
 questions:['Huet d’Persoun Kanner?','Есть ли у человека дети?',3,'Nee, keng Kanner.','Jo, ee Kand.','Jo, zwee Kanner.'],
 christmas:['Wéini kënnt de Kleeschen?','Когда приходит святой Николай?',1,'De sechsten Dezember.','Den éischten Dezember.','De fënnefanzwanzegsten Dezember.']
};
export function setReadingTasks(texts){
 for(const t of texts){
  const [question,gloss,evidence,...options]=tasks[t.id];
  Object.assign(t,{question,gloss,evidence,options,answer:0});
 }
}
