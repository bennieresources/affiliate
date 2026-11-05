import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const before=JSON.parse(readFileSync('package-lock.json','utf8'));
const result=spawnSync('npm',['audit','fix','--ignore-scripts','--no-fund','--no-progress'],{encoding:'utf8',timeout:100000,maxBuffer:1024*1024});
console.log('[lockfix] npm audit fix status',result.status,'message',String(result.stderr||'').slice(0,300));
const after=JSON.parse(readFileSync('package-lock.json','utf8'));
const keys=new Set([...Object.keys(before.packages||{}),...Object.keys(after.packages||{})]);
const changed=[...keys].filter(k=>JSON.stringify(before.packages[k])!==JSON.stringify(after.packages[k]));
console.log('[lockfix] changed entries',changed.length);
for(const k of changed) {
  const json=JSON.stringify({key:k,value:after.packages[k]??null});
  console.log('LOCKFIX_NODE '+json);
}
