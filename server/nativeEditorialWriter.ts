import type {OrganicArticle} from '../src/types/organic.ts';
import {prepareOrganicArticleSave,validSlug,validateArticle} from './organicEngine.ts';
import {sourceDigest,supabaseClient} from './supabaseEditorialBridge.ts';

type Remote=ReturnType<typeof supabaseClient>;
export async function readNativeControl(remote:Remote=supabaseClient()){
 const rows=await remote('/organic_native_control?select=authority,native_writes_enabled&singleton=eq.true');
 if(!Array.isArray(rows)||rows.length!==1||!['firestore','supabase'].includes(rows[0].authority)||typeof rows[0].native_writes_enabled!=='boolean'||(rows[0].authority==='firestore'&&rows[0].native_writes_enabled))throw Error('Invalid editorial authority state.');
 return {authority:rows[0].authority as 'firestore'|'supabase',nativeWritesEnabled:rows[0].native_writes_enabled as boolean};
}
export async function readNativeArticle(slug:unknown,remote:Remote=supabaseClient()):Promise<OrganicArticle|undefined>{
 if(!validSlug(slug))throw Error('Invalid article slug.');
 const rows=await remote('/organic_articles?select=slug,revision&slug=eq.'+encodeURIComponent(slug)+'&limit=1');
 if(!Array.isArray(rows)||rows.length>1)throw Error('Invalid article inventory.');
 if(!rows.length)return undefined;
 const revision=rows[0].revision;
 if(rows[0].slug!==slug||!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid article revision.');
 const snapshots=await remote('/organic_article_revisions?select=snapshot&slug=eq.'+encodeURIComponent(slug)+'&revision=eq.'+revision+'&limit=1');
 const article=snapshots[0]?.snapshot as OrganicArticle|undefined;
 if(!article||article.slug!==slug||article.revision!==revision)throw Error('Inconsistent editorial snapshot.');
 validateArticle(article);return article;
}
// Prepared for the eventual authority switch; never falls back to Firestore on a failed native write.
export async function saveNativeArticle(input:any,remote:Remote=supabaseClient(),now=new Date()){
 if(!validSlug(input?.slug))throw Error('Invalid article slug.');
 const control=await readNativeControl(remote);
 if(control.authority!=='supabase'||!control.nativeWritesEnabled)throw Error('Native editorial writes are disabled.');
 const previous=await readNativeArticle(input.slug,remote);
 const article=prepareOrganicArticleSave(input,previous,now);
 const result=await remote('/rpc/organic_native_write','POST',{p_article:article,p_expected:previous?.revision||0,p_reviewed:input.reviewed===true,p_digest:sourceDigest(article)});
 if(result!=='saved')throw Error(result==='conflict'?'This article changed. Reload before saving.':result==='review_required'?'Editorial review required.':'Native write not committed.');
 return article;
}
