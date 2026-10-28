/**
 * OpenAI Responses API adapter. No API secrets or model responses are logged.
 * Drafts are unverified editorial work, never automatically published here.
 */
export interface DraftResult { title: string; description: string; keyword: string; body: string; }

const schema = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'description', 'keyword', 'body'],
  properties: {
    title: { type: 'string' },
    description: { type: 'string' },
    keyword: { type: 'string' },
    body: { type: 'string' }
  }
};

export function extractOpenAIText(payload: any): string {
  if (payload?.status && payload.status !== 'completed') {
    throw new Error('OpenAI response did not complete.');
  }
  const text = (payload?.output || [])
    .flatMap((item: any) => Array.isArray(item?.content) ? item.content : [])
    .filter((item: any) => item?.type === 'output_text' && typeof item.text === 'string')
    .map((item: any) => item.text).join('').trim();
  if (!text) throw new Error('OpenAI returned no structured article content.');
  return text;
}

export function parseOpenAIArticle(text: string): DraftResult {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid article payload.');
  for (const field of ['title','description','keyword','body'] as const) {
    if (typeof parsed[field] !== 'string' || !parsed[field].trim()) throw new Error('OpenAI article missing ' + field);
  }
  if (parsed.body.length > 50000) throw new Error('Generated draft exceeds editorial length limit.');
  return { title: parsed.title, description: parsed.description, keyword: parsed.keyword, body: parsed.body };
}

import type { NeonStore } from './neonStore.ts';
import { AI_MODEL, callBudgetedOpenAI } from './aiBudget.ts';

/** All drafting is subject to the same database-enforced monthly allowance. */
export async function generateOpenAIArticleDraft(db: NeonStore, prompt: string, model: string = AI_MODEL): Promise<DraftResult> {
  const response = await callBudgetedOpenAI(db, {
    operation: 'draft', prompt, model, maxOutputTokens: 4500,
    maxWebSearchCalls: 0, timeoutMs: 45000,
    requestBody: {
      input: [{ role: 'user', content: prompt }],
      text: { format: { type: 'json_schema', name: 'affiliate_article_draft', strict: true, schema } }
    }
  });
  return parseOpenAIArticle(extractOpenAIText(response));
}
