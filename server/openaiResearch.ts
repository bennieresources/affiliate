/** Owner-triggered OpenAI web research: citations are candidates for human verification. */
export function extractResearchResponse(payload:any) {
  if (payload?.status !== 'completed') throw new Error('Research response incomplete');
  const parts=(payload.output||[]).filter((x:any)=>x.type==='message').flatMap((x:any)=>x.content||[]);
  const summary=parts.filter((x:any)=>x.type==='output_text').map((x:any)=>x.text||'').join('\n').slice(0,12000);
  const candidates=parts.flatMap((x:any)=>x.annotations||[]).filter((x:any)=>x.type==='url_citation' && typeof x.url==='string')
    .map((x:any)=>({label:String(x.title||'External source').slice(0,180),url:String(x.url).slice(0,2048)}))
    .filter((x:any)=>{try{const u=new URL(x.url);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}});
  const sources=candidates.filter((x:any,i:number)=>candidates.findIndex((other:any)=>other.url===x.url)===i).slice(0,12);
  if (!summary.trim()||!sources.length) throw new Error('No cited research results; owner review required');
  return {summary,sources};
}
export async function runOpenAIResearch(query:string,merchant:string,officialUrl:string|undefined) {
  const key=String(process.env.OPENAI_API_KEY||'').trim();
  if(!key) throw new Error('OPENAI_API_KEY not configured');
  const model=String(process.env.OPENAI_RESEARCH_MODEL||process.env.OPENAI_MODEL||'gpt-4.1-mini');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),50000);
  try {
    const response=await fetch('https://api.openai.com/v1/responses',{
      method:'POST',signal:controller.signal,
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
      body:JSON.stringify({model,store:false,max_output_tokens:2800,
        tools:[{type:'web_search',search_context_size:'medium'}],tool_choice:'required',
        input:'Research the topic using current reliable sources and cite each factual observation. Merchant: '+merchant+'; topic: '+query+
        '; official website: '+(officialUrl||'unknown')+'. Explain buyer fit, limitations, current terms and uncertainties. '+
        'Do not fabricate tests, user experience, earnings or rankings. Output a concise research summary with citations.'})
    });
    if(!response.ok) throw new Error('OpenAI research failed (HTTP '+response.status+')');
    return {...extractResearchResponse(await response.json()),model};
  } finally { clearTimeout(timeout); }
}
