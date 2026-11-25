import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerMigraciones, validarMigraciones } from '../../src/datos/migraciones.js';

test('las migraciones del repo tienen nombres válidos y numeración continua sin duplicados', () => {
  assert.deepEqual(validarMigraciones(leerMigraciones()), []);
});

test('detecta números duplicados', () => {
  const problemas = validarMigraciones([
    { numero: 1, nombre: '001_a.sql' },
    { numero: 2, nombre: '002_b.sql' },
    { numero: 2, nombre: '002_c.sql' },
  ]);
  assert.ok(problemas.some((p) => p.includes('duplicado 002')));
});

test('detecta huecos en la secuencia', () => {
  const problemas = validarMigraciones([
    { numero: 1, nombre: '001_a.sql' },
    { numero: 3, nombre: '003_c.sql' },
  ]);
  assert.ok(problemas.some((p) => p.includes('Falta la migración 002')));
});
