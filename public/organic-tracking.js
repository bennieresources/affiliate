/* First-party event tracking for standalone, server-rendered Learn pages.
   Mirrors the existing cookie-consent preference; no tracking before opt-in. */
(function () {
  'use strict';
  var path = location.pathname || '/';
  if (path.indexOf('/learn') !== 0) return;
  function readConsent() {
    try { return localStorage.getItem('cookie-consent'); } catch (_) { return null; }
  }
  function logVisit() {
    var params = new URLSearchParams(location.search);
    var payload = {
      pagePath: path,
      landingPage: path,
      timestamp: new Date().toISOString(),
      referrer: document.referrer || '',
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      utmContent: params.get('utm_content') || '',
      utmTerm: params.get('utm_term') || ''
    };
    fetch('/api/track-pageview', {
      method: 'POST', credentials: 'same-origin', keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { /* Analytics must never interrupt reading. */ });
  }
  function choice() {
    var node = document.createElement('aside');
    node.setAttribute('role', 'dialog');
    node.setAttribute('aria-label', 'Cookie preferences');
    node.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:680px;margin:auto;padding:18px;border-radius:12px;background:#0f172a;color:#fff;box-shadow:0 8px 28px #0005;font:14px/1.5 system-ui,sans-serif';
    var p = document.createElement('p');
    p.textContent = 'We use first-party cookies for analytics and affiliate referrals. Choose whether to enable these measurements.';
    var links = document.createElement('p');
    var privacy = document.createElement('a'); privacy.href='/privacy'; privacy.textContent='Privacy Policy'; privacy.style.color='#c7d2fe';
    var cookie = document.createElement('a'); cookie.href='/cookie-policy'; cookie.textContent='Cookie Policy'; cookie.style.color='#c7d2fe';
    links.append(privacy, document.createTextNode(' · '), cookie);
    var accept = document.createElement('button'), decline = document.createElement('button');
    accept.textContent='Accept'; decline.textContent='Decline';
    [accept,decline].forEach(function(b) { b.type='button'; b.style.cssText='border:1px solid #94a3b8;border-radius:7px;padding:7px 14px;margin-right:10px;color:#fff;background:transparent;cursor:pointer'; });
    accept.style.background='#4338ca';
    function save(value) {
      try { localStorage.setItem('cookie-consent',value); } catch (_) { return; }
      node.remove();
      if(value==='accepted')logVisit();
    }
    accept.addEventListener('click',function(){save('accepted');});
    decline.addEventListener('click',function(){save('declined');});
    node.append(p,links,accept,decline);document.body.append(node);
  }
  if(readConsent()==='accepted')logVisit();
  else if(readConsent()!=='declined')choice();
})();
