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

export function crearRepositorio(db) {
  return {
    listarLibros() {
      return db.prepare('SELECT * FROM libros ORDER BY titulo').all().map(aLibro);
    },
    buscarLibro(isbn) {
      const fila = db.prepare('SELECT * FROM libros WHERE isbn = ?').get(isbn);
      return fila ? aLibro(fila) : undefined;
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
