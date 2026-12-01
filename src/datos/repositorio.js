// Consultas SQL de Biblioteca UP. Traducen entre filas de SQLite y objetos de JavaScript.
// SQLite no tiene booleanos ni fechas: se guardan como 0/1 y como texto ISO 8601.

const aLibro = (fila) => ({
  isbn: fila.isbn,
  titulo: fila.titulo,
  autor: fila.autor,
  prestado: fila.prestado === 1,
});

const aPrestamo = (fila) => ({
  id: fila.id,
  isbn: fila.isbn,
  usuario: fila.usuario,
  fecha: new Date(fila.fecha),
  devuelto: fila.devuelto === 1,
});

// SQLite compara sin distinguir mayúsculas solo en ASCII y no sabe quitar acentos,
// así que se pliegan a mano las letras acentuadas del español dentro de la consulta.
const PLEGADO_ACENTOS = [
  ['á', 'a'], ['é', 'e'], ['í', 'i'], ['ó', 'o'], ['ú', 'u'], ['ü', 'u'], ['ñ', 'n'],
  ['Á', 'A'], ['É', 'E'], ['Í', 'I'], ['Ó', 'O'], ['Ú', 'U'], ['Ü', 'U'], ['Ñ', 'N'],
];

/** Expresión SQL de una columna sin acentos. Solo recibe nombres de columna del código, nunca entrada del usuario. */
const sqlSinAcentos = (columna) =>
  PLEGADO_ACENTOS.reduce((expresion, [con, sin]) => `REPLACE(${expresion}, '${con}', '${sin}')`, columna);

const sinAcentos = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '');

export function crearRepositorio(db) {
  return {
    listarLibros() {
      return db.prepare('SELECT * FROM libros ORDER BY titulo').all().map(aLibro);
    },
    buscarLibro(isbn) {
      const fila = db.prepare('SELECT * FROM libros WHERE isbn = ?').get(isbn);
      return fila ? aLibro(fila) : undefined;
    },
    buscarPorTitulo(texto) {
      // %, _ y \ del texto buscado se escapan para que no actúen como comodines de LIKE.
      const patron = `%${sinAcentos(texto).replace(/[\\%_]/g, '\\$&')}%`;
      return db.prepare(
        `SELECT * FROM libros WHERE ${sqlSinAcentos('titulo')} LIKE ? ESCAPE '\\' ORDER BY titulo`,
      ).all(patron).map(aLibro);
    },
    buscarPorAutor(texto) {
      return db.prepare('SELECT * FROM libros WHERE autor LIKE ? ORDER BY titulo').all(`%${texto}%`).map(aLibro);
    },
    marcarPrestado(isbn, prestado) {
      db.prepare('UPDATE libros SET prestado = ? WHERE isbn = ?').run(prestado ? 1 : 0, isbn);
    },
    crearPrestamo({ isbn, usuario, fecha }) {
      const { lastInsertRowid } = db.prepare('INSERT INTO prestamos (isbn, usuario, fecha) VALUES (?, ?, ?)')
        .run(isbn, usuario, fecha.toISOString());
      return { id: Number(lastInsertRowid), isbn, usuario, fecha, devuelto: false };
    },
    prestamoActivo(isbn) {
      const fila = db.prepare('SELECT * FROM prestamos WHERE isbn = ? AND devuelto = 0 ORDER BY id LIMIT 1').get(isbn);
      return fila ? aPrestamo(fila) : undefined;
    },
    cerrarPrestamo(id) {
      db.prepare('UPDATE prestamos SET devuelto = 1 WHERE id = ?').run(id);
    },
  };
}
