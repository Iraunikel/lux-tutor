import {build} from 'esbuild';
import {course} from '../content/course.mjs';
import {soundRows} from '../content/sound-index.mjs';
import {writeFileSync} from 'node:fs';
const inventory=soundRows(course);
const lessons=course.lessons.map(({id,title})=>({id,title}));
const out=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import {createRoot} from 'react-dom/client';
import {SoundIndex} from './src/SoundIndex';
import {useSpeech} from './src/useSpeech';
import './src/styles.css';
import './src/practice.css';
import './src/archive.css';
import './src/learning.css';
import './src/mobile.css';
const course={lessons:${JSON.stringify(lessons)}};
const inventory=${JSON.stringify(inventory)};
function App(){
 const speech=useSpeech('maxine',1,true);
 return <div className="edition"><main><SoundIndex course={course} inventory={inventory} speech={speech} portable/></main></div>
}
createRoot(document.getElementById('root')).render(<App/>);
`},outdir:'out',bundle:true,jsx:'automatic',write:false,minify:true,define:{'process.env.NODE_ENV':'"production"'}});
const read=ext=>out.outputFiles.find(x=>x.path.endsWith(ext)).text;
const html='<!doctype html><html lang="ru"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Schwätz mat mir · Произношение</title><style>'+read('.css')+'</style><div id="root"></div><script>'+read('.js').replaceAll('</script','<\\/script')+'</script></html>';
writeFileSync(process.argv[2]||'pronunciation.html',html);
