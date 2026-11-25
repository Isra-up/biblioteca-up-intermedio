#!/usr/bin/env node
// Uso: npm run db:reiniciar → BORRA la base de desarrollo y la vuelve a crear con todas las migraciones.
// Sirve cuando se renumeró una migración ya aplicada o cuando los datos de prueba quedaron en mal estado.
// Borra datos: debe correrlo una persona, a propósito (conviene bloquearlo para agentes).
import { rmSync } from 'node:fs';
import { abrirBaseDeDatos, RUTA_DESARROLLO } from '../src/datos/conexion.js';
import { migrar } from '../src/datos/migrador.js';

for (const sufijo of ['', '-wal', '-shm', '-journal']) {
  rmSync(`${RUTA_DESARROLLO}${sufijo}`, { force: true });
}
console.log(`Base borrada: ${RUTA_DESARROLLO}`);
const db = abrirBaseDeDatos(RUTA_DESARROLLO);
try {
  migrar(db);
} finally {
  db.close();
}
