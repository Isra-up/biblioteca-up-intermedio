# Biblioteca UP — nivel intermedio

Gestor de libros y préstamos en Node.js con **SQLite** (módulo `node:sqlite`, incluido en Node). Es el proyecto del **taller intermedio Claude Code + Git** de UP Phygital Lab: además de código, aquí se diseña y modifica el esquema de la base de datos con migraciones versionadas en Git.

## Requisitos

- Node.js 22.13 o superior (recomendado: la LTS actual), Git y GitHub CLI (`gh`)
- Nada más: no hay dependencias que instalar ni servidor de base de datos

## Tu propio repositorio

Recibes este proyecto como archivo `.bundle` y lo subes a **tu** cuenta de GitHub (una sola vez, antes del taller):

```bash
git clone biblioteca-up-intermedio.bundle biblioteca-up
cd biblioteca-up
git remote remove origin
gh repo create biblioteca-up-intermedio --public --source=. --remote=origin --push
bash scripts/crear-issues.sh      # publica los issues del taller en tu repositorio
```

## Arranque

```bash
npm run migrar          # crea datos/biblioteca.db y aplica las migraciones pendientes
npm start               # lista el catálogo
npm test                # pruebas unitarias + integración (en memoria; no tocan tu base)
npm run sql -- "SELECT * FROM libros"   # consulta de solo lectura a la base de desarrollo
```

## Estructura

```
migraciones/            # 001_..., 002_... : el esquema, versionado
src/
  biblioteca.js         # lógica de negocio
  cli.js                # línea de comandos
  datos/
    conexion.js         # abre SQLite (datos/biblioteca.db o ':memory:')
    repositorio.js      # consultas SQL
    migraciones.js      # lectura y validación de archivos de migración
    migrador.js         # aplica migraciones en una transacción y registra checksums en schema_migraciones
scripts/
  migrar.js             # npm run migrar
  sql.js                # npm run sql -- "<consulta>"  (solo lectura; --escribir como primer argumento para modificar)
  reiniciar-bd.js       # npm run db:reiniciar  (BORRA la base de desarrollo y la recrea)
  crear-issues.sh       # publica los issues del taller en tu repositorio de GitHub
test/unit/              # sin base de datos
test/integracion/       # con una base SQLite en memoria por prueba
datos/                  # aquí vive biblioteca.db (no se sube a Git)
docs/modelo.md          # diagrama del modelo
```

## Reglas de las migraciones

1. Una migración por cambio de esquema: `NNN_descripcion.sql`, numeración continua y sin repetidos (lo verifica `test/unit/migraciones.test.js`).
2. Una migración que ya está en `main` **no se edita**: se corrige con otra nueva. El migrador detecta cambios por checksum.
3. Si la migración cambia datos existentes, debe migrarlos (no solo crear columnas vacías).
4. Cada migración corre en una transacción: si falla, se revierte completa. No escribas `BEGIN`/`COMMIT` en el archivo.
5. El diagrama de `docs/modelo.md` se actualiza en la misma rama que la migración.

## Las etiquetas de referencia

En el taller construirás la configuración de Claude Code (`CLAUDE.md` y la carpeta `.claude/`) paso a paso. El repositorio trae etiquetas con la versión de referencia de cada módulo: `ref-m1`, `ref-m3`, `ref-m4` y `ref-m5`. Sirven para comparar lo tuyo y, si te atoras, para traer una pieza terminada:

```bash
git tag                                        # lista las etiquetas
git show ref-m1:CLAUDE.md                      # ver un archivo de la referencia
git diff ref-m4 -- .claude/settings.json       # comparar tu archivo con la referencia
git checkout ref-m4 -- .claude/settings.json   # traer el archivo de la referencia
```
