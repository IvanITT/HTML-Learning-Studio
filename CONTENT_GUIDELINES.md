# CONTENT_GUIDELINES — HTML Learning Studio

Estándares de autoría para lecciones, ejercicios, retos y referencia. Todo el contenido es **original**, bilingüe y verificable. Aplica a las fases 3–9.

---

## 1. Fuentes y precisión técnica

1. **Fuente normativa primaria:** WHATWG HTML Living Standard (`https://html.spec.whatwg.org/`). Se consulta durante la autoría; nunca en runtime.
2. **Fuente explicativa secundaria:** MDN Web Docs, para contrastar explicaciones y compatibilidad.
3. **Prohibido:** inventar elementos, atributos, valores o comportamientos; describir un "HTML 6"; presentar propuestas no estándar como estándar.
4. Cada módulo registra su verificación en `reviewedAgainst`:

```json
{ "source": "WHATWG HTML Living Standard", "sections": ["forms", "input"], "date": "2026-12-02" }
```

5. No se copia texto de la especificación ni de MDN. Se escribe explicación propia y ejemplos propios. Las URLs de referencia, si aparecen, son texto informativo y no se descargan.
6. Distinguir siempre, cuando sea relevante:
   - **Práctica recomendada actual** (por defecto en los ejemplos).
   - **Válido pero poco común** (se menciona, no se enseña como norma).
   - **Obsoleto o en desuso** (marcado como tal, con reemplazo moderno).
   - **Requiere CSS/JS** (se aclara que queda fuera del núcleo de HTML).
   - **Soporte de navegadores** solo con afirmaciones prudentes y verificables; evitar tablas de compatibilidad inventadas.

### Etiquetas de estado en la referencia

- `current`: conforme y recomendado.
- `obsolete`: no conforme en documentos nuevos; se enseña solo para reconocerlo y reemplazarlo.
- `deprecated`: conforme pero desaconsejado (si el estándar lo describe así); se explica el motivo.

---

## 2. Voz y estilo

- Español e inglés naturales, claros y directos; segunda persona ("vas a crear…", "you will build…").
- Frases cortas; un concepto por párrafo; sin relleno motivacional vacío.
- Terminología consistente (ver glosario interno de traducción).
- Sin emojis en la interfaz ni como iconos; en el texto, evitarlos salvo cita inevitable.
- Sin humor que dependa de cultura local; sin referencias a marcas propietarias innecesarias.
- Código, nombres de elementos y atributos siempre en `code` dentro del texto.

### Glosario de traducción (extracto; se amplía en la referencia)

| Inglés | Español |
|---|---|
| element | elemento |
| tag | etiqueta |
| attribute | atributo |
| nesting | anidamiento |
| void element | elemento vacío |
| landmark | región de referencia / landmark (con aclaración) |
| heading | encabezado |
| form control | control de formulario |
| label | etiqueta (de control) |
| alternative text | texto alternativo |
| nesting error | error de anidamiento |
| deprecated | obsoleto / en desuso (según estado) |

---

## 3. Plantilla de lección

Cada lección incluye, como mínimo:

1. **Título** atractivo y específico (no "Lección 3").
2. **Objetivos** (2–4), medibles: "Al final podrás…".
3. **Tiempo estimado** realista (8–20 min).
4. **Prerrequisitos** explícitos.
5. **Desarrollo** en secciones cortas, con ejemplos ejecutables y, cuando aporte, una demo renderizada.
6. **Errores comunes** con mal → bien → por qué.
7. **Ideas clave** (3–5).
8. **Comprobación de conocimiento** (1–2 preguntas con explicación).
9. **Ejercicio práctico** enlazado (1–3).
10. **Relacionados** (lecciones, referencia).
11. **Estado de completado** (lo gestiona la app).

### Reglas de redacción

- Máximo ~900 palabras por lección y por idioma; densidad sobre extensión.
- Cada sección debe poder leerse de forma aislada y tener un encabezado útil.
- Los ejemplos deben ser mínimos, correctos y autoexplicativos; nada de "foo/bar" salvo en contextos donde el texto sea irrelevante.
- Código de ejemplo: documento completo solo cuando el tema lo requiera; fragmentos siempre con contexto suficiente.
- Evitar mayúsculas gritadas; usar negritas con moderación; tablas solo para datos comparables.

### Ejemplos de código

- HTML válido según el estándar, con anidamiento correcto.
- Sin recursos remotos: imágenes en SVG inline o `data:` URI; sin fuentes ni scripts externos.
- Sin manejadores inline (`onclick`), sin `javascript:`.
- Sin elementos obsoletos en ejemplos "recomendados" (`<font>`, `<center>`, `<big>`, `<marquee>`…). Aparecen solo como casos a corregir, claramente etiquetados.
- Atributos actuales: `alt` siempre en `<img>` (decorativa → `alt=""`), `lang` en `<html>`, `charset` UTF-8, `viewport`, `for`/`id` en etiquetas, `type` correcto en controles, `scope` en tablas de datos.
- No enseñar `type="text/javascript"`, `language="JavaScript"` ni XHTML autoconclusivo en HTML (`<br />` se acepta pero no se presenta como necesario; se elige `<br>`).
- `target="_blank"` solo si se explica el contexto; no se usa por defecto.
- La indentación de ejemplos: 2 espacios, consistente.

### Demos y figuras

- Las demos se renderizan en el mismo iframe aislado del simulador, sin scripts.
- Las figuras se construyen con HTML/CSS/SVG local; sin imágenes binarias externas.
- Toda figura tiene texto alternativo o descripción; nunca información solo por color.

---

## 4. Plantilla de ejercicio

Cada ejercicio debe declarar:

| Campo | Regla |
|---|---|
| `id` | Único, estable, `ex-mNN-NN` |
| `moduleId`, `lessonId` | Coherentes con el currículo |
| `type` | Uno de `build`, `fix`, `complete`, `review` |
| `order` | Entero positivo dentro del módulo |
| `difficulty` | 1–5, justificado por alcance y número de conceptos |
| `estimatedMinutes` | Realista; 5–20 en curso, más en proyectos |
| `title` / `brief` | Específicos; el título no revela la solución completa |
| `task` | Lista de pasos observables, no ambiguos |
| `starter` | Debe fallar al menos un requisito obligatorio y no contener la solución |
| `requirements` | Al menos uno obligatorio; checks del catálogo cerrado de 22 tipos con `label`, `message`, `why` e `hint` bilingües |
| `hints` | 2–3 progresivas: empujón → concepto → detalle concreto |
| `solution` | Pasa el 100 % de los requisitos; no se muestra por defecto |
| `tags`, `concepts` | Listas no vacías para filtros y búsqueda |

Los fixtures negativos de los checks viven en `tests/browser/check-fixtures.js`, no en el JSON del ejercicio. El contenido no declara funciones ni comprobaciones personalizadas.

### Diseño pedagógico

- **Un objetivo principal por ejercicio.** Los conceptos secundarios se declaran en `concepts`.
- El starter debe ser comprensible y fallar de forma **significativa**, no por un detalle trivial.
- Los requisitos cubren lo esencial; los opcionales se marcan `required: false` y no bloquean.
- El feedback explica **qué** falta, **por qué** importa y **cómo** avanzar; nunca solo "incorrecto".
- Pistas que enseñan, no que resuelven: la última pista puede ser muy concreta, pero no entrega el código completo.
- Sin dependencia de CSS/JS para aprobar, salvo que el ejercicio lo declare y el evaluador pueda comprobarlo estructuralmente.
- Variedad real: no repetir el mismo enunciado cambiando una palabra. El validador detecta duplicados por normalización de título + brief + solución.

### Progresión

- Módulos 1–6: dificultad 1–2, un concepto, requisitos 2–4.
- Módulos 7–12: dificultad 2–3, dos o tres conceptos, requisitos 3–6.
- Módulos 13–17: dificultad 3–4, decisiones semánticas, requisitos 4–8.
- Módulos 18–20: dificultad 4–5, páginas completas y proyectos, requisitos 6–12 + checklist.

### Plantilla de requisito

```json
{
  "id": "r2",
  "required": true,
  "check": { "type": "element.attr", "selector": "img", "name": "alt", "minCount": 1 },
  "label": {
    "es": "Texto alternativo",
    "en": "Alternative text"
  },
  "message": {
    "es": "La imagen no tiene atributo alt.",
    "en": "The image has no alt attribute."
  },
  "why": {
    "es": "Sin texto alternativo, las personas que usan lectores de pantalla no saben qué muestra la imagen.",
    "en": "Without alternative text, screen reader users cannot tell what the image shows."
  },
  "hint": {
    "es": "Añade alt con una descripción breve del contenido de la imagen.",
    "en": "Add alt with a brief description of the image content."
  }
}
```

Reglas: `label` breve y neutral para el estado superado; `message` describe el fallo; `why` educa; `hint` acciona; el mismo requisito no se duplica con distinto ID. El `check` debe validar sus parámetros con `validateCheckDefinition()`; un tipo o parámetro inválido detiene el validador.

### Selección de checks

- Usa primero checks estructurales (`element.*`, `a11y.*`, `list.*`, `table.*`); `source.tagBalance` queda para equilibrio léxico.
- No combines dos requisitos con el mismo selector y el mismo efecto: el feedback se vuelve redundante.
- Los requisitos advisory (`required: false`) se muestran como recomendaciones y nunca bloquean el 100 %.
- La solución se desbloquea tras el primer intento o todas las pistas; los intentos se guardan como resumen, no como copias de código.

---

## 5. Retos y proyectos

- Requisitos funcionales + restricciones (p. ej., "sin clases CSS", "solo HTML semántico", "3 páginas enlazadas").
- Checklist visible con estado real, no decorativo.
- Checks automáticos donde la estructura lo permita; lo no automatizable se indica como revisión manual honesta.
- Hints por etapas; no una única pista genérica.
- Sin puntos/badges como sustituto de feedback. El "estado de finalización" resume evidencias.
- Capstone: brief de cliente ficticio, requisitos, entregables, criterios de aceptación y una rúbrica de autoevaluación.

---

## 6. Referencia y glosario

La Fase 7 entrega `content/reference/core.json` con **190 entradas** (84 elementos, 46 atributos y 60 términos). El índice se busca localmente, muestra estado normativo y enlaza lecciones/ejercicios; no se descargan recursos.

Cada entrada de elemento:

```json
{
  "name": "main",
  "category": "sectioning",
  "purpose": { "es": "…", "en": "…" },
  "syntax": "<main>…</main>",
  "attributes": ["global"],
  "notes": { "es": "…", "en": "…" },
  "a11y": { "es": "…", "en": "…" },
  "status": "current",
  "example": "<main>…</main>",
  "relatedLessonIds": ["m08-l02"],
  "relatedExerciseIds": ["ex-m08-01"],
  "specUrl": "https://html.spec.whatwg.org/#the-main-element"
}
```

- Atributos: nombre, elementos aplicables, valores válidos, notas, estado, ejemplo.
- Glosario: término es/en, definición breve, ejemplo, enlaces.
- Las entradas obsoletas incluyen reemplazo moderno y por qué se retiraron.
- `specUrl` es informativo; la app no lo abre automáticamente ni lo descarga.

---

## 7. Bilingüismo

1. Todo campo visible existe en `es` y `en`, con la misma estructura.
2. Traducción natural, no literal; el inglés no es una versión palabra por palabra.
3. IDs, código, nombres de elementos y atributos **no se traducen**.
4. Nada de inglés residual en la UI española ni de español residual en la inglesa (salvo términos técnicos aceptados).
5. Un cambio de contenido se aplica a ambos idiomas en el mismo commit/lote; nunca se deja "pendiente de traducir".
6. El validador falla si falta un campo, si está vacío o si el texto es idéntico en ambos idiomas en campos narrativos (con excepciones permitidas: nombres técnicos, `DOCTYPE`, etc.).

---

## 8. Accesibilidad del contenido

- Ejemplos y ejercicios que introducen imágenes, formularios, tablas, enlaces o estructura deben incluir la práctica accesible correspondiente.
- No usar tablas para maquetar salvo como ejemplo negativo explícito.
- No usar `placeholder` como sustituto de `<label>`.
- Encabezados jerárquicos; un `h1` por página en los ejemplos de página completa.
- Enlaces con texto descriptivo; evitar "haz clic aquí".
- Contraste y color no son el único canal de información en demos.
- Los enunciados no dependen de percepción visual exclusiva; describen también la estructura esperada.

---

## 9. Convenciones de datos

- UTF-8 sin BOM; JSON válido; 2 espacios; comillas dobles.
- Sin comentarios en JSON.
- Orden de claves estable (id, moduleId, order, …).
- Los textos no contienen HTML salvo en campos de código (`code`, `starter`, `solution`, `example`, `demo`) o fragmentos explícitos validados.
- Los saltos de línea en código se guardan como `\n`.
- Tamaño máximo de un archivo de módulo: ~300 KB; si se supera, dividir ejercicios.
- Sin rutas absolutas ni `file://`.

---

## 10. Proceso de autoría y revisión

1. Redactar lección + ejercicios en un lote de módulo.
2. Ejecutar `tools/validate-content.mjs` (esquema, IDs, paridad, duplicados, referencias).
3. Ejecutar el harness del evaluador: solución al 100 %, starter falla, fixtures positivos/negativos de los 22 checks y feedback completo.
4. Revisión técnica contra el estándar (checklist de la sección 11).
5. Revisión editorial es/en (claridad, naturalidad, consistencia).
6. Revisión de accesibilidad del contenido.
7. Registrar en `reviewedAgainst` y en el informe de fase.
8. Regenerar el índice de búsqueda.

**Ningún lote se considera terminado si falla cualquiera de los pasos 2–4.**

---

## 11. Checklist de revisión técnica

- [ ] El elemento/atributo existe en el estándar vigente y está bien escrito.
- [ ] El modelo de contenido y el anidamiento son correctos.
- [ ] La semántica elegida es la adecuada para el propósito descrito.
- [ ] No se inventan atributos, valores ni comportamientos.
- [ ] El estado (vigente/obsoleto/en desuso) es correcto.
- [ ] Las afirmaciones sobre navegadores son prudentes y no prometen soporte universal.
- [ ] Los ejemplos no usan recursos remotos ni scripts.
- [ ] Las prácticas accesibles requeridas están presentes.
- [ ] El ejercicio se puede resolver con lo enseñado hasta ese punto (o se declara el prerrequisito).
- [ ] La solución y los requisitos son coherentes entre sí.
- [ ] Español e inglés expresan lo mismo sin calcos.
- [ ] No hay texto de relleno, duplicados ni placeholders.

---

## 12. Prohibiciones explícitas

- Copiar lecciones, ejercicios o texto de otros cursos, webs o de la especificación.
- "HTML6", versiones numeradas futuras o promesas no estándar.
- Ejercicios duplicados con título cambiado.
- Contenido sin evaluar o con checks triviales que siempre pasan.
- Soluciones que no cumplen sus propios requisitos.
- Recursos remotos, CDN, analítica o fuentes externas.
- Emojis como iconos de interfaz.
- Puntos, badges o gamificación vacía como sustituto de aprendizaje.
- Placeholders en funciones requeridas.
