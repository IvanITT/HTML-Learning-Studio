/**
 * Phase 6 authoring helper: generates the 70 core exercises.
 * Requirement feedback is derived from the declarative check catalog so every
 * exercise has bilingual label/message/why/hint fields without inventing a
 * second parallel schema.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const L = (es, en) => ({ es, en });

const WHY = {
  "doc.doctype": ["Sin doctype, el navegador puede activar el modo quirks.", "Without a doctype, the browser may enter quirks mode."],
  "doc.lang": ["El idioma permite pronunciar y traducir el contenido correctamente.", "Language lets content be pronounced and translated correctly."],
  "doc.title": ["El título identifica la página fuera de su contexto.", "The title identifies the page out of context."],
  "doc.charset": ["La codificación correcta evita caracteres rotos.", "Correct encoding prevents broken characters."],
  "doc.viewport": ["El viewport prepara la página para pantallas pequeñas.", "The viewport prepares the page for small screens."],
  "element.exists": ["La estructura esperada necesita este elemento.", "The expected structure needs this element."],
  "element.absent": ["Las etiquetas obsoletas confunden la estructura y la accesibilidad.", "Obsolete tags confuse structure and accessibility."],
  "element.count": ["La cantidad correcta evita duplicados y páginas ambiguas.", "The right count prevents duplicates and ambiguous pages."],
  "element.attr": ["El atributo aporta información necesaria para este elemento.", "The attribute provides information this element needs."],
  "attribute.absent": ["Evita atributos que mezclan estructura con presentación.", "Avoid attributes that mix structure with presentation."],
  "element.text": ["El contenido textual es lo que las personas leen y los lectores anuncian.", "Text content is what people read and screen readers announce."],
  "element.child": ["La relación padre-hijo correcta conserva el significado.", "The correct parent-child relationship preserves meaning."],
  "element.parent": ["El elemento debe vivir dentro del contenedor adecuado.", "The element must live inside the right container."],
  "element.order": ["El orden del documento cambia cómo se interpreta y se navega.", "Document order changes how it is interpreted and navigated."],
  "element.uniqueIds": ["Los IDs deben ser únicos para que enlaces y etiquetas funcionen.", "IDs must be unique for links and labels to work."],
  "image.alt": ["Sin alternativa textual, la imagen no comunica a todos.", "Without a text alternative, the image does not communicate to everyone."],
  "list.structure": ["Una lista válida contiene elementos li directos.", "A valid list contains direct li children."],
  "table.headers": ["Las cabeceras relacionan cada dato con su significado.", "Headers relate each datum to its meaning."],
  "a11y.headingOrder": ["Una jerarquía sin saltos facilita la navegación.", "A hierarchy without gaps makes navigation easier."],
  "a11y.linkText": ["El texto del enlace debe describir su destino.", "Link text must describe its destination."],
  "a11y.formLabel": ["Cada control necesita un nombre accesible.", "Every control needs an accessible name."],
  "source.tagBalance": ["El marcado equilibrado produce un DOM predecible.", "Balanced markup produces a predictable DOM."],
};

const HINT = {
  "doc.doctype": ["Añade `<!DOCTYPE html>` en la primera línea.", "Add `<!DOCTYPE html>` on the first line."],
  "doc.lang": ["Añade `lang=\"es\"` al elemento `html`.", "Add `lang=\"es\"` to the `html` element."],
  "doc.title": ["Añade un `title` descriptivo dentro de `head`.", "Add a descriptive `title` inside `head`."],
  "doc.charset": ["Añade `<meta charset=\"utf-8\">` dentro de `head`.", "Add `<meta charset=\"utf-8\">` inside `head`."],
  "doc.viewport": ["Añade el meta viewport con `width=device-width`.", "Add the viewport meta with `width=device-width`."],
  "element.exists": ["Revisa que el elemento exista y esté escrito correctamente.", "Check that the element exists and is spelled correctly."],
  "element.absent": ["Elimina la etiqueta antigua y usa un elemento semántico.", "Remove the old tag and use a semantic element."],
  "element.count": ["Ajusta cuántos elementos de ese tipo aparecen.", "Adjust how many elements of that type appear."],
  "element.attr": ["Revisa el nombre y el valor del atributo.", "Check the attribute name and value."],
  "attribute.absent": ["Quita el atributo y expresa el estilo con CSS si hiciera falta.", "Remove the attribute and use CSS for presentation if needed."],
  "element.text": ["Añade texto suficiente y con sentido.", "Add enough meaningful text."],
  "element.child": ["Coloca el hijo directo dentro del padre correcto.", "Place the direct child inside the right parent."],
  "element.parent": ["Mueve el elemento dentro del contenedor adecuado.", "Move the element inside the right container."],
  "element.order": ["Reordena los bloques para que aparezcan como se leen.", "Reorder the blocks to match reading order."],
  "element.uniqueIds": ["Haz que cada `id` aparezca una sola vez.", "Make each `id` appear only once."],
  "image.alt": ["Añade un `alt` útil o vacío si la imagen es decorativa.", "Add useful alt, or empty alt if the image is decorative."],
  "list.structure": ["Usa `li` como hijos directos de la lista.", "Use `li` as direct children of the list."],
  "table.headers": ["Añade celdas `th` no vacías a la tabla.", "Add non-empty `th` cells to the table."],
  "a11y.headingOrder": ["No saltes niveles: h1, h2, h3.", "Do not skip levels: h1, h2, h3."],
  "a11y.linkText": ["Escribe un texto de enlace que describa el destino.", "Write link text that describes the destination."],
  "a11y.formLabel": ["Asocia una etiqueta al control con `for`/`id` o envoltura.", "Associate a label using for/id or wrapping."],
  "source.tagBalance": ["Cierra las etiquetas en el orden correcto.", "Close tags in the correct order."],
};

function labelFor(check) {
  const s = check.selector;
  switch (check.type) {
    case "doc.doctype": return L("Declaración de doctype", "Doctype declaration");
    case "doc.lang": return L("Idioma del documento", "Document language");
    case "doc.title": return L("Título descriptivo", "Descriptive title");
    case "doc.charset": return L("Codificación UTF-8", "UTF-8 encoding");
    case "doc.viewport": return L("Viewport móvil", "Mobile viewport");
    case "element.exists": return L(`Elemento ${s}`, `${s} element`);
    case "element.absent": return L(`Sin ${s}`, `No ${s}`);
    case "element.count": return L(`Cantidad de ${s}`, `Count of ${s}`);
    case "element.attr": return L(`${s} con ${check.name}`, `${s} with ${check.name}`);
    case "attribute.absent": return L(`Sin atributo ${check.name}`, `No ${check.name} attribute`);
    case "element.text": return L(`Texto en ${s}`, `Text in ${s}`);
    case "element.child": return L(`${s} con hijos ${check.childSelector}`, `${s} with ${check.childSelector} children`);
    case "element.parent": return L(`${s} dentro de ${check.parentSelector}`, `${s} inside ${check.parentSelector}`);
    case "element.order": return L(`${check.before} antes de ${check.after}`, `${check.before} before ${check.after}`);
    case "element.uniqueIds": return L("IDs únicos", "Unique IDs");
    case "image.alt": return L("Texto alternativo", "Alternative text");
    case "list.structure": return L("Estructura de lista", "List structure");
    case "table.headers": return L("Cabeceras de tabla", "Table headers");
    case "a11y.headingOrder": return L("Jerarquía de encabezados", "Heading hierarchy");
    case "a11y.linkText": return L("Enlaces con nombre", "Named links");
    case "a11y.formLabel": return L("Etiquetas de formulario", "Form labels");
    case "source.tagBalance": return L("Etiquetas equilibradas", "Balanced tags");
    default: return L(check.type, check.type);
  }
}

function starterFor(kind) {
  const skeleton = '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="utf-8">\n    <title>Práctica</title>\n  </head>\n  <body>\n    <p>Contenido incompleto.</p>\n  </body>\n</html>';
  if (kind === "broken") {
    return '<!DOCTYPE html>\n<html lang="es">\n  <head>\n    <meta charset="utf-8">\n    <title>Práctica</title>\n  </head>\n  <body>\n    <div><p>Contenido incompleto.</p>\n  </body>\n</html>';
  }
  if (kind === "fragment") {
    return "<h1>Práctica</h1>\n<p>Contenido incompleto.</p>";
  }
  return skeleton;
}

function page(spec) {
  const htmlAttrs = spec.htmlAttrs ?? 'lang="es"';
  const extra = spec.head ? `${spec.head}\n` : "";
  return `<!DOCTYPE html>\n<html ${htmlAttrs}>\n  <head>\n    <meta charset="utf-8">\n${extra}    <title>Práctica: ${spec.title[0]}</title>\n  </head>\n  <body>\n${spec.body.split("\n").map((line) => `    ${line}`).join("\n")}\n  </body>\n</html>`;
}

function exercise(spec) {
  const labels = spec.checks.map(labelFor);
  const requirements = spec.checks.map((check, index) => {
    const label = labels[index];
    const why = WHY[check.type];
    const hint = HINT[check.type];
    return {
      id: `r${index + 1}`,
      required: true,
      check,
      label,
      message: L(`No se cumple: ${label.es}.`, `Not met: ${label.en}.`),
      why: L(why[0], why[1]),
      hint: L(hint[0], hint[1]),
    };
  });
  const tasks = labels.map((label) => L(`Incluye: ${label.es}`, `Include: ${label.en}`));
  const hints = [
    L(`Empieza por: ${labels[0].es}.`, `Start with: ${labels[0].en}.`),
    labels[1]
      ? L(`Después revisa: ${labels[1].es}.`, `Then check: ${labels[1].en}.`)
      : L("Comprueba el documento completo y vuelve a intentarlo.", "Check the whole document and try again."),
  ];
  return {
    id: spec.id,
    moduleId: spec.moduleId,
    lessonId: spec.lessonId,
    order: spec.order,
    type: spec.type ?? "build",
    difficulty: spec.difficulty ?? 1,
    estimatedMinutes: spec.minutes ?? 6,
    title: L(spec.title[0], spec.title[1]),
    brief: L(spec.brief[0], spec.brief[1]),
    task: {
      es: tasks.map((task) => task.es),
      en: tasks.map((task) => task.en),
    },
    starter: starterFor(spec.starter ?? "skeleton"),
    requirements,
    hints,
    successMessage: L(
      `Documento correcto. Has practicado: ${spec.title[0]}.`,
      `Correct document. You practiced: ${spec.title[1]}.`
    ),
    solution: page(spec),
    tags: spec.tags ?? ["html"],
    concepts: spec.concepts ?? ["html"],
  };
}

const m01 = [
  {
    id: "ex-m01-02", lessonId: "m01-l01", order: 2, title: ["Doctype e idioma", "Doctype and language"],
    brief: ["Empieza un documento válido con las dos declaraciones que el navegador necesita antes de leer el contenido.", "Start a valid document with the two declarations the browser needs before reading content."],
    body: "<main>\n  <h1>Mi página</h1>\n  <p>Una página válida empieza con intención.</p>\n</main>",
    checks: [{ type: "doc.doctype" }, { type: "doc.lang", pattern: "^[a-z]{2,3}(-[A-Za-z0-9-]+)*$" }],
    starter: "fragment", tags: ["document-structure", "doctype"], concepts: ["doctype", "lang"],
  },
  {
    id: "ex-m01-03", lessonId: "m01-l01", order: 3, title: ["Título y codificación", "Title and encoding"],
    brief: ["Completa el head para que la pestaña tenga nombre y los acentos se muestren correctamente.", "Complete the head so the tab has a name and accents render correctly."],
    body: "<main>\n  <h1>Hola</h1>\n  <p>Una página pequeña pero completa.</p>\n</main>",
    checks: [{ type: "doc.charset" }, { type: "doc.title", minLength: 5 }],
    starter: "fragment", tags: ["head", "metadata"], concepts: ["title", "charset"],
  },
  {
    id: "ex-m01-04", lessonId: "m01-l02", order: 4, title: ["Un DOM predecible", "A predictable DOM"],
    brief: ["Corrige el marcado para que el navegador no tenga que adivinar dónde termina cada bloque.", "Fix the markup so the browser does not have to guess where each block ends."],
    body: "<main>\n  <h1>DOM predecible</h1>\n  <p>Las etiquetas se abren y se cierran en orden.</p>\n</main>",
    checks: [{ type: "source.tagBalance" }, { type: "element.exists", selector: "main" }],
    starter: "broken", type: "fix", tags: ["parser", "nesting"], concepts: ["dom", "tagBalance"],
  },
  {
    id: "ex-m01-05", lessonId: "m01-l02", order: 5, title: ["Etiquetas equilibradas", "Balanced tags"],
    brief: ["Repara el cierre que falta y conserva el párrafo dentro de su sección.", "Repair the missing closing tag and keep the paragraph inside its section."],
    body: "<section>\n  <h2>Sección</h2>\n  <p>Texto dentro de la sección.</p>\n</section>",
    checks: [{ type: "source.tagBalance" }, { type: "element.parent", selector: "p", parentSelector: "section" }],
    starter: "broken", type: "fix", tags: ["parser", "nesting"], concepts: ["section", "balance"],
  },
  {
    id: "ex-m01-06", lessonId: "m01-l02", order: 6, title: ["Estructura del encabezado", "Heading structure"],
    brief: ["Da a la página un título principal y una sección clara sin romper la jerarquía.", "Give the page a main title and a clear section without breaking the hierarchy."],
    body: "<main>\n  <h1>Guía</h1>\n  <h2>Primera sección</h2>\n  <p>Contenido de la sección.</p>\n</main>",
    checks: [{ type: "a11y.headingOrder" }, { type: "element.count", selector: "h1", min: 1, max: 1 }],
    starter: "skeleton", tags: ["headings", "outline"], concepts: ["h1", "h2"],
  },
  {
    id: "ex-m01-07", lessonId: "m01-l03", order: 7, title: ["Semántica de página", "Page semantics"],
    brief: ["Organiza la página con cabecera, contenido principal y pie en lugar de divs genéricos.", "Organize the page with a header, main content, and footer instead of generic divs."],
    body: "<header>\n  <h1>Mi sitio</h1>\n</header>\n<main>\n  <p>Contenido principal.</p>\n</main>\n<footer>\n  <p>Pie de página.</p>\n</footer>",
    checks: [
      { type: "element.exists", selector: "header" },
      { type: "element.exists", selector: "main" },
      { type: "element.exists", selector: "footer" },
    ],
    starter: "skeleton", tags: ["semantics", "landmarks"], concepts: ["header", "main", "footer"],
  },
  {
    id: "ex-m01-08", lessonId: "m01-l03", order: 8, title: ["Un solo h1", "A single h1"],
    brief: ["Deja un único encabezado principal con texto legible.", "Keep a single main heading with readable text."],
    body: "<main>\n  <h1>Ada Lovelace</h1>\n  <p>Una página con un encabezado claro.</p>\n</main>",
    checks: [
      { type: "element.count", selector: "h1", min: 1, max: 1 },
      { type: "element.text", selector: "h1", minLength: 2 },
    ],
    starter: "skeleton", tags: ["headings"], concepts: ["h1", "headings"],
  },
  {
    id: "ex-m01-09", lessonId: "m01-l03", order: 9, title: ["Énfasis semántico", "Semantic emphasis"],
    brief: ["Marca una idea importante y un matiz de significado dentro de un párrafo.", "Mark an important idea and a nuance of meaning inside a paragraph."],
    body: "<p>El <strong>primer algoritmo</strong> fue un hito y cambió <em>para siempre</em> la historia.</p>",
    checks: [{ type: "element.text", selector: "strong", minLength: 1 }, { type: "element.text", selector: "em", minLength: 1 }],
    starter: "skeleton", tags: ["text", "semantics"], concepts: ["strong", "em"],
  },
  {
    id: "ex-m01-10", lessonId: "m01-l03", order: 10, title: ["Página base completa", "Complete base page"],
    brief: ["Reúne doctype, idioma, título, codificación y contenido en un documento coherente.", "Combine doctype, language, title, encoding, and content in a coherent document."],
    body: "<main>\n  <h1>Mi primera página</h1>\n  <p>El documento ya está completo.</p>\n</main>",
    checks: [{ type: "doc.doctype" }, { type: "doc.lang" }, { type: "doc.title", minLength: 5 }, { type: "doc.charset" }],
    starter: "fragment", tags: ["document-structure"], concepts: ["doctype", "html", "head", "body"],
  },
];

const m02 = [
  {
    id: "ex-m02-01", lessonId: "m02-l01", order: 1, title: ["Documento completo", "Complete document"],
    brief: ["Comprueba que el documento declara doctype, idioma, título y codificación.", "Check that the document declares doctype, language, title, and encoding."],
    body: "<main>\n  <h1>Documento</h1>\n</main>", starter: "fragment",
    checks: [{ type: "doc.doctype" }, { type: "doc.lang" }, { type: "doc.title", minLength: 5 }, { type: "doc.charset" }],
    tags: ["document", "metadata"], concepts: ["doctype", "lang", "title", "charset"],
  },
  {
    id: "ex-m02-02", lessonId: "m02-l01", order: 2, title: ["Codificación correcta", "Correct encoding"],
    brief: ["Asegura que el navegador interpreta los acentos con UTF-8.", "Make sure the browser interprets accents with UTF-8."],
    body: "<p>Mañana, mañana.</p>", starter: "fragment",
    checks: [{ type: "doc.charset" }, { type: "doc.title", minLength: 5 }],
    tags: ["head", "encoding"], concepts: ["charset", "utf-8"],
  },
  {
    id: "ex-m02-03", lessonId: "m02-l01", order: 3, title: ["Título descriptivo", "Descriptive title"],
    brief: ["Escribe un título que identifique la página fuera de contexto.", "Write a title that identifies the page out of context."],
    body: "<main>\n  <h1>Recetas</h1>\n  <p>Recetas sencillas para cada día.</p>\n</main>", starter: "fragment",
    checks: [{ type: "doc.title", minLength: 10 }, { type: "element.text", selector: "h1", minLength: 3 }],
    tags: ["head", "title"], concepts: ["title", "h1"],
  },
  {
    id: "ex-m02-04", lessonId: "m02-l02", order: 4, title: ["Esqueleto explícito", "Explicit skeleton"],
    brief: ["Comprueba la raíz, el head y el título como partes del mismo árbol.", "Check the root, head, and title as parts of one tree."],
    body: "<main>\n  <h1>Esqueleto</h1>\n</main>", starter: "fragment",
    checks: [{ type: "doc.doctype" }, { type: "element.child", selector: "head", childSelector: "title" }],
    tags: ["structure", "head"], concepts: ["html", "head", "title"],
  },
  {
    id: "ex-m02-05", lessonId: "m02-l02", order: 5, title: ["head antes de body", "head before body"],
    brief: ["Revisa el orden del documento y el nombre de la pestaña.", "Review document order and the tab title."],
    body: "<main>\n  <h1>Orden</h1>\n</main>", starter: "fragment",
    checks: [{ type: "element.order", before: "head", after: "body" }, { type: "doc.title", minLength: 5 }],
    tags: ["structure", "order"], concepts: ["head", "body", "order"],
  },
  {
    id: "ex-m02-06", lessonId: "m02-l02", order: 6, title: ["Contenido dentro de body", "Content inside body"],
    brief: ["Mueve el contenido visible al lugar que le corresponde.", "Move visible content to its proper place."],
    body: "<main>\n  <h1>Contenido visible</h1>\n  <p>Todo está dentro de body.</p>\n</main>", starter: "fragment",
    checks: [{ type: "element.parent", selector: "main", parentSelector: "body" }, { type: "element.exists", selector: "h1" }],
    tags: ["structure", "body"], concepts: ["body", "main"],
  },
  {
    id: "ex-m02-07", lessonId: "m02-l03", order: 7, title: ["Idioma principal", "Main language"],
    brief: ["Declara el idioma principal en la raíz del documento.", "Declare the main language on the document root."],
    body: "<main>\n  <h1>Idioma</h1>\n</main>", starter: "fragment",
    checks: [{ type: "doc.doctype" }, { type: "doc.lang", pattern: "^[a-z]{2,3}(-[A-Za-z0-9-]+)*$" }],
    tags: ["lang", "document"], concepts: ["lang", "doctype"],
  },
  {
    id: "ex-m02-08", lessonId: "m02-l03", order: 8, title: ["Dirección del texto", "Text direction"],
    brief: ["Declara la dirección izquierda a derecha de forma explícita.", "Declare left-to-right direction explicitly."],
    body: "<p>Texto en español.</p>", starter: "fragment", htmlAttrs: 'lang="es" dir="ltr"',
    checks: [{ type: "element.attr", selector: "html", name: "dir", equals: "ltr" }, { type: "doc.lang" }],
    tags: ["lang", "direction"], concepts: ["dir", "ltr"],
  },
  {
    id: "ex-m02-09", lessonId: "m02-l03", order: 9, title: ["Idioma en un fragmento", "Language in a fragment"],
    brief: ["Marca un fragmento en otro idioma sin cambiar el idioma principal.", "Mark a fragment in another language without changing the main language."],
    body: '<p>Texto principal.</p>\n<p lang="en">This is an English fragment.</p>', starter: "fragment",
    checks: [{ type: "doc.lang" }, { type: "element.attr", selector: 'p[lang="en"]', name: "lang", equals: "en" }],
    tags: ["lang", "content"], concepts: ["lang", "fragment"],
  },
  {
    id: "ex-m02-10", lessonId: "m02-l04", order: 10, title: ["Viewport móvil", "Mobile viewport"],
    brief: ["Prepara la página para que los navegadores móviles usen el ancho real.", "Prepare the page so mobile browsers use the real width."],
    body: "<main>\n  <h1>Móvil</h1>\n</main>", starter: "fragment",
    head: '    <meta name="viewport" content="width=device-width, initial-scale=1">',
    checks: [{ type: "doc.viewport" }, { type: "doc.title", minLength: 5 }],
    tags: ["viewport", "metadata"], concepts: ["viewport", "mobile"],
  },
  {
    id: "ex-m02-11", lessonId: "m02-l04", order: 11, title: ["Descripción de página", "Page description"],
    brief: ["Añade una descripción breve que pueda usarse en una vista previa.", "Add a short description that can be used in a preview."],
    body: "<main>\n  <h1>Descripción</h1>\n</main>", starter: "fragment",
    head: '    <meta name="description" content="Una página breve sobre estructura HTML.">',
    checks: [{ type: "doc.charset" }, { type: "element.attr", selector: 'meta[name="description"]', name: "content", minCount: 1 }],
    tags: ["metadata", "head"], concepts: ["description", "meta"],
  },
  {
    id: "ex-m02-12", lessonId: "m02-l04", order: 12, title: ["Head completo", "Complete head"],
    brief: ["Reúne codificación, viewport, título y descripción en un head ordenado.", "Combine encoding, viewport, title, and description in an ordered head."],
    body: "<main>\n  <h1>Head completo</h1>\n</main>", starter: "fragment",
    head: '    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <meta name="description" content="Un ejemplo de metadatos básicos.">',
    checks: [
      { type: "doc.charset" }, { type: "doc.viewport" }, { type: "doc.title", minLength: 5 },
      { type: "element.attr", selector: 'meta[name="description"]', name: "content", minCount: 1 },
    ],
    tags: ["metadata", "head"], concepts: ["charset", "viewport", "title", "description"],
  },
];

const m03 = [
  {
    id: "ex-m03-01", lessonId: "m03-l01", order: 1, title: ["Etiqueta y cierre", "Tag and closing"],
    brief: ["Escribe una sección con un párrafo y comprueba que ambas etiquetas se cierran.", "Write a section with a paragraph and check that both tags close."],
    body: "<section>\n  <p>Texto dentro de la sección.</p>\n</section>",
    checks: [{ type: "element.exists", selector: "section" }, { type: "element.text", selector: "p", minLength: 5 }],
    tags: ["tags", "syntax"], concepts: ["section", "p", "closing"],
  },
  {
    id: "ex-m03-02", lessonId: "m03-l01", order: 2, title: ["Nombre y contenido", "Name and content"],
    brief: ["Construye un artículo con un encabezado y un párrafo dentro.", "Build an article with a heading and a paragraph inside."],
    body: "<article>\n  <h1>Artículo</h1>\n  <p>Un párrafo dentro del artículo.</p>\n</article>",
    checks: [
      { type: "element.parent", selector: "h1", parentSelector: "article" },
      { type: "element.parent", selector: "p", parentSelector: "article" },
    ],
    tags: ["nesting", "article"], concepts: ["article", "h1", "p"],
  },
  {
    id: "ex-m03-03", lessonId: "m03-l01", order: 3, title: ["Etiquetas balanceadas", "Balanced tags"],
    brief: ["Corrige el marcado roto sin perder el contenido.", "Fix the broken markup without losing content."],
    body: "<div>\n  <p>Contenido corregido.</p>\n</div>", starter: "broken", type: "fix",
    checks: [{ type: "source.tagBalance" }, { type: "element.exists", selector: "div" }],
    tags: ["parser", "fix"], concepts: ["balance", "div"],
  },
  {
    id: "ex-m03-04", lessonId: "m03-l02", order: 4, title: ["Atributos con valor", "Valued attributes"],
    brief: ["Añade fuente y texto alternativo a una imagen.", "Add a source and alternative text to an image."],
    body: '<img src="grafico.svg" alt="Gráfico de ventas">',
    checks: [
      { type: "element.attr", selector: "img", name: "src", minCount: 1 },
      { type: "image.alt" },
    ],
    tags: ["attributes", "images"], concepts: ["src", "alt"],
  },
  {
    id: "ex-m03-05", lessonId: "m03-l02", order: 5, title: ["Atributos booleanos", "Boolean attributes"],
    brief: ["Marca un campo como obligatorio y crea un botón de envío.", "Mark a field as required and create a submit button."],
    body: '<form>\n  <label for="nombre">Nombre</label>\n  <input id="nombre" type="text" name="nombre" required>\n  <button type="submit">Enviar</button>\n</form>',
    checks: [
      { type: "element.attr", selector: "input", name: "required", minCount: 1 },
      { type: "element.text", selector: "button", minLength: 3 },
    ],
    tags: ["attributes", "forms"], concepts: ["required", "button"],
  },
  {
    id: "ex-m03-06", lessonId: "m03-l02", order: 6, title: ["Atributos seguros", "Safe attributes"],
    brief: ["Usa una clase y evita atributos de presentación en el marcado.", "Use a class and avoid presentation attributes in markup."],
    body: '<section class="tarjeta">\n  <p>Contenido de la tarjeta.</p>\n</section>',
    checks: [
      { type: "element.attr", selector: "section", name: "class", equals: "tarjeta" },
      { type: "attribute.absent", selector: "*", name: "style" },
    ],
    tags: ["attributes", "separation"], concepts: ["class", "style"],
  },
  {
    id: "ex-m03-07", lessonId: "m03-l03", order: 7, title: ["Hijo directo", "Direct child"],
    brief: ["Construye una lista con dos elementos li directos.", "Build a list with two direct li children."],
    body: "<ul>\n  <li>Primero</li>\n  <li>Segundo</li>\n</ul>",
    checks: [
      { type: "list.structure" },
      { type: "element.child", selector: "ul", childSelector: "li", minCount: 2 },
    ],
    tags: ["nesting", "lists"], concepts: ["ul", "li"],
  },
  {
    id: "ex-m03-08", lessonId: "m03-l03", order: 8, title: ["Ancestro correcto", "Correct ancestor"],
    brief: ["Coloca un encabezado y un párrafo dentro de un artículo.", "Place a heading and paragraph inside an article."],
    body: "<article>\n  <h1>Título</h1>\n  <p>Texto del artículo.</p>\n</article>",
    checks: [
      { type: "element.parent", selector: "h1", parentSelector: "article" },
      { type: "element.parent", selector: "p", parentSelector: "article" },
    ],
    tags: ["nesting", "article"], concepts: ["article", "parent"],
  },
  {
    id: "ex-m03-09", lessonId: "m03-l03", order: 9, title: ["Anidamiento sin cruces", "Nesting without crossings"],
    brief: ["Repara el cruce de etiquetas y conserva el párrafo dentro de la sección.", "Repair the crossed tags and keep the paragraph inside the section."],
    body: "<div>\n  <section>\n    <p>Texto anidado.</p>\n  </section>\n</div>", starter: "broken", type: "fix",
    checks: [
      { type: "source.tagBalance" },
      { type: "element.parent", selector: "p", parentSelector: "section" },
    ],
    tags: ["nesting", "parser"], concepts: ["nesting", "section"],
  },
  {
    id: "ex-m03-10", lessonId: "m03-l04", order: 10, title: ["Elementos vacíos", "Void elements"],
    brief: ["Inserta un salto de línea y una imagen sin cerrar etiquetas que no lo necesitan.", "Insert a line break and an image without closing tags that do not need one."],
    body: '<p>Línea uno<br>Línea dos</p>\n<img src="flor.svg" alt="Una flor">',
    checks: [
      { type: "element.exists", selector: "br" },
      { type: "image.alt" },
    ],
    tags: ["void", "images"], concepts: ["br", "img"],
  },
  {
    id: "ex-m03-11", lessonId: "m03-l04", order: 11, title: ["Sin etiquetas obsoletas", "No obsolete tags"],
    brief: ["Sustituye etiquetas antiguas por estructura moderna.", "Replace old tags with modern structure."],
    body: "<main>\n  <h1>Título</h1>\n  <p>Contenido moderno.</p>\n</main>",
    checks: [
      { type: "element.exists", selector: "main" },
      { type: "element.absent", selector: "font, center, marquee" },
    ],
    tags: ["obsolete", "semantics"], concepts: ["main", "obsolete"],
  },
  {
    id: "ex-m03-12", lessonId: "m03-l04", order: 12, title: ["Documento corregido", "Corrected document"],
    brief: ["Corrige el cierre y deja una sección con encabezado y párrafo.", "Fix the closing and leave a section with a heading and paragraph."],
    body: "<section>\n  <h2>Sección</h2>\n  <p>Contenido corregido.</p>\n</section>", starter: "broken", type: "fix",
    checks: [
      { type: "source.tagBalance" },
      { type: "element.exists", selector: "section" },
      { type: "element.text", selector: "p", minLength: 5 },
    ],
    tags: ["parser", "fix"], concepts: ["section", "balance"],
  },
];

const m04 = [
  {
    id: "ex-m04-01", lessonId: "m04-l01", order: 1, title: ["Un h1 por página", "One h1 per page"],
    brief: ["Escribe un encabezado principal único y con texto claro.", "Write a unique main heading with clear text."],
    body: "<main>\n  <h1>Guía de HTML</h1>\n  <p>Una introducción breve.</p>\n</main>",
    checks: [
      { type: "element.count", selector: "h1", min: 1, max: 1 },
      { type: "element.text", selector: "h1", minLength: 5 },
    ],
    tags: ["headings"], concepts: ["h1"],
  },
  {
    id: "ex-m04-02", lessonId: "m04-l01", order: 2, title: ["Jerarquía sin saltos", "Hierarchy without gaps"],
    brief: ["Ordena h1, h2 y h3 sin saltarte niveles.", "Order h1, h2, and h3 without skipping levels."],
    body: "<main>\n  <h1>Guía</h1>\n  <h2>Sección</h2>\n  <h3>Detalle</h3>\n</main>",
    checks: [
      { type: "element.exists", selector: "h1" },
      { type: "a11y.headingOrder" },
    ],
    tags: ["headings", "outline"], concepts: ["h1", "h2", "h3"],
  },
  {
    id: "ex-m04-03", lessonId: "m04-l01", order: 3, title: ["Encabezados descriptivos", "Descriptive headings"],
    brief: ["Haz que los encabezados expliquen el contenido de cada sección.", "Make headings explain each section's content."],
    body: "<article>\n  <h1>Guía de estructura</h1>\n  <h2>El documento</h2>\n  <p>Contenido de la sección.</p>\n</article>",
    checks: [
      { type: "element.text", selector: "h1", minLength: 10 },
      { type: "element.text", selector: "h2", minLength: 5 },
    ],
    tags: ["headings", "text"], concepts: ["h1", "h2"],
  },
  {
    id: "ex-m04-04", lessonId: "m04-l02", order: 4, title: ["Párrafos separados", "Separate paragraphs"],
    brief: ["Divide dos ideas en dos párrafos, no en una cadena de saltos.", "Split two ideas into two paragraphs, not a chain of breaks."],
    body: "<p>La primera idea tiene su propio párrafo.</p>\n<p>La segunda idea también.</p>",
    checks: [
      { type: "element.count", selector: "p", min: 2, max: 4 },
      { type: "element.text", selector: "p", minLength: 10 },
    ],
    tags: ["text", "paragraphs"], concepts: ["p"],
  },
  {
    id: "ex-m04-05", lessonId: "m04-l02", order: 5, title: ["Un salto de línea", "One line break"],
    brief: ["Usa un salto intencional dentro de un mismo párrafo.", "Use one intentional break inside a paragraph."],
    body: "<p>Línea uno<br>Línea dos</p>",
    checks: [
      { type: "element.exists", selector: "br" },
      { type: "element.text", selector: "p", minLength: 10 },
    ],
    tags: ["text", "br"], concepts: ["br", "p"],
  },
  {
    id: "ex-m04-06", lessonId: "m04-l02", order: 6, title: ["Texto legible", "Readable text"],
    brief: ["Escribe un párrafo completo y comprensible.", "Write a complete, understandable paragraph."],
    body: "<p>Un párrafo completo explica una idea con suficiente contexto para ser comprendido.</p>",
    checks: [{ type: "element.text", selector: "p", minLength: 40 }],
    tags: ["text", "writing"], concepts: ["p", "readability"],
  },
  {
    id: "ex-m04-07", lessonId: "m04-l03", order: 7, title: ["Importancia", "Importance"],
    brief: ["Marca una palabra importante con strong, no solo con negrita.", "Mark an important word with strong, not just bold."],
    body: "<p>El <strong>plazo</strong> termina el viernes.</p>",
    checks: [
      { type: "element.text", selector: "strong", minLength: 1 },
      { type: "element.text", selector: "p", minLength: 15 },
    ],
    tags: ["emphasis", "semantics"], concepts: ["strong"],
  },
  {
    id: "ex-m04-08", lessonId: "m04-l03", order: 8, title: ["Énfasis", "Emphasis"],
    brief: ["Marca un matiz de significado con em.", "Mark a nuance of meaning with em."],
    body: "<p>No <em>siempre</em> es necesario añadir más etiquetas.</p>",
    checks: [{ type: "element.text", selector: "em", minLength: 1 }],
    tags: ["emphasis", "semantics"], concepts: ["em"],
  },
  {
    id: "ex-m04-09", lessonId: "m04-l03", order: 9, title: ["Sin abuso de énfasis", "No emphasis overload"],
    brief: ["Usa un strong y un em, sin llenar el párrafo de etiquetas.", "Use one strong and one em without filling the paragraph with tags."],
    body: "<p>El <strong>plazo</strong> importa, pero el <em>contexto</em> también.</p>",
    checks: [
      { type: "element.count", selector: "strong", min: 1, max: 1 },
      { type: "element.count", selector: "em", min: 1, max: 1 },
    ],
    tags: ["emphasis", "count"], concepts: ["strong", "em"],
  },
  {
    id: "ex-m04-10", lessonId: "m04-l04", order: 10, title: ["Cita en bloque", "Block quotation"],
    brief: ["Construye una cita en bloque con su fuente.", "Build a block quotation with its source."],
    body: '<blockquote>\n  <p>La simplicidad es la máxima sofisticación.</p>\n  <footer>— <cite>Leonardo da Vinci</cite></footer>\n</blockquote>',
    checks: [
      { type: "element.exists", selector: "blockquote" },
      { type: "element.text", selector: "cite", minLength: 3 },
    ],
    tags: ["text", "quotations"], concepts: ["blockquote", "cite"],
  },
  {
    id: "ex-m04-11", lessonId: "m04-l04", order: 11, title: ["Código en línea", "Inline code"],
    brief: ["Marca un fragmento de código dentro de una frase.", "Mark a code fragment inside a sentence."],
    body: "<p>Usa <code>&lt;code&gt;</code> para código en línea.</p>",
    checks: [
      { type: "element.text", selector: "code", minLength: 5 },
      { type: "element.parent", selector: "code", parentSelector: "p" },
    ],
    tags: ["text", "code"], concepts: ["code"],
  },
  {
    id: "ex-m04-12", lessonId: "m04-l04", order: 12, title: ["Texto preformateado", "Preformatted text"],
    brief: ["Conserva espacios y saltos dentro de pre.", "Preserve spaces and breaks inside pre."],
    body: "<pre><code>  const x = 1;\n  console.log(x);</code></pre>",
    checks: [
      { type: "element.exists", selector: "pre" },
      { type: "element.parent", selector: "code", parentSelector: "pre" },
    ],
    tags: ["text", "pre"], concepts: ["pre", "code"],
  },
  {
    id: "ex-m04-13", lessonId: "m04-l05", order: 13, title: ["Artículo estructurado", "Structured article"],
    brief: ["Organiza un artículo con h1, secciones y párrafos.", "Organize an article with h1, sections, and paragraphs."],
    body: "<article>\n  <h1>Guía de HTML</h1>\n  <p>Una introducción al documento.</p>\n  <h2>Estructura</h2>\n  <p>Los encabezados organizan el contenido.</p>\n</article>",
    checks: [
      { type: "element.count", selector: "h1", min: 1, max: 1 },
      { type: "a11y.headingOrder" },
      { type: "element.count", selector: "p", min: 2, max: 5 },
    ],
    tags: ["article", "structure"], concepts: ["article", "headings"],
  },
  {
    id: "ex-m04-14", lessonId: "m04-l05", order: 14, title: ["Página de texto completa", "Complete text page"],
    brief: ["Reúne un artículo completo con estructura y contenido suficiente.", "Combine a complete article with structure and enough content."],
    body: "<main>\n  <article>\n    <h1>Texto completo</h1>\n    <p>Una introducción clara.</p>\n    <h2>Desarrollo</h2>\n    <p>Un párrafo con contexto y detalle.</p>\n  </article>\n</main>",
    checks: [
      { type: "element.exists", selector: "article" },
      { type: "element.exists", selector: "main" },
      { type: "a11y.headingOrder" },
    ],
    tags: ["article", "page"], concepts: ["main", "article"],
  },
];

const m05 = [
  {
    id: "ex-m05-01", lessonId: "m05-l01", order: 1, title: ["Lista no ordenada", "Unordered list"],
    brief: ["Agrupa ingredientes en una lista sin orden.", "Group ingredients in an unordered list."],
    body: "<ul>\n  <li>Harina</li>\n  <li>Agua</li>\n</ul>",
    checks: [
      { type: "list.structure" },
      { type: "element.child", selector: "ul", childSelector: "li", minCount: 2 },
    ],
    tags: ["lists"], concepts: ["ul", "li"],
  },
  {
    id: "ex-m05-02", lessonId: "m05-l01", order: 2, title: ["Lista ordenada", "Ordered list"],
    brief: ["Convierte los pasos en una secuencia ordenada.", "Turn the steps into an ordered sequence."],
    body: "<h2>Pasos</h2>\n<ol>\n  <li>Mezcla</li>\n  <li>Hornea</li>\n</ol>",
    checks: [
      { type: "element.exists", selector: "ol" },
      { type: "list.structure", selector: "ol" },
    ],
    tags: ["lists", "order"], concepts: ["ol", "li"],
  },
  {
    id: "ex-m05-03", lessonId: "m05-l01", order: 3, title: ["Tipo de lista", "List type"],
    brief: ["Elige la lista adecuada para una secuencia.", "Choose the right list for a sequence."],
    body: "<h2>Receta</h2>\n<ol>\n  <li>Prepara</li>\n  <li>Cocina</li>\n  <li>Sirve</li>\n</ol>",
    checks: [
      { type: "element.exists", selector: "ol" },
      { type: "element.text", selector: "li", minLength: 3 },
    ],
    tags: ["lists", "semantics"], concepts: ["ol", "sequence"],
  },
  {
    id: "ex-m05-04", lessonId: "m05-l02", order: 4, title: ["Sublista anidada", "Nested sublist"],
    brief: ["Anida una sublista dentro del elemento que la contiene.", "Nest a sublist inside its parent item."],
    body: "<ul>\n  <li>Frutas\n    <ul>\n      <li>Manzana</li>\n      <li>Pera</li>\n    </ul>\n  </li>\n</ul>",
    checks: [
      { type: "list.structure" },
      { type: "element.parent", selector: "ul ul", parentSelector: "li" },
    ],
    tags: ["lists", "nesting"], concepts: ["nested lists"],
  },
  {
    id: "ex-m05-05", lessonId: "m05-l02", order: 5, title: ["Lista de descripción", "Description list"],
    brief: ["Crea un par término-definición para un glosario.", "Create a term-definition pair for a glossary."],
    body: "<dl>\n  <dt>HTML</dt>\n  <dd>Lenguaje de marcado para la web.</dd>\n</dl>",
    checks: [
      { type: "element.child", selector: "dl", childSelector: "dt" },
      { type: "element.child", selector: "dl", childSelector: "dd" },
    ],
    tags: ["lists", "definitions"], concepts: ["dl", "dt", "dd"],
  },
  {
    id: "ex-m05-06", lessonId: "m05-l02", order: 6, title: ["Estructura de definición", "Definition structure"],
    brief: ["Relaciona término y descripción dentro de la misma lista.", "Relate term and description inside the same list."],
    body: "<dl>\n  <dt>Accesibilidad</dt>\n  <dd>Diseñar para que todas las personas puedan usar la web.</dd>\n</dl>",
    checks: [
      { type: "element.parent", selector: "dt", parentSelector: "dl" },
      { type: "element.parent", selector: "dd", parentSelector: "dl" },
      { type: "element.text", selector: "dd", minLength: 10 },
    ],
    tags: ["lists", "definitions"], concepts: ["dl", "dt", "dd"],
  },
  {
    id: "ex-m05-07", lessonId: "m05-l03", order: 7, title: ["Enlace con destino", "Link with destination"],
    brief: ["Crea un enlace local con texto descriptivo.", "Create a local link with descriptive text."],
    body: '<a href="#contacto">Contacto</a>',
    checks: [
      { type: "element.attr", selector: "a", name: "href", equals: "#contacto" },
      { type: "a11y.linkText" },
    ],
    tags: ["links"], concepts: ["a", "href"],
  },
  {
    id: "ex-m05-08", lessonId: "m05-l03", order: 8, title: ["Texto de enlace", "Link text"],
    brief: ["Escribe dos enlaces que se entiendan fuera de contexto.", "Write two links that make sense out of context."],
    body: '<nav aria-label="Principal">\n  <a href="#inicio">Inicio</a>\n  <a href="#contacto">Contacto</a>\n</nav>',
    checks: [
      { type: "a11y.linkText" },
      { type: "element.count", selector: "a", min: 2, max: 2 },
    ],
    tags: ["links", "a11y"], concepts: ["link text"],
  },
  {
    id: "ex-m05-09", lessonId: "m05-l03", order: 9, title: ["Enlaces útiles", "Useful links"],
    brief: ["Enlaza una guía con un texto que describa el destino.", "Link a guide with text that describes the destination."],
    body: '<p>Lee la <a href="#guia">guía completa</a> antes de empezar.</p>',
    checks: [
      { type: "a11y.linkText" },
      { type: "element.attr", selector: "a", name: "href", minCount: 1 },
    ],
    tags: ["links", "content"], concepts: ["a", "href"],
  },
  {
    id: "ex-m05-10", lessonId: "m05-l04", order: 10, title: ["Región de navegación", "Navigation region"],
    brief: ["Agrupa los enlaces principales dentro de nav y dale un nombre.", "Group the main links inside nav and give it a name."],
    body: '<nav aria-label="Principal">\n  <a href="#inicio">Inicio</a>\n</nav>',
    checks: [
      { type: "element.exists", selector: "nav" },
      { type: "element.attr", selector: "nav", name: "aria-label", minCount: 1 },
      { type: "a11y.linkText" },
    ],
    tags: ["navigation", "a11y"], concepts: ["nav", "aria-label"],
  },
  {
    id: "ex-m05-11", lessonId: "m05-l04", order: 11, title: ["Menú con lista", "Menu with a list"],
    brief: ["Construye un menú de navegación con una lista dentro de nav.", "Build a navigation menu with a list inside nav."],
    body: '<nav aria-label="Principal">\n  <ul>\n    <li><a href="#inicio">Inicio</a></li>\n    <li><a href="#contacto">Contacto</a></li>\n  </ul>\n</nav>',
    checks: [
      { type: "element.child", selector: "nav", childSelector: "ul" },
      { type: "list.structure" },
      { type: "a11y.linkText" },
    ],
    tags: ["navigation", "lists"], concepts: ["nav", "ul"],
  },
  {
    id: "ex-m05-12", lessonId: "m05-l04", order: 12, title: ["Navegación completa", "Complete navigation"],
    brief: ["Integra cabecera, navegación y contenido principal.", "Integrate header, navigation, and main content."],
    body: '<header>\n  <nav aria-label="Principal">\n    <ul>\n      <li><a href="#inicio">Inicio</a></li>\n      <li><a href="#contacto">Contacto</a></li>\n    </ul>\n  </nav>\n</header>\n<main>\n  <h1>Mi sitio</h1>\n</main>',
    checks: [
      { type: "element.exists", selector: "nav" },
      { type: "element.attr", selector: "nav", name: "aria-label", minCount: 1 },
      { type: "element.exists", selector: "main" },
      { type: "a11y.linkText" },
    ],
    tags: ["navigation", "page"], concepts: ["nav", "main"],
  },
];

const m06 = [
  {
    id: "ex-m06-01", lessonId: "m06-l01", order: 1, title: ["Imagen informativa", "Informative image"],
    brief: ["Añade una imagen que comunique un dato y descríbela.", "Add an image that communicates a fact and describe it."],
    body: '<img src="grafico.svg" alt="Las ventas crecieron un 20 %">',
    checks: [
      { type: "image.alt" },
      { type: "element.attr", selector: "img", name: "src", minCount: 1 },
    ],
    tags: ["images", "a11y"], concepts: ["img", "alt", "src"],
  },
  {
    id: "ex-m06-02", lessonId: "m06-l01", order: 2, title: ["Imagen decorativa", "Decorative image"],
    brief: ["Marca una imagen puramente decorativa para que no se anuncie.", "Mark a purely decorative image so it is not announced."],
    body: '<img src="adorno.svg" alt="">',
    checks: [
      { type: "image.alt" },
      { type: "element.attr", selector: "img", name: "alt", equals: "" },
    ],
    tags: ["images", "a11y"], concepts: ["alt", "decorative"],
  },
  {
    id: "ex-m06-03", lessonId: "m06-l01", order: 3, title: ["Texto alternativo útil", "Useful alternative text"],
    brief: ["Describe el retrato sin repetir el nombre del archivo.", "Describe the portrait without repeating the file name."],
    body: '<figure>\n  <img src="retrato.svg" alt="Retrato de Ada Lovelace">\n</figure>',
    checks: [
      { type: "image.alt" },
      { type: "element.attr", selector: "img", name: "alt", pattern: "\\S", minCount: 1 },
    ],
    tags: ["images", "a11y"], concepts: ["alt", "context"],
  },
  {
    id: "ex-m06-04", lessonId: "m06-l01", order: 4, title: ["Imagen con enlace", "Linked image"],
    brief: ["Haz que una imagen enlace a un detalle y conserve un nombre accesible.", "Make an image link to details and keep an accessible name."],
    body: '<a href="#detalle"><img src="foto.svg" alt="Abrir detalle de la foto"></a>',
    checks: [
      { type: "a11y.linkText" },
      { type: "image.alt" },
    ],
    tags: ["images", "links"], concepts: ["a", "img", "alt"],
  },
  {
    id: "ex-m06-05", lessonId: "m06-l02", order: 5, title: ["Figura y leyenda", "Figure and caption"],
    brief: ["Relaciona una imagen con una leyenda que aporte contexto.", "Relate an image to a caption that adds context."],
    body: '<figure>\n  <img src="mapa.svg" alt="Mapa del centro de la ciudad">\n  <figcaption>Centro histórico, 2026.</figcaption>\n</figure>',
    checks: [
      { type: "element.parent", selector: "figcaption", parentSelector: "figure" },
      { type: "element.text", selector: "figcaption", minLength: 5 },
      { type: "image.alt" },
    ],
    tags: ["figures", "images"], concepts: ["figure", "figcaption"],
  },
  {
    id: "ex-m06-06", lessonId: "m06-l02", order: 6, title: ["Fuentes alternativas", "Alternative sources"],
    brief: ["Prepara picture con una fuente y una imagen de respaldo.", "Prepare picture with a source and a fallback image."],
    body: '<picture>\n  <source srcset="paisaje.svg">\n  <img src="paisaje.svg" alt="Paisaje de montaña">\n</picture>',
    checks: [
      { type: "element.exists", selector: "picture" },
      { type: "element.exists", selector: "source" },
      { type: "image.alt" },
    ],
    tags: ["images", "picture"], concepts: ["picture", "source"],
  },
  {
    id: "ex-m06-07", lessonId: "m06-l02", order: 7, title: ["Leyenda descriptiva", "Descriptive caption"],
    brief: ["Añade una figura con imagen y una leyenda suficientemente descriptiva.", "Add a figure with an image and a descriptive caption."],
    body: '<figure>\n  <img src="plano.svg" alt="Plano de la planta baja">\n  <figcaption>Plano de la planta baja con salidas de emergencia.</figcaption>\n</figure>',
    checks: [
      { type: "element.child", selector: "figure", childSelector: "figcaption" },
      { type: "element.text", selector: "figcaption", minLength: 15 },
      { type: "image.alt" },
    ],
    tags: ["figures", "context"], concepts: ["figure", "figcaption"],
  },
  {
    id: "ex-m06-08", lessonId: "m06-l03", order: 8, title: ["Dimensiones", "Dimensions"],
    brief: ["Reserva el espacio de una imagen con dimensiones intrínsecas.", "Reserve image space with intrinsic dimensions."],
    body: '<img src="foto.svg" alt="Fachada del museo" width="640" height="420">',
    checks: [
      { type: "element.attr", selector: "img", name: "width", equals: "640" },
      { type: "element.attr", selector: "img", name: "height", equals: "420" },
      { type: "image.alt" },
    ],
    tags: ["images", "layout"], concepts: ["width", "height"],
  },
  {
    id: "ex-m06-09", lessonId: "m06-l03", order: 9, title: ["Carga diferida", "Lazy loading"],
    brief: ["Aplica carga diferida a una imagen secundaria.", "Apply lazy loading to a secondary image."],
    body: '<img src="foto.svg" alt="Detalle del jardín" loading="lazy">',
    checks: [
      { type: "element.attr", selector: "img", name: "loading", equals: "lazy" },
      { type: "image.alt" },
    ],
    tags: ["images", "performance"], concepts: ["loading", "lazy"],
  },
  {
    id: "ex-m06-10", lessonId: "m06-l03", order: 10, title: ["Galería accesible", "Accessible gallery"],
    brief: ["Construye una galería con figuras, leyendas y texto alternativo.", "Build a gallery with figures, captions, and alternative text."],
    body: '<section aria-label="Galería">\n  <figure>\n    <img src="uno.svg" alt="Primera obra de la galería">\n    <figcaption>Primera obra.</figcaption>\n  </figure>\n  <figure>\n    <img src="dos.svg" alt="Segunda obra de la galería">\n    <figcaption>Segunda obra.</figcaption>\n  </figure>\n</section>',
    checks: [
      { type: "element.attr", selector: "section", name: "aria-label", minCount: 1 },
      { type: "element.count", selector: "figure", min: 2, max: 4 },
      { type: "image.alt" },
      { type: "element.text", selector: "figcaption", minLength: 5 },
    ],
    tags: ["images", "gallery", "a11y"], concepts: ["figure", "alt", "gallery"],
  },
];

const all = [...m01, ...m02, ...m03, ...m04, ...m05, ...m06];
const byModule = new Map();
for (const spec of all) {
  const moduleId = spec.id.slice(3, 6);
  if (!byModule.has(moduleId)) byModule.set(moduleId, []);
  byModule.get(moduleId).push(spec);
}

for (const [moduleId, specs] of byModule) {
  const offset = moduleId === "m01" ? 2 : 1;
  specs.forEach((spec, index) => {
    spec.id = `ex-${moduleId}-${String(index + offset).padStart(2, "0")}`;
    spec.moduleId = moduleId;
    spec.order = index + offset;
  });
}

async function main() {
  const exercisesDir = path.join(ROOT, "content/exercises");
  const m01Path = path.join(exercisesDir, "m01.json");
  const existing = JSON.parse(await fs.readFile(m01Path, "utf8"));
  const first = existing.exercises[0];
  const m01Specs = byModule.get("m01").map(exercise);
  // Preserve the pilot exercise exactly and keep it first.
  const m01Exercises = [first, ...m01Specs];
  await fs.writeFile(m01Path, JSON.stringify({ moduleId: "m01", exercises: m01Exercises }, null, 2) + "\n", "utf8");

  for (const [moduleId, specs] of byModule) {
    if (moduleId === "m01") continue;
    await fs.writeFile(
      path.join(exercisesDir, `${moduleId}.json`),
      JSON.stringify({ moduleId, exercises: specs.map(exercise) }, null, 2) + "\n",
      "utf8"
    );
  }

  // Lesson -> exercise references.
  const m01CoursePath = path.join(ROOT, "content/course/m01.json");
  const m01Course = JSON.parse(await fs.readFile(m01CoursePath, "utf8"));
  const groups = {
    "m01-l01": ["ex-m01-01", "ex-m01-02", "ex-m01-03"],
    "m01-l02": ["ex-m01-04", "ex-m01-05", "ex-m01-06"],
    "m01-l03": ["ex-m01-07", "ex-m01-08", "ex-m01-09", "ex-m01-10"],
  };
  for (const lesson of m01Course.module.lessons) lesson.exerciseIds = groups[lesson.id] ?? [];
  await fs.writeFile(m01CoursePath, JSON.stringify(m01Course, null, 2) + "\n", "utf8");

  const m02CoursePath = path.join(ROOT, "content/course/m02.json");
  const m02Course = JSON.parse(await fs.readFile(m02CoursePath, "utf8"));
  const m02Groups = {
    "m02-l01": ["ex-m02-01", "ex-m02-02", "ex-m02-03"],
    "m02-l02": ["ex-m02-04", "ex-m02-05", "ex-m02-06"],
    "m02-l03": ["ex-m02-07", "ex-m02-08", "ex-m02-09"],
    "m02-l04": ["ex-m02-10", "ex-m02-11", "ex-m02-12"],
  };
  for (const lesson of m02Course.module.lessons) lesson.exerciseIds = m02Groups[lesson.id] ?? [];
  await fs.writeFile(m02CoursePath, JSON.stringify(m02Course, null, 2) + "\n", "utf8");

  // Manifest: modules 1-6 and all exercise files.
  const manifest = {
    contentVersion: "0.6.0-phase6",
    phase: 6,
    course: ["course/m01.json", "course/m02.json", "course/m03.json", "course/m04.json", "course/m05.json", "course/m06.json"],
    exercises: ["exercises/m01.json", "exercises/m02.json", "exercises/m03.json", "exercises/m04.json", "exercises/m05.json", "exercises/m06.json"],
    challenges: [],
    reference: [],
  };
  await fs.writeFile(path.join(ROOT, "content/manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  console.log(`Generated ${all.length} authored exercises; m01 total ${m01Exercises.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
