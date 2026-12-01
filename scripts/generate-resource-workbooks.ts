import fs from 'node:fs';
import path from 'node:path';
import {buildToolkitWorkbook} from '../server/toolkitWorkbook.ts';
import {workbenchKits} from '../src/data/resourceWorkbench.js';
import {workbookModels,calculateWorkbookScenario} from '../src/data/workbookModels.js';
import {referralResources} from '../src/data/referralResources.js';
type Cell=string|number;
const csv=(rows:Cell[][])=>rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
const dir=path.join(process.cwd(),'public','downloads');fs.mkdirSync(dir,{recursive:true});
for(const kit of workbenchKits){
 const model=workbookModels.find(m=>m.slug===kit.slug)!;
 const resource=referralResources.find(k=>k.slug===kit.slug)!;
 const inputs=model.inputs.map(([label,value])=>[String(label),Number(value),'Editable example; replace with an observed amount or documented quote.']);
 const start:Cell[][]=[['BENNIE TAY RESOURCES','WORKING EDITION'],['Workbook',model.title],['How to use','Replace all illustrative inputs with your own values. Use one currency throughout.'],['Scenario','Edit the five yellow inputs and review the green calculated result.'],['Checklist','Enter Done, In progress or Not started; note the evidence and owner.'],['Workflow','Use the acceptance criteria to plan and verify implementation.'],['Review log','Record actual outcomes, costs, quote dates and next decisions.'],['Prompt library','Optional AI prompts; use anonymised data and verify outputs.'],['Interpretation',model.note],['Source 1',model.sources[0]],['Source 2',model.sources[1]],['Provider guide','https://resources.bennietay.com'+resource.page],['Free calculator','https://resources.bennietay.com'+resource.calculator],['Access','Free to everyone. No referral or purchase is required. Independent resource; no vendor endorsement.']];
 const scenario:Cell[][]=[['Input or calculation','Value','How to interpret'],...inputs,[model.result,'='+model.formula,model.period+'; '+model.note],['Currency','USD','Replace with your chosen currency code; no conversion is performed.']];
 const checklist:Cell[][]=[['Task','Status','Evidence or notes','Owner'],...kit.steps.map(([title,body])=>[title,'Not started',body,'']),['Completed tasks','=COUNTIF(B2:B5,"Done")','Count of four tasks',''],['Readiness (%)','=B6/4*100','100 means all four tasks marked Done; verify evidence separately.','']];
 const review:Cell[][]=[['Review date','Metric / observation','Actual amount / result','Source or evidence','Next decision'],['','Supplier or subscription quote','','',''],['','Implementation test','','',''],['','Actual contribution or workload','','',''],['','Open risk or uncertainty','','',''],['','Next review','','','']];
 const prompts:Cell[][]=[['Task','Copy and customise the prompt','Evidence / notes'],...kit.prompts.map(([title,body])=>[title,body,'']),['Privacy','Use anonymised inputs; do not paste secrets or customer records.','Verify outputs against official sources.']];
 const sheets={'01-Start Here.csv':csv(start),'02-Scenario.csv':csv(scenario),'03-Checklist.csv':csv(checklist),'04-Workflow.csv':fs.readFileSync(path.join(dir,kit.slug+'-implementation-workflow.csv'),'utf8'),'05-Review Log.csv':csv(review),'06-Prompts.csv':csv(prompts)};
 // Toolkit accepts conservative filenames; names are normalised to valid Excel sheet labels.
 const normalised=Object.fromEntries(Object.entries(sheets).map(([name,body])=>[name.replace(/ /g,'-'),body]));
 const dest=path.join(dir,kit.slug+'-implementation-workbook.xlsx');
 const cached=calculateWorkbookScenario(model.slug,model.inputs.map(r=>Number(r[1])));
 if(cached===null||!Number.isFinite(cached))throw new Error('Invalid default scenario for '+model.slug);
 fs.writeFileSync(dest,buildToolkitWorkbook(normalised,{editorial:true,cachedValues:{Scenario:{B7:cached},Checklist:{B6:0,B7:0}}}));
 console.log('Generated '+path.basename(dest)+' with '+Object.keys(sheets).length+' sheets');
}
