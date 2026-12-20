// Present indicative. The two uses of person 5 are separate for a beginner.
const verbs={
 'schaffen':['работать','schaffen schaffs schafft schaffen schafft schaffen'],
 'fueren':['ехать','fueren fiers fiert fueren fuert fueren'],
 'sichen':['искать','sichen sichs sicht sichen sicht sichen'],
 'ufänken':['начинать','fänken fänks fänkt fänken fänkt fänken','un'],
 'ophalen':['заканчивать','halen häls hält halen haalt halen','op'],
 'huelen':['брать','huelen hëls hëlt huelen huelt huelen'],
 'maachen':['делать','maachen méchs mécht maachen maacht maachen'],
 'drénken':['пить','drénken drénks drénkt drénken drénkt drénken'],
 'iessen':['есть','iessen ëss ësst iessen iesst iessen'],
 'liesen':['читать','liesen lies liest liesen liest liesen'],
 'spillen':['играть','spillen spills spillt spillen spillt spillen'],
 'kréien':['получать','kréien kriss kritt kréien kritt kréien'],
 'kaschten':['стоить','kaschten kaschts kascht kaschten kascht kaschten'],
 'brauchen':['нуждаться','brauch brauchs brauch brauchen braucht brauchen'],
 'bestueden':['вступать в брак','bestueden bestiits bestit bestueden bestuet bestueden'],
 'fannen':['находить, считать','fannen fënns fënnt fannen fannt fannen'],
 'kënnen':['мочь','kann kanns kann kënnen kënnt kënnen'],
 'goen':['идти','ginn gees geet ginn gitt ginn'],
 'heeschen':['зваться','heeschen heeschs heescht heeschen heescht heeschen'],
 'sinn':['быть','sinn bass ass sinn sidd sinn'],
 'kommen':['приходить, быть родом','kommen kënns kënnt kommen kommt kommen'],
 'schwätzen':['говорить','schwätzen schwätz schwätzt schwätzen schwätzt schwätzen'],
 'hunn':['иметь','hunn hues huet hunn hutt hunn'],
 'wunnen':['жить','wunnen wunns wunnt wunnen wunnt wunnen'],
};
const past=['war','waars','war','waren','waart','waren'];
const people=[['ech','я',0],['du','ты',1],['hien / si / hatt / et','он, она, оно',2],['mir','мы',3],['dir','вы, группа',4],['si','они',5],['Dir','Вы, вежливо',4]];
// One-based row numbers, with formal Dir at 7. A pattern lesson can stand alone.
const focus={
 cours:[['kënnen','27','В двух просьбах меняется первая пара слов. Kanns du …? — «Можешь …?» Kënnt Dir …? — «Можете …?»']],
 feeling:[['goen','3','В Wéi geet et? подлежащее et. Поэтому всегда geet. Слова mir, dir и Iech показывают, у кого как дела.']],
 name:[['heeschen','127','Когда речь о себе, начните с Ech heeschen. В вопросе поставьте heeschs перед du или heescht перед Dir.']],
 who:[['sinn','23','Dat ass … — «Это …». Для вопроса «Ты Том?» возьмите форму bass и поставьте её перед du.']],
 origin:[['kommen','17','Сравните Ech kommen aus Frankräich и Ech komme vu Metz. Перед v исчезает конечное n, лицо остаётся тем же.']],
 languages:[['schwätzen','17','Сравните Ech schwätzen Englesch и Ech schwätze Franséisch. Перед f конечное n выпадает.']],
 school:[['kommen','1237','Vu wou kommt Dir? становится Vu wou kënns du? при переходе на «ты».']],
 overview1:[['sinn','1237','У глагола «быть» нет одной общей основы. Запомните сочетания с местоимениями. В утвердительном предложении Ech sinn d’Anna глагол стоит после ech. В вопросе Bass du den Tom? глагол стоит перед du.']],
 country:[['kommen','1237','Сравните du kënns и Dir kommt. Форма для Тома — kënnt. Перед k в Hie kënnt сокращается местоимение hien.']],
 seasons:[['hunn','1','Ech hunn am Juni Gebuertsdag. Месяц с am вставляется между глаголом и Gebuertsdag.']],
 phone:[['sinn','3','В Wéi ass Är Telefonsnummer? форму ass определяет единственное число слова Telefonsnummer. Är означает «Ваш».']],
 days:[['sinn','3','Сравните Haut ass Méindeg и Gëschter war Sonndeg. В этих фразах нам нужны только ass и war.',true]],
 birthday:[['hunn','127','Ech hunn drësseg Joer. В этой модели после Joer больше ничего добавлять не нужно.'],['sinn','127','Ech sinn drësseg Joer al. Вместе с глаголом sinn используйте слово al после Joer.']],
 address:[['wunnen','1237','Wou wunns du? Wou wunnt Dir? Изменилось окончание глагола, а вопросительное слово осталось тем же.']],
 email:[['sinn','3','В вопросах Wéi ass Är E-Mail-Adress? и Wéi ass deng E-Mail-Adress? слово Adress стоит в единственном числе. Форма ass остаётся прежней.']],
 family:[['hunn','12347','Перед k в Ech hu keng Kanner конечное n выпадает. Перед гласной оно остаётся в Ech hunn ee Kand.']],
 citizen:[['wunnen','17','Вы говорите Ech wunnen zu Esch. Сотрудник уточняет Wunnt Dir zu Esch?']],
 overview2:[['hunn','127','В вопросе о дне рождения вспомните оба обращения. Wéini hues du Gebuertsdag? Wéini hutt Dir Gebuertsdag?']],
};
// Extra examples are visible for orientation. They are never used as new test material.
const context={
 moien:['Другой случай','Gutt Nuecht!','Спокойной ночи. Здесь форма gutt связана с родом слова Nuecht.'],
 alphabet:['Женский род','meng Adress','мой адрес. Adress женского рода, поэтому меняется само притяжательное слово.'],
 numbers:['Круглый десяток','drësseg','Тридцать. Нет единиц, поэтому не нужна связка an.'],
 festivals:['Другой месяц','de sechste Juni','Шестое июня. Перед j конечное n у числительного опускается.'],
};
export function addParadigms(l,selection=focus[l.id]){
 if(context[l.id])l.structure.forms.push([...context[l.id],true]);
 l.paradigms=(selection||[]).map(([verb,active,note,withPast])=>{
  const [meaning,list,tail]=verbs[verb],forms=list.split(' ');
  return {verb,meaning,note,rows:people.map(([person,ru,index],i)=>({
   person,ru,present:forms[index]+(tail?' … '+tail:verb==='bestueden'?' '+['mech','dech','sech','eis','iech','sech','Iech'][i]:''),past:withPast?past[index]:undefined,active:active.includes(String(i+1))
  }))};
 });
}
