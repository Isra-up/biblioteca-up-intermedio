#!/usr/bin/env node
// Consultas a la base de desarrollo.
//   npm run sql -- "SELECT * FROM libros"                       → solo lectura (SQLite rechaza escrituras)
//   npm run sql -- "EXPLAIN QUERY PLAN SELECT ... "             → plan de ejecución
//   npm run sql -- --escribir "UPDATE libros SET ... WHERE ..." → modifica datos
// Para cambiar el esquema no se usa este script: se crea una migración.
import { existsSync } from 'node:fs';
import { abrirBaseDeDatos, RUTA_DESARROLLO } from '../src/datos/conexion.js';

// --escribir solo cuenta como primer argumento: así una regla de permisos puede distinguir lecturas de escrituras.
const args = process.argv.slice(2);
const escribir = args[0] === '--escribir';
const sql = (escribir ? args.slice(1) : args).join(' ').trim();

if (!sql) {
  console.log('Uso: npm run sql -- "SELECT ..."   |   npm run sql -- --escribir "UPDATE ... WHERE ..."');
  process.exit(0);
}
if (!existsSync(RUTA_DESARROLLO)) {
  console.error('Error: no existe la base de desarrollo. Corre primero: npm run migrar');
  process.exit(1);
}

const db = abrirBaseDeDatos(RUTA_DESARROLLO, { soloLectura: !escribir });
try {
  const sentencia = db.prepare(sql);
  if (escribir) {
    const { changes } = sentencia.run();
    console.log(`Filas afectadas: ${changes}`);
  } else {
    const filas = sentencia.all();
    if (filas.length === 0) {
      console.log('(sin filas)');
    } else {
      console.table(filas.map((fila) => ({ ...fila })));
    }
  }
} catch (error) {
  const ayuda = /readonly/i.test(error.message)
    ? ' (este comando es de solo lectura; para modificar datos usa --escribir)'
    : '';
  console.error(`Error: ${error.message}${ayuda}`);
  process.exitCode = 1;
} finally {
  db.close();
}
