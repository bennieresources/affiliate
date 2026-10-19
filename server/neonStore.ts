import { randomUUID } from 'node:crypto';
import { Pool, type PoolClient } from '@neondatabase/serverless';

type Json = Record<string, any>;
type Runner = Pick<Pool | PoolClient, 'query'>;
type Filter = { field: string; op: string; value: any };
type Sort = { field: string; direction: 'asc' | 'desc' };

const SERVER_TIMESTAMP = Symbol.for('neon-store.server-timestamp');
export const FieldValue = { serverTimestamp: () => SERVER_TIMESTAMP };

const mergeDeep = (base: Json, patch: Json): Json => {
  const result = { ...base };
  for (const [key, value] of Object.entries(patch || {})) {
    if (key.includes('.')) {
      const parts = key.split('.');
      let target = result;
      for (const part of parts.slice(0, -1)) {
        const nested = target[part];
        target[part] = nested && typeof nested === 'object' && !Array.isArray(nested) ? { ...nested } : {};
        target = target[part];
      }
      target[parts.at(-1)!] = normalize(value);
    } else if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      const prior = result[key];
      result[key] = mergeDeep(prior && typeof prior === 'object' && !Array.isArray(prior) ? prior : {}, value);
    } else {
      result[key] = normalize(value);
    }
  }
  return result;
};

const applyUpdate = (base: Json, patch: Json): Json => {
  const result = { ...base };
  for (const [key, value] of Object.entries(patch || {})) {
    if (!key.includes('.')) { result[key] = normalize(value); continue; }
    const parts = key.split('.');
    let target = result;
    for (const part of parts.slice(0, -1)) {
      const nested = target[part];
      target[part] = nested && typeof nested === 'object' && !Array.isArray(nested) ? { ...nested } : {};
      target = target[part];
    }
    target[parts.at(-1)!] = normalize(value);
  }
  return result;
};

function normalize(value: any): any {
  if (value === SERVER_TIMESTAMP) return new Date().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, normalize(child)]));
  }
  return value;
}

const nestedValue = (data: any, path: string): any => path.split('.').reduce((value, key) => value?.[key], data);
const equal = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
const compare = (a: any, b: any): number => {
  if (a === b) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const left = a instanceof Date ? a.toISOString() : String(a);
  const right = b instanceof Date ? b.toISOString() : String(b);
  return left.localeCompare(right);
};

export class NeonDocumentSnapshot {
  readonly exists: boolean;
  readonly ref: NeonDocumentReference;
  private readonly value: Json | undefined;
  constructor(ref: NeonDocumentReference, value: Json | undefined) {
    this.ref = ref;
    this.value = value;
    this.exists = value !== undefined;
  }
  get id() { return this.ref.id; }
  data() { return this.value === undefined ? undefined : structuredClone(this.value); }
}

export class NeonQuerySnapshot {
  readonly docs: NeonDocumentSnapshot[];
  readonly size: number;
  readonly empty: boolean;
  constructor(docs: NeonDocumentSnapshot[]) { this.docs = docs; this.size = docs.length; this.empty = docs.length === 0; }
  forEach(callback: (doc: NeonDocumentSnapshot) => void) { this.docs.forEach(callback); }
}

export class NeonDocumentReference {
  readonly store: NeonStore;
  readonly collectionName: string;
  readonly id: string;
  constructor(store: NeonStore, collectionName: string, id: string) {
    this.store = store;
    this.collectionName = collectionName;
    this.id = id;
  }
  get path() { return `${this.collectionName}/${this.id}`; }
  async get() { return this.store.readDocument(this); }
  async set(data: Json, options?: { merge?: boolean }) { return this.store.writeDocument(this, data, options?.merge === true); }
  async update(data: Json) { return this.store.updateDocument(this, data); }
  async create(data: Json) { return this.store.createDocument(this, data); }
  async delete() { return this.store.deleteDocument(this); }
}

export class NeonQuery {
  protected filters: Filter[] = [];
  protected sorts: Sort[] = [];
  protected maxResults: number | undefined;
  readonly store: NeonStore;
  readonly collectionName: string;
  constructor(store: NeonStore, collectionName: string) {
    this.store = store;
    this.collectionName = collectionName;
  }
  where(field: string, op: string, value: any) {
    if (!['==', '!=', '<', '<=', '>', '>=', 'in', 'array-contains'].includes(op)) throw new Error(`Unsupported Neon document query operator: ${op}`);
    const query = this.clone(); query.filters.push({ field, op, value }); return query;
  }
  orderBy(field: string, direction: 'asc' | 'desc' = 'asc') { const query = this.clone(); query.sorts.push({ field, direction }); return query; }
  limit(value: number) { const query = this.clone(); query.maxResults = Math.max(0, Math.floor(value)); return query; }
  doc(id = randomUUID().replaceAll('-', '')) { return new NeonDocumentReference(this.store, this.collectionName, id); }
  async add(data: Json) { const ref = this.doc(); await ref.create(data); return ref; }
  async get(runner?: Runner) { return this.store.readQuery(this, runner); }
  _apply(rows: Array<{ id: string; data: Json }>) {
    let filtered = rows.filter(({ data }) => this.filters.every(({ field, op, value }) => {
      const actual = nestedValue(data, field);
      switch (op) {
        case '==': return equal(actual, value);
        case '!=': return actual !== undefined && !equal(actual, value);
        case 'in': return Array.isArray(value) && value.some(item => equal(actual, item));
        case 'array-contains': return Array.isArray(actual) && actual.some(item => equal(item, value));
        case '<': return compare(actual, value) < 0;
        case '<=': return compare(actual, value) <= 0;
        case '>': return compare(actual, value) > 0;
        case '>=': return compare(actual, value) >= 0;
        default: return false;
      }
    }));
    if (this.sorts.length) {
      filtered = filtered.filter(({ data }) => this.sorts.every(({ field }) => nestedValue(data, field) !== undefined));
      filtered.sort((a, b) => {
        for (const { field, direction } of this.sorts) {
          const result = compare(nestedValue(a.data, field), nestedValue(b.data, field));
          if (result) return direction === 'desc' ? -result : result;
        }
        return a.id.localeCompare(b.id);
      });
    }
    if (this.maxResults !== undefined) filtered = filtered.slice(0, this.maxResults);
    return new NeonQuerySnapshot(filtered.map(({ id, data }) => new NeonDocumentSnapshot(new NeonDocumentReference(this.store, this.collectionName, id), data)));
  }
  private clone() {
    const query = new NeonQuery(this.store, this.collectionName);
    query.filters = [...this.filters]; query.sorts = [...this.sorts]; query.maxResults = this.maxResults;
    return query;
  }
}

export class NeonCollectionReference extends NeonQuery {
  get id() { return this.collectionName; }
}

export class NeonStore {
  private pool?: Pool;
  private schemaPromise?: Promise<void>;
  constructor(connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || '') {
    if (connectionString) this.pool = new Pool({ connectionString, max: 4, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
  }
  collection(name: string) {
    if (!/^[a-zA-Z0-9_-]{1,120}$/.test(name)) throw new Error('Invalid Neon document collection name.');
    return new NeonCollectionReference(this, name);
  }
  async ping() {
    const client = await this.client();
    try { await client.query('SELECT 1'); }
    finally { client.release(); }
  }
  batch() { return new NeonWriteBatch(this); }
  async runTransaction<T>(callback: (transaction: NeonTransaction) => Promise<T>, attempts = 4): Promise<T> {
    const client = await this.client();
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
          const transaction = new NeonTransaction(this, client);
          const result = await callback(transaction);
          await transaction.flush();
          await client.query('COMMIT');
          return result;
        } catch (error: any) {
          await client.query('ROLLBACK').catch(() => undefined);
          if (!['40001', '40P01'].includes(error?.code) || attempt >= attempts) throw error;
        }
      }
    } finally { client.release(); }
  }
  async readDocument(ref: NeonDocumentReference, runner?: Runner) {
    const client = runner || await this.client();
    try {
      const result = await client.query('SELECT data FROM app_documents WHERE collection_name = $1 AND document_id = $2', [ref.collectionName, ref.id]);
      return new NeonDocumentSnapshot(ref, result.rows[0]?.data as Json | undefined);
    } finally { if (!runner) (client as PoolClient).release(); }
  }
  async readQuery(query: NeonQuery, runner?: Runner) {
    const client = runner || await this.client();
    try {
      const result = await client.query('SELECT document_id, data FROM app_documents WHERE collection_name = $1', [query.collectionName]);
      return query._apply(result.rows.map(row => ({ id: String(row.document_id), data: row.data as Json })));
    } finally { if (!runner) (client as PoolClient).release(); }
  }
  async writeDocument(ref: NeonDocumentReference, value: Json, merge: boolean, runner?: Runner) {
    const client = runner || await this.client();
    try {
      if (merge) {
        const current = await this.readDocument(ref, client);
        const next = mergeDeep(current.data() || {}, value || {});
        await client.query(`INSERT INTO app_documents (collection_name, document_id, data) VALUES ($1, $2, $3::jsonb)
          ON CONFLICT (collection_name, document_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`, [ref.collectionName, ref.id, JSON.stringify(next)]);
      } else {
        await client.query(`INSERT INTO app_documents (collection_name, document_id, data) VALUES ($1, $2, $3::jsonb)
          ON CONFLICT (collection_name, document_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`, [ref.collectionName, ref.id, JSON.stringify(normalize(value || {}))]);
      }
    } finally { if (!runner) (client as PoolClient).release(); }
  }
  async updateDocument(ref: NeonDocumentReference, value: Json, runner?: Runner) {
    const current = await this.readDocument(ref, runner);
    if (!current.exists) throw Object.assign(new Error(`Document ${ref.path} does not exist.`), { code: 5 });
    const client = runner || await this.client();
    try {
      await client.query('UPDATE app_documents SET data = $3::jsonb, updated_at = now() WHERE collection_name = $1 AND document_id = $2', [ref.collectionName, ref.id, JSON.stringify(applyUpdate(current.data() || {}, value || {}))]);
    } finally { if (!runner) (client as PoolClient).release(); }
  }
  async createDocument(ref: NeonDocumentReference, value: Json, runner?: Runner) {
    const client = runner || await this.client();
    try {
      try {
        await client.query('INSERT INTO app_documents (collection_name, document_id, data) VALUES ($1, $2, $3::jsonb)', [ref.collectionName, ref.id, JSON.stringify(normalize(value || {}))]);
      } catch (error: any) {
        if (error?.code === '23505') throw Object.assign(new Error(`Document ${ref.path} already exists.`), { code: 6 });
        throw error;
      }
    } finally { if (!runner) (client as PoolClient).release(); }
  }
  async deleteDocument(ref: NeonDocumentReference, runner?: Runner) {
    const client = runner || await this.client();
    try { await client.query('DELETE FROM app_documents WHERE collection_name = $1 AND document_id = $2', [ref.collectionName, ref.id]); }
    finally { if (!runner) (client as PoolClient).release(); }
  }
  private async client() {
    if (!this.pool) throw new Error('Neon is not configured. Connect the Neon database to this Vercel project (DATABASE_URL).');
    const client = await this.pool.connect();
    try {
      this.schemaPromise ||= client.query(`CREATE TABLE IF NOT EXISTS app_documents (
        collection_name text NOT NULL,
        document_id text NOT NULL,
        data jsonb NOT NULL DEFAULT '{}'::jsonb,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (collection_name, document_id)
      )`).then(() => undefined).catch(error => { this.schemaPromise = undefined; throw error; });
      await this.schemaPromise;
      return client;
    } catch (error) { client.release(); throw error; }
  }
}

class NeonTransaction {
  private writes: Array<() => Promise<void>> = [];
  private store: NeonStore;
  private client: PoolClient;
  constructor(store: NeonStore, client: PoolClient) {
    this.store = store;
    this.client = client;
  }
  get(ref: NeonDocumentReference): Promise<NeonDocumentSnapshot>;
  get(ref: NeonQuery): Promise<NeonQuerySnapshot>;
  get(ref: NeonDocumentReference | NeonQuery) {
    return ref instanceof NeonDocumentReference ? this.store.readDocument(ref, this.client) : ref.get(this.client);
  }
  set(ref: NeonDocumentReference, value: Json, options?: { merge?: boolean }) { this.writes.push(() => this.store.writeDocument(ref, value, options?.merge === true, this.client)); return this; }
  update(ref: NeonDocumentReference, value: Json) { this.writes.push(() => this.store.updateDocument(ref, value, this.client)); return this; }
  create(ref: NeonDocumentReference, value: Json) { this.writes.push(() => this.store.createDocument(ref, value, this.client)); return this; }
  delete(ref: NeonDocumentReference) { this.writes.push(() => this.store.deleteDocument(ref, this.client)); return this; }
  async flush() { for (const write of this.writes) await write(); }
}

class NeonWriteBatch {
  private writes: Array<(tx: NeonTransaction) => Promise<void>> = [];
  private store: NeonStore;
  constructor(store: NeonStore) { this.store = store; }
  set(ref: NeonDocumentReference, value: Json, options?: { merge?: boolean }) { this.writes.push(async tx => { tx.set(ref, value, options); }); return this; }
  update(ref: NeonDocumentReference, value: Json) { this.writes.push(async tx => { tx.update(ref, value); }); return this; }
  delete(ref: NeonDocumentReference) { this.writes.push(async tx => { tx.delete(ref); }); return this; }
  async commit() { return this.store.runTransaction(async tx => { for (const write of this.writes) await write(tx); }); }
}

