/**
 * Phase 6 authoring helper: generates the six-module core curriculum lessons.
 * This is a development generator, not runtime code. Content is validated after
 * generation and checked into JSON as the source of truth.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const L = (es, en) => ({ es, en });
const REVIEW = {
  source: "WHATWG HTML Living Standard",
  sections: ["document structure", "semantics", "accessibility"],
  date: "2026-11-27",
};

function lesson(s) {
  const sections = [
    {
      id: "idea",
      type: "prose",
      title: L("La idea", "The idea"),
      body: L(s.prose[0], s.prose[1]),
    },
    {
      id: "ejemplo",
      type: "code",
      title: L("Ejemplo", "Example"),
      code: s.code,
      caption: L(s.caption[0], s.caption[1]),
    },
    {
      id: "recuerda",
      type: "callout",
      tone: "info",
      title: L("Recuerda", "Remember"),
      body: L(s.callout[0], s.callout[1]),
    },
    {
      id: "checklist",
      type: "checklist",
      title: L("Antes de seguir", "Before you move on"),
      items: L(
        s.checklist.map((item) => item[0]),
        s.checklist.map((item) => item[1])
      ),
    },
    {
      id: "practica",
      type: "try",
      title: L("Practica ahora", "Practice now"),
      body: L(
        "Abre el ejercicio y aplica esta idea con tus propias palabras.",
        "Open the exercise and apply this idea in your own words."
      ),
      exerciseId: s.exercises[0],
    },
  ];

  return {
    id: s.id,
    moduleId: s.moduleId,
    order: s.order,
    title: L(s.title[0], s.title[1]),
    summary: L(s.summary[0], s.summary[1]),
    estimatedMinutes: s.minutes ?? 10,
    difficulty: "beginner",
    prerequisites: s.prereq ?? [],
    objectives: s.objectives.map((item) => L(item[0], item[1])),
    sections,
    keyTakeaways: L(
      s.takeaways.map((item) => item[0]),
      s.takeaways.map((item) => item[1])
    ),
    commonMistakes: s.mistakes.map((item) => ({
      bad: item.bad,
      good: item.good,
      why: L(item.why[0], item.why[1]),
    })),
    knowledgeCheck: [
      {
        id: "kc1",
        type: "single-choice",
        prompt: L(s.quiz.prompt[0], s.quiz.prompt[1]),
        options: s.quiz.options.map((option) => ({
          id: option[0],
          text: L(option[1], option[2]),
        })),
        answer: s.quiz.answer,
        explanation: L(s.quiz.explanation[0], s.quiz.explanation[1]),
      },
    ],
    exerciseIds: s.exercises,
    relatedLessonIds: [],
    reviewedAgainst: REVIEW,
  };
}

const lessons = [
  // Module 02 -------------------------------------------------------------
  {
    id: "m02-l02",
    moduleId: "m02",
    order: 2,
    title: ["El esqueleto: html, head y body", "The skeleton: html, head, and body"],
    summary: [
      "La raíz del documento y sus dos zonas: metadatos y contenido visible.",
      "The document root and its two zones: metadata and visible content.",
    ],
    prereq: ["m02-l01"],
    minutes: 10,
    exercises: ["ex-m02-04", "ex-m02-05", "ex-m02-06"],
    objectives: [
      ["Situar html, head y body en una jerarquía correcta.", "Place html, head, and body in the correct hierarchy."],
      ["Explicar por qué head va antes que el contenido visible.", "Explain why head comes before visible content."],
    ],
    prose: [
      "`html` es la raíz. Dentro viven `head`, con información sobre la página, y `body`, con lo que se muestra. Un documento completo tiene un solo `html`, un solo `head` y un solo `body`.\n\nEl parser puede reparar omisiones, pero no debes depender de ello: el DOM reparado puede no coincidir con tu intención. Escribe la jerarquía de forma explícita.",
      "`html` is the root. Inside live `head`, with information about the page, and `body`, with what is displayed. A complete document has one `html`, one `head`, and one `body`.\n\nThe parser can repair omissions, but you should not rely on that: the repaired DOM may not match your intent. Write the hierarchy explicitly.",
    ],
    code: '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="utf-8">\n    <title>Mi página</title>\n  </head>\n  <body>\n    <h1>Contenido visible</h1>\n  </body>\n</html>',
    caption: ["La raíz contiene head y body; head aparece antes.", "The root contains head and body; head comes first."],
    callout: [
      "No pongas contenido visible dentro de `head` ni metadatos dentro de `body`.",
      "Do not put visible content inside `head` or metadata inside `body`.",
    ],
    checklist: [
      ["Hay un solo `html`, `head` y `body`.", "There is one `html`, `head`, and `body`."],
      ["`head` aparece antes que `body`.", "`head` appears before `body`."],
      ["El contenido visible está dentro de `body`.", "Visible content is inside `body`."],
    ],
    takeaways: [
      ["`html` es la raíz del documento.", "`html` is the document root."],
      ["`head` contiene metadatos; `body`, contenido visible.", "`head` holds metadata; `body`, visible content."],
      ["La estructura explícita evita depender de reparaciones.", "Explicit structure avoids relying on repairs."],
    ],
    mistakes: [
      { bad: "<body><title>Mi página</title></body>", good: "<head><title>Mi página</title></head>", why: ["El título es un metadato y pertenece a head.", "The title is metadata and belongs in head."] },
      { bad: "<html><body><head>...</head>...</body></html>", good: "<html><head>...</head><body>...</body></html>", why: ["head debe preceder a body en la estructura del documento.", "head must precede body in the document structure."] },
    ],
    quiz: {
      prompt: ["¿Dónde vive el contenido visible?", "Where does visible content live?"],
      options: [["a", "En head", "In head"], ["b", "En body", "In body"], ["c", "Fuera de html", "Outside html"]],
      answer: "b",
      explanation: ["body contiene lo que se muestra; head contiene metadatos.", "body holds what is displayed; head holds metadata."],
    },
  },
  {
    id: "m02-l03",
    moduleId: "m02",
    order: 3,
    title: ["Doctype, idioma y dirección", "Doctype, language, and direction"],
    summary: [
      "Cómo declarar el modo estándar, el idioma principal y la dirección del texto.",
      "How to declare standards mode, the main language, and text direction.",
    ],
    prereq: ["m02-l02"],
    minutes: 10,
    exercises: ["ex-m02-07", "ex-m02-08", "ex-m02-09"],
    objectives: [
      ["Escribir un doctype correcto y explicar su función.", "Write a correct doctype and explain its role."],
      ["Usar lang y dir para idioma y dirección.", "Use lang and dir for language and direction."],
    ],
    prose: [
      "La primera línea `<!DOCTYPE html>` activa el modo estándar. No es una etiqueta visible: es una declaración para el parser.\n\n`lang` en `html` declara el idioma principal y ayuda a lectores de pantalla, traducción y búsqueda. `dir` indica la dirección; `ltr` es izquierda a derecha y `rtl` derecha a izquierda. Puedes cambiar el idioma de un fragmento con `lang` en un elemento interior.",
      "The first line `<!DOCTYPE html>` activates standards mode. It is not a visible tag: it is a declaration for the parser.\n\n`lang` on `html` declares the main language and helps screen readers, translation, and search. `dir` indicates direction; `ltr` is left-to-right and `rtl` right-to-left. You can change the language of a fragment with `lang` on an inner element.",
    ],
    code: '<!DOCTYPE html>\n<html lang="es" dir="ltr">\n  <head><meta charset="utf-8"><title>Idioma</title></head>\n  <body>\n    <p>Texto principal en español.</p>\n    <p lang="en">This sentence is in English.</p>\n  </body>\n</html>',
    caption: ["El doctype no es una etiqueta; lang y dir sí son atributos.", "The doctype is not a tag; lang and dir are attributes."],
    callout: ["El idioma del contenido no es lo mismo que el idioma de la interfaz.", "The content language is not the same as the interface language."],
    checklist: [
      ["El doctype está en la primera línea.", "The doctype is on the first line."],
      ["`html` declara un `lang` válido.", "`html` declares a valid `lang`."],
      ["`dir` se usa solo cuando aporta información.", "`dir` is used only when it adds information."],
    ],
    takeaways: [
      ["El doctype activa el modo estándar.", "The doctype activates standards mode."],
      ["lang describe el idioma del contenido.", "lang describes the content language."],
      ["dir describe la dirección del texto.", "dir describes text direction."],
    ],
    mistakes: [
      { bad: "<!DOCTYPE HTML5>", good: "<!DOCTYPE html>", why: ["La forma correcta y portable es `<!DOCTYPE html>`.", "The correct, portable form is `<!DOCTYPE html>`."] },
      { bad: '<html lang="español">', good: '<html lang="es">', why: ["lang usa etiquetas de idioma, no el nombre del idioma.", "lang uses language tags, not the language name."] },
    ],
    quiz: {
      prompt: ["¿Qué atributo declara el idioma principal?", "Which attribute declares the main language?"],
      options: [["a", "dir", "dir"], ["b", "lang", "lang"], ["c", "charset", "charset"]],
      answer: "b",
      explanation: ["lang declara el idioma; dir declara la dirección.", "lang declares language; dir declares direction."],
    },
  },
  {
    id: "m02-l04",
    moduleId: "m02",
    order: 4,
    title: ["Viewport, descripción y recursos", "Viewport, description, and resources"],
    summary: [
      "Metadatos que preparan la vista móvil, la vista previa y los recursos locales.",
      "Metadata that prepares the mobile view, previews, and local resources.",
    ],
    prereq: ["m02-l03"],
    minutes: 10,
    exercises: ["ex-m02-10", "ex-m02-11", "ex-m02-12"],
    objectives: [
      ["Configurar viewport y descripción con intención.", "Configure viewport and description intentionally."],
      ["Reconocer metadatos que no deben usarse como decoración.", "Recognize metadata that should not be used as decoration."],
    ],
    prose: [
      "El viewport indica al navegador móvil cómo escalar la página. `width=device-width` usa el ancho del dispositivo y evita una versión de escritorio encogida.\n\nLa descripción (`meta name=\"description\"`) puede aparecer en resultados de búsqueda y vistas previas. Debe resumir la página de forma específica. Los recursos locales se enlazan desde head, pero el simulador no carga recursos externos.",
      "The viewport tells the mobile browser how to scale the page. `width=device-width` uses the device width and avoids a shrunken desktop version.\n\nThe description (`meta name=\"description\"`) may appear in search results and previews. It should summarize the page specifically. Local resources are linked from head, but the simulator does not load external resources.",
    ],
    code: '<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Mi página</title>\n  <meta name="description" content="Una guía breve para escribir HTML claro y accesible.">\n</head>',
    caption: ["Codificación, viewport, título y descripción trabajan juntos.", "Encoding, viewport, title, and description work together."],
    callout: ["Una descripción útil no es una lista de palabras clave.", "A useful description is not a list of keywords."],
    checklist: [
      ["El viewport incluye `width=device-width`.", "The viewport includes `width=device-width`."],
      ["La descripción es breve y específica.", "The description is short and specific."],
      ["No hay recursos remotos obligatorios.", "There are no required remote resources."],
    ],
    takeaways: [
      ["El viewport prepara la experiencia móvil.", "The viewport prepares the mobile experience."],
      ["La descripción se escribe para personas, no para rellenar.", "The description is written for people, not for stuffing."],
      ["Los metadatos viven en head.", "Metadata lives in head."],
    ],
    mistakes: [
      { bad: '<meta name="viewport" content="width=1024">', good: '<meta name="viewport" content="width=device-width, initial-scale=1">', why: ["Un ancho fijo no se adapta al dispositivo.", "A fixed width does not adapt to the device."] },
      { bad: '<meta name="description" content="HTML HTML HTML">', good: '<meta name="description" content="Ejercicios breves para aprender estructura HTML.">', why: ["La repetición no describe la página.", "Repetition does not describe the page."] },
    ],
    quiz: {
      prompt: ["¿Qué valor permite que el viewport use el ancho del dispositivo?", "Which value lets the viewport use the device width?"],
      options: [["a", "width=1024", "width=1024"], ["b", "width=device-width", "width=device-width"], ["c", "width=auto", "width=auto"]],
      answer: "b",
      explanation: ["width=device-width adapta la página al ancho real del dispositivo.", "width=device-width adapts the page to the real device width."],
    },
  },

  // Module 03 -------------------------------------------------------------
  {
    id: "m03-l01",
    moduleId: "m03",
    order: 1,
    title: ["Anatomía de una etiqueta", "Anatomy of a tag"],
    summary: ["Apertura, cierre, nombre y atributos: las piezas mínimas del marcado.", "Opening, closing, name, and attributes: the minimal pieces of markup."],
    prereq: ["m02-l04"],
    minutes: 10,
    exercises: ["ex-m03-01", "ex-m03-02", "ex-m03-03"],
    objectives: [["Identificar las partes de una etiqueta.", "Identify the parts of a tag."], ["Escribir apertura y cierre correctamente.", "Write opening and closing tags correctly."]],
    prose: ["Una etiqueta de apertura empieza con `<`, el nombre del elemento y termina con `>`. La de cierre añade `/` antes del nombre. El contenido vive entre ambas.\n\nLos nombres de elementos no distinguen mayúsculas en HTML, pero la convención es minúsculas. Un error de cierre puede cambiar todo el árbol."],
    code: '<p class="nota">Texto dentro del párrafo.</p>',
    caption: ["Apertura, atributo, contenido y cierre.", "Opening, attribute, content, and closing."],
    callout: ["Una etiqueta no es lo mismo que un elemento: el elemento incluye apertura, contenido y cierre.", "A tag is not the same as an element: the element includes opening, content, and closing."],
    checklist: [["El nombre está en minúsculas.", "The name is lowercase."], ["La apertura y el cierre coinciden.", "Opening and closing match."], ["El contenido está dentro.", "Content is inside."]],
    takeaways: [["Las etiquetas delimitan elementos.", "Tags delimit elements."], ["El cierre debe coincidir.", "Closing must match."], ["La convención es minúsculas.", "The convention is lowercase."]],
    mistakes: [{ bad: "<p>Hola</P>", good: "<p>Hola</p>", why: ["Aunque HTML tolere mayúsculas, la convención y la legibilidad piden minúsculas.", "Although HTML tolerates uppercase, convention and readability call for lowercase."] }, { bad: "<p>Hola", good: "<p>Hola</p>", why: ["Sin cierre, el parser debe reparar el marcado.", "Without a closing tag, the parser must repair the markup."] }],
    quiz: { prompt: ["¿Qué etiqueta cierra un párrafo?", "Which tag closes a paragraph?"], options: [["a", "<p>", "<p>"], ["b", "</p>", "</p>"], ["c", "<\\p>", "<\\p>"]], answer: "b", explanation: ["La barra inicial indica cierre.", "The leading slash indicates closing."] },
  },
  {
    id: "m03-l02",
    moduleId: "m03",
    order: 2,
    title: ["Atributos, valores y comillas", "Attributes, values, and quotes"],
    summary: ["Cómo añadir información adicional a un elemento sin romper su sintaxis.", "How to add extra information to an element without breaking its syntax."],
    prereq: ["m03-l01"],
    minutes: 10,
    exercises: ["ex-m03-04", "ex-m03-05", "ex-m03-06"],
    objectives: [["Escribir atributos con nombre y valor.", "Write attributes with name and value."], ["Distinguir atributos booleanos.", "Distinguish boolean attributes."]],
    prose: ["Un atributo aparece dentro de la etiqueta de apertura con la forma `nombre=\"valor\"`. El nombre no lleva espacios; el valor se cita para evitar ambigüedades.\n\nAlgunos atributos son booleanos: su presencia activa el comportamiento y no necesitan valor. `disabled`, `required` y `checked` son ejemplos."],
    code: '<input type="text" name="nombre" required>\n<button type="submit" disabled>Enviar</button>',
    caption: ["Atributos con valor y atributos booleanos.", "Valued attributes and boolean attributes."],
    callout: ["No inventes atributos: si no existe en el estándar, no funciona.", "Do not invent attributes: if it is not in the standard, it does not work."],
    checklist: [["Los nombres están en minúsculas.", "Names are lowercase."], ["Los valores con espacios usan comillas.", "Values with spaces use quotes."], ["Los booleanos no llevan `=\"true\"` por costumbre.", "Booleans do not use `=\"true\"` by convention."]],
    takeaways: [["Los atributos viven en la apertura.", "Attributes live in the opening tag."], ["Las comillas evitan ambigüedad.", "Quotes avoid ambiguity."], ["Los booleanos se activan por presencia.", "Booleans activate by presence."]],
    mistakes: [{ bad: '<img src=mi foto.png alt="Foto">', good: '<img src="mi-foto.png" alt="Foto">', why: ["Un valor con espacios necesita comillas.", "A value with spaces needs quotes."] }, { bad: '<button disabled="false">', good: '<button disabled>', why: ["Un atributo booleano se activa por presencia; `disabled=\"false\"` sigue deshabilitado.", "A boolean attribute activates by presence; `disabled=\"false\"` is still disabled."] }],
    quiz: { prompt: ["¿Cómo se escribe un atributo booleano activo?", "How do you write an active boolean attribute?"], options: [["a", 'disabled="true"', 'disabled="true"'], ["b", "disabled", "disabled"], ["c", "disabled=false", "disabled=false"]], answer: "b", explanation: ["La presencia activa el atributo.", "Presence activates the attribute."] },
  },
  {
    id: "m03-l03",
    moduleId: "m03",
    order: 3,
    title: ["Anidamiento: padre, hijo y contenido", "Nesting: parent, child, and content"],
    summary: ["Cómo construir un árbol válido y evitar cruces de etiquetas.", "How to build a valid tree and avoid crossed tags."],
    prereq: ["m03-l02"],
    minutes: 11,
    exercises: ["ex-m03-07", "ex-m03-08", "ex-m03-09"],
    objectives: [["Anidar elementos sin cruzar cierres.", "Nest elements without crossing closings."], ["Elegir un padre semánticamente adecuado.", "Choose a semantically appropriate parent."]],
    prose: ["El HTML válido forma un árbol: cada hijo se cierra antes que su padre. Cruzar etiquetas produce un DOM distinto al que escribiste.\n\nEl modelo de contenido importa: un `li` pertenece a una lista; un `td`, a una fila de tabla. El navegador puede reparar, pero la semántica se pierde."],
    code: "<ul>\n  <li>Primero</li>\n  <li>Segundo</li>\n</ul>",
    caption: ["Los li son hijos directos de ul.", "The li elements are direct children of ul."],
    callout: ["Abre y cierra en orden de pila: lo último abierto se cierra primero.", "Open and close like a stack: the last opened closes first."],
    checklist: [["No hay cierres cruzados.", "There are no crossed closings."], ["Cada hijo tiene un padre válido.", "Each child has a valid parent."], ["El orden refleja el contenido.", "Order reflects the content."]],
    takeaways: [["El marcado válido forma un árbol.", "Valid markup forms a tree."], ["El cierre respeta la pila.", "Closing follows the stack."], ["El padre debe ser válido para el hijo.", "The parent must be valid for the child."]],
    mistakes: [{ bad: "<p><strong>Hola</p></strong>", good: "<p><strong>Hola</strong></p>", why: ["El cierre de strong debe ocurrir antes del de p.", "strong must close before p."] }, { bad: "<ul><div>Elemento</div></ul>", good: "<ul><li>Elemento</li></ul>", why: ["Una lista contiene elementos de lista, no divs.", "A list contains list items, not divs."] }],
    quiz: { prompt: ["¿Qué elemento debe ser hijo directo de ul?", "Which element should be a direct child of ul?"], options: [["a", "div", "div"], ["b", "li", "li"], ["c", "p", "p"]], answer: "b", explanation: ["ul agrupa elementos li.", "ul groups li elements."] },
  },
  {
    id: "m03-l04",
    moduleId: "m03",
    order: 4,
    title: ["Elementos vacíos y errores comunes", "Void elements and common errors"],
    summary: ["Qué elementos no tienen cierre y cómo reconocer marcado roto.", "Which elements have no closing tag and how to spot broken markup."],
    prereq: ["m03-l03"],
    minutes: 10,
    exercises: ["ex-m03-10", "ex-m03-11", "ex-m03-12"],
    objectives: [["Reconocer elementos vacíos.", "Recognize void elements."], ["Corregir errores de anidamiento y cierres.", "Fix nesting and closing errors."]],
    prose: ["Elementos como `img`, `br`, `hr`, `input`, `meta`, `link` y `source` son vacíos: no tienen contenido ni etiqueta de cierre. En HTML moderno se escriben `<img>` o `<img />`; la barra no es necesaria.\n\nLos errores de cierre suelen pasar desapercibidos porque el navegador repara. Usa el panel de avisos y comprueba el DOM para detectarlos."],
    code: '<img src="foto.svg" alt="Una flor">\n<br>\n<hr>\n<input type="text" name="nombre">',
    caption: ["Los elementos vacíos no llevan contenido.", "Void elements have no content."],
    callout: ["No cierres un elemento vacío con `</img>`: no existe.", "Do not close a void element with `</img>`: it does not exist."],
    checklist: [["Los vacíos no tienen cierre.", "Void elements have no closing tag."], ["Los no vacíos sí lo tienen.", "Non-void elements do have one."], ["No hay etiquetas obsoletas.", "No obsolete tags are used."]],
    takeaways: [["Los vacíos no tienen contenido.", "Void elements have no content."], ["La barra final es opcional.", "The trailing slash is optional."], ["La reparación del parser no sustituye la corrección.", "Parser repair is no substitute for correctness."]],
    mistakes: [{ bad: "<img src=\"x\" alt=\"x\"></img>", good: "<img src=\"x\" alt=\"x\">", why: ["img es vacío y no tiene cierre.", "img is void and has no closing tag."] }, { bad: "<div><p>Texto</div>", good: "<div><p>Texto</p></div>", why: ["El párrafo debe cerrarse antes del div.", "The paragraph must close before the div."] }],
    quiz: { prompt: ["¿Cuál es un elemento vacío?", "Which is a void element?"], options: [["a", "img", "img"], ["b", "p", "p"], ["c", "section", "section"]], answer: "a", explanation: ["img no tiene contenido ni cierre.", "img has no content or closing tag."] },
  },

  // Module 04 -------------------------------------------------------------
  {
    id: "m04-l01",
    moduleId: "m04",
    order: 1,
    title: ["Encabezados y jerarquía", "Headings and hierarchy"],
    summary: ["Cómo organizar el contenido con h1–h6 sin saltar niveles.", "How to organize content with h1–h6 without skipping levels."],
    prereq: ["m03-l04"],
    minutes: 10,
    exercises: ["ex-m04-01", "ex-m04-02", "ex-m04-03"],
    objectives: [["Elegir el nivel de encabezado adecuado.", "Choose the right heading level."], ["Evitar saltos que rompan el esquema.", "Avoid gaps that break the outline."]],
    prose: ["Los encabezados describen la estructura del contenido. `h1` es el título principal; `h2` abre secciones; `h3`, subsecciones. El nivel debe reflejar la profundidad, no el tamaño deseado.\n\nNo saltes de `h1` a `h4` solo porque quieres un texto más pequeño. Usa CSS para la apariencia y mantén la jerarquía semántica."],
    code: "<h1>Guía de HTML</h1>\n<h2>Estructura</h2>\n<h3>El documento</h3>\n<h2>Texto</h2>",
    caption: ["Una jerarquía que no salta niveles.", "A hierarchy that does not skip levels."],
    callout: ["Un `h1` por página en los ejemplos completos; cada sección puede tener su `h2`.", "One `h1` per page in complete examples; each section can have its `h2`."],
    checklist: [["Hay un encabezado principal.", "There is a main heading."], ["No hay saltos de nivel.", "There are no level gaps."], ["El texto del encabezado describe la sección.", "The heading text describes the section."]],
    takeaways: [["Los encabezados forman un esquema.", "Headings form an outline."], ["El nivel refleja profundidad.", "Level reflects depth."], ["El tamaño se controla con CSS.", "Size is controlled with CSS."]],
    mistakes: [{ bad: "<h1>Título</h1><h4>Sección</h4>", good: "<h1>Título</h1><h2>Sección</h2>", why: ["Saltar de h1 a h4 rompe la jerarquía.", "Skipping from h1 to h4 breaks the hierarchy."] }, { bad: "<div class=\"titulo\">Título</div>", good: "<h1>Título</h1>", why: ["Un div no aporta estructura semántica.", "A div carries no semantic structure."] }],
    quiz: { prompt: ["¿Qué nivel sigue normalmente a h2?", "Which level normally follows h2?"], options: [["a", "h1", "h1"], ["b", "h3", "h3"], ["c", "h5", "h5"]], answer: "b", explanation: ["h3 es el siguiente nivel de profundidad.", "h3 is the next level of depth."] },
  },
  {
    id: "m04-l02",
    moduleId: "m04",
    order: 2,
    title: ["Párrafos, saltos y espacios", "Paragraphs, breaks, and whitespace"],
    summary: ["Cuándo usar p, br y cómo se comporta el espacio en HTML.", "When to use p, br, and how whitespace behaves in HTML."],
    prereq: ["m04-l01"],
    minutes: 10,
    exercises: ["ex-m04-04", "ex-m04-05", "ex-m04-06"],
    objectives: [["Agrupar ideas en párrafos.", "Group ideas into paragraphs."], ["Usar br solo para saltos de línea dentro de un bloque.", "Use br only for line breaks inside a block."]],
    prose: ["Un párrafo es una unidad de texto. No uses `br` para separar párrafos: usa otro `p`. El espacio en blanco del HTML se colapsa; varios espacios o saltos no se muestran tal cual.\n\n`br` sirve para un salto significativo dentro del mismo bloque, como una dirección o un poema."],
    code: "<p>Primer párrafo.</p>\n<p>Segundo párrafo.</p>\n<p>Línea uno<br>Línea dos</p>",
    caption: ["Dos párrafos y un salto de línea intencional.", "Two paragraphs and one intentional line break."],
    callout: ["Si necesitas conservar espacios y saltos, usa `pre`, no una cadena de `br`.", "If you need to preserve spaces and breaks, use `pre`, not a chain of br."],
    checklist: [["Cada idea tiene su párrafo.", "Each idea has its paragraph."], ["No hay cadenas de `br` para simular párrafos.", "No chains of br simulate paragraphs."], ["El texto es legible sin CSS.", "The text is readable without CSS."]],
    takeaways: [["p agrupa ideas.", "p groups ideas."], ["br es un salto dentro de un bloque.", "br is a break inside a block."], ["El espacio se colapsa en HTML normal.", "Whitespace collapses in normal HTML."]],
    mistakes: [{ bad: "Texto<br><br>Otro texto", good: "<p>Texto</p><p>Otro texto</p>", why: ["Dos párrafos no son un salto doble.", "Two paragraphs are not a double break."] }, { bad: "<p>Texto</p><br><p>Otro</p>", good: "<p>Texto</p><p>Otro</p>", why: ["br fuera de un bloque no aporta estructura.", "br outside a block adds no structure."] }],
    quiz: { prompt: ["¿Qué elemento agrupa una idea completa?", "Which element groups a complete idea?"], options: [["a", "br", "br"], ["b", "p", "p"], ["c", "span", "span"]], answer: "b", explanation: ["p representa un párrafo.", "p represents a paragraph."] },
  },
  {
    id: "m04-l03",
    moduleId: "m04",
    order: 3,
    title: ["Énfasis e importancia", "Emphasis and importance"],
    summary: ["strong no es negrita y em no es cursiva: significado antes que estilo.", "strong is not bold and em is not italic: meaning before style."],
    prereq: ["m04-l02"],
    minutes: 10,
    exercises: ["ex-m04-07", "ex-m04-08", "ex-m04-09"],
    objectives: [["Elegir strong para importancia y em para énfasis.", "Choose strong for importance and em for emphasis."], ["Evitar b e i como sustitutos semánticos.", "Avoid b and i as semantic substitutes."]],
    prose: ["`strong` indica importancia, seriedad o urgencia. `em` indica énfasis en el significado; puede cambiar cómo se lee una frase.\n\nEl navegador suele mostrarlos en negrita y cursiva, pero el estilo no es el motivo para elegirlos. Si solo quieres un cambio visual, eso pertenece a CSS."],
    code: "<p>El <strong>plazo</strong> termina el viernes. <em>No</em> se aceptan entregas tardías.</p>",
    caption: ["strong marca importancia; em marca énfasis.", "strong marks importance; em marks emphasis."],
    callout: ["No anides strong y em solo para conseguir más negrita o cursiva.", "Do not nest strong and em just to get more bold or italic."],
    checklist: [["strong se usa para importancia real.", "strong is used for real importance."], ["em cambia el énfasis de la frase.", "em changes the sentence emphasis."], ["El estilo no es la razón de la etiqueta.", "Style is not the reason for the tag."]],
    takeaways: [["strong aporta importancia.", "strong adds importance."], ["em aporta énfasis.", "em adds emphasis."], ["b e i no sustituyen significado.", "b and i do not replace meaning."]],
    mistakes: [{ bad: "<b>Importante</b>", good: "<strong>Importante</strong>", why: ["b es presentacional; strong aporta importancia semántica.", "b is presentational; strong adds semantic importance."] }, { bad: "<em><strong>Mucho</strong></em>", good: "<strong>Mucho</strong>", why: ["Anidar no crea más importancia; solo complica el marcado.", "Nesting does not create more importance; it only complicates markup."] }],
    quiz: { prompt: ["¿Qué elemento indica importancia semántica?", "Which element indicates semantic importance?"], options: [["a", "b", "b"], ["b", "strong", "strong"], ["c", "span", "span"]], answer: "b", explanation: ["strong comunica importancia; b solo cambia la presentación.", "strong communicates importance; b only changes presentation."] },
  },
  {
    id: "m04-l04",
    moduleId: "m04",
    order: 4,
    title: ["Citas, código y datos", "Quotes, code, and data"],
    summary: ["blockquote, q, cite, code y pre con el significado correcto.", "blockquote, q, cite, code, and pre with the right meaning."],
    prereq: ["m04-l03"],
    minutes: 11,
    exercises: ["ex-m04-10", "ex-m04-11", "ex-m04-12"],
    objectives: [["Distinguir cita en bloque y cita en línea.", "Distinguish block and inline quotations."], ["Marcar código y texto preformateado.", "Mark up code and preformatted text."]],
    prose: ["`blockquote` es una cita en bloque; `q` es una cita corta en línea. `cite` identifica el título de una obra citada, no a la persona que habla.\n\n`code` marca fragmentos de código. `pre` conserva espacios y saltos. Cuando combines ambos, el código se vuelve legible."],
    code: '<blockquote>\n  <p>La simplicidad es la máxima sofisticación.</p>\n  <footer>— <cite>Leonardo da Vinci</cite></footer>\n</blockquote>\n<p>Usa <code>&lt;code&gt;</code> para código en línea.</p>',
    caption: ["blockquote para bloque; code para fragmentos.", "blockquote for blocks; code for fragments."],
    callout: ["`cite` no debe usarse para el nombre de una persona; suele referirse a una obra.", "`cite` should not be used for a person's name; it usually refers to a work."],
    checklist: [["La cita en bloque usa blockquote.", "The block quote uses blockquote."], ["El código en línea usa code.", "Inline code uses code."], ["pre conserva el formato intencional.", "pre preserves intentional formatting."]],
    takeaways: [["blockquote y q distinguen escala.", "blockquote and q distinguish scale."], ["cite identifica obras.", "cite identifies works."], ["code y pre marcan código y formato.", "code and pre mark code and formatting."]],
    mistakes: [{ bad: "<p>Como dijo Ada: <blockquote>...</blockquote></p>", good: "<p>Como dijo Ada:</p><blockquote>...</blockquote>", why: ["blockquote es un bloque y no debe anidarse dentro de un párrafo.", "blockquote is a block and should not be nested inside a paragraph."] }, { bad: "<code>  dos espacios  </code>", good: "<pre><code>  dos espacios  </code></pre>", why: ["code no conserva espacios; pre sí.", "code does not preserve spaces; pre does."] }],
    quiz: { prompt: ["¿Qué elemento conserva espacios y saltos?", "Which element preserves spaces and breaks?"], options: [["a", "code", "code"], ["b", "pre", "pre"], ["c", "q", "q"]], answer: "b", explanation: ["pre muestra texto preformateado.", "pre displays preformatted text."] },
  },
  {
    id: "m04-l05",
    moduleId: "m04",
    order: 5,
    title: ["Texto largo y página completa", "Long text and a complete page"],
    summary: ["Combina encabezados, párrafos y énfasis en una página coherente.", "Combine headings, paragraphs, and emphasis into a coherent page."],
    prereq: ["m04-l04"],
    minutes: 12,
    exercises: ["ex-m04-13", "ex-m04-14"],
    objectives: [["Estructurar un artículo con encabezados y párrafos.", "Structure an article with headings and paragraphs."], ["Revisar legibilidad y jerarquía antes de publicar.", "Review readability and hierarchy before publishing."]],
    prose: ["Un texto largo se vuelve navegable con encabezados claros, párrafos cortos y énfasis usado con moderación. Cada sección debe poder leerse de forma aislada.\n\nAntes de terminar, revisa que el documento tenga una sola idea principal, una jerarquía sin saltos y suficiente texto para explicar el tema."],
    code: "<article>\n  <h1>Guía de HTML</h1>\n  <p>Una introducción breve.</p>\n  <h2>Estructura</h2>\n  <p>El documento empieza con <strong>doctype</strong>.</p>\n  <h2>Texto</h2>\n  <p>Los párrafos agrupan ideas.</p>\n</article>",
    caption: ["Un artículo con secciones y énfasis puntual.", "An article with sections and focused emphasis."],
    callout: ["Si un párrafo tiene tres ideas, probablemente sean tres párrafos.", "If a paragraph has three ideas, it is probably three paragraphs."],
    checklist: [["El título principal es único.", "The main title is unique."], ["Los encabezados no saltan niveles.", "Headings do not skip levels."], ["Los párrafos no son bloques de pared.", "Paragraphs are not walls of text."]],
    takeaways: [["La estructura hace legible el texto largo.", "Structure makes long text readable."], ["Una idea por párrafo.", "One idea per paragraph."], ["El énfasis es excepcional.", "Emphasis is exceptional."]],
    mistakes: [{ bad: "<article><h1>Título</h1><p>Todo el texto en un párrafo enorme.</p></article>", good: "<article><h1>Título</h1><p>Introducción.</p><h2>Sección</h2><p>Desarrollo.</p></article>", why: ["Los encabezados y párrafos crean un documento navegable.", "Headings and paragraphs create a navigable document."] }, { bad: "<h1>A</h1><h3>B</h3>", good: "<h1>A</h1><h2>B</h2>", why: ["La jerarquía visible debe ser coherente.", "The visible hierarchy must be coherent."] }],
    quiz: { prompt: ["¿Qué mejora un texto largo?", "What improves long text?"], options: [["a", "Un solo párrafo", "A single paragraph"], ["b", "Encabezados y párrafos", "Headings and paragraphs"], ["c", "Más cursivas", "More italics"]], answer: "b", explanation: ["La estructura ayuda a explorar y comprender.", "Structure helps people scan and understand."] },
  },

  // Module 05 -------------------------------------------------------------
  {
    id: "m05-l01",
    moduleId: "m05",
    order: 1,
    title: ["Listas ordenadas y no ordenadas", "Ordered and unordered lists"],
    summary: ["ul, ol y li: cuándo el orden importa y cuándo no.", "ul, ol, and li: when order matters and when it does not."],
    prereq: ["m04-l05"],
    minutes: 10,
    exercises: ["ex-m05-01", "ex-m05-02", "ex-m05-03"],
    objectives: [["Elegir ul u ol según el orden.", "Choose ul or ol based on order."], ["Escribir listas con hijos li directos.", "Write lists with direct li children."]],
    prose: ["`ul` agrupa elementos sin un orden necesario; `ol` los presenta en una secuencia. En ambos casos, los hijos directos son `li`.\n\nUna lista no es una colección de párrafos con guiones. Su estructura semántica permite a lectores de pantalla anunciar cuántos elementos hay y en qué posición."],
    code: "<h2>Ingredientes</h2>\n<ul>\n  <li>Harina</li>\n  <li>Agua</li>\n</ul>\n<h2>Pasos</h2>\n<ol>\n  <li>Mezcla</li>\n  <li>Hornea</li>\n</ol>",
    caption: ["ul para ingredientes; ol para pasos.", "ul for ingredients; ol for steps."],
    callout: ["No uses listas solo para crear viñetas visuales sin significado.", "Do not use lists only to create visual bullets without meaning."],
    checklist: [["El tipo de lista refleja el orden.", "The list type reflects order."], ["Cada hijo directo es li.", "Each direct child is li."], ["Los elementos son consistentes.", "Items are consistent."]],
    takeaways: [["ul no implica orden.", "ul implies no order."], ["ol implica secuencia.", "ol implies sequence."], ["li es el hijo directo.", "li is the direct child."]],
    mistakes: [{ bad: "<ul><p>Uno</p><p>Dos</p></ul>", good: "<ul><li>Uno</li><li>Dos</li></ul>", why: ["Una lista contiene li, no párrafos.", "A list contains li, not paragraphs."] }, { bad: "<ul><li>Paso 1</li><li>Paso 2</li></ul>", good: "<ol><li>Paso 1</li><li>Paso 2</li></ol>", why: ["Si el orden importa, ol comunica la secuencia.", "If order matters, ol communicates sequence."] }],
    quiz: { prompt: ["¿Qué lista usarías para pasos ordenados?", "Which list would you use for ordered steps?"], options: [["a", "ul", "ul"], ["b", "ol", "ol"], ["c", "dl", "dl"]], answer: "b", explanation: ["ol representa una secuencia.", "ol represents a sequence."] },
  },
  {
    id: "m05-l02",
    moduleId: "m05",
    order: 2,
    title: ["Listas anidadas y de descripción", "Nested and description lists"],
    summary: ["Agrupa sublistas y pares término-definición sin romper la estructura.", "Group sublists and term-definition pairs without breaking structure."],
    prereq: ["m05-l01"],
    minutes: 11,
    exercises: ["ex-m05-04", "ex-m05-05", "ex-m05-06"],
    objectives: [["Anidar sublistas dentro de un li.", "Nest sublists inside an li."], ["Usar dl, dt y dd para definiciones.", "Use dl, dt, and dd for definitions."]],
    prose: ["Una sublista se coloca dentro del `li` al que pertenece, no suelta dentro de la lista. Así el árbol conserva la relación entre el elemento y sus detalles.\n\n`dl` agrupa pares de término (`dt`) y descripción (`dd`). Es útil para glosarios y metadatos, no como sustituto de una lista de pasos."],
    code: "<ul>\n  <li>Frutas\n    <ul><li>Manzana</li><li>Pera</li></ul>\n  </li>\n</ul>\n<dl>\n  <dt>HTML</dt><dd>Lenguaje de marcado.</dd>\n</dl>",
    caption: ["La sublista vive dentro del li; dl usa dt y dd.", "The sublist lives inside li; dl uses dt and dd."],
    callout: ["No anides una lista directamente dentro de otra lista sin un li intermedio.", "Do not nest a list directly inside another list without an intermediate li."],
    checklist: [["La sublista está dentro de un li.", "The sublist is inside an li."], ["dl contiene dt y dd.", "dl contains dt and dd."], ["Los términos y descripciones se corresponden.", "Terms and descriptions correspond."]],
    takeaways: [["Las sublistas pertenecen a un li.", "Sublists belong to an li."], ["dl representa definiciones.", "dl represents definitions."], ["La estructura refleja relaciones.", "Structure reflects relationships."]],
    mistakes: [{ bad: "<ul><li>Frutas</li><ul><li>Pera</li></ul></ul>", good: "<ul><li>Frutas<ul><li>Pera</li></ul></li></ul>", why: ["La sublista debe ser hija del li.", "The sublist must be a child of li."] }, { bad: "<dl><li>Término</li></dl>", good: "<dl><dt>Término</dt><dd>Definición</dd></dl>", why: ["dl usa dt y dd, no li.", "dl uses dt and dd, not li."] }],
    quiz: { prompt: ["¿Qué elemento describe un término en dl?", "Which element describes a term in dl?"], options: [["a", "dd", "dd"], ["b", "li", "li"], ["c", "p", "p"]], answer: "a", explanation: ["dd contiene la descripción del dt.", "dd contains the description of the dt."] },
  },
  {
    id: "m05-l03",
    moduleId: "m05",
    order: 3,
    title: ["Enlaces y destinos", "Links and destinations"],
    summary: ["href, texto de enlace y rutas relativas sin recursos remotos.", "href, link text, and relative paths without remote resources."],
    prereq: ["m05-l02"],
    minutes: 11,
    exercises: ["ex-m05-07", "ex-m05-08", "ex-m05-09"],
    objectives: [["Escribir enlaces con destino y texto útil.", "Write links with a destination and useful text."], ["Reconocer enlaces vacíos o engañosos.", "Recognize empty or misleading links."]],
    prose: ["Un enlace se crea con `a` y un `href`. El texto debe describir el destino incluso fuera de contexto; \"haz clic aquí\" no dice nada.\n\nLas rutas relativas apuntan a recursos cercanos. En este curso no cargamos recursos remotos: usa destinos locales o `#` para ejemplos."],
    code: '<nav aria-label="Principal">\n  <a href="#contenido">Ir al contenido</a>\n  <a href="#contacto">Contacto</a>\n</nav>',
    caption: ["Enlaces con texto descriptivo y destinos locales.", "Links with descriptive text and local destinations."],
    callout: ["Un enlace sin `href` no es un enlace interactivo.", "A link without href is not an interactive link."],
    checklist: [["Cada enlace tiene href.", "Every link has href."], ["El texto describe el destino.", "Text describes the destination."], ["No hay URLs remotas obligatorias.", "There are no required remote URLs."]],
    takeaways: [["href define el destino.", "href defines the destination."], ["El texto debe funcionar fuera de contexto.", "Text must work out of context."], ["Las rutas relativas son locales.", "Relative paths are local."]],
    mistakes: [{ bad: '<a href="#">Haz clic aquí</a>', good: '<a href="#contacto">Contacto</a>', why: ["El texto debe describir el destino.", "Text should describe the destination."] }, { bad: "<a>Contacto</a>", good: '<a href="#contacto">Contacto</a>', why: ["Sin href no hay navegación.", "Without href there is no navigation."] }],
    quiz: { prompt: ["¿Qué atributo define el destino?", "Which attribute defines the destination?"], options: [["a", "src", "src"], ["b", "href", "href"], ["c", "target", "target"]], answer: "b", explanation: ["href apunta al recurso o fragmento.", "href points to the resource or fragment."] },
  },
  {
    id: "m05-l04",
    moduleId: "m05",
    order: 4,
    title: ["Navegación y menús", "Navigation and menus"],
    summary: ["Agrupa enlaces en nav y distingue navegación principal de contenido.", "Group links in nav and distinguish main navigation from content."],
    prereq: ["m05-l03"],
    minutes: 10,
    exercises: ["ex-m05-10", "ex-m05-11", "ex-m05-12"],
    objectives: [["Marcar una región de navegación.", "Mark a navigation region."], ["Nombrar varios nav cuando sea necesario.", "Name multiple nav regions when needed."]],
    prose: ["`nav` agrupa enlaces de navegación. No todo grupo de enlaces es un nav: una lista de fuentes dentro de un artículo puede ser contenido, no navegación principal.\n\nSi hay varios nav, usa `aria-label` o `aria-labelledby` para distinguirlos. El texto visible del enlace sigue siendo la clave."],
    code: '<nav aria-label="Principal">\n  <ul>\n    <li><a href="#inicio">Inicio</a></li>\n    <li><a href="#contacto">Contacto</a></li>\n  </ul>\n</nav>',
    caption: ["Una región nav con lista de enlaces.", "A nav region with a list of links."],
    callout: ["No uses nav para cada conjunto de enlaces de la página.", "Do not use nav for every set of links on the page."],
    checklist: [["Los enlaces de navegación están agrupados.", "Navigation links are grouped."], ["El nav tiene un nombre si hay varios.", "The nav has a name if there are several."], ["Los enlaces tienen texto útil.", "Links have useful text."]],
    takeaways: [["nav marca navegación.", "nav marks navigation."], ["Varios nav necesitan nombre.", "Multiple nav regions need a name."], ["La lista aporta estructura.", "The list adds structure."]],
    mistakes: [{ bad: "<div><a href=\"#inicio\">Inicio</a></div>", good: '<nav aria-label="Principal"><a href="#inicio">Inicio</a></nav>', why: ["nav comunica la función del grupo.", "nav communicates the group's purpose."] }, { bad: "<nav><a href=\"#\">Aquí</a></nav>", good: '<nav aria-label="Principal"><a href="#contacto">Contacto</a></nav>', why: ["El enlace necesita destino y texto útil.", "The link needs a destination and useful text."] }],
    quiz: { prompt: ["¿Qué elemento agrupa navegación?", "Which element groups navigation?"], options: [["a", "main", "main"], ["b", "nav", "nav"], ["c", "aside", "aside"]], answer: "b", explanation: ["nav representa una región de navegación.", "nav represents a navigation region."] },
  },

  // Module 06 -------------------------------------------------------------
  {
    id: "m06-l01",
    moduleId: "m06",
    order: 1,
    title: ["Imágenes y texto alternativo", "Images and alternative text"],
    summary: ["src, alt y la diferencia entre imagen informativa y decorativa.", "src, alt, and the difference between informative and decorative images."],
    prereq: ["m04-l04"],
    minutes: 11,
    exercises: ["ex-m06-01", "ex-m06-02", "ex-m06-03", "ex-m06-04"],
    objectives: [["Escribir alt útil para imágenes informativas.", "Write useful alt for informative images."], ["Usar alt vacío para imágenes decorativas.", "Use empty alt for decorative images."]],
    prose: ["`img` es un elemento vacío que carga una imagen desde `src`. El atributo `alt` proporciona una alternativa textual.\n\nSi la imagen transmite información, describe su función en contexto. Si es puramente decorativa, `alt=\"\"` evita que el lector de pantalla la anuncie. Nunca omitas `alt` en una imagen."],
    code: '<img src="grafico.svg" alt="Ventas crecieron un 20 % en el último trimestre.">\n<img src="adorno.svg" alt="">',
    caption: ["Una imagen informativa y una decorativa.", "An informative image and a decorative one."],
    callout: ["El alt no es el nombre del archivo; describe lo que la imagen aporta.", "Alt is not the file name; it describes what the image contributes."],
    checklist: [["Toda imagen tiene alt.", "Every image has alt."], ["Las informativas describen su mensaje.", "Informative images describe their message."], ["Las decorativas usan alt vacío.", "Decorative images use empty alt."]],
    takeaways: [["src localiza la imagen.", "src locates the image."], ["alt ofrece una alternativa.", "alt provides an alternative."], ["alt vacío es válido para decoración.", "Empty alt is valid for decoration."]],
    mistakes: [{ bad: '<img src="foto.svg">', good: '<img src="foto.svg" alt="Retrato de Ada Lovelace">', why: ["Sin alt, la imagen no tiene alternativa textual.", "Without alt, the image has no textual alternative."] }, { bad: '<img src="adorno.svg" alt="adorno">', good: '<img src="adorno.svg" alt="">', why: ["Una imagen decorativa no necesita descripción.", "A decorative image does not need a description."] }],
    quiz: { prompt: ["¿Qué alt usarías para una imagen decorativa?", "Which alt would you use for a decorative image?"], options: [["a", "alt=\"decoración\"", "alt=\"decoración\""], ["b", "alt=\"\"", "alt=\"\""], ["c", "Sin alt", "No alt"]], answer: "b", explanation: ["alt vacío indica que la imagen es decorativa.", "Empty alt marks the image as decorative."] },
  },
  {
    id: "m06-l02",
    moduleId: "m06",
    order: 2,
    title: ["Figuras y fuentes de imagen", "Figures and image sources"],
    summary: ["figure, figcaption y picture para imágenes con contexto o alternativas.", "figure, figcaption, and picture for images with context or alternatives."],
    prereq: ["m06-l01"],
    minutes: 11,
    exercises: ["ex-m06-05", "ex-m06-06", "ex-m06-07"],
    objectives: [["Relacionar una imagen con su leyenda.", "Relate an image to its caption."], ["Reconocer el propósito de picture y source.", "Recognize the purpose of picture and source."]],
    prose: ["`figure` agrupa una imagen y su leyenda; `figcaption` describe el contenido. La leyenda no sustituye al `alt`: uno describe la imagen y la otra aporta contexto.\n\n`picture` permite ofrecer fuentes alternativas según condiciones del navegador. `img` sigue siendo obligatorio dentro de picture como respaldo."],
    code: '<figure>\n  <img src="mapa.svg" alt="Mapa del centro de la ciudad.">\n  <figcaption>Centro histórico, 2026.</figcaption>\n</figure>',
    caption: ["figure relaciona imagen y contexto.", "figure relates image and context."],
    callout: ["La leyenda y el alt tienen funciones distintas; no los dupliques sin motivo.", "Caption and alt have different jobs; do not duplicate them without reason."],
    checklist: [["figure contiene la imagen.", "figure contains the image."], ["figcaption aporta contexto.", "figcaption adds context."], ["img conserva alt.", "img keeps alt."]],
    takeaways: [["figure agrupa contenido y leyenda.", "figure groups content and caption."], ["figcaption contextualiza.", "figcaption adds context."], ["picture ofrece fuentes alternativas.", "picture offers alternative sources."]],
    mistakes: [{ bad: "<figure><img src=\"mapa.svg\"></figure>", good: "<figure><img src=\"mapa.svg\" alt=\"Mapa del centro.\"><figcaption>Centro histórico.</figcaption></figure>", why: ["La imagen necesita alt y la figura necesita contexto.", "The image needs alt and the figure needs context."] }, { bad: "<picture><source srcset=\"a.svg\"></picture>", good: "<picture><source srcset=\"a.svg\"><img src=\"a.svg\" alt=\"Ejemplo\"></picture>", why: ["picture necesita un img de respaldo.", "picture needs a fallback img."] }],
    quiz: { prompt: ["¿Qué elemento agrupa imagen y leyenda?", "Which element groups an image and caption?"], options: [["a", "figure", "figure"], ["b", "picture", "picture"], ["c", "section", "section"]], answer: "a", explanation: ["figure agrupa contenido autocontenido y su leyenda.", "figure groups self-contained content and its caption."] },
  },
  {
    id: "m06-l03",
    moduleId: "m06",
    order: 3,
    title: ["Carga, tamaño y galería", "Loading, size, and gallery"],
    summary: ["Dimensiones, loading y una galería accesible con recursos locales.", "Dimensions, loading, and an accessible gallery with local resources."],
    prereq: ["m06-l02"],
    minutes: 10,
    exercises: ["ex-m06-08", "ex-m06-09", "ex-m06-10"],
    objectives: [["Reservar espacio para evitar saltos de diseño.", "Reserve space to avoid layout shifts."], ["Aplicar loading lazy con criterio.", "Apply loading lazy with judgment."]],
    prose: ["Declarar `width` y `height` ayuda al navegador a reservar espacio y reduce saltos cuando la imagen carga. Los valores son intrínsecos, no el tamaño CSS final.\n\n`loading=\"lazy\"` retrasa imágenes fuera de la pantalla. No lo uses en la imagen principal visible: puede empeorar la experiencia."],
    code: '<img src="foto.svg" alt="Fachada del museo" width="640" height="420" loading="lazy">',
    caption: ["Dimensiones y carga diferida para una imagen secundaria.", "Dimensions and lazy loading for a secondary image."],
    callout: ["Las dimensiones del atributo no son las dimensiones CSS.", "Attribute dimensions are not CSS dimensions."],
    checklist: [["Las imágenes tienen dimensiones cuando corresponde.", "Images have dimensions when appropriate."], ["La imagen principal no usa lazy.", "The main image does not use lazy."], ["La galería conserva alt útil.", "The gallery keeps useful alt."]],
    takeaways: [["width y height reservan espacio.", "width and height reserve space."], ["loading lazy es para imágenes secundarias.", "loading lazy is for secondary images."], ["La galería debe seguir siendo accesible.", "The gallery must remain accessible."]],
    mistakes: [{ bad: '<img src="foto.svg" alt="Foto" width="100%">', good: '<img src="foto.svg" alt="Foto" width="640" height="420">', why: ["width y height son números intrínsecos, no porcentajes CSS.", "width and height are intrinsic numbers, not CSS percentages."] }, { bad: '<img src="logo.svg" alt="Logo" loading="lazy">', good: '<img src="logo.svg" alt="Logo">', why: ["No conviene retrasar la imagen principal visible.", "Do not delay the main visible image."] }],
    quiz: { prompt: ["¿Para qué sirven width y height en img?", "What are width and height on img for?"], options: [["a", "Reservar espacio intrínseco", "Reserve intrinsic space"], ["b", "Cambiar el color", "Change color"], ["c", "Sustituir alt", "Replace alt"]], answer: "a", explanation: ["Ayudan a reservar espacio y reducir saltos.", "They help reserve space and reduce shifts."] },
  },
];

const ENGLISH_PROSE = {
  "m03-l01": "An opening tag starts with `<`, the element name, and ends with `>`. The closing tag adds `/` before the name. Content lives between them.\n\nElement names are case-insensitive in HTML, but the convention is lowercase. A closing mistake can change the whole tree.",
  "m03-l02": "An attribute appears inside the opening tag as `name=\"value\"`. The name has no spaces; the value is quoted to avoid ambiguity.\n\nSome attributes are boolean: their presence enables the behavior and they do not need a value. `disabled`, `required`, and `checked` are examples.",
  "m03-l03": "Valid HTML forms a tree: every child closes before its parent. Crossing tags produces a DOM different from what you wrote.\n\nThe content model matters: an `li` belongs in a list; a `td`, in a table row. The browser can repair errors, but meaning is lost.",
  "m03-l04": "Elements such as `img`, `br`, `hr`, `input`, `meta`, `link`, and `source` are void: they have no content or closing tag. In modern HTML write `<img>` or `<img />`; the slash is optional.\n\nClosing errors often go unnoticed because the browser repairs them. Use the warnings panel and inspect the DOM to catch them.",
  "m04-l01": "Headings describe the structure of content. `h1` is the main title; `h2` opens sections; `h3`, subsections. The level should reflect depth, not the size you want.\n\nDo not jump from `h1` to `h4` just because you want smaller text. Use CSS for appearance and keep the semantic hierarchy.",
  "m04-l02": "A paragraph is a unit of text. Do not use `br` to separate paragraphs: use another `p`. Whitespace in HTML collapses; multiple spaces or line breaks are not displayed as written.\n\n`br` is for a meaningful break inside the same block, such as an address or a poem.",
  "m04-l03": "`strong` indicates importance, seriousness, or urgency. `em` indicates emphasis in meaning; it can change how a sentence is read.\n\nBrowsers usually render them in bold and italic, but style is not the reason to choose them. If you only want a visual change, that belongs in CSS.",
  "m04-l04": "`blockquote` is a block quotation; `q` is a short inline quotation. `cite` identifies the title of a cited work, not the person speaking.\n\n`code` marks code fragments. `pre` preserves spaces and breaks. When you combine both, code becomes readable.",
  "m04-l05": "Long text becomes navigable with clear headings, short paragraphs, and restrained emphasis. Each section should be readable on its own.\n\nBefore finishing, check that the document has one main idea, a hierarchy without gaps, and enough text to explain the topic.",
  "m05-l01": "`ul` groups items without a required order; `ol` presents them in a sequence. In both cases, the direct children are `li`.\n\nA list is not a collection of paragraphs with bullets. Its semantic structure lets screen readers announce how many items there are and their position.",
  "m05-l02": "A sublist goes inside the `li` it belongs to, not loose inside the list. That keeps the relationship between the item and its details.\n\n`dl` groups term (`dt`) and description (`dd`) pairs. It is useful for glossaries and metadata, not as a substitute for a sequence of steps.",
  "m05-l03": "A link is created with `a` and an `href`. The text must describe the destination even out of context; \"click here\" says nothing.\n\nRelative paths point to nearby resources. This course does not load remote resources: use local destinations or `#` for examples.",
  "m05-l04": "`nav` groups navigation links. Not every group of links is a nav: a list of sources inside an article can be content, not main navigation.\n\nIf there are several nav regions, use `aria-label` or `aria-labelledby` to distinguish them. Visible link text remains essential.",
  "m06-l01": "`img` is a void element that loads an image from `src`. The `alt` attribute provides a textual alternative.\n\nIf the image conveys information, describe its function in context. If it is purely decorative, `alt=\"\"` prevents screen readers from announcing it. Never omit `alt` on an image.",
  "m06-l02": "`figure` groups an image and its caption; `figcaption` describes the content. The caption does not replace `alt`: one describes the image and the other adds context.\n\n`picture` offers alternative sources based on browser conditions. `img` is still required inside picture as a fallback.",
  "m06-l03": "Declaring `width` and `height` helps the browser reserve space and reduces shifts when the image loads. The values are intrinsic, not the final CSS size.\n\n`loading=\"lazy\"` delays off-screen images. Do not use it on the main visible image: it can make the experience worse.",
};

for (const spec of lessons) {
  if (spec.prose.length === 1) spec.prose.push(ENGLISH_PROSE[spec.id]);
}

async function main() {
  const courseDir = path.join(ROOT, "content/course");
  const m02Path = path.join(courseDir, "m02.json");
  const m02 = JSON.parse(await fs.readFile(m02Path, "utf8"));
  m02.module.lessons = [
    m02.module.lessons[0],
    ...lessons.filter((item) => item.moduleId === "m02").map(lesson),
  ];

  const modules = {
    m03: {
      id: "m03",
      number: 3,
      title: L("Elementos, etiquetas y anidamiento", "Elements, tags, and nesting"),
      summary: L(
        "Las piezas del marcado: etiquetas, atributos, contenido y relaciones padre-hijo.",
        "The pieces of markup: tags, attributes, content, and parent-child relationships."
      ),
      lessons: lessons.filter((item) => item.moduleId === "m03").map(lesson),
    },
    m04: {
      id: "m04",
      number: 4,
      title: L("Texto, encabezados y citas", "Text, headings, and quotations"),
      summary: L(
        "Cómo dar estructura y significado al texto: encabezados, párrafos, énfasis, citas y código.",
        "How to give text structure and meaning: headings, paragraphs, emphasis, quotations, and code."
      ),
      lessons: lessons.filter((item) => item.moduleId === "m04").map(lesson),
    },
    m05: {
      id: "m05",
      number: 5,
      title: L("Listas y enlaces", "Lists and links"),
      summary: L(
        "Listas con estructura, enlaces con destino y navegación comprensible.",
        "Structured lists, links with destinations, and understandable navigation."
      ),
      lessons: lessons.filter((item) => item.moduleId === "m05").map(lesson),
    },
    m06: {
      id: "m06",
      number: 6,
      title: L("Imágenes y texto alternativo", "Images and alternative text"),
      summary: L(
        "Imágenes informativas y decorativas, figuras, fuentes alternativas y carga responsable.",
        "Informative and decorative images, figures, alternative sources, and responsible loading."
      ),
      lessons: lessons.filter((item) => item.moduleId === "m06").map(lesson),
    },
  };

  await fs.writeFile(m02Path, JSON.stringify(m02, null, 2) + "\n", "utf8");
  for (const [id, module] of Object.entries(modules)) {
    await fs.writeFile(
      path.join(courseDir, `${id}.json`),
      JSON.stringify({ module }, null, 2) + "\n",
      "utf8"
    );
  }

  console.log(
    `Generated ${lessons.length} lessons: ${Object.entries(modules)
      .map(([id, module]) => `${id}:${module.lessons.length}`)
      .join(", ")}; m02 total ${m02.module.lessons.length}`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
