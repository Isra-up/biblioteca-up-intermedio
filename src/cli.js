#!/usr/bin/env node
// Uso (o con npm run cli -- <comando>):
//   node src/cli.js listar
//   node src/cli.js buscar <texto>
//   node src/cli.js prestar <isbn> <usuario>
//   node src/cli.js devolver <isbn>
import { Biblioteca } from './biblioteca.js';
import { abrirBaseDeDatos, estaMigrada } from './datos/conexion.js';
import { crearRepositorio } from './datos/repositorio.js';

const db = abrirBaseDeDatos();
const biblioteca = new Biblioteca(crearRepositorio(db));
const [comando, ...args] = process.argv.slice(2);

function imprimir(libros) {
  if (libros.length === 0) {
    console.log('Sin resultados.');
    return;
  }
  for (const libro of libros) {
    const estado = libro.prestado ? 'prestado' : 'disponible';
    console.log(`${libro.isbn}  ${libro.titulo} — ${libro.autor} (${estado})`);
  }
}

try {
  if (!estaMigrada(db)) {
    throw new Error('La base de desarrollo no tiene tablas. Corre primero: npm run migrar');
  }
  switch (comando) {
    case 'listar':
      imprimir(biblioteca.listar());
      break;
    case 'buscar':
      imprimir(biblioteca.buscarPorTitulo(args.join(' ')));
      break;
    case 'prestar': {
      const [isbn, usuario] = args;
      biblioteca.prestar(isbn, usuario);
      console.log(`Prestado: ${biblioteca.obtener(isbn).titulo} a ${usuario}`);
      break;
    }
    case 'devolver': {
      const { multa } = biblioteca.devolver(args[0]);
      console.log(multa > 0 ? `Devuelto con multa de $${multa}` : 'Devuelto a tiempo, sin multa');
      break;
    }
    default:
      console.log('Comandos: listar | buscar <texto> | prestar <isbn> <usuario> | devolver <isbn>');
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}
