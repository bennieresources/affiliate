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

export async function generateOpenAIArticleDraft(prompt: string, model = 'gpt-4.1-mini'): Promise<DraftResult> {
  const apiKey = String(process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) throw new Error('OPENAI_API_KEY not configured.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        store: false,
        max_output_tokens: 4500,
        input: [{ role: 'user', content: prompt }],
        text: { format: { type: 'json_schema', name: 'affiliate_article_draft', strict: true, schema } }
      })
    });
    if (!response.ok) throw new Error('OpenAI draft request failed (HTTP ' + response.status + ').');
    return parseOpenAIArticle(extractOpenAIText(await response.json()));
  } finally { clearTimeout(timeout); }
}
