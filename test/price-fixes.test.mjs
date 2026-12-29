import test from 'node:test';
import assert from 'node:assert/strict';
import { collect } from '../website/build-market.mjs';

const run = price => collect({
  others: { homes: { '208 magnolia': { address: '208 Magnolia Drive', price, status: 'active' } } },
  fixes: [{ address: '208 Magnolia Dr', wrong_price: '64900', price: '27500' }]
})[0].price;

test('a price fix replaces the old price', () => assert.equal(run(64900), 27500));
test('a newer source price wins over the fix', () => assert.equal(run(25000), 25000));
