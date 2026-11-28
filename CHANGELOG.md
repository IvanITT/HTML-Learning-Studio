# CHANGELOG — HTML Learning Studio

Cambios significativos por fase. El detalle de estado vive en [`PROJECT_PLAN.md`](PROJECT_PLAN.md).

## [1.0.0] — 2026-11-27 — Release final

- Regresión completa **92/92** unitarias y **970/970** harness.
- Instalación limpia y arranque con `start.bat --no-open`.
- Validador, cobertura, auditoría offline y consola sin errores propios.
- Documentación final: `RELEASE_NOTES.md`, `A11Y_SECURITY_AUDIT.md`, plan y pruebas.
- Producto completo: 20 módulos, 69 lecciones, 214 ejercicios, 26 retos, 190 referencias y 499 entradas de búsqueda.
- Pendientes externos declarados: lector de pantalla, Firefox/Safari, zoom 200 % y red física.

## [Fase 12] — 2026-11-27 — Calidad, accesibilidad y seguridad

### Añadido
- Auditoría DOM en 10 rutas y correcciones de contraste.
- Sandbox ampliado: frames, objetos, embeds, handlers y `javascript:` eliminados.
- Pruebas de parent/top/storage/IndexedDB en el harness.
- Informe `A11Y_SECURITY_AUDIT.md` con resultados y NO EJECUTADOS.

### Verificado
- **92/92** unitarias; **970/970** harness; validador y offline estático.
- 0 nombres/alt/IDs/tabindex problemáticos en rutas auditadas.
- Sin errores propios de consola.

### NO EJECUTADO
- Lector de pantalla, Firefox/Safari, zoom 200 % y desconexión física de red.

### Siguiente
- Aprobación explícita de la Fase 13 (release final).

## [Fase 11] — 2026-11-27 — Búsqueda y recomendaciones

### Añadido
- Índice local de **499 entradas** para lecciones, ejercicios, retos y referencia.
- Búsqueda es/en con plegado de diacríticos, ranking y filtro por tipo.
- Resultados agrupados, Ctrl+K y botón en la barra superior.
- Recomendación de continuar aprendiendo.
- Herramienta `tools/build-search-index.mjs` y validación del índice.

### Verificado
- **92/92** unitarias; **969/969** harness; validador y offline.
- QA de búsqueda, recomendaciones y responsive.

### Siguiente
- Aprobación explícita de la Fase 12 (calidad, accesibilidad y seguridad).

## [Fase 10] — 2026-11-27 — Persistencia y dashboard

### Añadido
- Migración IndexedDB a **v3** con normalización de registros v1/v2 y prueba sintética.
- Exportación/importación JSON de progreso, borradores y actividad; validación y límite de 8 MB.
- Estimación de uso/cuota y aviso de modo memoria.
- Racha local, días activos y retos completados en dashboard/progreso.
- Invalidación de caché tras importar y flujos de reinicio conservados.

### Verificado
- **87/87** unitarias; **969/969** harness; validador y offline.
- Export/import, migración, racha, cuota y responsive.
- Sin errores propios de consola.

### Siguiente
- Aprobación explícita de la Fase 11 (búsqueda y recomendaciones).

## [Fase 9] — 2026-11-27 — Retos, proyectos y capstone

### Añadido
- **26 retos/proyectos**: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone.
- **104 requisitos** automáticos y checklists ligados a requisitos.
- **Simulador multiarchivo** con pestañas, editor por archivo y preview con CSS inline.
- Progreso de retos con intentos, pistas, solución consultada y tiempo activo.
- Validación de archivos, checks, checklists y soluciones.

### Verificado
- **83/83** unitarias; **969/969** harness; validador y auditoría offline.
- 26 soluciones y starters; capstone multifichero; sin errores propios de consola.

### Notas
- El capstone es HTML/CSS de una página con archivo adicional; no ejecuta JavaScript.
- La revisión editorial externa y la a11y formal quedan para Fase 12.

### Siguiente
- Aprobación explícita de la Fase 10 (dashboard y persistencia).

## [Fase 8] — 2026-11-27 — Currículo completo y gate 200+

### Añadido
- **6 módulos, 15 lecciones y 52 ejercicios** adicionales (total 20/69/214).
- Temas: accesibilidad, parseo/errores, obsoletos, páginas completas, mini-proyectos y capstone.
- **638 requisitos** totales; 214 soluciones y starters verificados.
- Validación de duplicados normalizados y cobertura por módulo/tipo/dificultad.
- Informe `reports/phase8-coverage.json`; manifiesto `0.8.0-phase8`.

### Verificado
- **82/82** unitarias; **917/917** harness; validador y auditoría offline correctos.
- Gate de 200+: **214/214**.
- 360 px sin overflow; sin errores propios de consola.

### Notas
- Todos los ejercicios del curso están escritos; faltan retos, proyectos y capstone (Fase 9).
- La revisión editorial externa y la a11y formal quedan para Fase 12.
- No se evalúan CSS ni JavaScript.

### Siguiente
- Aprobación explícita de la Fase 9 (retos, mini-proyectos y capstone).

## [Fase 7] — 2026-11-27 — Currículo avanzado y referencia

### Añadido
- **8 módulos, 31 lecciones y 92 ejercicios** adicionales (total 14/54/162).
- Temas: media, landmarks, tablas, formularios, validación, metadatos, atributos globales e interactividad.
- **190 entradas de referencia** (84 elementos, 46 atributos, 60 términos) bilingües y con estado normativo.
- **Referencia buscable** con filtros, detalle, sintaxis, notas, accesibilidad, ejemplo y enlaces cruzados.
- Validación de referencia en `loader.js` y `tools/validate-content.mjs`.
- Manifiesto `0.7.0-phase7`; 14 archivos de curso y 14 de ejercicios.

### Verificado
- **81/81** unitarias; **709/709** harness; validador y auditoría offline correctos.
- 162 soluciones al 100 %, starters con fallo significativo y feedback bilingüe.
- Referencia: 190 entradas, búsqueda/filtros y detalle en navegador.
- Sin errores propios de consola.

### Notas
- Cobertura actual: **54/69 lecciones y 162/214 ejercicios**; faltan 38 ejercicios para el gate de 200+.
- No se evalúan CSS ni JavaScript.
- La revisión editorial externa y la accesibilidad formal quedan para Fase 12.

### Siguiente
- Aprobación explícita de la Fase 8 (módulos 15–20 y gate de 214).

## [Fase 6] — 2026-11-27 — Currículo núcleo

### Añadido
- **6 módulos, 23 lecciones y 70 ejercicios bilingües** del currículo núcleo.
- Módulos: introducción/documento, estructura, etiquetas y anidamiento, texto y citas, listas y enlaces, imágenes y texto alternativo.
- **169 requisitos** distribuidos en los 70 ejercicios.
- Lecciones con objetivos, ejemplo, checklist, práctica, ideas clave, errores comunes, comprobación y `reviewedAgainst`.
- Ejercicios con starter, solución, pistas, tags/concepts y feedback localizado.
- Manifiesto `0.6.0-phase6`; archivos de curso m01–m06 y ejercicios m01–m06.

### Verificado
- **79/79** unitarias; **341/341** harness; validador y auditoría offline correctos.
- 70 soluciones al 100 %, starters con fallo significativo y feedback bilingüe.
- Curso, lección nueva, biblioteca de 70 y filtros comprobados en navegador.
- Sin errores propios de consola.

### Notas
- Cobertura actual: **23/69 lecciones y 70/214 ejercicios**. No se declara el gate de 200+.
- El feedback de los ejercicios nuevos se deriva del catálogo de checks y sus etiquetas; la revisión editorial externa queda para Fase 12.
- La dificultad del núcleo es 1 (principiante).

### Siguiente
- Aprobación explícita de la Fase 7 (módulos 7–14 y referencia).

## [Fase 5] — 2026-11-27 — Motor de ejercicios

### Añadido
- **Catálogo cerrado de 22 checks** con validación estricta de parámetros: metadatos, estructura, atributos, accesibilidad, listas, tablas y balance de etiquetas.
- **Fixtures positivos y negativos** para cada tipo de check en el harness de navegador.
- **Biblioteca filtrable**: búsqueda sin diacríticos y filtros por módulo, dificultad, estado y tipo, con contador y estado vacío.
- **Historial de intentos** de hasta 10 resúmenes por ejercicio y panel de los últimos cinco.
- **Gating de solución**: se desbloquea tras el primer intento o todas las pistas; la confirmación sigue siendo explícita.
- **Feedback completo** por requisito: etiqueta, motivo, explicación y siguiente paso; `nextSteps` prioriza correcciones.
- **Esquema final de ejercicio** con `order`, tipos permitidos, dificultad 1–5, duración, requisitos obligatorios y validación de tags/concepts.

### Corregido
- El registro de intentos ya no se pierde entre recargas.
- El historial no almacena copias del código del alumno.
- La solución no se puede abrir antes de un intento o de agotar las pistas.
- La biblioteca conserva un estado vacío accionable y no deja controles falsos.
- Los checks DOM se validan en navegador; los unitarios puros se mantienen separados.

### Verificado
- **79/79** unitarias; **65/65** harness; validador y auditoría offline correctos.
- QA de filtros, gating, historial, solución, recarga y 360 px.
- Sin errores propios de consola.

### Notas
- Sigue habiendo **1 ejercicio piloto**; el catálogo está listo para el contenido de Fase 6.
- El historial guarda resumen, no código; el borrador actual sigue en IndexedDB.
- El gating es una decisión de producto documentada.

### Siguiente
- Aprobación explícita de la Fase 6 (currículo núcleo).

## [Fase 4] — 2026-11-27 — Simulador/editor avanzado

### Añadido
- **Búsqueda y reemplazo** en el editor con contador, anterior/siguiente, mayúsculas, reemplazar y reemplazar todo.
- **Autocompletado** de etiquetas y atributos con descripciones bilingües, filtrado, flechas, Enter/Tab y `aria-activedescendant`.
- **Formato básico conservador** que respeta `pre`, `textarea`, `script`, `style`, texto e inline.
- **Undo/redo nativo** conservado al reemplazar, formatear, resetear o cargar la solución.
- **Auto-run opcional** con debounce y persistencia.
- **Presets de viewport** (ajustar/768/390) con persistencia.
- **Panel de avisos de parseo**: doctype, lang, title, cierres, obsoletas, IDs duplicados, scripts, handlers y recursos externos.
- **Medidor de tamaño** del borrador (200 KB).
- **Guardas de IME** y cierre de autocompletado durante composición.
- **Matriz de funciones** honesta en Ajustes.
- **Tests:** formato, autocompletado, lint, diseño, split, curso (59 en total).

### Corregido
- El foco y los atajos del editor no interfieren con la composición IME.
- El autocompletado no se abre con el panel de búsqueda abierto.
- El formato no modifica espacios significativos de elementos raw.
- Los controles nuevos caben a 360 px sin scroll horizontal del documento.
- `Ctrl+Shift+F` ya no se confunde con `Ctrl+F`.

### Verificado
- **59/59** unitarias; **19/19** harness; validador y auditoría offline correctos.
- Reemplazo con undo, autocompletado, formato, auto-run, viewports, avisos y matriz de funciones.
- Sin errores propios de consola.

### Notas
- El editor no ejecuta JavaScript del alumno ni evalúa CSS/layout.
- El formato es básico; no es un formateador completo.
- Multifichero llega en la Fase 9.
- Sigue siendo un curso piloto: 4/69 lecciones y 1/214 ejercicios.

### Siguiente
- Aprobación explícita de la Fase 5 (motor de ejercicios).

## [Fase 3] — 2026-11-27 — Motor de curso y experiencia de lección

### Añadido
- **Rutas de curso y módulo:** `#/learn`, `#/learn/:moduleId`, con listas de lecciones/ejercicios y siguiente paso.
- **Navegación global** anterior/siguiente entre lecciones y módulos.
- **Prerrequisitos** enlazados, con estado de completado y aviso no bloqueante.
- **Lecciones relacionadas** con módulo y estado.
- **Progreso de lectura** persistente (`readingProgress`), barra accesible y actualización con throttle.
- **Deep links de sección** `#/lesson/:id?section=:id`, con `onMount` y salto instantáneo.
- **Figuras** con HTML/SVG local en iframe aislado y altura configurable.
- **Query en el router**, propagada a las vistas.
- **Contenido piloto:** 2 módulos y 4 lecciones bilingües (DOM/parseo, estructura semántica, head/metadatos).
- **Dashboard, curso y módulo** recalculados sobre todos los módulos disponibles.
- **Suite ampliada a 40 pruebas** con validación de prerrequisitos, relaciones y figuras.

### Corregido
- Navegación de lección limitada al módulo; ahora recorre el curso completo.
- Enlaces de navegación colapsados y nombres accesibles se mantienen.
- El scroll suave del CSS impedía el salto de deep links en ventanas no visibles; se fuerza un salto instantáneo controlado.
- La vista de módulo no marcaba “Curso” como sección activa.
- Los conteos de “1 lección” se sustituyeron por datos reales del curso piloto.

### Verificado
- **40/40** unitarias; **19/19** harness; validador y auditoría offline correctos.
- 2 módulos / 4 lecciones / 1 ejercicio; navegación, prerrequisitos, relacionadas, deep links, lectura y responsive.
- Sin errores propios de consola.

### Notas
- Sigue siendo un curso piloto: 4/69 lecciones y 1/214 ejercicios. No se declara el gate de 200+.
- El contenido masivo no se adelanta a las Fases 6–8.
- Zoom 200 %, lector de pantalla y Firefox siguen pendientes de la Fase 12.

### Siguiente
- Aprobación explícita de la Fase 4 (mejoras del simulador/editor).

## [Fase 2] — 2026-11-27 — Sistema de diseño y shell responsive

### Añadido
- `DESIGN_SYSTEM.md`: principios, tokens, temas, tipografía, layout, breakpoints, componentes, accesibilidad y guía de extensión.
- Tokens semánticos finales: superficies elevadas/hundidas, acento secundario, `--on-accent`/`--on-danger`, preview, foco, rail, splitter y paleta de editor claro.
- Tema de editor en tres modos (`dark|light|app`) con persistencia `hls.editorTheme` y selector en Ajustes.
- Layout de tres zonas: TOC de lección y rail contextual de ejercicio (requisitos + atajos) a partir de 1240px.
- Paneles editor/preview redimensionables al 25–75 % con separador ARIA, ratón, teclado, doble clic y persistencia `hls.split`.
- Barra de progreso de ruta, `aria-busy`, skeleton de arranque y componente reutilizable de estados.
- Sidebar off-canvas con `inert`, `aria-label` en modo colapsado, foco atrapado, `Esc`, restauración de foco y bloqueo de scroll.
- Más pliegues responsive, `min-width: 0`, truncado seguro y rail oculto cuando no cabe.

### Corregido
- Contraste de texto secundario: `--faint` recalibrado para superar AA (4.5:1) en ambos temas.
- Botón de peligro en tema oscuro: texto `--on-danger` en lugar de blanco fijo.
- Barra de progreso y puntos de ventana de código usan tokens en lugar de hex ad-hoc.
- Enlaces de navegación colapsados conservan nombre accesible y tooltip.
- Enlaces del sidebar cerrado en móvil ya no son enfocables detrás del drawer.

### Verificado
- **37/37** pruebas unitarias (nuevas: diseño/tokens y split); **19/19** harness.
- 360/768/1280/1440 sin scroll horizontal; editor/preview apilados o redimensionables; tres zonas a 1440.
- Splitter por teclado y puntero; editor en tres temas; drawer móvil con `inert`; contraste medido.
- Sin errores propios de consola en recargas limpias.

### Notas
- Sin contenido nuevo: sigue 1 lección y 1 ejercicio.
- Zoom 200 %, lector de pantalla, Firefox y capturas visuales quedan para la Fase 12.
- El rail contextual no aparece por debajo de 1240px por diseño; la tarea y el feedback siguen completos.

### Siguiente
- Aprobación explícita de la Fase 3 (motor de curso y experiencia de lección).

## [Fase 1] — 2026-11-27 — Fundación funcional end-to-end

### Añadido
- **Runtime:** `index.html`, `start.bat` (CRLF), `server/serve.mjs` sin dependencias, `package.json` con scripts (sin paquetes).
- **Shell y vistas:** router hash, dashboard, curso, lección, biblioteca, ejercicio, progreso, ajustes, 404; sidebar colapsable/off-canvas; topbar con guardado, idioma, tema y progreso.
- **Diseño:** tokens claro/oscuro/sistema, componentes, iconos SVG locales, foco visible, contraste AA, reduced motion, responsive 320–1200.
- **i18n:** diccionarios es/en completos, interpolación, selección de contenido, cambio sin pérdida de estado.
- **Contenido:** lección bilingüe `m01-l01` completa y ejercicio `ex-m01-01` con 10 requisitos + 2 recomendaciones, starter, solución, 3 pistas y feedback.
- **Evaluador:** `DOMParser` inerte, checks declarativos, puntuación, feedback localizado, etiquetas de requisitos y recomendaciones.
- **Simulador:** editor con resaltado, numeración, scroll sincronizado, Tab/Shift+Tab, Ctrl+Enter, Ctrl+S, Esc, autosave 750 ms y límite de 200 KB.
- **Preview:** `sandbox=""`, CSP estricta, normalización con DOMParser, eliminación de scripts/base/refresh, sin red ni acceso al padre.
- **Persistencia:** IndexedDB `hls` v2 (`progress`, `drafts`, `activity` con `entryId`, `kv`), migración v1→v2, caché, cola de escritura, restauración de ruta/borrador, reinicio de curso y de ejercicio, tiempo activo.
- **Calidad:** `tools/validate-content.mjs`, `tools/stats.mjs`, `tools/check-offline.mjs`, 5 archivos de pruebas unitarias y harness de navegador con 19 comprobaciones.

### Corregido
- `activity` v1 usaba el id de dominio como clave primaria y bloqueaba eventos repetidos; v2 usa `entryId` y conserva `id`.
- El texto de requisitos superados ya no reutiliza el mensaje de fallo; usa `label`.
- El toolbar móvil conserva etiquetas accesibles en lugar de quedar solo con iconos.
- El overflow horizontal en dashboard móvil se corrigió con `min-width: 0`, wrapping y truncado.
- `start.bat` se guardaba con LF y cmd lo ejecutaba mal; convertido a CRLF.

### Verificado
- 30/30 pruebas unitarias; 19/19 harness; validador y auditoría offline correctos.
- Flujos manuales: idioma, tema, lección, evaluación 50/100, pistas, solución, resets, autosave/restauración, responsive y sandbox.
- `start.bat --no-open` sirvió 200 OK en el puerto de prueba.
- Sin peticiones externas; CSP bloquea `fetch` remoto.

### Notas
- Solo 1 lección y 1 ejercicio; 1/214 ejercicios reales. No se declara el gate de 200+.
- Offline real, cuotas, lector de pantalla y multi-navegador quedan para fases 12–13/10.
- Búsqueda, retos y referencia están deshabilitados con su fase visible.

### Siguiente
- Aprobación explícita de la Fase 2 (sistema de diseño y shell responsive final).

## [Fase 0] — 2026-11-26 — Inspección y definición

### Añadido
- `PROJECT_PLAN.md`: visión, requisitos no negociables, estado, arquitectura resumida, estructura planificada, decisiones, currículo objetivo (20 módulos / 69 lecciones / 214 ejercicios / 26 retos), plan de fases 0–13 con criterios de aceptación, tareas, limitaciones, riesgos y próximos pasos.
- `ARCHITECTURE.md`: topología, CSP, enrutado, modelos de datos JSON, DSL de evaluación (27 checks), simulador y sandbox, persistencia IndexedDB/localStorage, migraciones, i18n, búsqueda, seguridad, accesibilidad, ADR-001…010.
- `CONTENT_GUIDELINES.md`: fuentes normativas, plantillas de lección/ejercicio/reto/referencia, reglas de código y accesibilidad, bilingüismo, proceso y checklist de revisión.
- `TESTING.md`: pirámide de pruebas, comandos previstos, criterios por fase, matriz T-001…T-038, guiones de offline, sandbox, accesibilidad y persistencia.
- `README.md`: descripción, requisitos, arranque previsto, privacidad, estructura, documentación y solución de problemas.
- `CHANGELOG.md`: este archivo.

### Verificado
- Carpeta inicial con únicamente el prompt maestro; sin repositorio git ni código previo.
- Entorno: Windows 10, Node v22.19.0, npm 10.2.5, Python 3.13.7, PowerShell 5.1.

### Notas
- **No hay código de aplicación.** Correcto para la Fase 0; no se declara ninguna funcionalidad implementada.
- Las decisiones ADR-001…010 están propuestas, pendientes de aprobación.
- El soporte offline no se declara verificado.
- Conteos de contenido son objetivos de producción, no contenido existente.

### Siguiente
- Aprobación explícita del usuario para iniciar la Fase 1 (fundación funcional end-to-end).
