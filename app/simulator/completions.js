/**
 * Curated completions for the lightweight editor.
 * Data is local and bilingual; nothing is fetched.
 */

export const ELEMENTS = [
  { name: "a", description: { es: "Enlace a otra página o recurso.", en: "Link to another page or resource." } },
  { name: "article", description: { es: "Composición autocontenida.", en: "Self-contained composition." } },
  { name: "aside", description: { es: "Contenido relacionado o complementario.", en: "Related or complementary content." } },
  { name: "audio", description: { es: "Contenido de audio.", en: "Audio content." } },
  { name: "blockquote", description: { es: "Cita en bloque.", en: "Block quotation." } },
  { name: "body", description: { es: "Contenido visible del documento.", en: "Visible document content." } },
  { name: "br", void: true, description: { es: "Salto de línea.", en: "Line break." } },
  { name: "button", description: { es: "Control para una acción.", en: "Control for an action." } },
  { name: "code", description: { es: "Fragmento de código.", en: "Fragment of code." } },
  { name: "details", description: { es: "Detalles que se pueden desplegar.", en: "Expandable details." } },
  { name: "dialog", description: { es: "Cuadro de diálogo.", en: "Dialog box." } },
  { name: "div", description: { es: "Contenedor genérico de bloque.", en: "Generic block container." } },
  { name: "em", description: { es: "Énfasis del significado.", en: "Meaning-level emphasis." } },
  { name: "figure", description: { es: "Figura autocontenida con leyenda.", en: "Self-contained figure with caption." } },
  { name: "footer", description: { es: "Pie de página o de sección.", en: "Page or section footer." } },
  { name: "form", description: { es: "Formulario de controles.", en: "Form of controls." } },
  { name: "h1", description: { es: "Encabezado principal.", en: "Main heading." } },
  { name: "h2", description: { es: "Encabezado de sección.", en: "Section heading." } },
  { name: "h3", description: { es: "Encabezado de subsección.", en: "Subsection heading." } },
  { name: "head", description: { es: "Metadatos del documento.", en: "Document metadata." } },
  { name: "header", description: { es: "Cabecera de página o sección.", en: "Page or section header." } },
  { name: "hr", void: true, description: { es: "Separador temático.", en: "Thematic break." } },
  { name: "html", description: { es: "Raíz del documento.", en: "Document root." } },
  { name: "img", void: true, description: { es: "Imagen con texto alternativo.", en: "Image with alternative text." } },
  { name: "input", void: true, description: { es: "Control de entrada.", en: "Input control." } },
  { name: "label", description: { es: "Etiqueta de un control.", en: "Control label." } },
  { name: "li", description: { es: "Elemento de una lista.", en: "List item." } },
  { name: "link", void: true, description: { es: "Enlace a un recurso externo.", en: "Link to an external resource." } },
  { name: "main", description: { es: "Contenido principal único.", en: "Unique main content." } },
  { name: "meta", void: true, description: { es: "Metadato del documento.", en: "Document metadata." } },
  { name: "nav", description: { es: "Región de navegación.", en: "Navigation region." } },
  { name: "ol", description: { es: "Lista ordenada.", en: "Ordered list." } },
  { name: "option", description: { es: "Opción de un select.", en: "Option in a select." } },
  { name: "p", description: { es: "Párrafo.", en: "Paragraph." } },
  { name: "picture", description: { es: "Fuentes alternativas de imagen.", en: "Alternative image sources." } },
  { name: "pre", description: { es: "Texto preformateado.", en: "Preformatted text." } },
  { name: "section", description: { es: "Sección temática.", en: "Thematic section." } },
  { name: "select", description: { es: "Lista desplegable.", en: "Dropdown list." } },
  { name: "source", void: true, description: { es: "Fuente para media o picture.", en: "Source for media or picture." } },
  { name: "span", description: { es: "Contenedor genérico en línea.", en: "Generic inline container." } },
  { name: "strong", description: { es: "Importancia fuerte.", en: "Strong importance." } },
  { name: "style", description: { es: "Estilos CSS del documento.", en: "Document CSS styles." } },
  { name: "summary", description: { es: "Resumen de details.", en: "Summary for details." } },
  { name: "table", description: { es: "Tabla de datos.", en: "Data table." } },
  { name: "tbody", description: { es: "Cuerpo de la tabla.", en: "Table body." } },
  { name: "td", description: { es: "Celda de datos.", en: "Data cell." } },
  { name: "textarea", description: { es: "Área de texto multilínea.", en: "Multiline text area." } },
  { name: "th", description: { es: "Celda de encabezado.", en: "Header cell." } },
  { name: "thead", description: { es: "Cabecera de la tabla.", en: "Table head." } },
  { name: "title", description: { es: "Título del documento.", en: "Document title." } },
  { name: "tr", description: { es: "Fila de tabla.", en: "Table row." } },
  { name: "ul", description: { es: "Lista no ordenada.", en: "Unordered list." } },
  { name: "video", description: { es: "Contenido de vídeo.", en: "Video content." } },
];

export const ATTRIBUTES = [
  { name: "alt", description: { es: "Texto alternativo de una imagen.", en: "Alternative text for an image." } },
  { name: "aria-label", description: { es: "Nombre accesible explícito.", en: "Explicit accessible name." } },
  { name: "aria-labelledby", description: { es: "Referencia al texto que nombra.", en: "Reference to naming text." } },
  { name: "autocomplete", description: { es: "Sugerencias de autocompletado.", en: "Autofill behavior." } },
  { name: "charset", description: { es: "Codificación de caracteres.", en: "Character encoding." } },
  { name: "checked", boolean: true, description: { es: "Control marcado.", en: "Checked control." } },
  { name: "class", description: { es: "Clases para CSS y scripts.", en: "Classes for CSS and scripts." } },
  { name: "content", description: { es: "Valor de un metadato.", en: "Metadata value." } },
  { name: "controls", boolean: true, description: { es: "Muestra controles de media.", en: "Shows media controls." } },
  { name: "disabled", boolean: true, description: { es: "Control deshabilitado.", en: "Disabled control." } },
  { name: "for", description: { es: "Control al que apunta una etiqueta.", en: "Control a label points to." } },
  { name: "height", description: { es: "Altura del contenido.", en: "Content height." } },
  { name: "href", description: { es: "Dirección de un enlace.", en: "Link address." } },
  { name: "id", description: { es: "Identificador único.", en: "Unique identifier." } },
  { name: "lang", description: { es: "Idioma del contenido.", en: "Content language." } },
  { name: "loading", description: { es: "Estrategia de carga de recursos.", en: "Resource loading strategy." } },
  { name: "loop", boolean: true, description: { es: "Repetir media.", en: "Repeat media." } },
  { name: "maxlength", description: { es: "Longitud máxima de entrada.", en: "Maximum input length." } },
  { name: "method", description: { es: "Método HTTP de un formulario.", en: "Form HTTP method." } },
  { name: "multiple", boolean: true, description: { es: "Permite varios valores.", en: "Allows multiple values." } },
  { name: "muted", boolean: true, description: { es: "Silencia el audio.", en: "Mutes audio." } },
  { name: "name", description: { es: "Nombre del control o metadato.", en: "Control or metadata name." } },
  { name: "placeholder", description: { es: "Ayuda breve dentro del control.", en: "Short hint inside the control." } },
  { name: "rel", description: { es: "Relación del enlace.", en: "Link relationship." } },
  { name: "required", boolean: true, description: { es: "Campo obligatorio.", en: "Required field." } },
  { name: "role", description: { es: "Rol ARIA explícito.", en: "Explicit ARIA role." } },
  { name: "scope", description: { es: "Alcance de una celda de encabezado.", en: "Header cell scope." } },
  { name: "selected", boolean: true, description: { es: "Opción seleccionada.", en: "Selected option." } },
  { name: "src", description: { es: "URL del recurso.", en: "Resource URL." } },
  { name: "target", description: { es: "Contexto de navegación del enlace.", en: "Link navigation context." } },
  { name: "title", description: { es: "Título o texto informativo.", en: "Title or advisory text." } },
  { name: "type", description: { es: "Tipo de control o recurso.", en: "Control or resource type." } },
  { name: "value", description: { es: "Valor del control.", en: "Control value." } },
  { name: "width", description: { es: "Anchura del contenido.", en: "Content width." } },
];

function descriptionFor(item, lang) {
  return item.description?.[lang] ?? item.description?.es ?? "";
}

export function getCompletionContext(value, caret, { explicit = false } = {}) {
  const text = String(value ?? "");
  const position = Math.max(0, Math.min(text.length, caret ?? text.length));
  const before = text.slice(0, position);

  if (/<!--(?![\s\S]*-->)/.test(before)) return null;

  const lastLt = before.lastIndexOf("<");
  const lastGt = before.lastIndexOf(">");
  const inTag = lastLt !== -1 && lastLt > lastGt;

  if (inTag) {
    const tagText = before.slice(lastLt + 1);
    if (tagText.startsWith("/")) return null;

    const nameMatch = /^([a-zA-Z][\w:-]*)([\s\S]*)$/.exec(tagText);
    if (!nameMatch) {
      return { type: "tag", prefix: tagText, start: lastLt + 1, end: position };
    }

    const [, name, rest] = nameMatch;
    if (!rest.length) {
      return { type: "tag", prefix: name, start: lastLt + 1, end: position };
    }

    if (!/^\s/.test(rest)) return null;

    const token = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)?$/.exec(before);
    const prefix = token?.[1] ?? "";
    return {
      type: "attr",
      tag: name.toLowerCase(),
      prefix,
      start: position - prefix.length,
      end: position,
    };
  }

  if (explicit || before.endsWith("<")) {
    return {
      type: "tag",
      prefix: before.endsWith("<") ? "" : "",
      start: before.endsWith("<") ? lastLt + 1 : position,
      end: position,
    };
  }

  return null;
}

export function filterCompletions(context, lang = "es") {
  if (!context) return [];
  const source = context.type === "tag" ? ELEMENTS : ATTRIBUTES;
  const prefix = (context.prefix ?? "").toLowerCase();
  return source
    .filter((item) => item.name.toLowerCase().startsWith(prefix))
    .slice(0, 8)
    .map((item) => ({
      name: item.name,
      description: descriptionFor(item, lang),
      void: Boolean(item.void),
      boolean: Boolean(item.boolean),
    }));
}

export function applyCompletion(value, context, item) {
  if (!context || !item) return { value, caret: null };
  const text = String(value ?? "");
  const before = text.slice(0, context.start);
  const after = text.slice(context.end);

  if (context.type === "tag") {
    const hasLt = text[context.start - 1] === "<";
    const opening = `${hasLt ? "" : "<"}${item.name}>`;
    const closing = item.void ? "" : `</${item.name}>`;
    const inserted = `${opening}${closing}`;
    const caret = context.start + (hasLt ? 0 : 1) + item.name.length + 1;
    return { value: before + inserted + after, caret };
  }

  const inserted = item.boolean ? `${item.name} ` : `${item.name}=""`;
  const caret = context.start + item.name.length + (item.boolean ? 1 : 2);
  return { value: before + inserted + after, caret };
}
