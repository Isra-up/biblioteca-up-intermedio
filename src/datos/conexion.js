// Conexión a SQLite con el módulo integrado de Node.js (node:sqlite): no hay nada que instalar.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Base de desarrollo. Se puede cambiar con la variable de entorno BIBLIOTECA_DB. */
export const RUTA_DESARROLLO = process.env.BIBLIOTECA_DB
  ?? fileURLToPath(new URL('../../datos/biblioteca.db', import.meta.url));

/**
 * Abre la base de datos. Usa ':memory:' para una base temporal (así la usan las pruebas).
 * Con soloLectura: true, SQLite rechaza cualquier escritura.
 */
export function abrirBaseDeDatos(ruta = RUTA_DESARROLLO, { soloLectura = false } = {}) {
  if (ruta !== ':memory:' && !soloLectura) {
    mkdirSync(dirname(ruta), { recursive: true });
  }
  const db = new DatabaseSync(ruta, { readOnly: soloLectura });
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

/** true si la base ya tiene las tablas del proyecto (es decir, si se corrió `npm run migrar`). */
export function estaMigrada(db) {
  return Boolean(db.prepare("SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = 'libros'").get());
}
