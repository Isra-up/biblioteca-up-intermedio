#!/usr/bin/env node
// Uso: npm run migrar   → aplica las migraciones pendientes a la base de desarrollo (datos/biblioteca.db)
import { abrirBaseDeDatos, RUTA_DESARROLLO } from '../src/datos/conexion.js';
import { migrar } from '../src/datos/migrador.js';

const db = abrirBaseDeDatos(RUTA_DESARROLLO);
try {
  migrar(db);
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
