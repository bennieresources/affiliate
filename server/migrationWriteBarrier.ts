// Explicit opt-in maintenance barrier. This only covers requests served by
// this release; old deployments, direct Firebase clients and in-flight work
// must be separately stopped before claiming a verified freeze.
export function isMigrationReadOrControl(path:string,method:string){
 if(method==='GET'||method==='HEAD'){
  if(['/api/admin/verify','/api/admin-auth-mode','/api/organic-db-business-inventory','/api/organic-db-cutover-gate','/api/organic-db-readiness','/api/organic-db-bridge','/api/organic-overview','/api/health','/learn','/feed.xml','/sitemap.xml','/api/organic-hub','/api/organic-feed','/api/organic-page','/api/organic-sitemap','/admin','/'].includes(path)||/^\/learn\/[a-z0-9-]+$/.test(path)||/^\/assets\/[a-zA-Z0-9_.-]+$/.test(path))return true;
 }
 return method==='POST'&&['/api/organic-db-business-copy','/api/organic-db-business-verify','/api/organic-db-business-counts','/api/organic-db-operator-job'].includes(path);
}
