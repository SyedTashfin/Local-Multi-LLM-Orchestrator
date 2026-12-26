import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Stage2ReviewSchema } from '../src/schemas';

const review={reviewer_url:'http://127.0.0.1:8001', status:'ok', critiques:{A:'evidence'}};
test('stage two review preserves critique map', () => {
  assert.deepEqual(Stage2ReviewSchema.parse(review).critiques,review.critiques);
});
test('stage two review rejects a non-string critique, accepts missing optional critiques', () => {
  assert.equal(Stage2ReviewSchema.safeParse({...review,critiques:{A:false}}).success,false);
  assert.equal(Stage2ReviewSchema.safeParse({...review,critiques:undefined}).success,true);
});
