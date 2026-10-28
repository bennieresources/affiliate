import { randomUUID } from 'node:crypto';
import type { NeonStore } from './neonStore.ts';

/**
 * USD-denominated, UTC-calendar-month spending guard for this application's OpenAI
 * Responses requests. Fail closed when unconfigured, paused or database-unavailable.
 *
 * Accounting is deliberately conservative: actual token usage + search tool fees
 * and a safety margin; a reservation is retained if API billing is uncertain.
 * This controls only THIS app's requests, not other usage of the OpenAI API key.
 */
export const AI_MODEL = 'gpt-4.1-mini' as const;
export const MODEL_PRICE = { inputMicroUsdPerToken: 0.4, outputMicroUsdPerToken: 1.6, searchCallMicroUsd: 10000, searchInputTokens: 8000 } as const;
export type AIOperation = 'research' | 'draft';

interface BudgetConfig {
  enabled: boolean;
  monthlyLimitMicros: number;
  updatedAt?: string;
  updatedBy?: string;
}
interface BudgetMonth {
  spentMicros: number;
  reservedMicros: number;
  calls: number;
  estimatedProviderCostMicros: number;
  uncertainCalls: number;
  updatedAt?: string;
}
export interface AIReservation {
  id: string;
  month: string;
  operation: AIOperation;
  reservedMicros: number;
  model: typeof AI_MODEL;
}

export class AIBudgetError extends Error {
  status: number;
  code: string;
  constructor(code: string, message: string, status = 409) {
    super(message);
    this.name = 'AIBudgetError';
    this.code = code;
    this.status = status;
  }
}

const configRef = (db: NeonStore) => db.collection('ai_budget').doc('config');
const monthRef = (db: NeonStore, month: string) => db.collection('ai_budget_months').doc(month);
const requestRef = (db: NeonStore, id: string) => db.collection('ai_budget_requests').doc(id);
export const currentAIMonth = (now = new Date()) => now.toISOString().slice(0, 7); // UTC
const emptyMonth = (): BudgetMonth => ({
  spentMicros: 0, reservedMicros: 0, calls: 0, estimatedProviderCostMicros: 0, uncertainCalls: 0
});
const defaultConfig = (): BudgetConfig => ({ enabled: false, monthlyLimitMicros: 5_000_000 });
const roundUp = (v: number) => Math.ceil(v - 1e-9);
const safeAmount = (v: any) => Number.isSafeInteger(v) && v >= 0 && v <= 10_000 * 1_000_000;
const normalizeMonth = (input: any): BudgetMonth => {
  const doc = { ...emptyMonth(), ...(input || {}) };
  if (![doc.spentMicros, doc.reservedMicros, doc.calls, doc.estimatedProviderCostMicros, doc.uncertainCalls].every(safeAmount)) {
    throw new AIBudgetError('budget_corrupt', 'AI usage ledger is invalid. Spending is paused until repaired.', 503);
  }
  return doc;
};
export function enforceFixedAIModel(model: string) {
  if (model !== AI_MODEL) throw new AIBudgetError('model_not_priced',
    'AI spending is restricted to ' + AI_MODEL + ' until another model has verified pricing and safeguards.', 400);
}
export function quoteAIRequest(prompt: string, maxOutputTokens: number, webSearchCalls: number, model: string) {
  enforceFixedAIModel(model);
  if (!Number.isInteger(maxOutputTokens) || maxOutputTokens < 16 || maxOutputTokens > 4500) throw new AIBudgetError('invalid_output_limit', 'Unsupported AI output token ceiling.', 400);
  if (!Number.isInteger(webSearchCalls) || webSearchCalls < 0 || webSearchCalls > 1) throw new AIBudgetError('invalid_search_limit', 'Research is limited to a single billable web search per request.', 400);
  const promptBytes = Buffer.byteLength(prompt, 'utf8');
  if (promptBytes < 1 || promptBytes > 24_000) throw new AIBudgetError('prompt_too_large', 'AI prompt is too large for the bounded budget request. Shorten the research pack.', 400);
  // Byte count upper-bounds UTF-8 token count; reserve an additional 6k input
  // tokens for formatting, hidden wrappers and request overhead. For a search,
  // reserve TWO fixed 8k search blocks to account conservatively for vendor usage
  // reporting including or excluding fixed billed search content.
  const inputCeiling = promptBytes + 6000 + webSearchCalls * MODEL_PRICE.searchInputTokens * 2;
  const publishedMaximum = roundUp(inputCeiling * MODEL_PRICE.inputMicroUsdPerToken +
    maxOutputTokens * MODEL_PRICE.outputMicroUsdPerToken +
    webSearchCalls * MODEL_PRICE.searchCallMicroUsd);
  return {
    model: AI_MODEL,
    maxOutputTokens, maxWebSearchCalls: webSearchCalls,
    // Double conservative maximum to tolerate metering discrepancies and avoid
    // crossing a user limit due to normal API overhead.
    reservedMicros: publishedMaximum * 2
  };
}

export function measuredAICost(response: any, maxWebSearchCalls: number) {
  const input = response?.usage?.input_tokens;
  const output = response?.usage?.output_tokens;
  if (!Number.isSafeInteger(input) || input < 0 || !Number.isSafeInteger(output) || output < 0) {
    throw new AIBudgetError('usage_unavailable', 'OpenAI response lacks trustworthy token usage; reservation remains held.', 503);
  }
  const observedSearch = (response.output || []).filter((x: any) => x?.type === 'web_search_call').length;
  if (observedSearch > maxWebSearchCalls) throw new AIBudgetError('search_over_limit', 'OpenAI used more tool calls than permitted; reservation remains held.', 503);
  const calls = maxWebSearchCalls ? Math.max(1, observedSearch) : 0;
  // Includes an additional 8k block even if search content is already part of
  // response.usage.input_tokens. This knowingly overestimates vendor charges.
  const providerEstimate = roundUp((input + calls * MODEL_PRICE.searchInputTokens) * MODEL_PRICE.inputMicroUsdPerToken +
    output * MODEL_PRICE.outputMicroUsdPerToken + calls * MODEL_PRICE.searchCallMicroUsd);
  const accounted = roundUp(providerEstimate * 1.25);
  return { providerEstimateMicros: providerEstimate, accountedMicros: accounted,
    inputTokens: input, outputTokens: output, webSearchCalls: calls };
}

export async function getAIBudgetOverview(db: NeonStore, now = new Date()) {
  const month = currentAIMonth(now);
  const [configSnap, periodSnap] = await Promise.all([configRef(db).get(), monthRef(db, month).get()]);
  const config = { ...defaultConfig(), ...(configSnap.data() || {}) };
  const period = normalizeMonth(periodSnap.data());
  const remainingMicros = Math.max(0, config.monthlyLimitMicros - period.spentMicros - period.reservedMicros);
  return { month, timezone: 'UTC', currency: 'USD', enabled: config.enabled === true,
    monthlyLimitUsd: config.monthlyLimitMicros / 1_000_000,
    spentUsd: period.spentMicros / 1_000_000,
    reservedUsd: period.reservedMicros / 1_000_000,
    remainingUsd: remainingMicros / 1_000_000,
    estimatedProviderCostUsd: period.estimatedProviderCostMicros / 1_000_000,
    calls: period.calls, uncertainCalls: period.uncertainCalls,
    status: !config.enabled ? 'paused' : !config.monthlyLimitMicros ? 'unconfigured' :
      !remainingMicros ? 'exhausted' : 'active',
    updatedAt: config.updatedAt || null,
    priceModel: AI_MODEL, costAccounting: 'conservative_estimate'
  };
}

export async function updateAIBudget(db: NeonStore, input: { enabled: unknown; monthlyLimitUsd: unknown }, actor = 'admin', now = new Date()) {
  const enabled = input.enabled;
  const amount = input.monthlyLimitUsd;
  if (typeof enabled !== 'boolean' || typeof amount !== 'number' || !Number.isFinite(amount) ||
      amount < 0 || amount > 10000 || Math.abs(Math.round(amount * 100) - amount * 100) > 1e-7) {
    throw new AIBudgetError('invalid_settings', 'Set a valid USD monthly budget in cents (0.00 to 10000.00).', 400);
  }
  if (enabled && amount === 0) throw new AIBudgetError('invalid_settings', 'Set a positive budget before enabling AI.', 400);
  const desired = Math.round(amount * 1_000_000);
  await db.runTransaction(async tx => {
    const month = normalizeMonth((await tx.get(monthRef(db, currentAIMonth(now)))).data());
    if (desired < month.spentMicros + month.reservedMicros) {
      throw new AIBudgetError('below_committed', 'Budget cannot be lowered below usage plus outstanding reservations this month. Pause spending instead.');
    }
    tx.set(configRef(db), { enabled, monthlyLimitMicros: desired,
      updatedAt: now.toISOString(), updatedBy: actor });
  });
  return getAIBudgetOverview(db, now);
}

export async function reserveAIRequest(db: NeonStore, input: {
  operation: AIOperation;
  model: string;
  prompt: string;
  maxOutputTokens: number;
  maxWebSearchCalls: number;
}, now = new Date()): Promise<AIReservation> {
  const quote = quoteAIRequest(input.prompt, input.maxOutputTokens, input.maxWebSearchCalls, input.model);
  const month = currentAIMonth(now);
  const id = randomUUID();
  await db.runTransaction(async tx => {
    const config = { ...defaultConfig(), ...((await tx.get(configRef(db))).data() || {}) };
    const period = normalizeMonth((await tx.get(monthRef(db, month))).data());
    if (!config.enabled || !safeAmount(config.monthlyLimitMicros) || !config.monthlyLimitMicros)
      throw new AIBudgetError('budget_paused', 'AI generation is paused. Configure and enable the monthly OpenAI budget in Admin → Settings.');
    const available = config.monthlyLimitMicros - period.spentMicros - period.reservedMicros;
    if (available < quote.reservedMicros)
      throw new AIBudgetError('budget_exhausted', 'AI request blocked: remaining monthly budget cannot cover its worst-case reservation.');
    tx.set(monthRef(db, month), {
      ...period, reservedMicros: period.reservedMicros + quote.reservedMicros,
      calls: period.calls + 1, updatedAt: now.toISOString()
    });
    tx.create(requestRef(db, id), {
      id, month, operation: input.operation, model: quote.model,
      reservedMicros: quote.reservedMicros, createdAt: now.toISOString(),
      status: 'reserved'
    });
  });
  return { id, month, operation: input.operation, reservedMicros: quote.reservedMicros, model: AI_MODEL };
}

/** Complete once, from the exact request's provider usage. Never silently free
 * an uncertain reservation: the provider may have billed a timed-out request. */
export async function completeAIRequest(db: NeonStore, reservation: AIReservation, response: any, now = new Date()) {
  const charge = measuredAICost(response, reservation.operation === 'research' ? 1 : 0);
  await db.runTransaction(async tx => {
    const ref = requestRef(db, reservation.id);
    const existing = await tx.get(ref);
    if (!existing.exists) throw new AIBudgetError('reservation_missing', 'Budget reservation missing. Contact support.', 503);
    const info = existing.data() || {};
    if (info.status === 'settled') return;
    if (info.status !== 'reserved' && info.status !== 'unconfirmed') throw new AIBudgetError('reservation_state', 'Invalid budget request state.', 503);
    if (info.month !== reservation.month || info.reservedMicros !== reservation.reservedMicros) throw new AIBudgetError('reservation_mismatch', 'Budget reservation mismatch.', 503);
    const period = normalizeMonth((await tx.get(monthRef(db, reservation.month))).data());
    if (period.reservedMicros < reservation.reservedMicros) throw new AIBudgetError('ledger_inconsistent', 'AI budget ledger inconsistent; spending paused.', 503);
    tx.set(monthRef(db, reservation.month), {
      ...period,
      reservedMicros: period.reservedMicros - reservation.reservedMicros,
      spentMicros: period.spentMicros + charge.accountedMicros,
      estimatedProviderCostMicros: period.estimatedProviderCostMicros + charge.providerEstimateMicros,
      updatedAt: now.toISOString()
    });
    tx.update(ref, { status:'settled', accountedMicros:charge.accountedMicros,
      providerEstimateMicros:charge.providerEstimateMicros, inputTokens:charge.inputTokens,
      outputTokens:charge.outputTokens, webSearchCalls:charge.webSearchCalls, finishedAt: now.toISOString() });
  });
  return charge;
}

/** A failed/ambiguous provider request retains the original reservation; safe
 * because OpenAI may have charged it even if the server timed out. */
export async function flagAIRequestUnknown(db: NeonStore, reservation: AIReservation, reason: string, now = new Date()) {
  await db.runTransaction(async tx => {
    const ref = requestRef(db, reservation.id);
    const previous = await tx.get(ref);
    if (!previous.exists || previous.data()?.status !== 'reserved') return;
    const month = normalizeMonth((await tx.get(monthRef(db, reservation.month))).data());
    tx.update(ref, { status: 'unconfirmed', failureType: reason.slice(0, 60), finishedAt: now.toISOString() });
    tx.set(monthRef(db, reservation.month), {
      ...month, uncertainCalls: month.uncertainCalls + 1, updatedAt: now.toISOString()
    });
  });
}

/** Caller supplies bounded request input; every outgoing request must first
 * reserve capacity within a SERIALIZABLE Neon transaction. */
export async function callBudgetedOpenAI(db: NeonStore, input: {
  operation: AIOperation;
  prompt: string;
  model: string;
  maxOutputTokens: number;
  maxWebSearchCalls: number;
  requestBody: Record<string, unknown>;
  timeoutMs: number;
}): Promise<any> {
  const key = String(process.env.OPENAI_API_KEY || '').trim();
  if (!key) throw new AIBudgetError('api_unconfigured', 'OPENAI_API_KEY not configured.', 503);
  const reservation = await reserveAIRequest(db, input);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), input.timeoutMs);
  let result: any;
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        ...input.requestBody,
        model: input.model,
        max_output_tokens: input.maxOutputTokens,
        ...(input.maxWebSearchCalls ? { max_tool_calls: input.maxWebSearchCalls } : { tools: [], tool_choice: 'none' }),
        store: false
      })
    });
    if (!response.ok) throw new AIBudgetError('provider_error', 'OpenAI request failed (HTTP ' + response.status + ').', 502);
    result = await response.json();
    await completeAIRequest(db, reservation, result);
    return result;
  } catch (error: any) {
    // If usage is missing or a network error occurs, keep reservation held.
    // If completeAIRequest already settled, the flag routine is a no-op.
    await flagAIRequestUnknown(db, reservation, error?.code || error?.name || 'unknown').catch(() => undefined);
    throw error;
  } finally { clearTimeout(timeout); }
}
