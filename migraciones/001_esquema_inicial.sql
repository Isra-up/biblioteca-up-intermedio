-- 001: esquema inicial de Biblioteca UP
CREATE TABLE libros (
  isbn     TEXT    NOT NULL PRIMARY KEY,
  titulo   TEXT    NOT NULL,
  autor    TEXT    NOT NULL,
  prestado INTEGER NOT NULL DEFAULT 0  -- 0 = disponible, 1 = prestado
);

CREATE TABLE prestamos (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  isbn     TEXT    NOT NULL REFERENCES libros (isbn),
  usuario  TEXT    NOT NULL,             -- correo, texto libre
  fecha    TEXT    NOT NULL,             -- fecha ISO 8601
  devuelto INTEGER NOT NULL DEFAULT 0
);
