# HTML Learning Studio

Plataforma local para aprender **HTML moderno** (WHATWG HTML Living Standard) con teoría breve, simulador de código y ejercicios evaluados. En español e inglés, con progreso guardado en tu navegador.

> **Estado: Release 1.0.0 — verificación final completada.**  
> La aplicación incluye **20 módulos, 69 lecciones, 214 ejercicios, 26 retos/proyectos, 190 entradas de referencia y 499 entradas de búsqueda**. Consulta [`PROJECT_PLAN.md`](PROJECT_PLAN.md), [`RELEASE_NOTES.md`](RELEASE_NOTES.md) y [`A11Y_SECURITY_AUDIT.md`](A11Y_SECURITY_AUDIT.md).

---

## Qué funciona ahora

- **Currículo completo de 20 módulos, 69 lecciones y 214 ejercicios** bilingües, desde la primera etiqueta hasta accesibilidad, formularios, tablas, metadatos, atributos e interacción.
- **Referencia local de 190 entradas** (84 elementos, 46 atributos, 60 términos) con búsqueda, filtros, estado normativo, detalle y enlaces al curso.
- **26 retos y proyectos**: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone, con checklists, pistas, checks automáticos y simulador multiarchivo.
- **Búsqueda local universal**: índice de 499 entradas, búsqueda es/en sin diacríticos, ranking, filtros por tipo, resultados agrupados y Ctrl+K.
- **Recomendación de siguiente paso** basada en progreso y prerrequisitos.
- **Respaldo local** de progreso, borradores y actividad en JSON; importación validada y límite de 8 MB.
- **Dashboard ampliado** con retos completados, días activos y racha local; estimación de uso/cuota.
- **Progreso de lectura** por lección, persistente y accesible, además del estado de completado.
- **Deep links a secciones** (`#/lesson/m01-l02?section=diagrama`) con foco y scroll directo.
- **Lección completa** con objetivos, ejemplos, demos aisladas, figuras SVG, errores comunes, ideas clave y comprobación de conocimiento.
- **Simulador avanzado**:
  - Numeración, resaltado HTML y Tab/Shift+Tab.
  - Búsqueda y reemplazo (`Ctrl+F` / `Ctrl+H`).
  - Autocompletado de etiquetas y atributos (`Ctrl+Espacio`).
  - Formato básico conservador (`Ctrl+Shift+F`).
  - Undo/redo nativo, guardas de IME y medidor de borrador.
  - Auto-run opcional y presets de viewport (ajustar, 768, 390).
  - Panel de avisos de parseo no bloqueantes.
- **Motor de ejercicios**:
  - **22 tipos de check** declarativos con validación de parámetros y fixtures positivos/negativos.
  - Feedback por requisito: qué falta, por qué importa y qué hacer después.
  - Hasta 10 intentos resumidos por ejercicio e historial visible de los últimos cinco.
  - Biblioteca filtrable por texto sin diacríticos, módulo, dificultad, estado y tipo.
  - Solución con gating: primer intento o todas las pistas, más confirmación explícita.
- **Panel de avisos**: doctype, `lang`, `title`, etiquetas sin cerrar/obsoletas, IDs duplicados, scripts, handlers inline y recursos externos.
- **Preview aislado** con `sandbox=""`, scripts/red/padre bloqueados.
- **Paneles redimensionables** con ratón, teclado y doble clic; el tamaño se recuerda. En pantallas anchas aparece un rail contextual con requisitos y atajos.
- **Tema del editor** oscuro por defecto, claro o siguiendo el tema de la app.
- **Matriz de funciones** del editor y el simulador visible en Ajustes, sin prometer paridad con VS Code.
- **Sistema de diseño** con tokens, componentes reutilizables, tres zonas, sidebar accesible y estados de carga/error/empty; documentado en [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).
- **Ejercicio evaluado** «Tu primera página: una mini biografía», con 10 requisitos obligatorios, 2 recomendaciones, 3 pistas y solución de referencia.- **Evaluación estructural** con DOM inerte (no comparación de cadenas) y feedback bilingüe por requisito.
- **Progreso local** en IndexedDB: lecciones, intentos, puntuaciones, pistas, solución consultada, tiempo activo y borradores.
- **Autosave** con indicador honesto y restauración de la última ruta y del código al recargar.
- **Español e inglés** completos para la UI y la muestra; cambio sin perder progreso ni borradores.
- **Tema claro/oscuro/sistema**, contraste AA, foco visible y movimiento reducido.
- **Reinicio de curso** con resumen, confirmación y opción de borrar borradores; reinicio de ejercicio independiente.
- **Preview seguro**: `sandbox=""`, sin scripts, red, formularios ni acceso a la app.
- **Páginas**: inicio, curso, ejercicios, progreso, ajustes y 404. Retos y referencia aparecen deshabilitados con su fase.
- **Editor tema**: se elige en Ajustes → Apariencia; el documento del alumno en el preview siempre se renderiza como navegador.

Aún **no** existen el currículo completo, los 200+ ejercicios, los retos, la referencia, la búsqueda ni el formato/autocompletado avanzado del editor. Están planificados y no se anuncian como terminados.

---

## Requisitos

| Componente | Requisito |
|---|---|
| Sistema | Windows 10/11 (objetivo principal); cualquier SO con Node 20+ debería funcionar |
| Runtime local | **Node.js 20+** (recomendado) o **Python 3.10+** como alternativa |
| Navegador | Chromium/Edge/Chrome reciente o Firefox |
| Internet | Solo para obtener la carpeta. La app no lo necesita |

Comprobado en el equipo de desarrollo: Windows 10, Node v22.19.0, Python 3.13.7.

> No se requiere `npm install`: no hay dependencias de runtime.

---

## Arranque

1. Abre la carpeta `HTML_Learning_Studio`.
2. Haz doble clic en **`HTML Learning Studio.exe`** (recomendado) o en **`start.bat`**.
3. El lanzador inicia el servidor en `http://127.0.0.1:4173` (o el siguiente puerto libre) y abre tu navegador.

El ejecutable es un lanzador nativo de Windows que arranca `node server\serve.mjs` desde la raíz del proyecto. Requiere Node.js 20+ en `PATH`; al cerrar la ventana de consola se detiene el servidor.

**Manual con Node:**

```powershell
cd "$env:USERPROFILE\Desktop\HTML_Learning_Studio"
node server/serve.mjs
```

**Alternativa con Python (sin Node):**

```powershell
cd "$env:USERPROFILE\Desktop\HTML_Learning_Studio"
python -m http.server 4173 --bind 127.0.0.1
```

Después abre `http://127.0.0.1:4173`.

> No abras `index.html` con doble clic (`file://`): los módulos ES, la carga de contenido y el almacenamiento fiable requieren un origen HTTP local.

---

## Uso

- **Inicio:** progreso real, siguiente paso y actividad reciente.
- **Curso:** módulo de muestra con lección y ejercicio.
- **Ejercicios:** abre el simulador del ejercicio.
- **Editor:** escribe HTML; `Ejecutar` actualiza la vista previa; `Comprobar` evalúa; `Restaurar` vuelve al código inicial.
- **Pistas y solución:** progresivas y bajo confirmación; el progreso registra su uso.
- **Progreso:** métricas, intentos, tiempo y actividad local.
- **Ajustes:** idioma, tema, estado del almacenamiento y reinicio de curso.

Atajos actuales: `Ctrl+Enter` ejecutar, `Ctrl+S` guardar borrador, `Tab`/`Shift+Tab` indentar, `Esc` salir del editor. La búsqueda global llegará en la Fase 11.

---

## Privacidad y datos

- Todo el progreso se guarda **en tu navegador** (IndexedDB `hls`; preferencias en localStorage).
- No hay cuentas, servidores remotos, telemetría ni analítica.
- El servidor local solo sirve archivos del proyecto, escucha en `127.0.0.1` y no permite salir de la carpeta.
- La aplicación no realiza peticiones a otros orígenes; su CSP limita `connect-src` al origen local.
- Puedes borrar el progreso desde Ajustes → Reiniciar curso.

---

## Estructura del proyecto

```text
HTML_Learning_Studio/
├── index.html                  # Shell de la aplicación
├── HTML Learning Studio.exe   # Lanzador Windows (requiere Node 20+)
├── start.bat                   # Lanzador alternativo
├── package.json                # Scripts de desarrollo (sin dependencias)
├── server/serve.mjs            # Servidor estático local (loopback)
├── app/
│   ├── main.js                 # Arranque
│   ├── router.js               # Router hash
│   ├── core/                   # DOM, estado de guardado, storage, tracker
│   ├── i18n/                   # Diccionarios es/en y motor i18n
│   ├── theme/                  # Tema claro/oscuro/sistema
│   ├── persistence/            # IndexedDB, progreso, autosave
│   ├── content/                # Carga y validación del contenido
│   ├── evaluator/              # Analizador, checks y evaluación
│   ├── simulator/              # Editor, resaltado, preview y sandbox
│   ├── components/             # Shell, diálogos, código, demo
│   └── views/                  # Dashboard, curso, lección, ejercicio, etc.
├── content/
│   ├── manifest.json
│   ├── course/m01–m20.json     # 69 lecciones
│   ├── exercises/              # 214 ejercicios en 20 archivos
│   ├── challenges/core.json    # 26 retos y proyectos
│   ├── reference/core.json     # 190 entradas locales
│   └── search-index.json       # 499 entradas indexadas
├── assets/css/                 # Tokens, base, layout, componentes, vistas, editor
├── assets/icons/               # Sprite SVG y favicon
├── tools/                      # Validador, estadísticas, auditoría offline
├── tests/
│   ├── unit/                   # 92 pruebas con node --test
│   └── browser/                # Harness real del evaluador y sandbox
├── PROJECT_PLAN.md             # Memoria autoritativa
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md            # Tokens, componentes, layout y accesibilidad
├── CONTENT_GUIDELINES.md
├── A11Y_SECURITY_AUDIT.md
├── RELEASE_NOTES.md
├── TESTING.md
└── CHANGELOG.md
```

---

## Pruebas

```powershell
npm test                          # 92 pruebas unitarias
node tools/validate-content.mjs   # esquema, IDs, referencias, bilingüismo
node tools/stats.mjs              # conteos reales (69/69 lecciones, 214/214 ejercicios)
npm run coverage                  # informe de cobertura Fase 8
node tools/check-offline.mjs      # URLs remotas y CSP
```

Harness del evaluador: abre `http://127.0.0.1:4173/tests/browser/index.html`.
En el release 1.0.0: **92/92 unitarias, 970/970 harness, validación y auditoría offline correctas**, además de instalación limpia, auditoría DOM/contraste/sandbox y responsive. Detalle en [`TESTING.md`](TESTING.md) y [`A11Y_SECURITY_AUDIT.md`](A11Y_SECURITY_AUDIT.md).

---

## Offline

El runtime no contiene URLs remotas, CDN, fuentes externas ni analítica, y la CSP solo permite conexiones al origen local. La auditoría automática lo verifica. **La prueba con la red físicamente desconectada queda pendiente para las fases 12–13**; hasta entonces no se declara el soporte offline como verificado definitivamente.

---

## Limitaciones actuales

- Cobertura: **69/69 lecciones, 214/214 ejercicios y 26/26 retos**.
- El catálogo de checks cubre estructura y accesibilidad HTML; no evalúa CSS ni JavaScript.
- El editor no ejecuta JavaScript del alumno ni evalúa CSS/layout; el preview es HTML aislado.
- El formato es básico y conservador; no es un formateador completo.
- Multifichero llega en la Fase 9.
- Búsqueda global, retos y referencia deshabilitados con su fase indicada.
- Verificación multi-navegador, lector de pantalla, zoom 200 % y cuotas de almacenamiento pendientes (Fases 10 y 12).
- El rail contextual del ejercicio aparece solo a partir de 1240px; en pantallas menores la tarea y el feedback siguen completos.
- `HTML Learning Studio.exe --no-open` está verificado (servidor 200 OK); falta la confirmación de doble clic y auto-apertura del navegador por parte del usuario. `start.bat --no-open` también funciona.
- El preview no carga imágenes remotas por seguridad; los ejercicios futuros usarán SVG inline o `data:`.

---

## Documentación

| Archivo | Contenido |
|---|---|
| [`PROJECT_PLAN.md`](PROJECT_PLAN.md) | Estado, fases, decisiones, pruebas, próximos pasos |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Módulos, datos, evaluador, sandbox, persistencia, i18n |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | Tokens, componentes, layout, temas y accesibilidad |
| [`CONTENT_GUIDELINES.md`](CONTENT_GUIDELINES.md) | Precisión técnica, plantillas, bilingüismo, revisión |
| [`TESTING.md`](TESTING.md) | Matriz de pruebas y resultados reales |
| [`CHANGELOG.md`](CHANGELOG.md) | Cambios por fase |

---

## Terceros y licencia

- Código, estilos, iconos y contenido originales del proyecto.
- Sin dependencias de runtime, sin fuentes remotas y sin assets de terceros.
- Los enlaces a WHATWG/MDN son referencias de autoría, no recursos que la app descargue.
