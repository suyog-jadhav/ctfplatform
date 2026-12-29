import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { ValidationController } from './validation.controller';

describe('ValidationController', () => {
  it('accepts valid flag with timing-safe comparison and rejects invalid flag', async () => {
    const mockLabs = {
      getExpectedFlag: async (id: string) => (id === 'lab-001' ? 'FLAG{hello_container_001}' : null),
    } as never;
    const mockDb = {
      query: async () => [],
    } as never;

    const ctrl = new ValidationController(mockLabs, mockDb);

    const okRes = await ctrl.submit({ userId: 'u1', labId: 'lab-001', flag: 'FLAG{hello_container_001}' });
    assert.equal(okRes.correct, true);

    const badRes = await ctrl.submit({ userId: 'u1', labId: 'lab-001', flag: 'FLAG{wrong}' });
    assert.equal(badRes.correct, false);
  });
});

