import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SynthesizeRequestSchema } from '../src/schemas';

const request = {request_id:'id',query:'test',answers:[{anon_id:'A',answer_text:'answer'}],aggregated_ranking:[{anon_id:'A',score:1}]};
test('chairman preserves review critique and defaults omitted reviews', () => {
  assert.deepEqual(SynthesizeRequestSchema.parse(request).reviews,[]);
  const reviews=[{critiques:{A:'evidence'}}];
  assert.deepEqual(SynthesizeRequestSchema.parse({...request,reviews}).reviews,reviews);
});
test('chairman rejects malformed review critique', () => {
  assert.equal(SynthesizeRequestSchema.safeParse({...request,reviews:[{critiques:{A:123}}]}).success,false);
});
