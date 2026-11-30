#!/usr/bin/env bash
# Publica las etiquetas y los issues del taller en TU repositorio de GitHub.
# Uso, desde la carpeta del proyecto:  bash scripts/crear-issues.sh
# (opcional: bash scripts/crear-issues.sh <usuario>/<repositorio>)
set -euo pipefail
DESTINO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
REPO=(-R "$DESTINO")
if [ "$(gh issue list "${REPO[@]}" --state all --limit 1 --json number -q length)" != "0" ]; then
  echo "El repositorio $DESTINO ya tiene issues; no se crearon de nuevo."
  exit 0
fi
echo "Creando etiquetas e issues en $DESTINO..."
# Los números 3 y 6–9 no se usan en el intermedio (son issues del básico). Se crean y se
# cierran de inmediato para que la numeración de GitHub coincida con las guías (#10, #13...).
reservado() {
  local url
  url=$(gh issue create "${REPO[@]}" --title "#$1 (número reservado)" --body "Este número no se usa en el taller intermedio. Se creó y se cerró para que la numeración coincida con las guías.")
  gh issue close "$url" --reason "not planned" >/dev/null
}
gh label create "nivel:intermedio" --color 1D76DB --description "Lógica" "${REPO[@]}" --force
gh label create "esquema" --color 5319E7 --description "Cambio de esquema en SQLite" "${REPO[@]}" --force
gh issue create "${REPO[@]}" --label "nivel:intermedio" --title "#1 La búsqueda por título distingue mayúsculas y acentos" --body-file - <<'EOF'
`npm run cli -- buscar pedro` no encuentra "Pedro Páramo", ni `buscar PARAMO`. Resolverlo **en SQL**, con una consulta parametrizada en el repositorio.

**Listo cuando:** primero hay una prueba de integración que falla para `pedro` y `PARAMO`; después, el arreglo la hace pasar.
EOF
gh issue create "${REPO[@]}" --label "nivel:intermedio" --title "#2 El error de libro no encontrado no dice cuál" --body-file - <<'EOF'
`obtener('123')` lanza "Libro no encontrado" sin el ISBN.

**Listo cuando:** primero hay una prueba con `assert.throws` que falla; después, el mensaje incluye el ISBN.
EOF
reservado 3
gh issue create "${REPO[@]}" --label "nivel:intermedio" --title "#4 La multa por atraso sale altísima" --body-file - <<'EOF'
`diasDeAtraso` calcula horas en lugar de días: 3 días cobran $325.

**Listo cuando:** primero hay pruebas unitarias para 3 días ($0) y 10 días ($15) que fallan; después, pasan.
EOF
gh issue create "${REPO[@]}" --label "nivel:intermedio" --title "#5 Se puede prestar un libro que ya está prestado" --body-file - <<'EOF'
`prestar()` no valida en la aplicación que el libro esté disponible.

**Listo cuando:** primero hay una prueba de integración que falla; después, `prestar()` lanza un error claro con el ISBN. (El #13 lo garantiza además en la base.)
EOF
for n in 6 7 8 9; do reservado "$n"; done
gh issue create "${REPO[@]}" --label "esquema" --title "#10 Normalizar usuarios" --body-file - <<'EOF'
Hoy `prestamos.usuario` es texto libre. Crear la tabla `usuarios` (id, correo único, nombre opcional) y reemplazar la columna por `usuario_id` con llave foránea, **migrando los préstamos existentes**.

**Listo cuando:** se compararon dos enfoques y el commit dice cuál se eligió y por qué; existe la migración, el repositorio crea o reutiliza el usuario por correo, hay prueba de integración y `docs/modelo.md` está actualizado.
EOF
gh issue create "${REPO[@]}" --label "esquema" --title "#11 Categorías de libros" --body-file - <<'EOF'
Un libro puede tener varias categorías y una categoría varios libros. Cargar Novela, Ensayo, Programación y Cuento para el catálogo y agregar el comando `categoria <nombre>`.

**Listo cuando:** se compararon dos enfoques y el commit dice cuál se eligió y por qué; migración, método `porCategoria`, comando, prueba de integración y diagrama actualizado.
EOF
gh issue create "${REPO[@]}" --label "esquema" --title "#12 Índice para buscar por autor" --body-file - <<'EOF'
La búsqueda por autor recorre toda la tabla. Agregar un índice sobre `libros.autor` y cambiar la búsqueda a prefijo (`LIKE 'texto%'`).

**Listo cuando:** una prueba verifica con `EXPLAIN QUERY PLAN` que se usa `idx_libros_autor` (pegar el plan de antes y el de después en el mensaje del commit).
EOF
gh issue create "${REPO[@]}" --label "esquema" --title "#13 La base debe impedir dos préstamos activos del mismo libro" --body-file - <<'EOF'
Aunque la aplicación valide (#5), una inserción directa puede crear dos préstamos activos. Garantizarlo en SQLite.

**Listo cuando:** se compararon dos enfoques; una inserción directa duplicada falla, devolver y volver a prestar funciona, y el repositorio traduce el error a un mensaje claro.
EOF
echo 'Listo: 8 issues abiertos (#1, #2, #4, #5, #10–#13); los números 3 y 6–9 quedaron cerrados.'
