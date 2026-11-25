import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularMulta } from '../../src/biblioteca.js';

test('devolver el mismo día no genera multa', () => {
  const hoy = new Date('2026-11-10T10:00:00Z');
  assert.equal(calcularMulta(hoy, hoy), 0);
});
