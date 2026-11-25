export const DIAS_DE_PRESTAMO = 7;
export const MULTA_POR_DIA = 5; // pesos mexicanos

const MS_POR_HORA = 1000 * 60 * 60;

/**
 * Días de atraso entre la fecha de préstamo y la de devolución,
 * descontando los días de préstamo permitidos.
 */
export function diasDeAtraso(fechaPrestamo, fechaDevolucion, diasPermitidos = DIAS_DE_PRESTAMO) {
  const dias = Math.floor((fechaDevolucion - fechaPrestamo) / MS_POR_HORA);
  return Math.max(0, dias - diasPermitidos);
}

export function calcularMulta(fechaPrestamo, fechaDevolucion) {
  return diasDeAtraso(fechaPrestamo, fechaDevolucion) * MULTA_POR_DIA;
}

export class Biblioteca {
  /** @param repo repositorio de datos (ver src/datos/repositorio.js) */
  constructor(repo) {
    this.repo = repo;
  }

  listar() {
    return this.repo.listarLibros();
  }

  disponibles() {
    return this.listar().filter((libro) => !libro.prestado);
  }

  buscarPorTitulo(texto) {
    return this.listar().filter((libro) => libro.titulo.includes(texto));
  }

  obtener(isbn) {
    const libro = this.repo.buscarLibro(isbn);
    if (!libro) {
      throw new Error('Libro no encontrado');
    }
    return libro;
  }

  prestar(isbn, usuario, fecha = new Date()) {
    this.obtener(isbn);
    this.repo.marcarPrestado(isbn, true);
    return this.repo.crearPrestamo({ isbn, usuario, fecha });
  }

  devolver(isbn, fecha = new Date()) {
    const prestamo = this.repo.prestamoActivo(isbn);
    if (!prestamo) {
      throw new Error(`No hay un préstamo activo para el ISBN ${isbn}`);
    }
    this.repo.cerrarPrestamo(prestamo.id);
    this.repo.marcarPrestado(isbn, false);
    return { ...prestamo, devuelto: true, multa: calcularMulta(prestamo.fecha, fecha) };
  }
}
