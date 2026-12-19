import {build} from 'vite';
await build({base:'./',root:new URL('..',import.meta.url).pathname});
process.env.NODE_ENV='production';
await import('../server/index.mjs');
