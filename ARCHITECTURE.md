# ARCHITECTURE — HTML Learning Studio

Documento técnico de referencia. Describe la arquitectura **planificada** y las decisiones propuestas (ADR). No describe código aún no implementado como si existiera.

- Estado: Release 1.0.0 completado (currículo completo, retos, referencia, búsqueda y auditorías).
- Stack: JavaScript ES2022 nativo, módulos ES, CSS con custom properties, JSON de contenido.
- Runtime: navegador moderno + servidor estático local sin dependencias.
- Sistema visual: [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).

---

## 1. Objetivos arquitectónicos

1. Funcionar **offline** y desde una carpeta local, sin backend de datos.
2. Separar con claridad UI, contenido, evaluación, simulación, persistencia, i18n y búsqueda.
3. Permitir añadir lecciones/ejercicios sin tocar componentes.
4. Ser auditable: pocas dependencias, módulos pequeños, sin `eval` ni HTML no confiable inyectado.
5. Aislar por completo el HTML del alumno del contexto de la aplicación.
6. Mantener el estado y el progreso restaurables tras cerrar y reabrir.

### No objetivos (en el alcance actual)

- Ejecutar JavaScript del alumno dentro del simulador.
- Evaluar CSS/layout o JavaScript de los ejercicios.
- Sincronización en la nube, cuentas o telemetría.
- Paridad funcional con VS Code.

---

## 2. Topología de ejecución

```text
[Usuario] → doble clic start.bat
              │
              ├─ detecta Node 20+ → node server/serve.mjs
              └─ si no, avisa y ofrece el comando Python equivalente
                          │
                          ▼
             http://127.0.0.1:4173  (solo loopback)
                          │
        ┌─────────────────┴──────────────────┐
        │  Documento de la app (origen local)│
        │  index.html + app/*.js + assets/*  │
        │  IndexedDB + localStorage          │
        └─────────────────┬──────────────────┘
                          │ srcdoc + sandbox="" + CSP
                          ▼
                iframe de preview (origen opaco)
                - sin scripts, sin same-origin
                - sin descargas, sin navegación top
                - sin acceso a storage de la app
```

**Por qué un servidor:** `file://` bloquea módulos ES, rompe `fetch` de JSON y genera orígenes opacos inconsistentes para IndexedDB. El requisito permite explícitamente un lanzador local.

**Servidor (`server/serve.mjs`):**
- Solo `GET`/`HEAD`; sin listado de directorios.
- Bind exclusivo a `127.0.0.1`; puerto 4173 con fallback 4174…4183; imprime la URL.
- Raíz fijada a la carpeta del proyecto; normalización de rutas y rechazo de `..`/rutas absolutas.
- Mapa MIME explícito (`.html .js .mjs .css .json .svg .png .jpg .webp .woff2 .txt .md`).
- Cabeceras: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store` (evita contenido obsoleto durante desarrollo), CSP de la app.
- 404 controlado con página local mínima.
- Abre el navegador por defecto una sola vez (flag `--no-open` disponible).

**CSP de la aplicación (index.html):**

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
media-src 'self' data: blob:;
font-src 'self';
connect-src 'self';
frame-src 'self';
object-src 'none';
base-uri 'none';
form-action 'none'
```

> `style-src 'unsafe-inline'` es necesario por los estilos inline del shell y del preview. No hay contenido remoto que pueda explotarlo. `connect-src 'none'` impide cualquier petición de red desde la app.

---

## 3. Estructura y responsabilidades

| Área | Responsabilidad | Puede depender de |
|---|---|---|
| `app/main.js` | Composición y arranque | todo |
| `app/router.js` | Parseo de hash, guardas, ciclo de vista, scroll/focus | core, views |
| `app/views/*` | Render de páginas y eventos de página (dashboard, curso, módulo, lección, ejercicio…) | components, servicios |
| `app/components/*` | Piezas reutilizables (dialog, toast, tabs, code-block, estados, progreso…) | core |
| `app/core/*` | Utilidades DOM seguras, store pub/sub, reloj, errores, split panes, formato | — (solo plataforma) |
| `app/i18n/*` | Traducción de UI, idioma activo, formatos `Intl` | core |
| `app/theme/*` | Tema claro/oscuro, preferencias visuales | core, persistence |
| `app/persistence/*` | IndexedDB, migraciones, autosave, backup, resets | core |
| `app/content/*` | Manifiesto, carga perezosa, validación, acceso a entidades | core |
| `app/evaluator/*` | Parseo, catálogo de checks, gating, puntuación y feedback | core, content (solo tipos) |
| `app/content/filter.js` | Filtrado puro de la biblioteca, reutilizable sin DOM | content |
| `app/simulator/*` | Editor, resaltado, autocompletado, formato, preview | core, i18n |
| `app/search/*` | Consulta e índice local | core, content |
| `content/*` | Datos puros bilingües, sin lógica | — |
| `server/*` | Estático local | — |
| `tools/*` | Validación y generación en desarrollo | Node |
| `tests/*` | Unitarias, fixtures y harness de navegador | Node / navegador |

**Regla:** ninguna vista importa IndexedDB directamente; usa el servicio de persistencia. Ningún componente conoce el formato de los ejercicios.

**Sin estado global mutable fuera del store.** El store expone `getState`, `setState`, `subscribe` y acciones por dominio (progreso, preferencias, sesión). Las vistas se suscriben a selectores concretos para evitar re-render innecesario.

**Convenciones de UI:** los componentes devuelven `HTMLElement`; el texto dinámico se inserta con `textContent`; nunca `innerHTML` con datos de contenido/entrada. Los `data-*` son hooks de comportamiento, no de estilo.

---

## 4. Arranque

1. `index.html` carga `app/main.js` como módulo y pinta un estado de carga accesible (sin spinner infinito).
2. `main.js`:
   - aplica tema e idioma desde localStorage (validados),
   - abre/crea IndexedDB y ejecuta migraciones,
   - carga `content/manifest.json` y valida versión,
   - registra rutas y restaura la última ruta válida,
   - renderiza shell y vista,
   - arranca autosave y tracking de tiempo activo.
3. Si el manifiesto o la DB fallan: la app entra en **modo degradado** (contenido de solo lectura si se pudo cargar; progreso en memoria) y muestra un aviso persistente y honesto.

---

## 5. Enrutado

Hash router con tabla declarativa:

| Ruta | Vista | Notas |
|---|---|---|
| `#/` | Dashboard | Inicio |
| `#/learn` | Módulos | Progreso por módulo |
| `#/learn/:moduleId` | Detalle de módulo | Lecciones, ejercicios y siguiente paso |
| `#/lesson/:lessonId` | Lección | `?section=:id` para deep link interno |
| `#/exercises` | Biblioteca | Filtros por módulo, dificultad, tipo, estado |
| `#/exercise/:exerciseId` | Simulador + ejercicio | Restaura borrador |
| `#/challenges` | Retos | Tracks |
| `#/challenges/:challengeId` | Reto | Multifichero si aplica |
| `#/reference` | Referencia | Elementos/atributos/glosario |
| `#/search?q=` | Resultados | También panel Ctrl+K |
| `#/progress` | Dashboard de progreso | Métricas |
| `#/settings` | Ajustes | Preferencias, backup, resets |
| `#/*` | 404 local | Enlaces de recuperación |

Comportamiento: cada navegación hace flush de autosave, activa la barra de progreso de ruta (`aria-busy`), actualiza `<title>` y `document.documentElement.lang`, mueve el foco al `h1` de la vista (`tabindex="-1"`), anuncia el cambio en una región `aria-live`, y guarda la ruta en `kv` para restaurarla al abrir. La vista expone `data-view` para ajustar el ancho (el simulador usa tres zonas).

**Params desconocidos** → 404 con mensaje localizado, nunca excepción sin capturar.

**Sidebar off-canvas:** en móvil, cerrado aplica `inert` al sidebar; abierto aplica `inert` al `main`, bloquea el scroll, atrapa Tab y `Esc` cierra devolviendo el foco al botón de menú. Los enlaces conservan `aria-label` aunque las etiquetas estén ocultas al colapsar.

---

## 6. Modelo de contenido

### 6.1 Formato

- Un archivo JSON por módulo para lecciones (`content/course/mNN.json`) y otro para ejercicios (`content/exercises/mNN.json`).
- Registros bilingües con campos `{ "es": "...", "en": "..." }` o arrays de ambos.
- IDs estables: `mNN-lNN` (lección), `ex-mNN-NN` (ejercicio), `ch-NN`, `mp-NN`, `cap-01`, `ref-<nombre>`.
- `manifest.json` incluye `contentVersion`, lista de archivos, hashes y el rango de módulos.

### 6.2 Lección

```json
{
  "id": "m02-l01",
  "moduleId": "m02",
  "order": 1,
  "estimatedMinutes": 12,
  "difficulty": "beginner",
  "prerequisites": ["m01-l02"],
  "objectives": [{ "es": "…", "en": "…" }],
  "sections": [
    { "type": "prose", "title": { "es": "…", "en": "…" }, "body": { "es": "…", "en": "…" } },
    { "type": "code", "title": { "es": "…", "en": "…" },
      "code": "<!DOCTYPE html>…", "language": "html",
      "caption": { "es": "…", "en": "…" } },
    { "type": "callout", "tone": "warning", "body": { "es": "…", "en": "…" } },
    { "type": "demo", "html": "<p>…</p>", "caption": { "es": "…", "en": "…" } },
    { "type": "try", "exerciseId": "ex-m02-01" }
  ],
  "keyTakeaways": { "es": ["…"], "en": ["…"] },
  "commonMistakes": [
    { "bad": "<b>…</b>", "good": "<strong>…</strong>",
      "why": { "es": "…", "en": "…" } }
  ],
  "knowledgeCheck": [
    { "id": "kc1", "type": "single-choice",
      "prompt": { "es": "…", "en": "…" },
      "options": [
        { "id": "a", "text": { "es": "…", "en": "…" } },
        { "id": "b", "text": { "es": "…", "en": "…" } }
      ],
      "answer": "b",
      "explanation": { "es": "…", "en": "…" } }
  ],
  "exerciseIds": ["ex-m02-01"],
  "relatedLessonIds": ["m02-l02"],
  "relatedLessonIds": ["m02-l02"],
  "references": ["html", "head", "body", "title"],
  "reviewedAgainst": { "source": "WHATWG HTML Living Standard", "sections": ["…"], "date": "2026-…" }
}
```

Tipos de sección soportados por el motor: `prose`, `code`, `compare` (lado a lado), `callout` (`info|warning|danger|success`), `figure` (HTML/SVG local en iframe aislado + caption), `demo` (render seguro read-only), `checklist`, `try` y `table`. Un tipo desconocido se muestra como aviso de contenido inválido en desarrollo y como bloque omitido en producción, registrando el error.

### 6.3 Ejercicio

```json
{
  "id": "ex-m02-03",
  "moduleId": "m02",
  "lessonId": "m02-l01",
  "order": 3,
  "type": "build",
  "difficulty": 2,
  "estimatedMinutes": 8,
  "title": { "es": "…", "en": "…" },
  "brief": { "es": "…", "en": "…" },
  "task": { "es": ["…"], "en": ["…"] },
  "starter": "<!DOCTYPE html>…",
  "requirements": [
    {
      "id": "r1",
      "required": true,
      "check": { "type": "element.exists", "selector": "main" },
      "label": { "es": "Región principal", "en": "Main landmark" },
      "message": { "es": "Falta <main>.", "en": "<main> is missing." },
      "why": { "es": "…", "en": "…" },
      "hint": { "es": "Estructura la página con <main>.", "en": "Structure the page with <main>." }
    }
  ],
  "hints": [{ "es": "…", "en": "…" }],
  "successMessage": { "es": "…", "en": "…" },
  "solution": "<!DOCTYPE html>…",
  "tags": ["semantic", "structure"],
  "concepts": ["main", "landmarks"]
}
```

**Reglas de calidad del ejercicio:** el starter debe fallar al menos un requisito; la solución debe pasar el 100 % de los requisitos obligatorios; cada requisito debe ser observable; pistas progresivas (empujón → concepto → detalle); sin duplicados normalizados de enunciado/solución.

### 6.4 Reto y referencia

- **Reto:** requisitos + restricciones + checklist + checks automáticos cuando aplique + dificultad + pistas + estado de completado. Multifichero en mini-proyectos: `files: [{name, content}]`, con entrada `index.html`.
- **Referencia:** `{name, category, purpose{es,en}, syntax, attributes[], notes{es,en}, a11y{es,en}, status: "current"|"obsolete"|"deprecated", relatedLessonIds[], relatedExerciseIds[], example}`. `specUrl` solo como texto informativo, nunca se descarga.

### 6.5 Motor de curso

- Orden global: módulos por `number`, lecciones por `order`; la navegación anterior/siguiente cruza módulos.
- Prerrequisitos: se muestran como enlaces con su estado de completado; si faltan, aparece un aviso no bloqueante. La app no impide continuar.
- Relacionadas: tarjetas con módulo y estado; se validan contra el catálogo.
- Progreso de lectura: máximo porcentaje alcanzado por lección (`readingProgress`), guardado con debounce y mostrado en una barra accesible. No sustituye al completado manual.
- Deep links: `#/lesson/:id?section=:sectionId` restaura foco y posición; el router conserva y propaga la query a la vista. `onMount` se ejecuta tras insertar la vista.
- Siguiente paso global: primera lección incompleta; si todas están completas, primer ejercicio incompleto; si todo está completo, panel de repaso.
- Páginas: curso con todos los módulos, detalle de módulo con lecciones/ejercicios, lección con TOC/prerrequisitos/relacionadas.

---

## 7. Carga, validación y errores

- Carga perezosa por módulo; el dashboard/biblioteca usan un `course-index.json` ligero incluido en el manifiesto.
- Validación en dos niveles:
  1. **Build/dev** (`tools/validate-content.mjs`): esquema, IDs únicos, paridad es/en, referencias cruzadas, duplicados, conteos.
  2. **Runtime** (loader): forma mínima del registro; un archivo inválido no tumba la app. Se muestra un aviso localizado con el archivo y el error, y se continúa con el resto.
- Errores de contenido nunca se silencian: se registran en el panel de diagnóstico accesible desde Ajustes (solo lectura, local).
- `contentVersion` incompatible → modo seguro: se bloquea el guardado de nuevas respuestas para no corromper datos, se ofrece exportar respaldo.

---

## 8. Motor de evaluación

> **Estado Fase 5:** catálogo cerrado de **22 tipos de check**, con validación de parámetros en `loader.js` y fixtures positivos/negativos en el harness. No hay predicados personalizados ni ejecución de código desde el contenido.

### 8.1 Flujo

1. El alumno pulsa **Comprobar** (no en cada tecla).
2. Se limita el tamaño (≤ 200 KB) y se analiza el código:
   - `DOMParser.parseFromString(code, "text/html")` → documento inerte.
   - Analizador de fuente propio para comprobaciones léxicas (balance de etiquetas, IDs duplicados, patrones prohibidos, doctype).
3. Se ejecutan los checks declarativos en orden; cada uno produce `{ requirementId, passed, detail, evidence }`.
4. Puntuación: `score = pesoAprobado / pesoTotal`. `completed = todos los requisitos obligatorios aprobados`.
5. Se guarda intento y mejor puntuación; se actualiza progreso solo si `completed`.
6. Feedback: lista de aprobados, lista de pendientes con mensaje + por qué + pista, y mensaje final. La solución completa no se muestra automáticamente.

### 8.2 Catálogo de checks

| Tipo | Parámetros | Verifica |
|---|---|---|
| `doc.doctype` | — | `<!DOCTYPE html>` |
| `doc.lang` | `pattern?` | `html[lang]` correcto |
| `doc.title` | `minLength?, maxLength?` | `<title>` con texto útil |
| `doc.charset` | `value?` | `meta[charset]` esperado (UTF-8 por defecto) |
| `doc.viewport` | `contains?` | `meta[name=viewport]` con ancho de dispositivo |
| `element.exists` | `selector, min?` | Al menos un elemento |
| `element.absent` | `selector` | No debe existir |
| `element.count` | `selector, min?, max?` | Cantidad dentro de rango |
| `element.attr` | `selector, name, equals?, pattern?, ignoreCase?, minCount?` | Atributo presente/correcto |
| `attribute.absent` | `selector?, name` | Atributo que no debe estar |
| `element.text` | `selector, contains?, minLength?` | Texto y longitud |
| `element.child` | `selector, childSelector, minCount?` | Hijo directo |
| `element.parent` | `selector, parentSelector` | Ancestro requerido |
| `element.order` | `before, after` | Orden documental |
| `element.uniqueIds` | — | Sin `id` duplicados |
| `image.alt` | — | `alt` presente (vacío permitido para decorativas) |
| `list.structure` | `selector?, minCount?` | Listas con hijos `li` directos |
| `table.headers` | `requireScope?` | Tablas con `th` no vacías y scope opcional |
| `a11y.headingOrder` | — | Sin saltos de nivel de encabezado |
| `a11y.linkText` | — | Enlaces con nombre accesible |
| `a11y.formLabel` | — | Controles con label, envoltura o `aria-*` |
| `source.tagBalance` | — | Etiquetas abiertas/cerradas (heurística léxica) |

Los checks son declarativos y cerrados: el JSON nunca registra funciones. No se evalúa CSS ni JavaScript. Los selectores son CSS estándar; los inválidos hacen fallar el check con detalle técnico, no la app.

### 8.3 Catálogo cerrado y validación

`tools/validate-content.mjs` y `loader.js` llaman a `validateCheckDefinition()`; cada tipo exige sus parámetros mínimos, rechaza expresiones regulares inválidas y detecta rangos incoherentes. El contenido no puede declarar código ni checks nuevos. `tests/browser/check-fixtures.js` mantiene un fixture positivo y uno negativo por tipo; el harness falla si el catálogo y los fixtures dejan de coincidir.

### 8.4 Feedback, intentos y ayuda

- Pistas progresivas: se revelan de una en una; se registra `hintsUsed`.
- Solución: gating tras el primer intento o al revelar todas las pistas, más diálogo de confirmación; al abrirla se marca `solutionRevealed` y el estado se muestra honestamente ("completado con solución consultada").
- Intentos: cada envío añade un resumen `{at, score, completed, passed, total}` al registro de progreso; se conservan los últimos 10 y se muestran los 5 más recientes. No se guarda una copia del código en el historial.
- Feedback: etiqueta del requisito, motivo, explicación y siguiente paso por cada fallo; `nextSteps` prioriza hasta tres correcciones y la UI conserva el detalle técnico en `detail`.
- Mensajes localizados en los datos (no en la UI) y UI traducida por i18n.
- Biblioteca: filtrado puro en `app/content/filter.js` (texto sin diacríticos, módulo, dificultad, estado y tipo) reutilizable sin DOM.

### 8.5 Avisos de parseo

- `evaluator/lint.js` genera avisos no bloqueantes: doctype, `lang`, `title`, etiquetas sin cerrar/obsoletas, IDs duplicados, scripts, handlers inline y recursos externos.
- Se muestran en el panel de avisos del simulador y no alteran la puntuación.
- Los scripts y recursos externos se señalan porque el preview aislado los bloquea por diseño.

---

## 9. Simulador y editor

### 9.1 Editor

> **Estado Fase 4/9:** el editor implementa resaltado, numeración, scroll sincronizado, Tab/Shift+Tab, búsqueda/reemplazo, autocompletado, formato básico, undo nativo, auto-run y viewports. Los retos usan pestañas multiarchivo con el mismo editor; no se renombran ni eliminan archivos. La matriz pública vive en Ajustes.

Implementación propia sobre `<textarea>` (entrada real, accesible, soporta IME y lectores de pantalla):

- Capa inferior `<pre aria-hidden="true">` con tokens resaltados; textarea transparente encima con `caret-color` visible.
- Numeración de líneas sincronizada; scroll vertical/horizontal sincronizado.
- Resaltado léxico: doctype, comentarios, etiquetas, nombres/valores de atributos y entidades. No pretende ser un parser completo.
- Edición: Tab/Shift+Tab (indentación/dedentación), auto-cierre no incluido, indentación al Enter no incluida, comentario/duplicar/mover fuera del alcance actual (matriz en Ajustes).
- Búsqueda: `Ctrl+F`/`Ctrl+H` panel propio con siguiente/anterior, contador, mayúsculas, reemplazar y reemplazar todo; no usa el buscar del navegador.
- Autocompletado: al escribir `<` o con `Ctrl+Espacio`; etiquetas y atributos con descripción localizada, filtrado, flechas, Enter/Tab y `aria-activedescendant`. Los atributos también se solicitan explícitamente.
- Formato: reindentación conservadora que **no** altera `pre`, `textarea`, `script`, `style`, líneas de texto ni líneas inline.
- Undo/redo: historial nativo apoyado en `execCommand("insertText")` para reemplazos y formato; Ctrl+Z/Ctrl+Y del navegador.
- IME: composición protegida; no se abre autocompletado ni se ejecutan atajos durante `compositionstart`.
- Autosave: debounce de 750 ms; flush en cambio de ruta, `visibilitychange` y `pagehide`; indicador `Guardando… → Guardado HH:MM → Error`.
- Límite de 200 KB por archivo; aviso al superarlo; medidor visible en el pie.
- `forced-colors`/alto contraste: se desactiva la capa de color y se muestra el textarea con texto visible.

**Matriz pública** en Ajustes → «Editor y simulador». No se afirma paridad con VS Code.

### 9.2 Preview

> **Estado Fase 4:** preview aislado, auto-run opcional, viewports 768/390, avisos de parseo y presets persistidos (`hls.autoRun`, `hls.previewViewport`).

- `iframe` con `srcdoc`, `sandbox=""` (sin `allow-scripts` ni `allow-same-origin`), `referrerpolicy="no-referrer"`.
- Antes de renderizar se inyecta:
  - `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; media-src data: blob:; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'">`
  - `<base target="_self">` para neutralizar `target`.
- Resultado: sin red, sin scripts, sin formularios, sin descargas, sin navegación del top, sin storage del padre, sin acceso a `parent`.
- Avisos locales si el código referencia URLs externas (`http:`, `https:`, `//`), formularios con `action` remota o scripts (fuera del alcance del curso).
- Run manual por defecto + toggle de auto-run (700 ms) persistido por usuario, apagado por defecto.
- Presets de ancho (ajustar, 768, 390) persistidos; el documento se renderiza en un viewport real dentro del panel con scroll si no cabe.
- Panel de avisos de parseo no bloqueante con doctype, lang, title, cierres, obsoletas, IDs duplicados, scripts, handlers y recursos externos.
- Presets de ancho de viewport (100 %, 768, 390) solo visuales, sin falsear dispositivos.

### 9.4 Referencia local

- `content/reference/core.json` contiene 190 entradas bilingües: 84 elementos, 46 atributos y 60 términos.
- `referenceView` ofrece búsqueda sin diacríticos, filtros por tipo/estado y detalle con sintaxis, notas, accesibilidad, ejemplo y enlaces a lecciones/ejercicios.
- Los IDs y enlaces se validan en `loader.js` y `tools/validate-content.mjs`; no se descargan recursos.

### 9.5 Multifichero

Fase 1–8: un archivo `index.html`. Fase 9: retos con varios archivos (`index.html`, `styles.css` y páginas adicionales), pestañas y preview en un único `srcdoc` con CSS inlineado para mantener el aislamiento. Renombrar/borrar archivos no se incluye en esta fase.

---

## 10. Persistencia

### 10.1 IndexedDB

Base `hls`, versión de esquema **3** (Fase 10).

| Store | Clave | Índices | Contenido |
|---|---|---|---|
| `progress` | `key` (`lesson:m01-l01`, `exercise:ex-m01-01`, `challenge:ch-01`) | `byKind`, `byUpdatedAt` | estado, mejor/última puntuación, intentos, pistas, solución consultada, tiempos |
| `drafts` | `exerciseId` | `byUpdatedAt` | `{exerciseId, code, files?, updatedAt, bytes}` |
| `activity` | `entryId` autoincrement | `byAt` | eventos con el id de dominio en `id` (una misma lección puede generar varios eventos) |
| `kv` | `key` | — | `schemaVersion`, `lastRoute`, `contentVersion` |

> **Cambio v1→v2:** en v1 la clave primaria de `activity` era `id`, el mismo campo que identifica la lección/ejercicio; eso impedía registrar más de un evento por entidad. La v2 recrea el store con `entryId` autoincrement y conserva `id` como dato. La migración descarta el log de actividad antiguo (no crítico) y mantiene progreso y borradores.

Registro de progreso:

```json
{
  "key": "exercise:ex-m02-03",
  "kind": "exercise",
  "id": "ex-m02-03",
  "status": "completed",
  "attempts": 4,
  "bestScore": 1,
  "lastScore": 1,
  "hintsUsed": 1,
  "solutionRevealed": false,
  "firstStartedAt": 1764…,
  "firstCompletedAt": 1764…,
  "updatedAt": 1764…,
  "timeSpentMs": 402000
}
```

En lecciones, el registro añade `readingProgress` (0–100, máximo alcanzado) y el estado se actualiza con debounce mientras se lee. Los borradores y la actividad siguen en stores separados.

### 10.2 localStorage (solo preferencias)

`hls.theme` (`light|dark|system`), `hls.lang` (`es|en`), `hls.sidebar` (`expanded|collapsed`), `hls.editorTheme` (`dark|light|app`), `hls.autoRun` (`0|1`), `hls.split` (25–75) y `hls.previewViewport` (`fit|tablet|mobile`) están implementadas. Claves desconocidas o valores inválidos se ignoran y se reemplazan por el valor por defecto, sin romper el arranque.

### 10.3 Autosave y restauración

- Edición → debounce 750 ms → transacción `drafts.put`. Indicador solo tras `tx.oncomplete`.
- Cambio de ruta → flush inmediato (el router espera a `destroy()` antes de montar la siguiente vista).
- `pagehide` → flush best-effort; si falla, el indicador global queda en error.
- Al abrir un ejercicio: draft guardado si existe; si no, starter. Nunca se sobrescribe un draft con el starter sin acción del usuario.
- Al arrancar: se restaura la última ruta válida guardada; si el id ya no existe, se muestra el 404 local.
- Si IndexedDB no está disponible, la app funciona en memoria y el indicador muestra "Solo en memoria"; Ajustes lo explica.

### 10.4 Versionado y migraciones

- `schemaVersion` en `kv`; la Fase 10 migra v1/v2→v3 normalizando campos de progreso e historial.
- Migraciones futuras ordenadas y probadas antes de ampliar el esquema.
- Si la versión almacenada es **mayor** que la soportada: no se toca, se avisa y se sugiere actualizar la carpeta.
- Export/import: JSON `hls-backup` versionado, con validación y límite de 8 MB; importar requiere confirmación y sustituye los stores tras validar.

### 10.5 Reset (semántica)

| Acción | Borra | Conserva | Estado |
|---|---|---|---|
| Reiniciar ejercicio | Draft del ejercicio, código actual | Historial de intentos y completado | **Implementado** |
| Reiniciar ejercicio + historial | Draft + registro de progreso del ejercicio | Resto del curso | Fase 10 |
| Reiniciar curso | Progreso de lecciones/ejercicios, actividad y tiempo; opcionalmente borradores | Idioma, tema y preferencias | **Implementado** |
| Reinicio total de aplicación | Todo lo anterior + preferencias | Nada | Fase 10 |

Tras reiniciar el curso se conserva la vista de ajustes, se actualiza el progreso y la siguiente apertura vuelve al inicio; idioma y tema no cambian.

---

## 11. Internacionalización

- Diccionarios de UI: `app/i18n/es.js`, `en.js`, objetos anidados con claves estables; `t("nav.course", {n: 3})` con interpolación y plurales vía `Intl.PluralRules`.
- Contenido: campos localizados en JSON (sección 6). Helper `pick(field, lang)` con fallback explícito a `es` solo en desarrollo; en producción un campo faltante se muestra como aviso y se registra.
- `<html lang>` se actualiza; se usan APIs `Intl` (locales, sin red) para números/fechas/duraciones.
- Cambiar idioma no recarga ni borra estado: se re-renderiza la vista actual y se conserva el borrador y el foco.
- Validación de paridad: claves es/en idénticas, sin cadenas vacías, sin IDs dependientes del idioma; `tools/check-i18n.mjs` (o test unitario) falla ante divergencias.
- Añadir un idioma: nuevo diccionario + campos en contenido + registro en el selector; el esquema no cambia.

---

## 12. Tema y sistema de diseño

Detalle completo en [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).

- Tokens en `assets/css/tokens.css` con custom properties: superficies, tinta, líneas, acento principal/secundario, estados, preview, tipografía, espacio base 4 px, radios, sombras, foco y anchos de panel.
- Temas en `data-theme="light|dark"` sobre `<html>` + `color-scheme`; `system` como preferencia inicial.
- Editor con `data-editor-theme="dark|light|app"`: oscuro por defecto, claro opcional o siguiendo el tema; preferencia `hls.editorTheme`.
- Layout de tres zonas: sidebar (272/84px), central y contexto (TOC de lección >1020px, rail de ejercicio ≥1240px). El simulador permite editor/preview redimensionables al 25–75 %, con puntero, teclado y persistencia `hls.split`.
- Estados: skeleton de arranque, barra de ruta con `aria-busy`, vacíos compartidos (`components/states.js`), error contenido y 404.
- Tipografía: pila del sistema (`"Segoe UI Variable", "Segoe UI", system-ui, …`); monoespaciada (`"Cascadia Code", Consolas, ui-monospace, …`). Sin fuentes remotas.
- Iconos: sprite SVG local con `currentColor`; nunca emoji como iconografía principal.
- Foco: anillo de `--focus-width` + `--focus-offset`, visible en todos los interactivos, separador y editor.
- `prefers-reduced-motion: reduce` desactiva transiciones, shimmer y scroll suave; `forced-colors` tiene fallback de editor.
- Contraste AA verificado: cuerpo 15.4:1 (claro) / 15.8:1 (oscuro), primario 8.7:1, `--faint` recalibrado >4.5:1. La información combina icono + texto + color.

---

## 13. Búsqueda

- `tools/build-search-index.mjs` recorre el contenido y genera `content/search-index.json` con entradas `{id, type, moduleId, title:{es,en}, summary:{es,en}, tags[], tokens:{es[],en[]}, weight}`.
- Incluye digest de las fuentes; el test de integridad falla si el índice no coincide con el contenido.
- Tokenización: minúsculas, plegado de diacríticos (`á→a`, `ñ→n` para búsqueda, no para mostrar), separación por no-alfanuméricos, sin stopwords agresivas.
- Ranking: coincidencia exacta de título > prefijo de título > tags > cuerpo; desempate por tipo y orden curricular.
- UI: panel Ctrl/Cmd+K con resultados agrupados (Lecciones, Ejercicios, Retos, Referencia, Glosario), navegación por teclado, y página `#/search?q=` enlazable.
- Sin red, sin dependencias, respuesta objetivo < 100 ms para el corpus completo.

---

## 14. Modelo de seguridad

| Amenaza | Vector | Mitigación |
|---|---|---|
| XSS por HTML del alumno | Preview | `sandbox=""` + CSP `default-src 'none'` + sin same-origin/scripts; nunca se inserta en el DOM principal |
| XSS por contenido local | JSON malicioso/erróneo | Render con `textContent` y constructores DOM; código mostrado como texto; CSP `script-src 'self'` |
| Acceso a storage/progreso | Iframe del alumno | Origen opaco; sin `allow-same-origin`; sin scripts |
| Exfiltración de red | Preview o app | App: CSP `connect-src 'self'`; preview: `default-src 'none'`; test de auditoría offline |
| Navegación superior / descargas | Enlaces del alumno | Sin `allow-top-navigation`, `allow-downloads`, `allow-popups`, `allow-forms` |
| Path traversal | Servidor | Raíz fijada, normalización, rechazo de `..`, solo GET/HEAD, MIME allowlist |
| Ejecución de código desde datos | Evaluador | Checks declarativos; `custom` por nombre registrado; sin `eval`/`new Function` |
| Inyección por atributos | Render de enlaces/imágenes | URLs validadas; `javascript:` bloqueado; atributos fijados por código |
| Pérdida de datos | Fallo de IDB/cuota | Manejo de errores, modo degradado, exportación, migraciones seguras |

**Regla:** el HTML del alumno solo existe como cadena hasta que entra en el `srcdoc` del iframe o en `DOMParser` (inerte). Nunca se asigna a `document.body.innerHTML`.

---

## 15. Pruebas (arquitectura)

- **Unitarias (`node --test tests/unit/*.test.mjs`)**: 92 pruebas reales tras la Fase 11 (i18n, diseño, curso, editor, catálogo, contenido, referencia, retos, migraciones, backup y búsqueda).
- **Harness de navegador** (`tests/browser/`): 970 comprobaciones reales: 214 soluciones, starters, 26 retos, 22 fixtures de checks, ataques de sandbox y builder del preview.
- **E2E guiado**: recorridos manuales con checklists reproducibles (idioma, tema, lección, ejercicio, autosave, resets, búsqueda, offline) documentados en `TESTING.md`, usando las herramientas de navegador disponibles.
- Sin Playwright ni dependencias de test pesadas; se documenta esta elección y sus límites (no hay CI de navegador desatendida).

---

## 16. Rendimiento y límites

- JS inicial objetivo < 150 KB sin comprimir; contenido perezoso por módulo.
- Arranque local objetivo < 1,5 s en un equipo modesto.
- Autosave no bloquea la escritura (debounce + transacciones cortas).
- Límites: 200 KB por archivo de ejercicio; 500 eventos de actividad; 1 MB por respuesta exportada no aplica (export completo acotado por datos reales).
- Rotación de actividad para evitar crecimiento sin límite.
- Sin animaciones costosas en rutas críticas; transiciones desactivables.

---

## 17. Accesibilidad (arquitectura)

- Landmarks: `header`, `nav`, `main`, `aside`, `footer`; un `h1` por vista; jerarquía sin saltos.
- Skip link funcional sin cambiar el hash; sidebar operable con teclado; `aria-label` en enlaces aunque las etiquetas se oculten al colapsar.
- Drawer móvil: `inert` en sidebar cerrado, `inert` en `main` abierto, foco atrapado, `Esc` y restauración del foco.
- Diálogos con `<dialog>` nativo, foco atrapado y restaurado, `Esc` cierra, título referenciado con `aria-labelledby`.
- Región `aria-live="polite"` para "guardado", resultados de evaluación y cambios de ruta; `role="status"` para feedback breve.
- Errores de formulario/simulador asociados con `aria-describedby` y resumen al inicio del panel.
- Resultados del evaluador: icono + texto + color; lista de requisitos con estado textual.
- Editor: textarea etiquetado, atajos documentados, sin trampas de foco; el resaltado es decorativo (`aria-hidden`).
- Zoom 200 % sin pérdida de contenido; sin scroll horizontal a 360 px.

---

## 18. Puntos de extensión

| Quiero… | Tocar… |
|---|---|
| Añadir una lección | JSON del módulo + índices/manifest + relaciones + regenerar búsqueda |
| Añadir un ejercicio | JSON del módulo + starter/solución + requisitos + fixtures + regenerar búsqueda |
| Nuevo tipo de check | `evaluator/checks/*` + registro + tests + documentación |
| Nuevo tipo de sección | Renderizador en la vista de lección + esquema + estilos + test de contenido |
| Nuevo idioma | Diccionario + campos de contenido + selector + validación de paridad |
| Nuevo tema | Tokens bajo `[data-theme]` + prueba de contraste |
| Cambiar el editor | Interfaz `EditorAdapter` (init, getValue, setValue, focus, onChange, find, format) |

---

## 19. Registro de decisiones (ADR)

| ADR | Decisión | Motivo | Reversibilidad |
|---|---|---|---|
| 001 | Vanilla ES modules, sin build | Simplicidad, offline, auditoría | Alta (con coste de reescritura de vistas) |
| 002 | Servidor Node sin dependencias + fallback Python | Necesario para módulos/fetch/IDB; requisito permite lanzador | Alta |
| 003 | Router hash | Deep links sin configurar servidor | Alta |
| 004 | JSON bilingüe en un registro | Paridad garantizada, IDs estables | Media (migración de contenido) |
| 005 | Manifiesto + validación + índice generado | Carga fiable y búsqueda rápida | Media |
| 006 | Editor propio | Cero dependencias, control a11y | Media (adaptador permite CodeMirror) |
| 007 | DOMParser + iframe sandbox/CSP | Seguridad y evaluación estructural | Baja (núcleo del diseño) |
| 008 | IDB + localStorage divididos | Datos vs preferencias; escalabilidad | Media (migraciones) |
| 009 | Node tests + harness navegador | Sin dependencias pesadas; evalúa DOM real | Alta |
| 010 | SVG sprite + fuentes de sistema | Offline y coherencia | Alta |
| 011 | Paneles editor/preview redimensionables con separador ARIA y persistencia | Mejora el trabajo con documentos largos sin dependencias | Alta (se puede fijar 50 %) |
| 012 | Editor con tema oscuro/claro/seguir app | Respeta preferencias sin sacrificar el contraste del código | Alta |
| 013 | Búsqueda, autocompletado y formato sobre el editor propio | Evita dependencias y mantiene accesibilidad; alcance documentado | Alta |
| 014 | Avisos de parseo no bloqueantes separados de la puntuación | Orienta sin penalizar y explica límites del preview | Alta |
| 015 | Catálogo cerrado de 22 checks con fixtures obligatorios | Evita checks ad hoc y detecta regresiones por tipo | Media |
| 016 | Historial resumido de intentos y gating de solución | Progreso honesto sin almacenar código duplicado | Alta |

---

## 20. Preguntas abiertas para fases posteriores

1. ¿Se mantiene el editor propio o se vendoriza CodeMirror 5 tras la Fase 4?
2. ¿Se inicializa un repositorio git local (sin remoto) para historial y seguridad de cambios?
3. ¿Se acepta requerir Node 20+ (con fallback Python documentado) como método oficial de arranque?
4. Confirmación del usuario de que `start.bat` abre correctamente su navegador predeterminado.
