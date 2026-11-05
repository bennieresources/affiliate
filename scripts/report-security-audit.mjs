// Security audit observability: report package, advisory and fix range without leaking credentials.
import { spawnSync } from 'node:child_process';
const run=(args)=>{const result=spawnSync('npm',['audit','--json',...args],{encoding:'utf8',timeout:45000,maxBuffer:12*1024*1024});try{return JSON.parse(result.stdout||'{}');}catch{return {error:'Unable to parse npm audit JSON',detail:String(result.stderr||'').slice(0,180)};}};
for(const [scope,args] of [['all',[]],['production',['--omit=dev']]]){
 const data=run(args);const vuln=data.vulnerabilities||{};
 console.log('[security-audit] '+scope+' counts '+JSON.stringify(data.metadata?.vulnerabilities||data.error||{}));
 for(const [name,v] of Object.entries(vuln).sort((a,b)=>['critical','high','moderate','low'].indexOf(a[1].severity)-['critical','high','moderate','low'].indexOf(b[1].severity))){
  const via=(v.via||[]).map(x=>typeof x==='string'?x:{name:x.name,title:x.title,url:x.url,range:x.range});
  console.log('[security-audit] '+scope+' '+JSON.stringify({name,severity:v.severity,isDirect:v.isDirect,range:v.range,fixAvailable:v.fixAvailable,effects:v.effects,via}));
 }
}
