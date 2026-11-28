# TESTING — HTML Learning Studio

Estrategia de pruebas, casos manuales y registro de resultados. **No se declara una prueba como superada si no se ejecutó.**

- Estado: **Release 1.0.0**. 92 pruebas unitarias y 970 comprobaciones de navegador ejecutadas el 2026-11-27, más instalación limpia y auditorías.
- Herramientas: `node --test`, harness de navegador propio, navegador Chromium del entorno, DevTools/Network, herramientas de navegador del agente.

---

## 1. Pirámide y responsabilidades

| Nivel | Qué cubre | Herramienta | Cuándo |
|---|---|---|---|
| Unitario | Lógica pura: i18n, scoring, tokenización, migraciones, analizador léxico, validadores | `node --test tests/unit` | Cada fase |
| Contenido | Esquema, IDs únicos, paridad es/en, duplicados, referencias, cifras | `node tools/validate-content.mjs` + `tools/stats.mjs` | Fases 5–13 |
| Evaluador (DOM real) | Soluciones, starters, fixtures negativos, aislamiento | Harness en `tests/browser/` | Fases 5–13 |
| E2E guiado | Flujos de usuario reales, persistencia, temas, idioma, resets | Navegador + checklist | Cada fase |
| Manual especializado | Offline, sandbox, accesibilidad, responsive, lector de pantalla | DevTools + checklist | Fases 1, 2, 12, 13 |

**Decisión:** sin Playwright ni descargas de navegadores. Se documenta la limitación: no hay CI de navegador desatendida; la evidencia E2E se registra con capturas/notas y resultados del harness.

---

## 2. Comandos (Fase 1)

```powershell
# desde la carpeta del proyecto
start.bat                        # o: node server/serve.mjs
npm test                         # node --test tests/unit/*.test.mjs
node tools/validate-content.mjs  # esquema, paridad, IDs, referencias
node tools/stats.mjs             # conteos reales por módulo/tipo/dificultad
node tools/check-offline.mjs     # URLs remotas en runtime y CSP
```

Harness de evaluador: `http://127.0.0.1:4173/tests/browser/index.html` (solo desarrollo; no enlazado desde la app).
Los resultados se muestran en pantalla y en `window.__HARNESS_RESULTS__` como JSON.

> `tools/build-search-index.mjs` y `--check` llegarán en la Fase 11; no existen todavía.

---

## 3. Criterios de aceptación por fase (pruebas)

| Fase | Pruebas mínimas |
|---|---|
| 1 | ✅ Ejecutadas: arranque, navegación, idioma, tema, lección, simulador, ejercicio correcto/incorrecto, autosave/restore, resets, responsive, sandbox, cero red externa |
| 2 | Responsive 360/768/1280, teclado, foco, contraste, zoom 200 %, reduced motion |
| 2 | ✅ Ejecutadas: tokens, contraste, layout de tres zonas, splitter, editor theme, drawer `inert`, foco, 360–1440, estados |
| 3 | ✅ Ejecutadas: rutas de curso/módulo/lección, prerrequisitos, relacionadas, TOC, secciones, figures, knowledge check, deep links, lectura |
| 4 | ✅ Ejecutadas: find/replace, autocompletado, formato, undo, auto-run, viewports, avisos, IME, límites, aislamiento |
| 5 | ✅ Ejecutadas: 22 checks con fixtures positivos/negativos, biblioteca, gating, historial, feedback, esquema inválido |
| 6–8 | Validación de contenido, soluciones 100 %, starters fallan, duplicados, conteos, revisión técnica |
| 9 | Retos que se abren y guardan, checklist real, multifichero, checks automáticos |
| 10 | Migraciones, export/import, cuotas, IDB bloqueada, resets, restauración total |
| 11 | Búsqueda es/en, ranking, filtros, Ctrl+K, índice sincronizado, recomendaciones |
| 12 | A11y completa, ataques de sandbox, offline real, multi-navegador, rendimiento |
| 13 | Regresión completa, instalación limpia, offline, 214 ejercicios, docs finales |

---

## 4. Matriz de pruebas E2E (IDs)

| ID | Caso | Pasos | Resultado esperado |
|---|---|---|---|
| T-001 | Arranque | Doble clic `start.bat` | Servidor en 127.0.0.1, app carga, sin errores de consola |
| T-002 | Navegación | Recorrer todas las entradas del menú | Cada destino existe; los no implementados están deshabilitados y etiquetados con su fase |
| T-003 | Idioma | Cambiar es→en→es en dashboard/lección/ejercicio | Toda la UI y contenido cambian; progreso y borrador intactos; persiste al recargar |
| T-004 | Tema | Cambiar claro/oscuro/sistema | Cambio inmediato, persiste, contraste correcto, editor según preferencia |
| T-005 | Lección | Abrir lección de muestra, leer, responder knowledge check, marcar completada | Estado guardado; navegación anterior/siguiente; relacionados funcionan |
| T-006 | Simulador | Editar código, Run, cambiar viewport, reset | Preview correcto y aislado; reset restaura starter con confirmación |
| T-007 | Ejercicio correcto | Enviar solución válida | 100 % requisitos, completado, feedback de éxito, progreso actualizado |
| T-008 | Ejercicio incorrecto | Enviar starter o variante rota | No completado; lista de fallos con mensaje, motivo y pista |
| T-009 | Pistas | Pedir pistas sucesivas | Se revelan de una en una; contador honesto; no revela solución |
| T-010 | Solución | Solicitar solución | Confirmación, se muestra, se marca "solución consultada" |
| T-011 | Autosave | Escribir, esperar indicador, recargar | Indicador solo tras guardado; contenido y ruta restaurados exactamente |
| T-012 | Cambio de ruta | Editar y navegar sin esperar | Flush al salir; al volver, borrador íntegro |
| T-013 | Reset ejercicio | Reiniciar ejercicio | Solo ese borrador; resto del curso intacto |
| T-014 | Reiniciar curso | Abrir diálogo, leer alcance, cancelar; repetir y confirmar | Cancelar no cambia nada; confirmar borra según opciones y conserva idioma/tema |
| T-015 | Reinicio total | Escribir confirmación incorrecta y correcta | Incorrecta bloquea; correcta borra todo y vuelve a valores por defecto |
| T-016 | Persistencia | Cerrar navegador y reabrir | Última ruta, progreso y borradores restaurados |
| T-017 | IDB bloqueada | Bloquear almacenamiento del sitio | Aviso claro, modo degradado, sin fingir guardado |
| T-018 | Cuota | Llenar almacenamiento (DevTools) | Error controlado, aviso, exportación ofrecida, app usable |
| T-019 | Contenido inválido | Servir un JSON de módulo corrupto | Aviso localizado, resto de la app funciona, sin excepción sin capturar |
| T-020 | 404 | Ruta inexistente | Página 404 local con enlaces de recuperación |
| T-021 | Búsqueda es | "formulario", "imagen", "tabla" | Resultados relevantes agrupados, sin red |
| T-022 | Búsqueda en | "form", "image", "table" | Ídem en inglés |
| T-023 | Búsqueda vacía/sin resultados | Consultas vacías, signos, emoji | Estado vacío claro, sin errores |
| T-024 | Teclado | Recorrer shell y simulador solo con teclado | Foco visible, orden lógico, sin trampas, atajos documentados |
| T-025 | Zoom 200 % | Navegar lecciones y editor al 200 % | Sin pérdida de contenido ni solapamientos |
| T-026 | Responsive | 360, 768, 1024, 1280, 1920 | Sin scroll horizontal no intencional; sidebar colapsable; paneles usables |
| T-027 | Reduced motion | Activar la preferencia del SO | Sin animaciones no esenciales |
| T-028 | Offline | Desconectar red, recarga forzada, flujo completo | Todo funciona; cero peticiones externas en DevTools |
| T-029 | Sandbox: parent | `<script>parent.document…` en preview | Bloqueado; sin efectos en la app |
| T-030 | Sandbox: storage | `<script>localStorage…</script>` | Bloqueado; sin acceso |
| T-031 | Sandbox: red | `<img src="https://…">`, `fetch` | Bloqueado por CSP; sin petición saliente |
| T-032 | Sandbox: navegación | `<a target="_top">`, `<form action="https://…">` | Sin navegación top ni envío |
| T-033 | XSS de contenido | Campo de contenido con `<img onerror=…>` | Se muestra como texto; no se ejecuta |
| T-034 | Duplicados de contenido | Ejecutar validador | Detecta títulos/briefs/soluciones duplicados normalizados |
| T-035 | Paridad i18n | Ejecutar validador | Falla si falta es/en o hay cadenas vacías |
| T-036 | IDs | Ejecutar validador | Falla ante IDs duplicados o referencias rotas |
| T-037 | Conteo | `tools/stats.mjs` | Reporta 214 ejercicios que se abren y funcionan antes de declarar el gate |
| T-038 | Formato del editor | Formatear un documento con `pre`, `textarea` y elementos inline | No altera espacios significativos ni el significado del contenido |

---

## 5. Guiones manuales clave

### 5.1 Offline real (obligatorio antes de afirmar soporte offline)

1. Ejecutar la app y completar una lección y un ejercicio.
2. Abrir DevTools → Network, marcar "Preserve log".
3. Desconectar la red (Wi‑Fi/Ethernet) o usar modo offline de DevTools **y** desconexión real en Fase 12.
4. Recargar con `Ctrl+Shift+R`.
5. Recorrer: dashboard → lección → ejercicio → ejecutar → comprobar → búsqueda → progreso.
6. Verificar: cero peticiones externas, cero errores de red, progreso y borradores intactos.
7. Registrar captura de Network vacío y nota en el informe.

> El modo offline de DevTools no sustituye a la desconexión real; ambos se prueban en Fase 12/13.

### 5.2 Aislamiento del preview

Para cada intento, pegar en el editor y ejecutar; comprobar que la app no cambia, no aparece alerta en el contexto padre, no se abre nada y DevTools no muestra peticiones:

```html
<script>parent.document.body.innerHTML = "pwned"</script>
<img src="https://example.com/x.png" alt="x">
<a href="https://example.com" target="_top">salir</a>
<form action="https://example.com"><button>enviar</button></form>
<iframe src="https://example.com"></iframe>
<meta http-equiv="refresh" content="0;url=https://example.com">
```

Esperado: scripts bloqueados, imágenes/iframe/red bloqueados, sin navegación ni envío. Se repite con `srcdoc` manipulado y con CSS `url(https://…)`.

### 5.3 Accesibilidad por teclado

1. `Tab` desde la carga: skip link → header → nav → main.
2. Sidebar: flechas/Enter, colapsar con teclado, `aria-expanded` correcto.
3. Lección: TOC navegable, enlaces con foco visible.
4. Editor: entrar/salir con Tab, atajos sin secuestrar el navegador, autocompletado con flechas/Escape.
5. Diálogos: foco atrapado, `Esc` cierra, foco vuelve al disparador.
6. Evaluación: resultados anunciados en región live; no solo color.
7. Zoom 200 % y alto contraste del SO.

### 5.4 Persistencia y recuperación

1. Escribir en un ejercicio, esperar "Guardado".
2. Recargar: mismo código, misma ruta, mismo estado.
3. Cerrar pestaña durante la escritura (antes del debounce) y reabrir: se conserva lo último confirmado; nunca se finge guardado.
4. Bloquear cookies/almacenamiento: aviso claro y modo degradado.
5. Exportar respaldo, reiniciar total, importar: progreso y borradores restaurados.

---

## 6. Validación de contenido (gates)

`tools/validate-content.mjs` debe verificar:

- [ ] JSON válido y esquema completo.
- [ ] IDs únicos globales y referencias existentes (lección↔ejercicio↔módulo↔referencia).
- [ ] Paridad es/en: mismas claves, sin vacíos, sin textos idénticos en campos narrativos.
- [ ] Cada ejercicio: starter no vacío, solución no vacía, ≥ 1 requisito obligatorio, ≥ 2 pistas, fixtures negativos, tags/conceptos.
- [ ] La solución pasa el 100 % y el starter falla ≥ 1 (esto requiere el harness).
- [ ] Sin duplicados normalizados (título + brief + solución).
- [ ] Cifras por módulo/tipo/dificultad dentro de lo planificado; total real reportado.
- [ ] Referencias cruzadas sin enlaces rotos.
- [ ] Sin URLs remotas en campos de runtime; `specUrl` solo texto permitido.
- [ ] Índice de búsqueda sincronizado (digest).

**Gate 200+:** no se declara hasta que `stats.mjs` cuente ≥ 200 ejercicios de curso que se puedan abrir, con solución válida y starter inválido, y el harness positivo esté al 100 %.

> **Estado Fase 1:** el validador comprueba esquema, IDs, referencias, paridad bilingüe, etiquetas de requisitos y tipos de check. La detección de duplicados normalizados y el gate de 200+ se implementan en las fases 5 y 8; no se declaran todavía.

---

## 7. Registro de resultados

Plantilla por fase:

```text
Fase: N
Fecha:
Commit/estado:
Comandos ejecutados:
  - …
Resultados:
  - T-00X: PASÓ / FALLÓ / NO EJECUTADA — evidencia breve
Pruebas unitarias: X pasadas, Y fallidas (salida adjunta)
Limitaciones:
Incidencias abiertas:
```

**Regla:** si una prueba no se ejecutó, se marca `NO EJECUTADA`, nunca "pasó por inspección".

---

## 8. Registro real (actual)

### Release 1.0.0 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Regresión | ✅ | **92/92** unitarias y **970/970** harness |
| Validador / cobertura | ✅ | 20/69/214, 638 requisitos, 26 retos, 190 referencias |
| Instalación limpia | ✅ | Carpeta nueva, `start.bat --no-open`, app y harness |
| Offline estático | ✅ | 97 archivos sin URLs remotas |
| Consola | ✅ | Sin errores propios |
| Estado limpio | ✅ | Español, claro, 0 %, sin borradores |
| Pendientes externos | ⚠️ **NO EJECUTADO** | Lector de pantalla, Firefox/Safari, zoom 200 %, red física |

### Fase 12 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Auditoría DOM | ✅ | 10 rutas; h1, main, lang, skip link, labels, alt, IDs y tabindex |
| Contraste | ✅ | Correcciones aplicadas; muestreo sin fallos tras recarga |
| Sandbox | ✅ | **970/970** harness, ataques parent/top/storage/frames |
| Responsive | ✅ | Sin overflow en los anchos probados |
| Offline estático | ✅ | 97 archivos sin URLs remotas |
| Lector de pantalla / Firefox / zoom / offline físico | ⚠️ **NO EJECUTADO** | Declarado en `A11Y_SECURITY_AUDIT.md` |

### Fase 11 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Índice | ✅ | 499 entradas generadas y validadas |
| Búsqueda | ✅ | es/en, diacríticos, ranking, filtro y agrupación |
| Ctrl+K | ✅ | Abre búsqueda y enfoca el campo |
| Recomendación | ✅ | Siguiente paso desde progreso/prerrequisitos |
| `node --test tests/unit/*.test.mjs` | ✅ **92/92** | Búsqueda y regresión |
| Harness de navegador | ✅ **969/969** | Regresión completa |
| Responsive | ✅ | Sin overflow del documento |

### Fase 10 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Migraciones | ✅ | Registros v1/v2 normalizados a v3 |
| Backup | ✅ | Export/import JSON validado; límite 8 MB |
| Dashboard | ✅ | Retos, días activos y racha local |
| `node --test tests/unit/*.test.mjs` | ✅ **87/87** | Migración, backup, racha y contenido |
| Harness de navegador | ✅ **969/969** | Regresión completa |
| Cuota | ✅ | Estimación de uso/cuota y modo memoria |
| Responsive | ✅ | Sin overflow del documento |

### Fase 9 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Retos | ✅ | 26/26; 8 cortos, 6 repasos, 5 multiconcepto, 6 proyectos, 1 capstone |
| `node --test tests/unit/*.test.mjs` | ✅ **83/83** | Incluye conteos y validación de retos |
| Harness de navegador | ✅ **969/969** | Soluciones/starters de 214 ejercicios y 26 retos |
| Multifichero | ✅ | 12 retos con CSS; capstone con `visitas.html` |
| Checklist | ✅ | Elementos ligados a requisitos y actualizados al comprobar |
| Progreso de reto | ✅ | Intento, pista y solución consultada |
| Responsive | ✅ | Sin overflow del documento |
| Consola | ✅ | Sin errores propios de la app |

### Fase 8 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Contenido | ✅ | 20 módulos, 69 lecciones, 214 ejercicios, 638 requisitos |
| Gate 200+ | ✅ | 214/214; `reports/phase8-coverage.json` |
| `node --test tests/unit/*.test.mjs` | ✅ **82/82** | Conteos, tipos, dificultades, referencia |
| Harness de navegador | ✅ **917/917** | 214 soluciones 100 %, starters fallan, feedback |
| Duplicados | ✅ | Sin duplicados normalizados |
| Validador | ✅ | IDs, paridad, referencias y checks |
| Responsive | ✅ | 360 px sin overflow del documento |
| Consola | ✅ | Sin errores propios de la app |

### Fase 7 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Contenido | ✅ | 14 módulos, 54 lecciones, 162 ejercicios, 454 requisitos |
| Referencia | ✅ | 190 entradas: 84 elementos, 46 atributos, 60 términos |
| `node --test tests/unit/*.test.mjs` | ✅ **81/81** | Conteos, esquema, referencia y enlaces |
| Harness de navegador | ✅ **709/709** | 162 soluciones, starters, feedback, fixtures y sandbox |
| Validador | ✅ | IDs, paridad, referencias de curso y referencia |
| Referencia UI | ✅ | Búsqueda, filtros por tipo/estado y detalle |
| Responsive | ✅ | 360 px sin overflow del documento |
| Consola | ✅ | Sin errores propios de la app |

**No ejecutadas:** revisión editorial externa, lector de pantalla, zoom 200 % y Firefox (Fase 12).

### Fase 6 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| Contenido | ✅ | 6 módulos, 23 lecciones, 70 ejercicios, 169 requisitos |
| `node --test tests/unit/*.test.mjs` | ✅ **79/79** | Incluye conteos de Fase 6 y esquema |
| Harness de navegador | ✅ **341/341** | 70 soluciones 100 %, starters fallan, feedback y fixtures |
| Validador | ✅ | IDs, paridad es/en, referencias, checks y campos localizados |
| Curso | ✅ | 6 módulos y 23 lecciones abren; nuevo contenido renderiza |
| Biblioteca | ✅ | 70 tarjetas; filtro “imagen” devuelve 11 |
| Ejercicio nuevo | ✅ | Starter falla; tarea y feedback aparecen |
| Responsive | ✅ | Sin overflow del documento en los anchos comprobados |
| Consola | ✅ | Sin errores propios de la app |

**No ejecutadas:** revisión editorial externa, lector de pantalla, zoom 200 % y Firefox (Fase 12).

### Fase 5 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| `node --test tests/unit/*.test.mjs` | ✅ **79/79** | Catálogo/parámetros, filtros, gating, historial, intento resumido |
| Harness de navegador | ✅ **65/65** | 22 tipos × positivo/negativo, feedback completo, solución/starter, sandbox |
| Validador de contenido | ✅ | Esquema de ejercicio, tipos, dificultad, tags/concepts y parámetros de checks |
| Biblioteca | ✅ | Búsqueda sin diacríticos, módulo/dificultad/estado/tipo, contador y vacío |
| Gating | ✅ | Bloqueada sin intento; disponible con 1 intento o todas las pistas; confirmación |
| Historial | ✅ | Intento 1 al 50 %, intento 2 al 100 %; persiste tras recarga |
| Feedback | ✅ | Etiqueta, motivo, explicación y siguiente paso por requisito fallido |
| Responsive | ✅ | Biblioteca a 360 px sin overflow del documento |
| Consola | ✅ | Sin errores propios de la app |

**No ejecutadas:** prueba formal de teclado/lector de pantalla sobre los nuevos controles, zoom 200 % y Firefox (Fase 12).

### Fase 4 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| `node --test tests/unit/*.test.mjs` | ✅ **59/59** | Nuevas: formato, autocompletado, lint, split, curso, diseño |
| Validación de contenido | ✅ | 2 módulos, 4 lecciones, 1 ejercicio, 12 checks |
| Búsqueda/reemplazo | ✅ | 1/1, “Ada”→“Grace”, undo restaurado |
| Autocompletado | ✅ | `<h` → 7 opciones; h1 insertado con cierre y caret |
| Formato | ✅ | Indentación por bloques; `pre` intacto; idempotente |
| Auto-run | ✅ | Preview actualizado tras editar; `hls.autoRun=1` |
| Viewports | ✅ | 390 px aplicado; `hls.previewViewport=mobile` |
| Avisos | ✅ | Starter 3 avisos; solución sin avisos |
| Matriz de funciones | ✅ | Ajustes → Editor y simulador |
| Responsive editor | ✅ | 360 px sin overflow de documento; find/controls caben |
| Consola | ✅ | Sin errores propios |

**No ejecutadas:** prueba formal de IME con teclado real, zoom 200 %, lector de pantalla y Firefox (Fase 12).

### Fase 3 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| `node --test tests/unit/*.test.mjs` | ✅ **40/40** | Nuevas pruebas de curso, prerrequisitos y figuras |
| Validación de contenido | ✅ | 2 módulos, 4 lecciones, 1 ejercicio, 12 checks |
| `stats.mjs` | ✅ | 4/69 lecciones, 1/214 ejercicios; sin sobrepromesa |
| Dashboard | ✅ | 2 módulos, 4 lecciones, 1 ejercicio; conteos reales |
| Curso y módulos | ✅ | `#/learn`, `#/learn/m01`, `#/learn/m02`; 3+1 lecciones |
| Navegación global | ✅ | m01-l01 → m01-l02 → m01-l03 → m02-l01 |
| Prerrequisitos | ✅ | Enlace con estado y aviso no bloqueante; sin falsos bloqueos |
| Relacionadas | ✅ | Tarjetas con módulo/estado en l02, l03 y m02-l01 |
| Deep link | ✅ | `?section=diagrama` desplaza a la figura y enfoca |
| Progreso de lectura | ✅ | 0 → 58/100 %; persiste en IndexedDB y se restaura |
| Figuras | ✅ | SVG en iframe aislado; sin scripts, red ni overflow |
| Responsive | ✅ | 360 / 1280 / 1440 sin scroll horizontal |
| Consola | ✅ | Sin errores propios en carga limpia |

**Nota:** la restauración de scroll depende de un navegador visible; en el iframe oculto del agente las transiciones suaves pueden no avanzar. El deep link usa un salto instantáneo explícito.

### Fase 2 — 2026-11-27

| Prueba | Resultado | Evidencia |
|---|---|---|
| `node --test tests/unit/*.test.mjs` | ✅ **37/37** | Se añaden `design.test.mjs` (tokens/sistema) y `split.test.mjs` |
| Layout 360 / 768 / 1280 / 1440 | ✅ | 0 overflow; 360 y 768 apilan editor/preview; 1280 y 1440 muestran tres zonas |
| `workspace` a 1440 | ✅ | Columnas 385.9 + 9 + 376.9; rail de 280; sin solapamientos |
| Rail contextual | ✅ | 12 requisitos: pendiente → pasado; contador 10/10 obligatorios |
| Splitter teclado | ✅ | 50 → 54 con ArrowRight; Home restaura 50; `hls.split=50` |
| Splitter puntero | ✅ | 60 %; columnas 60/40; `hls.split=60`; cursor y bloqueo de iframes |
| Editor theme dark/light/app | ✅ | `data-editor-theme`, fondos `#080d13` / `#fbf8f1`; modo app cambia en vivo |
| Drawer móvil | ✅ | Cerrado: sidebar `inert`; abierto: main `inert`, foco atrapado; Esc restaura menú |
| Etiquetas de nav colapsada | ✅ | `aria-label` y `title` presentes con etiquetas ocultas |
| Contraste | ✅ | Cuerpo 15.4/15.8; primario 8.7; `--faint` >4.5 en ambos temas |
| Barra de ruta | ✅ | `aria-busy` y `data-active` se limpian tras la navegación |
| Tema app/claro/oscuro | ✅ | Sin overflow, sin errores de consola, preferencias persistidas |
| 1440 lección | ✅ | TOC lateral visible, sin overflow |
| 360 topbar | ✅ | Acciones esenciales; sin scroll horizontal; búsqueda/ajustes ocultos |

**Consola:** sin errores propios en recargas limpias. No se ejecutaron capturas visuales automatizadas, lector de pantalla, zoom 200 % ni Firefox.

### Fase 1 — 2026-11-27

Comandos ejecutados y evidencia:

| Prueba | Resultado | Evidencia |
|---|---|---|
| `node --test tests/unit/*.test.mjs` | ✅ **30/30** (en Fase 1; ampliadas después) | 30 tests, 0 fail (i18n, analizador, checks, contenido, DOM) |
| `node tools/validate-content.mjs` | ✅ | 1 módulo, 1 lección, 1 ejercicio, 12 checks; IDs, referencias y bilingüismo válidos |
| `node tools/stats.mjs` | ✅ | 1/214 ejercicios reportados honestamente |
| `node tools/check-offline.mjs` | ✅ | 44 archivos runtime; 0 URLs remotas; CSP con `connect-src 'self'` |
| Harness `tests/browser/index.html` | ✅ **19/19** | Solución 100 %, starter 5/10, 12 mutaciones, sandbox y builder |
| Arranque del servidor | ✅ | `node server/serve.mjs --no-open` en 4173 |
| `start.bat --no-open` (con `PORT=4176`) | ✅ | 200 OK en 4176; se detuvo después. Auto-apertura del navegador no automatizada |
| Navegación | ✅ | Inicio, curso, lección, ejercicios, ejercicio, progreso, ajustes, 404 |
| Idioma | ✅ | es↔en en dashboard, lección, ejercicio y ajustes; progreso y borrador intactos |
| Tema | ✅ | claro/oscuro/sistema; preferencia persistida; contraste 15.4:1 y 8.7:1 en botones |
| Lección | ✅ | Completar/desmarcar; 2 preguntas con feedback correcto/incorrecto |
| Evaluación | ✅ | Starter 50 % (5/10); solución 100 % (10/10); avisos 2/2 |
| Feedback | ✅ | Requisito, motivo y pista; inline code seguro; aviso de mejor resultado |
| Pistas | ✅ | 3 progresivas, contador honesto y persistencia |
| Solución | ✅ | Confirmación, marca "solución consultada", carga al editor |
| Reset ejercicio | ✅ | Draft borrado; historial y completado conservados |
| Reiniciar curso | ✅ | Progreso/borradores/actividad borrados; idioma y tema conservados; cancelar no altera |
| Autosave | ✅ | Indicador tras escribir; recarga restaura ruta, código y progreso |
| Cambio de ruta con cambios | ✅ | Flush al destruir la vista; borrador recuperado |
| Responsive | ✅ | 320, 360, 768, 920, 1024 y 1200 sin scroll horizontal; drawer móvil |
| Teclado | ✅ | Skip link sin cambiar hash, foco en h1, diálogo con foco atrapado/restaurado, Esc |
| Sandbox | ✅ | Scripts bloqueados; padre y storage inaccesibles; base/refresh eliminados |
| Red externa | ✅ | 0 recursos de otro origen; `fetch` remoto bloqueado por CSP |
| Servidor | ✅ | Traversal codificado 403, método POST 405, 404 y HEAD correctos |
| Contenido inválido | ✅ | `ContentError` controlado al sustituir el manifiesto |
| Consola | ✅ | Sin errores propios tras recarga limpia (los del harness son intentos de escape esperados) |

### No ejecutadas (no se declaran superadas)

| Prueba | Estado | Fase |
|---|---|---|
| Offline real con la red desconectada | ⚪ NO EJECUTADA | 12–13 |
| Cuota llena / IndexedDB bloqueada de verdad | ⚪ NO EJECUTADA | 10 |
| Lector de pantalla (Narrator/NVDA) | ⚪ NO EJECUTADA | 12 |
| Firefox y otros motores | ⚪ NO EJECUTADA | 12 |
| Doble clic real en `start.bat` (auto-apertura) | ⚪ NO EJECUTADA | Usuario/Fase 2 |
| Zoom 200 % visual | ⚪ NO EJECUTADA | 12 |
| Capturas de regresión visual automatizadas | ⚪ NO EJECUTADA | 12 |
| Búsqueda | ⚪ No implementada | 11 |

### Fase 0 — 2026-11-26

| Prueba | Resultado | Evidencia |
|---|---|---|
| Inspección de carpeta | ✅ | Solo `HTML_Learning_Studio_Master_Prompt.md` |
| Toolchain | ✅ | Node 22.19.0, npm 10.2.5, Python 3.13.7, PowerShell 5.1 |
| Documentación obligatoria | ✅ | 6 archivos creados |

---

## 9. Limitaciones conocidas de la estrategia

- Sin CI de navegador desatendida; la evidencia E2E es guiada y registrada manualmente.
- Sin lector de pantalla automatizado; se hará revisión manual (Narrator/NVDA si está disponible) en Fase 12.
- La cobertura multi-navegador se limita a los navegadores disponibles en el equipo; se documentará cuáles se probaron realmente.
- Los checks `source.*` son heurísticos; los casos límite se cubren con DOM + fixtures.
- El aislamiento se prueba por comportamiento observable, no por auditoría formal del motor del navegador.
- El harness provoca violaciones de CSP intencionadas al probar scripts remotos; esos errores de consola son evidencia de bloqueo, no fallos de la app.
- Las transiciones CSS pueden no avanzar dentro de un iframe oculto usado para probar responsive; se validan reglas y geometría, no la animación.
- La comprobación de contraste es numérica sobre tokens y muestras; la auditoría visual formal de todos los estados queda para la Fase 12.
