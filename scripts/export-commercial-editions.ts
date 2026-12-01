// Private repository QA artifact. Never place paid assets in public/ or dist/.
import fs from 'node:fs';import path from 'node:path';
import {DIGITAL_PRODUCTS} from '../src/data/digitalProducts.ts';
import {getMiniProductFiles} from '../server/miniProductAssets.ts';
import {createCompleteToolkitArchive,TOOLKIT_ARCHIVE_NAME} from '../server/revenueAutopilot.ts';
const target=path.resolve('artifacts/commercial-editions');fs.mkdirSync(target,{recursive:true});
for(const p of DIGITAL_PRODUCTS){const kit=getMiniProductFiles(p.id);fs.writeFileSync(path.join(target,kit.archiveName),kit.bundle);}
fs.writeFileSync(path.join(target,TOOLKIT_ARCHIVE_NAME),createCompleteToolkitArchive());
console.log('Generated ten private QA/customer edition archives.');
