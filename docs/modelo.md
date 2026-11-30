# Modelo de datos — Biblioteca UP

La fuente de verdad del esquema son los archivos de `migraciones/`. Este diagrama se actualiza **en la misma rama** que agrega una migración.

```mermaid
erDiagram
    libros {
        TEXT isbn PK
        TEXT titulo
        TEXT autor
        INTEGER prestado "0 o 1"
    }
    prestamos {
        INTEGER id PK
        TEXT isbn FK
        TEXT usuario "correo, texto libre"
        TEXT fecha "ISO 8601"
        INTEGER devuelto "0 o 1"
    }
    libros ||--o{ prestamos : "se presta en"
```

## Ver el esquema real

- GitHub muestra este archivo como diagrama. En VS Code, abre la vista previa de Markdown (**Ctrl/Cmd+Shift+V**); si el diagrama aparece como texto, instala una extensión de Mermaid para la vista previa.
- Desde la terminal: `npm run sql -- "SELECT name, sql FROM sqlite_schema WHERE type IN ('table', 'index')"`.
- Para explorar los datos con una tabla visual, cualquier extensión de VS Code para ver SQLite sirve (por ejemplo, busca "SQLite Viewer"). Ábrela sobre `datos/biblioteca.db` **solo para leer**: el esquema se cambia con migraciones.
- También puedes pedirle a Claude: "Dibuja el esquema actual en Mermaid a partir de `sqlite_schema` y compáralo con docs/modelo.md".
