import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { prepararBase } from './ayuda.js';

// Cada prueba usa una base en memoria recién migrada (ver ayuda.js).
let db;
let biblioteca;

beforeEach(() => {
  ({ db, biblioteca } = prepararBase());
});

afterEach(() => {
  db.close();
});

test('lista todos los libros del catálogo', () => {
  assert.ok(biblioteca.listar().length >= 6);
});

test('busca libros por título', () => {
  const resultado = biblioteca.buscarPorTitulo('Pedro');
  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].autor, 'Juan Rulfo');
});

test('la búsqueda por título ignora mayúsculas y acentos', () => {
  for (const texto of ['pedro', 'PARAMO']) {
    const resultado = biblioteca.buscarPorTitulo(texto);
    assert.equal(resultado.length, 1, `"${texto}" debe encontrar un libro`);
    assert.equal(resultado[0].titulo, 'Pedro Páramo');
  }
});

test('un libro prestado deja de estar disponible', () => {
  const total = biblioteca.disponibles().length;
  biblioteca.prestar('9786070000027', 'ana@up.edu.mx');
  assert.equal(biblioteca.disponibles().length, total - 1);
});

test('devolver un libro lo marca como disponible', () => {
  biblioteca.prestar('9786070000027', 'ana@up.edu.mx');
  biblioteca.devolver('9786070000027');
  assert.equal(biblioteca.obtener('9786070000027').prestado, false);
});

test('obtener un ISBN inexistente lanza error', () => {
  assert.throws(() => biblioteca.obtener('0000000000000'));
});
