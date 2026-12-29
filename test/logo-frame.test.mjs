import test from 'node:test';
import assert from 'node:assert';
import { addLogoFrame, STYLE } from '../website/logo-frame.mjs';

test('adds the logo style once; no broker line on the top bar', () => {
  const once = addLogoFrame('<head></head><body></body>');
  assert.equal(addLogoFrame(once), once);
  assert.ok(once.includes('Licensed Florida Mobile Home Broker'));
  assert.ok(!/(brand|site-header|flatfee)[^{}]*::after/.test(STYLE));
});
