import assert from 'node:assert/strict';

let consent = 'declined';
const sent: Array<[string, Record<string, unknown>]> = [];
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (key: string) => key === 'cookie-consent' ? consent : null },
});
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: {
    innerWidth: 1200,
    location: { pathname: '/pod-profit-calculator', href: 'https://resources.bennietay.com/pod-profit-calculator' },
    gtag: (command: string, name: string, params: Record<string, unknown>) => {
      if (command === 'event') sent.push([name, params]);
    },
  },
});

const { trackingService } = await import('../src/services/trackingService');
assert.equal(trackingService.hasAnalyticsConsent(), false);
trackingService.trackMeasurementEvent('calculator_complete', { calculator: 'pod_profit', currency: 'USD' });
assert.equal(sent.length, 0, 'measurement events must not fire before analytics consent');

consent = 'accepted';
assert.equal(trackingService.hasAnalyticsConsent(), true);
trackingService.trackMeasurementEvent('calculator_complete', { calculator: 'pod_profit', currency: 'USD' });
assert.equal(sent.length, 1, 'measurement event fires after consent');
assert.equal(sent[0][0], 'calculator_complete');
assert.equal(sent[0][1].page_path, '/pod-profit-calculator');
assert.equal(sent[0][1].device_category, 'desktop');
assert.equal('selling_price' in sent[0][1], false, 'calculator inputs are not included');

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { ...globalThis.window, location: { pathname: '/admin', href: 'https://resources.bennietay.com/admin' } },
});
trackingService.trackMeasurementEvent('affiliate_click', { provider: 'printify' });
assert.equal(sent.length, 1, 'admin routes must not emit measurement events');
console.log('Tracking consent and data-minimization checks passed.');
