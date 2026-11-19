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
    try {
      var sessionId = sessionStorage.getItem('session_id');
      if (!sessionId) {
        sessionId = 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('session_id', sessionId);
      }
      payload.sessionId = sessionId;
      payload.landingPage = sessionStorage.getItem('landing_page') || path;
      sessionStorage.setItem('landing_page', payload.landingPage);
      var referrer = document.referrer ? new URL(document.referrer) : null;
      var referrerHost = referrer && referrer.hostname.replace(/^www\./, '');
      var firstSource = payload.utmSource || (referrerHost === location.hostname
        ? 'internal' : referrerHost || 'direct');
      if (!payload.utmSource && /^google\./i.test(firstSource)) firstSource = 'google';
      payload.trafficSource = sessionStorage.getItem('traffic_source') || firstSource;
      sessionStorage.setItem('traffic_source', payload.trafficSource);
      ['source', 'medium', 'campaign', 'content', 'term'].forEach(function (key) {
        var field = 'utm' + key.charAt(0).toUpperCase() + key.slice(1);
        var storageKey = 'bt_utm_' + key;
        payload[field] = sessionStorage.getItem(storageKey) || payload[field];
        if (payload[field]) sessionStorage.setItem(storageKey, payload[field]);
      });
    } catch (_) { /* Storage can be unavailable. */ }
    fetch('/api/track-pageview', {
      method: 'POST', credentials: 'same-origin', keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { /* Analytics must never interrupt reading. */ });
    fetch('/api/public-settings', { credentials: 'same-origin' })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var id = data && data.settings && data.settings.ga4MeasurementId;
        if (!id || !/^G-[A-Z0-9]+$/i.test(id) || readConsent() !== 'accepted' || window.gtag) return;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', id, { send_page_view: false });
        window.gtag('event', 'page_view', { page_path: path });
        var tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
        document.head.appendChild(tag);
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
