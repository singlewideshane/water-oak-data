import test from 'node:test';
import assert from 'node:assert';
import { addLogoFrame, STYLE } from '../website/logo-frame.mjs';

test('adds the logo style once and leaves the top bar alone', () => {
  const once = addLogoFrame('<head></head><body></body>');
  assert.equal(addLogoFrame(once), once);
  assert.ok(once.includes('Licensed Florida Mobile Home Broker'));
  assert.ok(!/brand|site-header/.test(STYLE));
});
