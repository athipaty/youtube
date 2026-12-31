import {splitCaptions} from '/home/user/youtube/src/timeline.js';import {parseScript} from '/home/user/youtube/src/script.js';import {createRequire} from 'module';const q=createRequire(import.meta.url);
for(const n of [68])for(const s of q('./story'+n+'.cjs').scenes)console.log(s.scene+': '+parseScript(s.text).map(p=>splitCaptions(p.text).join(' / ')).join('  //  '))
