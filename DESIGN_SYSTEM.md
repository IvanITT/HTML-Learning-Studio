# DESIGN_SYSTEM — HTML Learning Studio

Sistema visual y de interacción de la Fase 2. La implementación vive en `assets/css/` y `app/components/`; este documento explica las reglas para no introducir estilos ad-hoc.

---

## 1. Principios

1. **Contenido primero.** La interfaz enmarca la lección y el código; no compite con ellos.
2. **Dos materiales.** Papel cálido para la aplicación y una superficie oscura de editor para el código.
3. **Jerarquía clara.** Display compacto, texto legible, metadatos discretos, una sola acción primaria por zona.
4. **Tokens antes que valores.** Colores, espacio, radios, sombras y foco salen de `tokens.css`.
5. **Honestidad visual.** Un control deshabilitado parece deshabilitado y explica su fase; un estado de guardado solo aparece tras confirmarse.
6. **Accesible por defecto.** Teclado, foco visible, contraste AA, movimiento reducido y estados que no dependen solo del color.

---

## 2. Tokens

### 2.1 Color semántico

| Token | Uso |
|---|---|
| `--bg`, `--bg-deep` | Fondo de la aplicación |
| `--surface`, `--surface-2`, `--surface-3` | Tarjetas, paneles, controles |
| `--surface-raised`, `--surface-sunken` | Elevación sutil / pozos |
| `--ink`, `--ink-2`, `--muted`, `--faint` | Jerarquía de texto |
| `--line`, `--line-strong` | Bordes estructurales y divisores |
| `--accent`, `--accent-hover`, `--accent-soft`, `--accent-line` | Acción y selección |
| `--accent-2`, `--accent-2-soft` | Progreso y énfasis secundario |
| `--success`, `--danger`, `--warning`, `--info` (+ `*-soft`, `*-line`) | Estados |
| `--on-accent`, `--on-danger` | Texto sobre fondos de acción |
| `--ring` | Anillo de foco |
| `--preview-*` | Chrome del iframe del alumno (siempre blanco de navegador) |
| `--dot-*` | Puntos decorativos de las ventanas de código |

El tema oscuro redefine los mismos tokens en `[data-theme="dark"]`. No se usan colores de estado fuera de su par `color/soft/line`.

### 2.2 Tipografía

- UI: `--font-ui` (Segoe UI Variable / system-ui).
- Display: `--font-display`, con tracking negativo en titulares.
- Lectura de lección: `--font-read` (Georgia/Cambria) para prosa larga.
- Código: `--font-mono` (Cascadia/Consolas).
- Escala: `--text-xs` … `--text-3xl`. Sin fuentes remotas.
- Máximo recomendado de prosa: 66ch. Títulos con `text-wrap: balance`.

### 2.3 Espacio, radios y sombras

- Base 4px: `--s-1` … `--s-10`.
- Radios: `--r-xs`, `--r-sm`, `--r-md`, `--r-lg`, `--r-xl`, `--r-full`.
- Sombras: `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`; nunca sombras decorativas sin jerarquía.
- Anillos: `--focus-width` + `--focus-offset`; el foco visible es global y no se elimina.

### 2.4 Editor

Dos modos sobre el mismo componente:

- `data-editor-theme="dark"` (por defecto): superficie casi negra, tokens de sintaxis claros.
- `data-editor-theme="light"`: papel técnico claro.
- `data-editor-theme="app"`: sigue el tema de la aplicación mediante selectores `[data-theme]`.

La preferencia se guarda en `hls.editorTheme` (`dark|light|app`). El documento del alumno en el preview *no* cambia: siempre se renderiza como un navegador blanco.

---

## 3. Temas

- Preferencia: `system` inicial; el selector permite `system`, `light` y `dark`.
- `document.documentElement.dataset.theme` refleja el tema resuelto y `color-scheme` se actualiza.
- Contraste comprobado en Fase 2: cuerpo 15.4:1 (claro) / 15.8:1 (oscuro); botón primario 8.7:1; muted > 5:1.
- `prefers-contrast: more` refuerza líneas y texto secundario.
- `prefers-reduced-motion: reduce` elimina transiciones, shimmer y scroll suave.
- `forced-colors` desactiva el resaltado del editor y deja el textarea nativo visible.

---

## 4. Layout

### 4.1 Zonas

```text
┌──────────────────────────────────────────────────────────┐
│ Topbar: marca · contexto · guardado · idioma · tema       │
├──────────────┬───────────────────────────────┬───────────┤
│ Sidebar      │ Espacio central                │ Contexto  │
│ navegación   │ lección / simulador / datos    │ TOC/rail  │
└──────────────┴───────────────────────────────┴───────────┘
```

- **Sidebar:** 272px expandida, 84px colapsada, off-canvas en ≤900px. Persiste en `hls.sidebar`.
- **Central:** ancho máximo 1180px; el simulador usa hasta 1480px (`data-view="exercise"`).
- **Contexto:** TOC de lección (>1020px) y rail del ejercicio (≥1240px). Es contenido complementario; nunca duplica la acción principal.
- **Simulador:** editor + preview redimensionables; rail de requisitos y atajos en pantallas anchas.

### 4.2 Breakpoints

| Rango | Comportamiento |
|---|---|
| ≤520px | Topbar compacta, marca sin texto, acciones esenciales |
| ≤640px | Se oculta el acceso directo a ajustes en la topbar |
| ≤900px | Sidebar off-canvas con backdrop, `inert`, foco atrapado y `Esc` |
| ≤1020px | Editor y preview se apilan; rail y TOC ocultos |
| 1021–1239px | Dos columnas en simulador, sin rail contextual |
| ≥1240px | Tres zonas: workspace + rail de requisitos/atajos |
| ≥1021px | Lección con TOC lateral |

Probado sin scroll horizontal en 320, 360, 768, 920, 1024, 1280 y 1440.

### 4.3 Paneles redimensionables

- Separador `role="separator"`, `aria-orientation="vertical"`, valores 25–75.
- Ratón: arrastrar; límites 25–75 %; cursor `col-resize`; los iframes no capturan el puntero durante el arrastre.
- Teclado: `←`/`→` ±4 %, `Shift` ±10 %, `Home` 50 %, `End` 75 %.
- Doble clic: 50 %. Persistencia: `hls.split`.
- En modo apilado el separador se oculta y el valor guardado se conserva para escritorio.

---

## 5. Componentes

| Componente | Clases / módulo | Reglas |
|---|---|---|
| Botones | `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.btn-outline-danger`, `.btn-icon`, `.btn-sm/lg` | Una acción primaria por zona; icono + texto salvo iconos con `aria-label` |
| Chips | `.chip`, tonos | Texto + icono; no solo color |
| Tarjetas | `.card`, `.card-pad`, `.card-head` | Borde + superficie; no anidar tarjetas decorativas |
| Progreso | `.progress`, `.ring`, `.progress-row` | Número visible además de la barra |
| Navegación | `.nav-link`, `.nav-badge` | `aria-current`, `aria-label` y `title`; fases deshabilitadas explícitas |
| Diálogos | `components/dialog.js` | `<dialog>`, foco atrapado, `Esc`, foco restaurado |
| Avisos | `.notice`, `.callout` | Icono + texto; tono semántico |
| Código | `.code-block`, `.tok-*` | Fuente mono, cabecera, copiar; HTML escapado |
| Editor | `simulator/editor.js` | Textarea real + capa resaltada; find/replace, autocompletado, formato, undo e IME |
| Búsqueda | `.editor-find` | Contador, anterior/siguiente, mayúsculas, reemplazar/todo |
| Autocompletado | `.editor-autocomplete` | Listbox ARIA, descripciones locales, teclado |
| Avisos | `.lint-panel` | Diagnóstico no bloqueante; no puntúa |
| Biblioteca | `.filter-card`, `.filter-grid`, `.input`, `.select` | Búsqueda y filtros accesibles con contador |
| Historial | `.attempt-history` | Últimos intentos; resumen, sin código |
| Gating | `.task-side`, `solutionButton` | Estado bloqueado/disponible + confirmación |
| Referencia | `.reference-layout`, `.reference-list` | Índice buscable, filtros, detalle y enlaces |
| Preview | `simulator/preview.js` | `sandbox=""`, CSP, sin red ni padre |
| Estados | `.empty-state`, `.skeleton`, `components/states.js` | Título + explicación; sin callejones sin salida |
| Separador | `.pane-resizer` | Ratón + teclado + persistencia |
| Rail | `.exercise-rail`, `.rail-card`, `.rail-req` | Complementario; oculto si no cabe |
| Lectura | `.reading-meter`, `.prereq-chip`, `.related-card` | Progreso máximo, prerrequisitos enlazados y lecciones relacionadas |

### Reglas de composición

- No introducir colores hex en componentes; usar tokens.
- No usar `!important` salvo utilidades de accesibilidad (`[hidden]`).
- No usar emoji como icono. El sprite SVG es la única iconografía.
- Los textos dinámicos se insertan con `textContent`; nunca `innerHTML` salvo el resaltador, que escapa todo.
- Los estados de carga no bloquean la navegación; los errores se contienen y ofrecen salida.

---

## 6. Accesibilidad

- Skip link funcional sin cambiar el hash.
- Landmarks: header, aside/nav, main; un `h1` por vista.
- Foco visible global de 2px + offset; foco programático en el `h1` al navegar.
- Drawer móvil: `inert` en el sidebar cerrado, `inert` en `main` al abrir, `Esc` cierra, foco vuelve al botón de menú, Tab cicla dentro.
- Iconos decorativos `aria-hidden`; botones icónicos con nombre accesible.
- Resultados de evaluación y guardado en regiones live; los estados usan icono + texto.
- Separador con valores ARIA; los paneles conservan su orden de lectura.
- Contraste AA, zoom 200 % pendiente de comprobación visual formal en Fase 12.
- Lector de pantalla y multi-navegador pendientes de auditoría formal.

---

## 7. Añadir o cambiar componentes

1. Define el token si el valor es nuevo y puede reutilizarse.
2. Implementa la variante con clases; evita estilos inline salvo valores dinámicos (progreso, ratio).
3. Añade estados: normal, hover, focus-visible, disabled, selected, error/carga si aplica.
4. Prueba en ambos temas, 360/768/1280 y teclado.
5. Añade una prueba (unitaria de lógica pura o harness/QA manual).
6. Actualiza este documento y `PROJECT_PLAN.md`.

---

## 8. Límites conocidos de la Fase 2

- Sin capturas automatizadas de regresión visual; la verificación es geométrica y manual.
- Zoom 200 %, lector de pantalla y Firefox quedan para la Fase 12.
- El rail de ejercicio aparece solo ≥1240px; en pantallas menores la información sigue en la tarea y el feedback.
- El editor incluye numeración, resaltado, búsqueda/reemplazo, autocompletado, formato básico, undo nativo, auto-run y viewports; no incluye ejecución de JavaScript ni evaluación de CSS/layout.
- La matriz pública de funciones vive en Ajustes → «Editor y simulador».
- El motor de ejercicios usa 22 checks declarativos, feedback por requisito, historial resumido y gating de solución; no evalúa CSS/JavaScript.
