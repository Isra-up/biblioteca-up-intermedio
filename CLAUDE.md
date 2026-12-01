# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Proyecto del taller Claude Code + Git (UP Phygital Lab): gestor de libros y préstamos en Node.js (ESM, sin dependencias) sobre SQLite vía el módulo incluido `node:sqlite`. Requiere Node >= 22.13. El código, los mensajes y los commits están en español.

## Comandos

```bash
npm run migrar                          # crea datos/biblioteca.db y aplica migraciones pendientes
npm start                               # lista el catálogo (cli.js listar)
npm run cli -- <comando>                # otros comandos de la CLI
npm test                                # unit + integración (SQLite en memoria)
node --disable-warning=ExperimentalWarning --test test/unit/multas.test.js   # una sola prueba
npm run sql -- "SELECT * FROM libros"   # consulta de solo lectura a la base de desarrollo
npm run sql -- --escribir "<sentencia>" # --escribir debe ser el primer argumento para modificar
npm run db:reiniciar                    # BORRA datos/biblioteca.db y la recrea
```

No hay linter ni paso de build. Los scripts usan `--disable-warning=ExperimentalWarning` porque `node:sqlite` es experimental; incluye ese flag al ejecutar archivos directamente.

## Arquitectura

- `src/biblioteca.js`: lógica de negocio (clase `Biblioteca`, cálculo de multas). Recibe un repositorio por constructor y no toca SQL.
- `src/datos/`: capa de datos. `conexion.js` abre la base (`datos/biblioteca.db` o `:memory:`), `repositorio.js` concentra las consultas SQL (`crearRepositorio(db)`), `migraciones.js` lee y valida los archivos, `migrador.js` los aplica.
- `src/cli.js` y `scripts/`: puntos de entrada que conectan todo.
- Las pruebas de integración usan `prepararBase()` de `test/integracion/ayuda.js`: una base en memoria nueva con todas las migraciones aplicadas por prueba. Nunca tocan la base de desarrollo. `test/unit/` no usa base de datos.

## Migraciones (esquema versionado en `migraciones/`)

- Formato `NNN_descripcion.sql`, numeración continua sin repetidos (lo valida `test/unit/migraciones.test.js`).
- Una migración que ya está en `main` no se edita: el migrador compara checksums y falla si cambió; se corrige con una nueva. Si se renumera una ya aplicada, falla y hay que ejecutar `npm run db:reiniciar`.
- El migrador envuelve cada migración en una transacción y corre `PRAGMA foreign_key_check`: no escribas `BEGIN`/`COMMIT` en el SQL. Si falla, se revierte completa.
- Si la migración cambia datos existentes, debe migrarlos, no solo crear columnas vacías.
- Actualiza el diagrama de `docs/modelo.md` en la misma rama que la migración.

## Cómo trabajar

- Cambios de esquema y tareas de más de un archivo: primero modo plan.
- **Prueba primero:** escribe la prueba, muestra que falla y después implementa hasta que pase. Nunca modifiques un test existente solo para que pase.
- Usa consultas parametrizadas (`?`); nunca concatenes valores en SQL. El acceso a datos es síncrono.
- Nunca ejecutes `DROP TABLE` ni `DELETE` sin `WHERE` contra la base de desarrollo, ni borres `datos/biblioteca.db`.
- `npm run db:reiniciar` borra la base de desarrollo: solo lo corre la persona, nunca Claude.
- Si un cambio de esquema afecta consultas, muestra el `EXPLAIN QUERY PLAN`.
- No hagas `commit`, `push`, `merge`, `rebase` ni `reset` sin que la persona lo pida.
- Commits en español con Conventional Commits; las migraciones usan `feat(db):` o `fix(db):`.
- Estilo: nombres en español, camelCase en JS y snake_case en SQL; comillas simples, punto y coma, 2 espacios. Los mensajes de error incluyen el dato que falló.

## Git / CI

- `datos/biblioteca.db` no se versiona. CI (GitHub Actions) corre los tests en Node 22 y 24.
- Las etiquetas `ref-m1`, `ref-m3`, `ref-m4`, `ref-m5` contienen la configuración de referencia del taller (`CLAUDE.md`, `.claude/`); compara con `git diff ref-m4 -- <archivo>`.
