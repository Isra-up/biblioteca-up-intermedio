// Utilidades para pruebas de integración: cada prueba recibe una base SQLite nueva,
// en memoria, con todas las migraciones aplicadas. No toca la base de desarrollo.
import { abrirBaseDeDatos } from '../../src/datos/conexion.js';
import { migrar } from '../../src/datos/migrador.js';
import { crearRepositorio } from '../../src/datos/repositorio.js';
import { Biblioteca } from '../../src/biblioteca.js';

export function prepararBase() {
  const db = abrirBaseDeDatos(':memory:');
  migrar(db, { log: () => {} });
  return { db, biblioteca: new Biblioteca(crearRepositorio(db)) };
}
