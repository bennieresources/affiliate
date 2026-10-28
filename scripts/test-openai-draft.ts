import assert from 'node:assert/strict';
import { extractOpenAIText, parseOpenAIArticle } from '../server/openaiDraft.ts';

const article = { title: 'A comparison guide', description: 'A neutral guide for buyers', keyword: 'comparison', body: '## Evidence\nUse primary sources.' };
assert.deepEqual(parseOpenAIArticle(JSON.stringify(article)), article);
assert.equal(extractOpenAIText({ status: 'completed', output: [{type:'message',content:[{type:'output_text',text:JSON.stringify(article)}]}] }), JSON.stringify(article));
assert.throws(() => extractOpenAIText({status:'incomplete',output:[]}), /did not complete/);
assert.throws(() => parseOpenAIArticle('{"title":"test"}'), /missing/);
console.log('OpenAI response adapter tests passed');
