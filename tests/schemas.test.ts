import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ReviewResponseSchema } from '../src/schemas';

const response = {member_id:'member-1', rankings:['A'], critiques:{A:'specific reasoning'}, confidence:0.8, latency_ms:10};
test('member review preserves arbitrary string critique keys', () => {
  assert.deepEqual(ReviewResponseSchema.parse(response).critiques, response.critiques);
});
test('member rejects malformed critique and confidence', () => {
  assert.equal(ReviewResponseSchema.safeParse({...response, critiques:{A:123}}).success,false);
  assert.equal(ReviewResponseSchema.safeParse({...response, confidence:1.2}).success,false);
});
