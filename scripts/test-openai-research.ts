import assert from 'node:assert/strict';
import {extractResearchResponse} from '../server/openaiResearch.ts';
const output={status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Research result',annotations:[{type:'url_citation',title:'Vendor docs',url:'https://example.com/docs'},{type:'url_citation',title:'Duplicate',url:'https://example.com/docs'}]}]}]};
const result=extractResearchResponse(output);
assert.equal(result.sources.length,1);
assert.equal(result.summary,'Research result');
assert.throws(()=>extractResearchResponse({status:'completed',output:[]}),/No cited/);
console.log('OpenAI web research tests passed');
