# PROJECT_PLAN — HTML Learning Studio

> **Memoria autoritativa del proyecto.** Este archivo se lee al inicio de cada sesión de trabajo y se actualiza al final de cada fase. El historial de chat no es memoria del proyecto.
>
> Última actualización: **2026-11-27** · Fase actual: **Fase 13 completada — release 1.0.0 entregado**

---

## 1. Visión y requisitos no negociables

**HTML Learning Studio** es una aplicación web educativa local-first para aprender HTML moderno (WHATWG HTML Living Standard), desde cero hasta autoría avanzada, combinando teoría visual, simulador de código y más de 200 ejercicios originales con evaluación automática.

Principios de aprendizaje: *aprende un concepto → velo en contexto → escribe código → ejecútalo → recibe retroalimentación → corrige → demuestra dominio*.

### Requisitos no negociables (checklist)

- [x] Todo vive dentro de `HTML_Learning_Studio/` (documentación, contenido, assets, runtime).
- [x] Sin APIs remotas, CDN, fuentes remotas, analítica ni cuentas (auditoría automática en Fase 1).
- [ ] Funcionamiento completo sin Internet (diseñado y auditado; verificación real desconectando la red pendiente en Fases 12–13).
- [x] Contenido en español e inglés; español como idioma inicial.
- [x] Temas claro y oscuro; simulador oscuro por defecto.
- [ ] Currículo real de principiante a avanzado (69 lecciones; currículo completo).
- [ ] ≥ 200 ejercicios distintos, bilingües, funcionales y evaluados (214 de 214 objetivo).
- [x] Retos, mini-proyectos y capstone en un área separada.
- [x] Evaluación estructural basada en DOM, no solo comparación de cadenas (base implementada).
- [x] Preview del alumno aislado (sandbox), sin acceso a la app ni al almacenamiento (probado).
- [x] Progreso persistente con IndexedDB + preferencias en localStorage, autosave y restauración.
- [x] Reinicio de curso con confirmación explícita y reinicio de ejercicio independiente.
- [ ] Búsqueda local universal (planificada para Fase 11).
- [x] Accesibilidad: teclado, foco visible, HTML semántico, contraste, movimiento reducido (base; auditoría completa en Fase 12).
- [x] Sin controles falsos: los destinos no implementados están deshabilitados y etiquetados con su fase.
- [x] Desarrollo estrictamente por fases, con aprobación explícita del usuario entre fases.

---

## 2. Estado actual

| Campo | Valor |
|---|---|
| Fase actual | **Fase 13 — completada; release 1.0.0** |
| Código de aplicación | Producto completo, probado, documentado y empaquetado localmente |
| Documentación | 9 documentos + cobertura |
| Módulos / lecciones / ejercicios | **20 / 69 / 214** |
| Retos y proyectos | **26 / 26** |
| Referencia / búsqueda | **190 / 499 entradas** |
| Pruebas ejecutadas | **92 unitarias** + **970 harness** + auditorías |
| Aprobación del usuario | Fases 0–13 aprobadas; release entregado |

---

## 3. Arquitectura actual (resumen)

Detalle completo en [`ARCHITECTURE.md`](ARCHITECTURE.md). Decisiones adoptadas en la Fase 1:

| ADR | Decisión | Estado |
|---|---|---|
| ADR-001 | JavaScript ES2022 nativo con módulos, sin framework ni build step | **Aplicada** |
| ADR-002 | Servidor estático local sin dependencias (Node 20+) + `start.bat` + lanzador `.exe`; fallback documentado con Python | **Aplicada** |
| ADR-003 | Router por hash (`#/...`) para deep links sin configuración de servidor | **Aplicada** |
| ADR-004 | Contenido en JSON con campos localizados `{ "es": …, "en": … }` en un único registro por entidad | **Aplicada** |
| ADR-005 | Carga por manifiesto + validación de esquema + índice de búsqueda generado en build | Carga y validación aplicadas; índice en Fase 11 |
| ADR-006 | Editor propio ligero (textarea + capa resaltada), funciones documentadas honestamente | **Aplicada**; búsqueda, autocompletado, formato, auto-run y viewports |
| ADR-007 | Evaluación con `DOMParser` sobre documento inerte; preview en iframe `sandbox=""` + CSP | **Aplicada** |
| ADR-008 | IndexedDB para progreso/borradores/actividad; localStorage solo para preferencias pequeñas | **Aplicada** (esquema v2) |
| ADR-009 | Pruebas: `node --test` para lógica pura + harness de navegador para evaluador/contenido | **Aplicada** |
| ADR-010 | Iconos SVG locales en sprite, tipografías de sistema, cero fuentes remotas | **Aplicada** |
| ADR-011 | Catálogo declarativo de checks con validación de parámetros y fixtures positivos/negativos | **Aplicada** (22 tipos) |
| ADR-012 | Historial de intentos como resumen acotado en el registro de progreso, sin copias de código | **Aplicada** (máx. 10) |

**Topología:** navegador → servidor estático en `127.0.0.1` → archivos del proyecto. Sin backend de datos. Todo el estado del alumno permanece en el navegador.

---

## 4. Estructura de carpetas

> **Implementada parcialmente hasta la Fase 5.** Existen la aplicación, el servidor, el contenido de muestra, el simulador, el catálogo de checks, la persistencia, el sistema de diseño, las tres zonas y las pruebas. Las carpetas de módulos 2-20, retos, referencia e índice de búsqueda se añadirán en fases posteriores.

```text
HTML_Learning_Studio/
├── index.html                  # Shell único de la SPA
├── HTML Learning Studio.exe   # Lanzador Windows (requiere Node 20+)
├── start.bat                   # Lanzador Windows alternativo
├── package.json                # Scripts de desarrollo, sin dependencias
├── PROJECT_PLAN.md             # Memoria autoritativa (este archivo)
├── README.md
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md            # Tokens, componentes, layout y accesibilidad
├── CONTENT_GUIDELINES.md
├── TESTING.md
├── CHANGELOG.md
├── server/
│   └── serve.mjs               # Servidor estático local, cero dependencias
├── app/
│   ├── main.js                 # Arranque y composición
│   ├── router.js               # Rutas hash y ciclo de vista
│   ├── core/                   # utilidades DOM, eventos, store, errores, tiempo
│   ├── i18n/                   # motor i18n + diccionarios es.js / en.js
│   ├── theme/                  # tema claro/oscuro y preferencias visuales
│   ├── persistence/            # db.js, schema.js, migrations.js, autosave.js, backup.js
│   ├── content/                # loader.js, schemas.js, validate.js, entities.js
│   ├── evaluator/              # evaluator.js, checks/*, feedback.js, analyzer.js
│   ├── simulator/              # editor.js, highlight.js, autocomplete.js, format.js,
│   │                           # find.js, preview.js, files.js
│   ├── search/                 # search.js, tokenize.js, index-client.js
│   ├── components/             # componentes reutilizables (dialog, toast, tabs…)
│   └── views/                  # dashboard, course, lesson, exercises, challenges,
│                               # reference, progress, settings, search, not-found
├── content/
│   ├── manifest.json           # Versión + lista de archivos cargables
│   ├── course/m01.json … m20.json
│   ├── exercises/m01.json … m20.json
│   ├── challenges/tracks.json
│   ├── reference/elements.json
│   ├── reference/attributes.json
│   ├── reference/glossary.json
│   └── search-index.json       # Generado por tools/build-search-index.mjs
├── assets/
│   ├── css/                    # tokens, base, layout, components, views, editor, themes
│   ├── icons/sprite.svg
│   └── fonts/                  # vacío salvo que se decida incluir fuente local
├── tools/
│   ├── validate-content.mjs    # Esquema, IDs, paridad bilingüe, duplicados
│   ├── build-search-index.mjs
│   ├── check-offline.mjs       # Detecta URLs remotas en runtime/contenido
│   └── stats.mjs               # Recuento real de contenido
├── tests/
│   ├── unit/*.test.mjs         # node --test
│   ├── browser/                # Harness en navegador para evaluador y contenido
│   └── fixtures/               # Casos positivos y negativos por tipo de check
└── docs/                       # Material auxiliar si hiciera falta (no obligatorio)
```

**Reglas de dependencia:** `views → components → servicios (content, evaluator, search, persistence) → core`. El contenido JSON no importa código. El evaluador no conoce la UI. Ningún módulo de runtime hace peticiones fuera del origen local.

---

## 5. Decisiones tecnológicas y justificación

1. **Sin framework ni bundler.** Una SPA educativa local con vistas acotadas no necesita React/Vue ni cadena de build. Vanilla ES modules reduce dependencias auditables, elimina `node_modules` de runtime y simplifica la promesa offline. Se acepta el coste de escribir renderizado y estado a mano, con convenciones estrictas.
2. **Servidor local mínimo.** `file://` rompe módulos ES, `fetch` de JSON y produce orígenes opacos inconsistentes para IndexedDB. El prompt permite un lanzador/servidor local. Se implementa en Node 22 sin paquetes, escuchando solo en `127.0.0.1`, con fallback documentado a `python -m http.server`. El usuario debe tener Node o Python; se documentará con claridad.
3. **Router hash.** Evita reescrituras de servidor y permite deep links (`#/exercise/ex-m04-03`), restauración de última sesión y recarga directa fiables.
4. **Contenido JSON bilingüe en el mismo registro.** Garantiza paridad estructural por construcción y permite validar campos faltantes. Los IDs son estables e independientes del idioma. El texto se renderiza escapado; nunca se inyecta HTML de contenido con `innerHTML`.
5. **Editor propio.** Evita vendorizar ~250–500 KB de CodeMirror/Ace y sus licencias, y mantiene control total de accesibilidad y atajos. Se documentará exactamente lo que soporta (resaltado, numeración, autocompletado de etiquetas/atributos, búsqueda, indentación, formato básico) sin afirmar paridad con VS Code. **Punto de reversión:** si en Fase 4 la calidad no alcanza, se propondrá CodeMirror 5 vendorizado con aprobación explícita.
6. **Evaluación estructural.** `DOMParser` produce un documento inerte (no ejecuta scripts ni carga recursos), seguro para analizar entregas. Los checks son declarativos y testeables; los casos complejos usan predicados con nombre registrados en código, no `eval`.
7. **Almacenamiento dividido.** IndexedDB para datos estructurados y voluminosos; localStorage para tema, idioma y preferencias pequeñas. Esquema versionado con migraciones y exportación/importación de respaldo.
8. **Pruebas sin dependencias.** `node --test` para módulos puros y un harness de navegador para todo lo que requiere DOM real. No se añade Playwright para no introducir descargas ni dependencias de desarrollo pesadas; la automatización de navegador disponible en el entorno se usa para QA guiado y se documenta como tal.
9. **Diseño.** Tokens CSS, tipografías de sistema (Segoe UI Variable / Segoe UI en Windows), iconografía SVG propia, temas claro/oscuro, foco visible y `prefers-reduced-motion`.

**Documentación en español, código e IDs en inglés.** El usuario trabaja en español; el producto y el código mantienen nomenclatura técnica en inglés para consistencia.

---

## 6. Currículo objetivo y cobertura

**20 módulos · 69 lecciones · 214 ejercicios de curso · 26 retos/proyectos · referencia de 84 elementos + 46 atributos + 60 términos de glosario.**

> **Fase 8:** hay **20 módulos, 69 lecciones, 214 ejercicios y 190 entradas de referencia** reales; el gate de 200+ está cubierto. Retos y capstone se producen en la Fase 9.

| # | Módulo | Lecciones | Ejercicios | Fase de contenido |
|---|---|---:|---:|---|
| 1 | Introducción a la Web y HTML | 3 | 10 | 6 |
| 2 | Estructura del documento HTML | 4 | 12 | 6 |
| 3 | Elementos, etiquetas, atributos y anidamiento | 4 | 12 | 6 |
| 4 | Texto, encabezados, párrafos y citas | 5 | 14 | 6 |
| 5 | Listas y enlaces de navegación | 4 | 12 | 6 |
| 6 | Imágenes y texto alternativo | 3 | 10 | 6 |
| 7 | Audio, vídeo y contenido incrustado | 4 | 12 | 7 |
| 8 | Estructura semántica de página | 4 | 12 | 7 |
| 9 | Tablas y datos estructurados | 4 | 12 | 7 |
| 10 | Formularios y controles | 6 | 16 | 7 |
| 11 | Validación y etiquetas accesibles | 3 | 10 | 7 |
| 12 | Metadatos, título y fundamentos SEO | 3 | 10 | 7 |
| 13 | Atributos globales y comunes | 3 | 10 | 7 |
| 14 | Elementos interactivos de HTML | 4 | 10 | 7 |
| 15 | Fundamentos de accesibilidad | 4 | 12 | 8 |
| 16 | Parseo HTML y errores comunes | 3 | 10 | 8 |
| 17 | Elementos obsoletos y reemplazos modernos | 2 | 8 | 8 |
| 18 | Construcción de páginas completas | 3 | 10 | 8 |
| 19 | Mini-proyectos multipágina | 2 | 8 | 8 |
| 20 | Proyecto final (capstone) | 1 | 4 | 8 |
| | **Total** | **69** | **214** | |

**Retos (26):** 8 retos cortos, 6 repasos de módulo, 5 retos multiconcepto, 6 mini-proyectos, 1 capstone. Se implementan en Fase 9 y se validan con checklist + checks automáticos cuando sea posible.

**Tipos de ejercicio:** completar código, corregir marcado roto, construir desde requisitos, auditar/invalidar marcado, añadir etiquetas/atributos, estructuras semánticas, enlaces e imágenes, formularios accesibles, tablas, reproducir estructura, tareas multietapa y páginas pequeñas.

**Progresión de dificultad:** módulos 1–6 principiante; 7–12 principiante-avanzado; 13–17 intermedio; 18–20 avanzado. Cada ejercicio declara dificultad 1–5.

> Las cifras son **objetivos de producción**, no contenido existente. En la Fase 6 hay **6 módulos, 23 lecciones y 70 ejercicios** reales; `tools/stats.mjs` lo reporta. No se declarará el gate de 200+ hasta que `stats.mjs` y el harness lo verifiquen.

---

## 7. Funcionalidades implementadas

### Fase 13 (completada) — Release 1.0.0

- Regresión completa: **92/92 unitarias** y **970/970 harness**.
- Instalación limpia en carpeta nueva y arranque mediante `start.bat --no-open`.
- Validador, cobertura, auditoría offline y revisión de consola.
- Documentación final y notas de release.
- Estado limpio: español, tema claro, 0 %, sin borradores.
- Pendientes externos declarados explícitamente en `A11Y_SECURITY_AUDIT.md`.

### Fase 12 (completada)

**Calidad, accesibilidad y seguridad**
- Auditoría DOM en 10 rutas: `h1`, `main`, `lang`, skip link, nombres accesibles, labels, IDs únicos, alt y `tabindex`.
- Contraste revisado por color/fondo; corregidos hints técnicos y separador.
- Sandbox ampliado y probado contra parent/top/storage/IndexedDB, frames, objetos, handlers y `javascript:`.
- Offline estático auditado; zoom, lector de pantalla, Firefox y desconexión física declarados **NO EJECUTADOS**.
- Informe `A11Y_SECURITY_AUDIT.md`.

### Fase 11 (completada)

**Búsqueda y recomendaciones**
- Índice local de **499 entradas**: lecciones, ejercicios, retos y referencia.
- Búsqueda es/en con plegado de diacríticos, ranking por título/resumen/cuerpo y filtro por tipo.
- **Ctrl+K** y botón de la barra superior; resultados agrupados y enlaces directos.
- Recomendación de continuar aprendiendo basada en progreso y prerrequisitos.
- Índice generado por `tools/build-search-index.mjs` y validado contra el contenido.

### Fase 10 (completada)

**Persistencia y dashboard**
- Migración de esquema IndexedDB a v3 con normalización de registros v1/v2 y prueba sintética.
- Exportación/importación local en JSON de progreso, borradores y actividad, con validación y límite de 8 MB.
- Estimación de cuota/uso del navegador y aviso de modo memoria.
- Dashboard y progreso con retos completados, días activos y racha local basada solo en actividad del navegador.
- Reinicio de curso con alcance explícito; los fallos de almacenamiento no fingen guardado.

### Fase 9 (completada)

**Retos y proyectos**
- **26 retos**: 8 cortos, 6 repasos de módulo, 5 multiconcepto, 6 mini-proyectos y 1 capstone.
- **104 requisitos** automáticos, checklists ligados a requisitos, pistas y soluciones.
- **Simulador multiarchivo** con pestañas `index.html`, `styles.css` y páginas adicionales; CSS se inlinea en la preview.
- Progreso de retos con intentos, mejor resultado, pistas y solución consultada.
- Validación de archivos, checks, checklist y soluciones; sin scripts ni recursos remotos.

### Fase 8 (completada)

**Currículo completo y gate 200+**
- **6 módulos nuevos (15–20), 15 lecciones y 52 ejercicios**, para un total de **20 módulos, 69 lecciones y 214 ejercicios**.
- Temas: accesibilidad, parseo y errores, elementos obsoletos, páginas completas, mini-proyectos y capstone.
- **638 requisitos** totales; 214 soluciones al 100 % y starters con fallo significativo en el harness.
- Cobertura por módulo, tipo de ejercicio y dificultad en `reports/phase8-coverage.json`.
- Validación global: IDs, paridad es/en, referencias, esquema, checks y duplicados normalizados.
- Gate de 200+ evaluado con conteos reales, no con objetivos.

### Fase 7 (completada)

**Currículo avanzado**
- **8 módulos adicionales (7–14), 31 lecciones y 92 ejercicios**, para un total de **14 módulos, 54 lecciones y 162 ejercicios**.
- Temas: audio/vídeo/embebidos, estructura semántica, tablas, formularios, validación y etiquetas accesibles, metadatos/SEO, atributos globales e interactividad HTML.
- **454 requisitos** totales; soluciones al 100 % y starters con fallo significativo.
- Revisión contra WHATWG registrada por lección.

**Referencia local**
- **190 entradas**: 84 elementos, 46 atributos y 60 términos, bilingües y con estado vigente/obsoleto/en desuso.
- Índice buscable con filtros por tipo y estado, detalle con propósito, sintaxis, notas, accesibilidad, ejemplo y enlaces a lecciones/ejercicios.
- Datos en `content/reference/core.json`; sin red ni recursos remotos.

### Fase 6 (completada)

**Currículo núcleo**
- **6 módulos, 23 lecciones y 70 ejercicios bilingües** con IDs estables y referencias cruzadas.
- Módulos: introducción y documento; estructura del documento; etiquetas, atributos y anidamiento; texto, encabezados y citas; listas y enlaces; imágenes y texto alternativo.
- Cada lección incluye objetivos, secciones, ejemplo, checklist, práctica enlazada, ideas clave, errores comunes, comprobación de conocimiento y `reviewedAgainst`.
- Cada ejercicio incluye starter, solución, requisitos declarativos, pistas, feedback bilingüe y tags/concepts; los starters fallan al menos un requisito y las soluciones pasan el 100 % en el harness.
- **169 requisitos** evaluados con el catálogo de 22 checks; dificultad 1–2 para el núcleo principiante.
- El contenido se valida contra esquema, IDs, paridad es/en, referencias y cobertura de checks.

### Fase 5 (completada)

**Catálogo y evaluación**
- **22 tipos de check** estables: doctype, lang, title, charset, viewport, existencia/ausencia/cantidad, atributos, atributos ausentes, texto, hijo directo, ancestro, orden, IDs únicos, alt, estructura de listas, cabeceras de tabla, orden de encabezados, enlace con nombre accesible, etiqueta de formulario y balance de etiquetas.
- Validación de parámetros de checks y del esquema de ejercicio en `loader.js`; los errores de contenido fallan en desarrollo con mensajes concretos.
- Evaluador inerte con `DOMParser`, sin ejecutar código del alumno; los checks nunca convierten un error de selector en un fallo de la app.
- Puntuación solo sobre requisitos obligatorios; las recomendaciones no alteran el 100 % ni el completado.
- Feedback por requisito con etiqueta, motivo, explicación y siguiente paso; `nextSteps` prioriza hasta tres correcciones.
- Fixtures positivos y negativos para cada tipo de check en el harness de navegador.

**Progreso y biblioteca**
- Historial local de hasta **10 intentos** por ejercicio (puntuación, completado y conteos), sin guardar el código en el historial.
- Biblioteca de ejercicios con búsqueda sin diacríticos, filtros por módulo, dificultad, estado y tipo, contador y estado vacío accionable.
- Gating de solución: se desbloquea tras el primer intento o al revelar todas las pistas; sigue requiriendo confirmación explícita.
- Historial visible de los últimos cinco intentos y estado de la solución en la tarea.

### Fase 4 (completada)

**Editor**
- Búsqueda y reemplazo con contador, anterior/siguiente, distinguir mayúsculas, reemplazar uno y reemplazar todo.
- Autocompletado local de etiquetas y atributos con descripciones bilingües, filtrado y navegación por teclado (`Ctrl+Espacio`, flechas, Enter/Tab, Esc).
- Formato básico conservador que no toca `pre`, `textarea`, `script`, `style`, líneas de texto ni líneas puramente inline.
- Undo/redo nativo conservado en reemplazos, formato, reset y carga de solución mediante edición real del textarea.
- Guardas de composición para IME; el autocompletado y los atajos no interfieren durante la composición.
- Medidor de tamaño del borrador (200 KB) en el pie del editor.
- Matriz pública de funciones en Ajustes, con alcance y límites explícitos.

**Simulador**
- Auto-run opcional con debounce de 700 ms y persistencia (`hls.autoRun`).
- Presets de viewport de preview (ajustar, 768 px, 390 px) con persistencia (`hls.previewViewport`).
- Panel de avisos de parseo no bloqueantes: doctype, lang, title, etiquetas sin cerrar/obsoletas, IDs duplicados, scripts, handlers inline y recursos externos.
- Preview aislado mantiene scripts, red y acceso al padre bloqueados.
- Atajos visibles en el rail contextual.

### Fase 3 (completada)

**Motor de curso**
- Rutas de curso, módulo y lección: `#/learn`, `#/learn/:moduleId`, `#/lesson/:lessonId`.
- Navegación global anterior/siguiente entre lecciones y módulos; enlaces a módulo y curso.
- Prerrequisitos con enlaces, estado de completado y aviso no bloqueante si faltan.
- Lecciones relacionadas con estado y módulo de origen.
- Progreso por módulo, curso y lección; recomendación de siguiente paso global.
- Deep links a secciones: `#/lesson/:id?section=:sectionId`, con foco y scroll instantáneos.
- Progreso de lectura persistente (máximo alcanzado) y barra accesible por lección.
- Estados de completado de lección compartidos con dashboard, curso, módulo, progreso y shell.

**Contenido piloto**
- 2 módulos: «Primeros pasos» y «El documento y sus metadatos».
- 4 lecciones bilingües: documento y DOM, parseo y reparaciones, estructura semántica con landmarks, head y metadatos.
- 3 figuras SVG locales en iframes aislados; demos, comparaciones, checklists y comprobaciones de conocimiento.
- 1 ejercicio existente reutilizado desde las secciones “try” cuando corresponde.
- Validación cruzada de prerrequisitos, relacionadas, ejercicios y figuras.

**Experiencia de lectura**
- TOC con scrollspy y enlaces profundos.
- Barra de progreso de lectura con `role="progressbar"` y actualización throttleada.
- Objetivos, prerrequisitos, ideas clave, errores comunes, knowledge check, relacionadas y navegación.
- Migas de módulo enlazadas y contexto del curso en la topbar.

### Fase 2 (completada)

**Sistema de diseño**
- Tokens finales para superficies, tinta, líneas, acentos, estados, tipografía, espacio, radios, sombras, foco, preview y editor.
- Tema claro/oscuro/sistema con contraste AA verificado y `prefers-contrast: more`.
- Editor con tres modos: oscuro (por defecto), claro y seguir tema de la app; preferencia en `hls.editorTheme`.
- Componentes reutilizables documentados en `DESIGN_SYSTEM.md`: botones, chips, tarjetas, progreso/anillos, avisos, diálogos, código, estados, rail y separador.
- Iconografía SVG local; sin emojis, fuentes ni recursos remotos.

**Shell y layout**
- Layout de tres zonas: sidebar + central + contexto (TOC de lección y rail de ejercicio).
- Sidebar colapsable/off-canvas, etiquetas accesibles en modo icono y tooltips nativos.
- Drawer móvil con `inert`, bloqueo de scroll, foco atrapado, `Esc` y restauración de foco.
- Simulador con paneles editor/preview redimensionables: ratón, teclado, doble clic, límites 25–75 % y persistencia en `hls.split`.
- Rail contextual del ejercicio con estado de requisitos y atajos; visible a partir de 1240px.
- Barra de progreso de ruta, `aria-busy` y skeleton de arranque.

**Responsive y accesibilidad**
- Breakpoints probados en 360, 768, 1280 y 1440 (además de 320, 920, 1024).
- Sin scroll horizontal a 360px; editor y preview se apilan.
- Foco visible global, skip link, diálogos con foco restaurado y navegación de teclado sin trampas fuera del editor.
- Contraste recalibrado (`--faint` AA) y estados que usan icono + texto + color.

### Fase 1 (completada)

**Runtime y shell**
- SPA con módulos ES nativos, router hash y deep links.
- Servidor estático local sin dependencias, solo loopback, puerto 4173 con fallback, `start.bat` y auditoría de rutas.
- Shell responsive con topbar, sidebar colapsable/off-canvas, skip link, landmarks y regiones live.
- Dashboard con progreso real, ruta de muestra, siguiente paso, actividad y avisos de fase.
- Páginas de curso, biblioteca de ejercicios, progreso, ajustes y 404. Retos y referencia visibles pero deshabilitados con su fase.
- i18n es/en completo para la UI y el contenido de muestra; cambio sin recarga ni pérdida de estado.
- Temas claro/oscuro/sistema con persistencia, tokens, foco visible, contraste AA medido y reduced motion.

**Curso y ejercicio de muestra**
- Módulo 01 con 1 lección bilingüe completa: objetivos, tiempo, 9 secciones, ejemplos, demo aislada, comparación, checklist, errores comunes, ideas clave, 2 preguntas de conocimiento y enlace al ejercicio.
- Ejercicio `ex-m01-01` con 10 requisitos obligatorios + 2 recomendaciones, starter, solución, 3 pistas progresivas, feedback bilingüe por requisito y criterio de completado.
- Evaluación con `DOMParser` inerte y checks declarativos (doctypes, atributos, texto, conteo, ausencia, IDs únicos, balance de etiquetas).

**Simulador**
- Editor propio con numeración, resaltado HTML, Tab/Shift+Tab, Ctrl+Enter, Ctrl+S, Escape para salir y autosave con debounce.
- Preview normalizado y aislado (`sandbox=""` + CSP `default-src 'none'`), sin scripts, red, formularios, storage ni acceso al padre.
- Ejecutar, comprobar, restaurar código, pistas persistentes, solución bajo confirmación y marcas honestas de "solución consultada".
- Barra de estado de guardado real: Guardando → Guardado con hora, o error.

**Persistencia**
- IndexedDB `hls` v2 con stores `progress`, `drafts`, `activity` (clave `entryId`) y `kv`; migración desde v1.
- Caché de progreso, cola de escritura, autosave con flush al navegar, restaurar última ruta y borradores.
- Reinicio de curso con resumen, checkbox de borradores, confirmación y conservación de idioma/tema; reinicio de ejercicio independiente.
- Tiempo activo honesto (visible + interacción), pausado al ocultar la pestaña.

**Calidad**
- 30 pruebas unitarias, validador de contenido, estadísticas reales, auditoría offline y harness de navegador 19/19.
- Pruebas manuales de flujo, persistence, resets, responsive 320–1200, foco, skip link y sandbox.

### Fase 0 (completada)

- Inspección del repositorio: carpeta con únicamente `HTML_Learning_Studio_Master_Prompt.md`; sin git, sin código previo.
- Verificación del entorno: Windows 10, Node v22.19.0, npm 10.2.5, Python 3.13.7, PowerShell 5.1.
- Definición de arquitectura, modelo de datos, DSL de evaluación, estrategia de seguridad, persistencia, i18n, búsqueda y pruebas.
- Currículo detallado con módulos, lecciones y distribución de 214 ejercicios + 26 retos.
- Documentación completa: `PROJECT_PLAN.md`, `README.md`, `ARCHITECTURE.md`, `CONTENT_GUIDELINES.md`, `TESTING.md`, `CHANGELOG.md`.

---

## 8. Plan de fases, entregables y criterios de aceptación

Regla dura: **no se inicia una fase sin aprobación explícita del usuario**. "Continúa", "aprobado" o "procede a Fase N" solo cuentan si autorizan claramente la siguiente fase.

| Fase | Alcance | Estado |
|---|---|---|
| 0 | Inspección y definición del proyecto | ✅ Completada (docs) |
| 1 | Fundación funcional end-to-end | ✅ Completada |
| 2 | Sistema de diseño y shell responsive | ✅ Completada |
| 3 | Motor de curso y experiencia de lección | ✅ Completada |
| 4 | Mejoras del simulador/editor | ✅ Completada |
| 5 | Motor de ejercicios | ✅ Completada |
| 6 | Contenido del currículo núcleo (módulos 1-6) | ✅ Completada |
| 7 | Currículo avanzado + referencia (módulos 7–14) | ✅ Completada |
| 8 | Producción y validación de 200+ ejercicios (módulos 15–20) | ✅ Completada |
| 9 | Retos, mini-proyectos y capstone | ✅ Completada |
| 10 | Dashboard y endurecimiento de persistencia | ✅ Completada |
| 11 | Búsqueda, navegación y recomendaciones | ✅ Completada |
| 12 | Calidad, accesibilidad y seguridad | ✅ Completada |
| 13 | Verificación final y release | ✅ Completada; **release 1.0.0** |

### Fase 1 — Fundación funcional

**Entregables:** `index.html`, `start.bat`, servidor local, shell con navegación primaria completa, i18n es/en, tema claro/oscuro, dashboard local, 1 lección completa de muestra, 1 simulador funcional, 1 ejercicio con evaluación automática, progreso y autosave, acción "Reiniciar curso" con confirmación.

**Aceptación:**
1. `start.bat` abre la app en el navegador por defecto, en `127.0.0.1`, sin errores en consola.
2. Navegación primaria completa; destinos aún no construidos deshabilitados y etiquetados con su fase (no pantallas falsas).
3. Cambio es/en traduce toda la UI y el contenido de la fase; persiste al recargar y no borra progreso.
4. Cambio claro/oscuro persiste; contraste AA en texto y controles; `prefers-reduced-motion` respetado.
5. Dashboard muestra datos reales (lección, ejercicio, continuar), no cifras inventadas.
6. Lección de muestra con objetivos, tiempo estimado, secciones, ejemplos de código, comprobación de conocimiento, estado de completado y enlaces relacionados.
7. Simulador: edición, numeración, resaltado, Run, preview aislado, reset y restauración de borrador.
8. Ejercicio: envío correcto → completado con feedback; envío incorrecto → feedback accionable por requisito; pistas y solución bajo demanda.
9. Recarga restaura ruta, progreso y contenido exacto del editor; indicador "guardado" solo tras transacción completada.
10. Reiniciar curso explica qué borra, exige confirmación, conserva idioma/tema salvo elección explícita.
11. Pruebas unitarias de la fase pasan; QA manual registrado en `TESTING.md`; cero peticiones externas observadas.

### Fase 2 — Sistema de diseño y shell responsive

Tokens finales, componentes reutilizables, layout de tres zonas, sidebar colapsable, paneles redimensionables, breakpoints 360/768/1280, accesibilidad de teclado y foco, estados vacíos/carga/error, tema del editor. **Aceptación:** sin scroll horizontal a 360 px, navegación completa por teclado, foco visible, contraste verificado, componentes sin estilos ad-hoc fuera de tokens.

### Fase 3 — Motor de curso

Modelo de lección validado, rutas de módulo/lección, prerrequisitos, anterior/siguiente, TOC, progreso de lectura, renderizadores de secciones (prosa, código, comparación, aviso, figura, demo, checklist, try-it), knowledge checks, relacionados, deep links. Contenido piloto (3–5 lecciones) que se refinará/reutilizará en Fase 6. **Aceptación:** cualquier lección se abre por URL, completa y navega; prerrequisitos y estados son coherentes; contenido inválido muestra error controlado.

### Fase 4 — Simulador/editor

Find/replace, autocompletado contextual básico, auto-cierre, indentación, formato conservador, undo/redo fiable, atajos, presets de viewport, auto-run opcional, panel de avisos de parseo, límites de borrador, pruebas de aislamiento y de IME. **Aceptación:** feature matrix publicada y verificada; ninguna afirmación de paridad con VS Code; preview bloquea red, scripts, navegación, formularios y acceso al padre.

### Fase 5 — Motor de ejercicios

Esquema final, catálogo completo de checks, motor de puntuación y feedback, pistas progresivas, historial de intentos, biblioteca con filtros, gating de solución, fixtures negativos. **Aceptación:** cada tipo de check tiene caso positivo y negativo; una entrega correcta pasa al 100 %; una incorrecta nunca se marca completada; el feedback nombra requisito, motivo y siguiente paso.

### Fase 6 — Currículo núcleo (módulos 1–6)

23 lecciones y 70 ejercicios bilingües, revisados contra el estándar. **Aceptación:** paridad es/en, revisión editorial registrada, harness de soluciones al 100 %, starters fallan de forma significativa, sin duplicados.

### Fase 7 — Currículo avanzado + referencia (módulos 7–14)

31 lecciones y 92 ejercicios (total 162), referencia de 84 elementos, 46 atributos y 60 términos con enlaces a lecciones/ejercicios y estado (vigente/obsoleto/en desuso). **Aceptación:** índice de referencia buscable, precisión revisada, enlaces cruzados sin destinos rotos, total de ejercicios verificado en 162.

### Fase 8 — 200+ ejercicios (módulos 15–20 + validación global)

15 lecciones y 52 ejercicios (total **214**), suite global: IDs únicos, contenido bilingüe, no duplicados normalizados, soluciones válidas, starters inválidos, cobertura por módulo/tipo/dificultad. **Aceptación:** `tools/stats.mjs` reporta 214 abiertos y funcionales; harness positivo 100 %; negativos fallan; informe de cobertura adjunto.

### Fase 9 — Retos y proyectos

26 retos/proyectos, pistas, checklists, checks automáticos donde sea viable, estados de recompensa sin puntos vacíos; simulador multifichero para mini-proyectos y capstone. **Aceptación:** cada reto se abre, guarda, evalúa lo evaluable y su checklist refleja el estado real.

### Fase 10 — Dashboard y persistencia

Analítica de progreso, tiempo activo honesto, racha basada solo en actividad local, migraciones versionadas, exportación/importación de respaldo, recuperación tras errores, cuotas y almacenamiento bloqueado, flujos de reset completos. **Aceptación:** recarga/cierre restaura todo; migración v1→vN probada con datos sintéticos; fallo de almacenamiento se comunica y no finge guardado; reinicios respetan el alcance elegido.

### Fase 11 — Búsqueda y recomendaciones

Índice generado y validado, búsqueda es/en con plegado de diacríticos y ranking, filtros, Ctrl+K, resultados agrupados, relacionados, "continuar aprendiendo" y siguiente lección recomendada según prerrequisitos. **Aceptación:** consultas de prueba en ambos idiomas devuelven resultados relevantes; sin red; índice sincronizado con el contenido (digest).

### Fase 12 — Calidad, accesibilidad y seguridad

Auditoría de teclado y lector de pantalla en flujos clave, revisión de contraste y zoom 200 %, pruebas de escape del sandbox, revisión de precisión de contenido, responsive, rendimiento y verificación offline real. **Aceptación:** cero escapes, cero peticiones externas, hallazgos críticos corregidos, checklist a11y firmada.

### Fase 13 — Verificación final y release

Regresión completa, instalación limpia en carpeta nueva, prueba offline, documentación final, informe de verificación de 214 ejercicios, notas de release. **Aceptación:** todos los criterios de la sección 16 del prompt maestro; sin errores críticos de consola, sin navegación rota, sin controles muertos, sin placeholders en funciones requeridas.

---

## 9. Tareas completadas

- [x] Inspeccionar la carpeta y detectar ausencia de código/git.
- [x] Verificar toolchain local (Node, Python, PowerShell).
- [x] Definir arquitectura, límites de módulos y decisiones ADR-001…010.
- [x] Definir modelos de datos de lección, ejercicio, reto, referencia, progreso y borradores.
- [x] Definir DSL de evaluación y catálogo inicial de checks.
- [x] Definir política de sandbox, CSP y modelo de amenazas.
- [x] Definir estrategia de i18n, temas, búsqueda y persistencia versionada.
- [x] Distribuir currículo: 20 módulos, 69 lecciones, 214 ejercicios, 26 retos.
- [x] Redactar los 6 documentos obligatorios y añadir `DESIGN_SYSTEM.md` en la Fase 2.
- [x] Implementar servidor local, `start.bat`, shell, router, i18n y temas.
- [x] Implementar dashboard, curso, biblioteca, progreso, ajustes y 404.
- [x] Redactar y revisar la lección `m01-l01` y el ejercicio `ex-m01-01` en es/en.
- [x] Implementar editor con resaltado, numeración, indentación, atajos y autosave.
- [x] Implementar evaluador declarativo y feedback bilingüe por requisito.
- [x] Implementar preview aislado, solución, pistas y resets.
- [x] Implementar IndexedDB v2, restauración de sesión y reinicio de curso.
- [x] Escribir 30 pruebas unitarias en Fase 1, validador, estadísticas, auditoría offline y harness (19/19).
- [x] Verificar responsive, temas, idioma, persistencia, sandbox y ausencia de peticiones externas.
- [x] Consolidar tokens semánticos, contraste AA y tema del editor (oscuro/claro/seguir app).
- [x] Implementar layout de tres zonas, rail contextual, sidebar accesible e `inert` en móvil.
- [x] Implementar paneles redimensionables con ratón, teclado y persistencia.
- [x] Añadir barra de ruta, skeleton de arranque y componentes de estado.
- [x] Ampliar a 37 pruebas unitarias en Fase 2 y verificar 360/768/1280/1440.
- [x] Implementar motor de curso con módulos, lecciones, prerrequisitos y relaciones.
- [x] Implementar progreso de lectura, deep links de sección y navegación global.
- [x] Añadir 4 lecciones piloto bilingües en 2 módulos y validar el contenido.
- [x] Ampliar la suite a 40 pruebas y QA del motor de curso.
- [x] Implementar búsqueda/reemplazo, autocompletado, formato conservador y panel de avisos.
- [x] Implementar auto-run, presets de viewport, undo nativo e IME-safe.
- [x] Publicar la matriz de funciones del editor en Ajustes.
- [x] Ampliar la suite a 59 pruebas y QA del editor.
- [x] Definir el catálogo de 22 checks con validación de parámetros y fixtures positivos/negativos.
- [x] Añadir historial de intentos, biblioteca filtrable y gating de solución.
- [x] Implementar búsqueda sin diacríticos, filtros y estados vacíos.
- [x] Ampliar a 79 pruebas unitarias y 65 comprobaciones de navegador.
- [x] Producir 6 módulos, 23 lecciones y 70 ejercicios bilingües del currículo núcleo.
- [x] Validar soluciones al 100 %, starters con fallo significativo y 169 requisitos.
- [x] Ampliar el harness a 341 comprobaciones y registrar revisión editorial.
- [x] Producir módulos 7–14 (31 lecciones, 92 ejercicios) y la referencia de 190 entradas.
- [x] Implementar el índice de referencia buscable con filtros y enlaces.
- [x] Ampliar a 81 pruebas unitarias y 709 comprobaciones de navegador.
- [x] Producir módulos 15–20 (15 lecciones, 52 ejercicios) y alcanzar 69/214.
- [x] Validar duplicados normalizados, cobertura y gate de 200+.
- [x] Ampliar a 82 pruebas unitarias y 917 comprobaciones de navegador.
- [x] Producir 26 retos/proyectos, capstone, multifichero y checklists.
- [x] Ampliar a 83 pruebas unitarias y 969 comprobaciones de navegador.
- [x] Migrar IndexedDB a v3, exportar/importar respaldos y añadir racha local.
- [x] Ampliar el dashboard y la estimación de almacenamiento.
- [x] Ampliar a 87 pruebas unitarias.
- [x] Generar el índice de 499 entradas e implementar búsqueda, filtros, Ctrl+K y recomendaciones.
- [x] Ampliar a 92 pruebas unitarias.
- [x] Auditar a11y/contraste/teclado, ampliar sandbox y corregir hallazgos.
- [x] Documentar NO EJECUTADOS de lector de pantalla, Firefox, zoom y offline real.
- [x] Ejecutar release 1.0.0, instalación limpia y notas finales.

## 10. Tareas pendientes (orden inmediato)

1. Release 1.0.0 entregado; no hay una fase siguiente definida.
2. Pendiente externo: lector de pantalla, Firefox/Safari, zoom 200 % y desconexión física.
3. Confirmar el arranque con doble clic de `start.bat`.

---

## 11. Bugs conocidos y limitaciones

| ID | Descripción | Impacto | Plan |
|---|---|---|---|
| L-01 | El currículo tiene 20 módulos, 69 lecciones y 214 ejercicios; faltan retos y capstone | Producto didáctico completo, sin área de proyectos | Fase 9 |
| L-02 | Offline no verificado con la red físicamente desconectada | No se puede afirmar soporte offline definitivo | Fases 12–13 |
| L-03 | Conteos de contenido son objetivos, no contenido real | Riesgo de sobrepromesa | `stats.mjs` + gate de Fase 8 |
| L-04 | `file://` no soportado; requiere lanzador local | Dependencia de Node o Python | Documentado; fallback Python |
| L-05 | El preview no carga imágenes remotas (CSP); usa data URI/SVG | Ejercicios futuros deben diseñarse así | Documentar en guías de contenido |
| L-06 | Formato básico conservador, no un formateador completo | El formato solo reindenta líneas de bloque | Documentado; Fase 12 |
| L-07 | Verificación multi-navegador y lector de pantalla pendiente | Soporte desconocido | Fases 12–13 |
| L-08 | Fallo real de cuota/IndexedDB bloqueada no simulado en Fase 1 | Manejo no probado | Fase 10 |
| L-09 | `start.bat --no-open` verificado; auto-apertura del navegador y doble clic real no automatizados | Arranque manual del usuario pendiente | Confirmar en Fase 2 |
| L-10 | El harness usa un iframe oculto; las transiciones CSS no avanzan en ese contexto | Solo afecta a la observación automatizada | No es un bug de la app |
| L-11 | Sin capturas de regresión visual automatizadas | Cambios visuales se validan por geometría/QA | Fase 12 |
| L-12 | Zoom 200 %, lector de pantalla y Firefox pendientes | Cobertura a11y incompleta | Fase 12 |
| L-13 | El rail contextual del ejercicio solo aparece a partir de 1240px | En pantallas menores la tarea y el feedback siguen completos | Diseño responsive |
| L-14 | El tema del editor se aplica al abrir el simulador; cambiarlo en Ajustes no altera una pestaña ya abierta | Impacto menor | Reabrir el ejercicio o ajustar en Fase 4 |
| L-15 | Cobertura 69/69 lecciones y 214/214 ejercicios; el gate de 200+ está cubierto | La cobertura temática aún requiere revisión editorial | Fase 12 |
| L-16 | Los ejercicios nuevos comparten feedback generado a partir de 22 checks y etiquetas de requisito | Menos variedad editorial que una redacción individual | Revisión editorial en Fase 8/12 |
| L-17 | El editor no ejecuta JavaScript ni evalúa CSS/layout | Fuera del alcance de HTML | Documentado en la matriz |
| L-18 | Multifichero llega en Fase 9 | Solo `index.html` por ejercicio | Fase 9 |
| L-19 | Los checks DOM se prueban en el harness de navegador, no en Node sin DOM | Cobertura unitaria pura separada | Documentado en `TESTING.md` |
| L-20 | El historial guarda resumen de intentos, no copias del código | Menor detalle de auditoría | El borrador actual sí se conserva |
| L-21 | El gating de solución es una decisión de producto (primer intento o todas las pistas) | Puede no coincidir con otro curso | Documentado y testeado |

---

## 12. Resultados de pruebas

| Fecha | Fase | Prueba | Resultado |
|---|---|---|---|
| 2026-11-26 | 0 | Inspección de carpeta | ✅ Solo existe el prompt maestro |
| 2026-11-26 | 0 | Detección de toolchain | ✅ Node 22.19.0, npm 10.2.5, Python 3.13.7, PowerShell 5.1 |
| 2026-11-27 | 1 | `node --test tests/unit/*.test.mjs` | ✅ 30/30 pruebas unitarias (ampliadas a 37 en Fase 2) |
| 2026-11-27 | 1 | `node tools/validate-content.mjs` | ✅ Esquema, IDs, referencias y bilingüismo |
| 2026-11-27 | 1 | `node tools/stats.mjs` | ✅ 1 módulo, 1 lección, 1/214 ejercicios (sin sobrepromesa) |
| 2026-11-27 | 1 | `node tools/check-offline.mjs` | ✅ Sin URLs remotas en runtime; CSP con `connect-src 'self'` |
| 2026-11-27 | 1 | Harness de navegador | ✅ 19/19 (soluciones, starter, 12 mutaciones, sandbox, builder) |
| 2026-11-27 | 1 | Flujo E2E manual | ✅ Lección, evaluación 50/100 %, pistas, solución, reset, progreso |
| 2026-11-27 | 1 | Autosave y restauración | ✅ Borrador y ruta restaurados tras recarga; flush al navegar |
| 2026-11-27 | 1 | Reinicio de curso | ✅ Progreso/borradores/actividad borrados; idioma y tema conservados |
| 2026-11-27 | 1 | Idioma y tema | ✅ Cambio sin pérdida de borrador/progreso; preferencias persistidas |
| 2026-11-27 | 1 | Responsive | ✅ 320, 360, 768, 920, 1024 y 1200: sin scroll horizontal |
| 2026-11-27 | 1 | Peticiones externas | ✅ 0 recursos de otro origen; `fetch` remoto bloqueado por CSP |
| 2026-11-27 | 1 | Seguridad del servidor | ✅ 403 en traversal codificado; 405 en métodos no permitidos |
| 2026-11-27 | 1 | Contenido malformado (loader) | ✅ `ContentError` controlado con mensaje localizable |
| 2026-11-27 | 1 | 404 y rutas desconocidas | ✅ Página local sin errores de consola |
| 2026-11-27 | 2 | `node --test tests/unit/*.test.mjs` | ✅ **37/37** (incluye diseño, tokens y split) |
| 2026-11-27 | 2 | Layout 360 / 768 / 1280 / 1440 | ✅ Sin overflow; editor/preview apilados o redimensionables; rail a ≥1240 |
| 2026-11-27 | 2 | Splitter teclado | ✅ 50→54 %, persistido; Home vuelve a 50 |
| 2026-11-27 | 2 | Splitter puntero | ✅ 60 %, columnas 60/40, persistido |
| 2026-11-27 | 2 | Tema del editor | ✅ Oscuro, claro y seguir app; cambio de tema en vivo con modo app |
| 2026-11-27 | 2 | Drawer móvil | ✅ `inert` cerrado, foco atrapado, `Esc` restaura menú, `main` inerte al abrir |
| 2026-11-27 | 2 | Rail contextual | ✅ Requisitos pendientes → 12/12 tras solución; conteo 10/10 obligatorios |
| 2026-11-27 | 2 | Contraste | ✅ Tokens `--faint` AA; cuerpo 15.4/15.8; primario 8.7 |
| 2026-11-27 | 2 | Barra de ruta / `aria-busy` | ✅ Estado se limpia tras navegar |
| 2026-11-27 | 3 | `node --test tests/unit/*.test.mjs` | ✅ **40/40** (curso, prerrequisitos, figuras, split, diseño) |
| 2026-11-27 | 3 | Validación de contenido | ✅ 2 módulos, 4 lecciones, 1 ejercicio, 12 checks |
| 2026-11-27 | 3 | Dashboard y curso | ✅ 2 módulos, 4 lecciones y conteos reales |
| 2026-11-27 | 3 | Módulo `m01` / `m02` | ✅ 3 y 1 lección; progreso y enlaces correctos |
| 2026-11-27 | 3 | Navegación global | ✅ m01-l01 → l02 → l03 → m02-l01; anterior/siguiente |
| 2026-11-27 | 3 | Prerrequisitos | ✅ Chip enlazado, estado y aviso no bloqueante |
| 2026-11-27 | 3 | Relacionadas | ✅ 2 tarjetas con módulo y estado |
| 2026-11-27 | 3 | Deep link de sección | ✅ `?section=diagrama` enfoca y desplaza a la figura |
| 2026-11-27 | 3 | Progreso de lectura | ✅ 0 → 58/100 %; persiste y se restaura |
| 2026-11-27 | 3 | Figuras SVG | ✅ Renderizan en iframe aislado, sin red ni scripts |
| 2026-11-27 | 3 | Responsive lección/módulo | ✅ Sin overflow en 360/1280/1440 |
| 2026-11-27 | 7 | `node --test tests/unit/*.test.mjs` | ✅ **81/81** (conteos, esquema, referencia, enlaces) |
| 2026-11-27 | 12 | A11y DOM | ✅ 10 rutas; 0 nombres/alt/IDs/tabindex problemáticos |
| 2026-11-27 | 12 | Contraste | ✅ Correcciones aplicadas; muestreo sin fallos tras recarga |
| 2026-11-27 | 12 | Sandbox | ✅ **970/970** harness, incluyendo parent/top/storage/frames |
| 2026-11-27 | 12 | Offline estático | ✅ 97 archivos sin URLs remotas |
| 2026-11-27 | 12 | NO EJECUTADO | Lector de pantalla, Firefox, zoom 200 %, offline físico |
| 2026-11-27 | 11 | Índice | ✅ 499 entradas generadas y validadas |
| 2026-11-27 | 11 | Búsqueda | ✅ es/en, diacríticos, ranking, filtros y agrupación |
| 2026-11-27 | 11 | Ctrl+K | ✅ Abre la búsqueda; recomendación de siguiente paso |
| 2026-11-27 | 11 | Unitarias | ✅ **92/92** |
| 2026-11-27 | 10 | Persistencia | ✅ Migración v3, backup export/import, cuota y modo memoria |
| 2026-11-27 | 10 | Dashboard | ✅ Retos, días activos y racha local |
| 2026-11-27 | 10 | Unitarias | ✅ **87/87** |
| 2026-11-27 | 9 | Retos | ✅ 26/26; 8 cortos, 6 repasos, 5 multiconcepto, 6 proyectos, 1 capstone |
| 2026-11-27 | 9 | Harness de retos | ✅ **969/969**; soluciones y starters de 26 retos |
| 2026-11-27 | 9 | Multifichero | ✅ 12 retos con CSS y capstone con página adicional |
| 2026-11-27 | 9 | Checklist/progreso | ✅ Requisitos ligados, intentos y solución consultada |
| 2026-11-27 | 8 | Contenido | ✅ 20 módulos, 69 lecciones, 214 ejercicios, 638 requisitos |
| 2026-11-27 | 8 | Gate 200+ | ✅ 214/214; cobertura adjunta |
| 2026-11-27 | 8 | Harness de soluciones | ✅ **917/917**; 214 soluciones 100 %, starters fallan |
| 2026-11-27 | 8 | Duplicados | ✅ Sin duplicados normalizados |
| 2026-11-27 | 8 | Responsive | ✅ 360 px sin overflow del documento |
| 2026-11-27 | 7 | Contenido | ✅ 14 módulos, 54 lecciones, 162 ejercicios, 454 requisitos |
| 2026-11-27 | 7 | Referencia | ✅ 190 entradas (84 elementos, 46 atributos, 60 términos) |
| 2026-11-27 | 7 | Harness de soluciones | ✅ **709/709**; 162 soluciones 100 %, starters fallan |
| 2026-11-27 | 7 | Referencia UI | ✅ Búsqueda, filtros, detalle, estado y enlaces |
| 2026-11-27 | 7 | Responsive | ✅ 360 px sin overflow del documento |
| 2026-11-27 | 6 | Harness de soluciones | ✅ **341/341**; 70 soluciones al 100 %, starters fallan, fixtures y sandbox |
| 2026-11-27 | 6 | Validador | ✅ Esquema, IDs, paridad es/en, referencias y checks |
| 2026-11-27 | 6 | App QA | ✅ Curso 6 módulos, lección nueva, biblioteca 70, filtros y ejercicio |
| 2026-11-27 | 6 | Responsive | ✅ 360–1280 sin overflow del documento |
| 2026-11-27 | 5 | `node --test tests/unit/*.test.mjs` | ✅ **79/79** (histórico; Fase 5) |
| 2026-11-27 | 5 | Harness de checks | ✅ **65/65**; 22 tipos con fixture positivo y negativo |
| 2026-11-27 | 5 | Biblioteca | ✅ Búsqueda sin diacríticos, módulo/dificultad/estado/tipo, contador y vacío |
| 2026-11-27 | 5 | Gating | ✅ Bloqueada sin intentos; disponible tras 1 intento o todas las pistas |
| 2026-11-27 | 5 | Historial | ✅ Intento 1 50 %, intento 2 100 %; persistente tras recarga |
| 2026-11-27 | 5 | Feedback | ✅ Etiqueta, motivo, explicación y siguiente paso por requisito fallido |
| 2026-11-27 | 5 | Responsive biblioteca | ✅ 360 px sin overflow del documento |
| 2026-11-27 | 4 | `node --test tests/unit/*.test.mjs` | ✅ **59/59** (histórico; Fase 4) |
| 2026-11-27 | 4 | Búsqueda/reemplazo | ✅ 1/1 coincidencia, reemplazo total y undo restaurado |
| 2026-11-27 | 4 | Autocompletado | ✅ `<h` → 7 opciones, `h1` insertado con cierre y caret |
| 2026-11-27 | 4 | Formato | ✅ Indentación por bloques; `pre` intacto; idempotente |
| 2026-11-27 | 4 | Auto-run | ✅ Preview actualizado tras edición; persistido |
| 2026-11-27 | 4 | Viewports | ✅ 390 px aplicado; persistido; sin overflow del documento |
| 2026-11-27 | 4 | Avisos | ✅ Starter 3 avisos; solución sin avisos |
| 2026-11-27 | 4 | Matriz de funciones | ✅ Visible en Ajustes con incluido/fuera de alcance |
| 2026-11-27 | 4 | Responsive editor | ✅ 360 px; panel de búsqueda y controles sin overflow |
| — | 1 | Offline real desconectando la red | ⚪ NO EJECUTADA → Fases 12–13 |
| — | 1 | Cuota de almacenamiento / IDB bloqueada | ⚪ NO EJECUTADA → Fase 10 |
| — | 1 | Lector de pantalla y multi-navegador | ⚪ NO EJECUTADA → Fases 12–13 |

**Conclusión honesta:** la Fase 1 funciona y está probada en un navegador Chromium del entorno. Offline real, cuotas, lector de pantalla y multi-navegador siguen pendientes; no se declaran superados.

---

## 13. Decisiones aprobadas por el usuario

- **Fase 0 aprobada** explícitamente («Apruebo la fase, continua con la siguiente»).
- **Fase 1 autorizada y completada**; la implementación sigue las ADR-001…010 documentadas.
- **Fase 2 aprobada** explícitamente con el mismo mensaje de continuación; se aplicaron las decisiones de diseño y el tema del editor sin cambiar el alcance de contenido.
- **Fase 3 aprobada** explícitamente: se implementó el motor de curso con 4 lecciones piloto, prerrequisitos, relaciones y progreso de lectura.
- **Fase 4 aprobada** explícitamente: se implementaron búsqueda, autocompletado, formato, auto-run, viewports y avisos sin cambiar el contenido.
- **Fase 5 aprobada** explícitamente: catálogo de 22 checks, validación de esquema, historial, biblioteca filtrable y gating de solución, sin añadir contenido masivo.
- **Fase 6 aprobada** explícitamente: se produjeron 6 módulos, 23 lecciones y 70 ejercicios bilingües con 169 requisitos y revisión registrada.
- **Fase 7 aprobada** explícitamente: se produjeron 8 módulos, 31 lecciones y 92 ejercicios adicionales, más 190 entradas de referencia.
- **Fase 8 aprobada** explícitamente: se produjeron 6 módulos, 15 lecciones y 52 ejercicios, alcanzando 214 y el gate de 200+.
- **Fase 9 aprobada** explícitamente: se produjeron 26 retos/proyectos, checklists y simulador multiarchivo.
- **Fase 10 aprobada** explícitamente: migración v3, backup, cuota, racha y dashboard ampliado.
- **Fase 11 aprobada** explícitamente: índice de 499 entradas, Ctrl+K, búsqueda con filtros y recomendaciones.
- **Fase 12 aprobada** explícitamente: auditoría a11y/seguridad, correcciones de contraste y sandbox; pendientes externos documentados.
- **Fase 13 aprobada** explícitamente: release 1.0.0, regresión, instalación limpia y notas finales.
- El usuario no solicitó cambios de alcance ni pidió vendorizar un editor externo.
- Repositorio git: **no inicializado**; queda como opción para una fase posterior si el usuario lo pide.

---

## 14. Riesgos y mitigaciones

| Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|
| Volumen de 214 ejercicios + 69 lecciones bilingües | Alta | Alto | Producción por lotes (Fases 6–8), plantillas estrictas, validadores automáticos, gate de conteo real |
| Evaluador con falsos positivos/negativos | Media | Alto | Checks declarativos, fixtures negativos por tipo, harness de soluciones, revisión manual muestral |
| Contenido técnico inexacto | Media | Alto | Fuente normativa WHATWG, revisión por módulo registrada, prohibición de inventar elementos/atributos |
| Preview inseguro | Baja | Crítico | `sandbox=""`, CSP interna, sin same-origin, pruebas de escape en Fase 12 |
| Editor propio insuficiente | Media | Medio | Alcance honesto, pruebas de teclado/undo/IME, plan de reversión aprobado |
| Persistencia frágil | Media | Alto | Esquema versionado, migraciones, export/import, manejo de cuotas y modo degradado |
| Deriva de alcance entre fases | Media | Medio | Protocolo de fases, lista explícita de entregables, aprobación obligatoria |
| Dependencia de Node/Python en Windows | Baja | Medio | `start.bat` con detección y mensajes claros; documentar ambos caminos |

---

## 15. Protocolo de trabajo

1. Leer este archivo al inicio de cada sesión.
2. Inspeccionar antes de editar; preservar trabajo existente.
3. Implementar **solo** la fase aprobada.
4. Al cerrar fase: ejecutar pruebas, verificar criterios, actualizar `PROJECT_PLAN.md`, `CHANGELOG.md` y `TESTING.md`.
5. Reportar con honestidad: implementado, archivos, pruebas reales, limitaciones.
6. Solicitar aprobación explícita de la siguiente fase y detenerse.

---

## 16. Próximos pasos exactos

**Release 1.0.0 entregado.** No hay una fase siguiente definida. Los pendientes externos se documentan en `A11Y_SECURITY_AUDIT.md`; el usuario debe confirmar el doble clic de `start.bat` si lo usa en Windows.

**Pendiente del usuario:** confirmar que `start.bat` abre su navegador con doble clic; la auto-apertura no se automatizó.
