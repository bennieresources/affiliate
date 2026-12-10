import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const files=['manifest.json','popup.html','popup.css','popup.js','capture.js'];
const source=resolve('extensions/chrome'),out=resolve('work/resource-extension');
const manifest=JSON.parse(await readFile(resolve(source,'manifest.json'),'utf8'));
if(!/^\d+\.\d+\.\d+$/.test(manifest.version))throw Error('Invalid extension version');
await mkdir(out,{recursive:true});
const parts=[],central=[];let offset=0;
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^(crc&1?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
for(const file of files){
 const data=await readFile(resolve(source,file)),name=Buffer.from(file),crc=crc32(data);
 const local=Buffer.alloc(30);local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt32LE(crc,14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
 parts.push(local,name,data);
 const dir=Buffer.alloc(46);dir.writeUInt32LE(0x02014b50,0);dir.writeUInt16LE(20,4);dir.writeUInt16LE(20,6);dir.writeUInt32LE(crc,16);dir.writeUInt32LE(data.length,20);dir.writeUInt32LE(data.length,24);dir.writeUInt16LE(name.length,28);dir.writeUInt32LE(offset,42);central.push(dir,name);offset+=local.length+name.length+data.length;
}
const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
const path=resolve(out,'bennie-resource-intelligence-'+manifest.version+'.zip');await writeFile(path,Buffer.concat([...parts,directory,end]));console.log('Private unpacked extension package: '+path);
