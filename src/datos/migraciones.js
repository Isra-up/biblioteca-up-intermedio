// Lectura y validación de los archivos de migración (sin tocar la base de datos).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const CARPETA_MIGRACIONES = fileURLToPath(new URL('../../migraciones/', import.meta.url));

const PATRON = /^(\d{3})_[a-z0-9_]+\.sql$/;

/** Lista las migraciones ordenadas: { numero, nombre, sql, checksum }. */
export function leerMigraciones(carpeta = CARPETA_MIGRACIONES) {
  return readdirSync(carpeta)
    .filter((nombre) => nombre.endsWith('.sql'))
    .sort()
    .map((nombre) => {
      // Se normalizan los saltos de línea para que el checksum sea igual en Windows, macOS y Linux.
      const sql = readFileSync(join(carpeta, nombre), 'utf8').replace(/\r\n/g, '\n');
      const coincide = PATRON.exec(nombre);
      return {
        numero: coincide ? Number(coincide[1]) : NaN,
        nombre,
        sql,
        checksum: createHash('sha256').update(sql).digest('hex'),
      };
    });
}

/** Devuelve una lista de problemas; vacía si las migraciones son válidas. */
export function validarMigraciones(migraciones) {
  const problemas = [];
  const vistos = new Map();
  for (const m of migraciones) {
    if (Number.isNaN(m.numero)) {
      problemas.push(`Nombre inválido: ${m.nombre} (usa NNN_descripcion_en_minusculas.sql)`);
      continue;
    }
    if (vistos.has(m.numero)) {
      problemas.push(`Número de migración duplicado ${String(m.numero).padStart(3, '0')}: ${vistos.get(m.numero)} y ${m.nombre}`);
    }
    vistos.set(m.numero, m.nombre);
  }
  const numeros = [...vistos.keys()].sort((a, b) => a - b);
  numeros.forEach((n, i) => {
    if (n !== i + 1) {
      problemas.push(`Falta la migración ${String(i + 1).padStart(3, '0')} (la secuencia debe ser continua)`);
    }
  });
  return [...new Set(problemas)];
}
