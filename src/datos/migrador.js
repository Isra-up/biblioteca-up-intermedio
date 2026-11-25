// Aplica en orden las migraciones pendientes y registra cada una en schema_migraciones.
// Cada migración corre dentro de una transacción: si una sentencia falla, SQLite revierte
// la migración completa y la base queda como estaba.
import { leerMigraciones, validarMigraciones } from './migraciones.js';

export function migrar(db, { carpeta, log = console.log } = {}) {
  const migraciones = leerMigraciones(carpeta);
  const problemas = validarMigraciones(migraciones);
  if (problemas.length > 0) {
    throw new Error(`Migraciones inválidas:\n- ${problemas.join('\n- ')}`);
  }

  db.exec(`CREATE TABLE IF NOT EXISTS schema_migraciones (
    numero      INTEGER NOT NULL PRIMARY KEY,
    nombre      TEXT    NOT NULL,
    checksum    TEXT    NOT NULL,
    aplicada_en TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  const aplicadas = db.prepare('SELECT numero, nombre, checksum FROM schema_migraciones').all();
  const porNumero = new Map(aplicadas.map((a) => [a.numero, a]));

  let nuevas = 0;
  for (const m of migraciones) {
    const previa = porNumero.get(m.numero);
    if (previa) {
      if (previa.nombre !== m.nombre) {
        throw new Error(
          `Esta base registra la migración ${String(m.numero).padStart(3, '0')} como ${previa.nombre}, ` +
          `pero el archivo ahora es ${m.nombre}: se renumeró una migración que ya estaba aplicada aquí. ` +
          'Recrea tu base de desarrollo a mano con `npm run db:reiniciar`.',
        );
      }
      if (previa.checksum !== m.checksum) {
        throw new Error(
          `La migración ${m.nombre} cambió después de aplicarse. ` +
          'Las migraciones aplicadas no se editan: crea una nueva.',
        );
      }
      continue;
    }
    db.exec('BEGIN');
    try {
      db.exec(m.sql);
      const huerfanos = db.prepare('PRAGMA foreign_key_check').all();
      if (huerfanos.length > 0) {
        throw new Error(`deja ${huerfanos.length} fila(s) con llaves foráneas rotas (tabla ${huerfanos[0].table})`);
      }
      db.prepare('INSERT INTO schema_migraciones (numero, nombre, checksum) VALUES (?, ?, ?)')
        .run(m.numero, m.nombre, m.checksum);
      db.exec('COMMIT');
    } catch (error) {
      if (db.isTransaction) {
        db.exec('ROLLBACK');
      }
      throw new Error(`La migración ${m.nombre} falló y se revirtió completa: ${error.message}`);
    }
    log(`Aplicada ${m.nombre}`);
    nuevas += 1;
  }
  if (nuevas === 0) {
    log('La base de datos ya está al día.');
  }
  return nuevas;
}
