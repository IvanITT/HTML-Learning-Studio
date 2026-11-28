/**
 * Positive and negative browser fixtures for every declarative check.
 * Keeping these data-only makes it easy to extend the catalog and verify that
 * new checks are covered by the harness.
 */

export const CHECK_FIXTURES = [
  {
    type: "doc.doctype",
    positive: "<!DOCTYPE html><html lang=\"es\"><head><title>Documento</title></head><body></body></html>",
    negative: "<html lang=\"es\"><head><title>Documento</title></head><body></body></html>",
  },
  {
    type: "doc.lang",
    positive: "<!DOCTYPE html><html lang=\"es\"><head><title>Documento</title></head><body></body></html>",
    negative: "<!DOCTYPE html><html><head><title>Documento</title></head><body></body></html>",
  },
  {
    type: "doc.title",
    params: { minLength: 5 },
    positive: "<!DOCTYPE html><html lang=\"es\"><head><title>Mi página</title></head><body></body></html>",
    negative: "<!DOCTYPE html><html lang=\"es\"><head><title>Hi</title></head><body></body></html>",
  },
  {
    type: "doc.charset",
    positive: "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Documento</title></head></html>",
    negative: "<!DOCTYPE html><html><head><meta charset=\"iso-8859-1\"><title>Documento</title></head></html>",
  },
  {
    type: "doc.viewport",
    positive: "<!DOCTYPE html><html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><title>Documento</title></head></html>",
    negative: "<!DOCTYPE html><html><head><title>Documento</title></head></html>",
  },
  {
    type: "element.exists",
    params: { selector: "main" },
    positive: "<!DOCTYPE html><html><body><main>Contenido</main></body></html>",
    negative: "<!DOCTYPE html><html><body><div>Contenido</div></body></html>",
  },
  {
    type: "element.absent",
    params: { selector: "font" },
    positive: "<!DOCTYPE html><html><body><p>Texto</p></body></html>",
    negative: "<!DOCTYPE html><html><body><font>Texto</font></body></html>",
  },
  {
    type: "element.count",
    params: { selector: "li", min: 1, max: 2 },
    positive: "<!DOCTYPE html><html><body><ul><li>Uno</li><li>Dos</li></ul></body></html>",
    negative: "<!DOCTYPE html><html><body><ul><li>Uno</li><li>Dos</li><li>Tres</li></ul></body></html>",
  },
  {
    type: "element.attr",
    params: { selector: "img", name: "alt", minCount: 1 },
    positive: "<!DOCTYPE html><html><body><img src=\"x.svg\" alt=\"Ilustración\"></body></html>",
    negative: "<!DOCTYPE html><html><body><img src=\"x.svg\"></body></html>",
  },
  {
    type: "attribute.absent",
    params: { selector: "*", name: "style" },
    positive: "<!DOCTYPE html><html><body><p>Texto</p></body></html>",
    negative: "<!DOCTYPE html><html><body><p style=\"color: red\">Texto</p></body></html>",
  },
  {
    type: "element.text",
    params: { selector: "p", minLength: 5 },
    positive: "<!DOCTYPE html><html><body><p>Hola mundo</p></body></html>",
    negative: "<!DOCTYPE html><html><body><p>Hola</p></body></html>",
  },
  {
    type: "element.child",
    params: { selector: "ul", childSelector: "li" },
    positive: "<!DOCTYPE html><html><body><ul><li>Uno</li></ul></body></html>",
    negative: "<!DOCTYPE html><html><body><ul><div>Uno</div></ul></body></html>",
  },
  {
    type: "element.parent",
    params: { selector: "span", parentSelector: "ul" },
    positive: "<!DOCTYPE html><html><body><ul><li><span>Uno</span></li></ul></body></html>",
    negative: "<!DOCTYPE html><html><body><div><span>Uno</span></div></body></html>",
  },
  {
    type: "element.order",
    params: { before: "h1", after: "p" },
    positive: "<!DOCTYPE html><html><body><h1>Hola</h1><p>Texto</p></body></html>",
    negative: "<!DOCTYPE html><html><body><p>Texto</p><h1>Hola</h1></body></html>",
  },
  {
    type: "element.uniqueIds",
    positive: "<!DOCTYPE html><html><body><div id=\"uno\"></div><span id=\"dos\"></span></body></html>",
    negative: "<!DOCTYPE html><html><body><div id=\"uno\"></div><span id=\"uno\"></span></body></html>",
  },
  {
    type: "image.alt",
    positive: "<!DOCTYPE html><html><body><img src=\"x.svg\" alt=\"Ilustración\"></body></html>",
    negative: "<!DOCTYPE html><html><body><img src=\"x.svg\"></body></html>",
  },
  {
    type: "list.structure",
    positive: "<!DOCTYPE html><html><body><ul><li>Uno</li><li>Dos</li></ul></body></html>",
    negative: "<!DOCTYPE html><html><body><ul><div>Uno</div></ul></body></html>",
  },
  {
    type: "table.headers",
    positive: "<!DOCTYPE html><html><body><table><tr><th>Nombre</th></tr><tr><td>Ada</td></tr></table></body></html>",
    negative: "<!DOCTYPE html><html><body><table><tr><td>Ada</td></tr></table></body></html>",
  },
  {
    type: "a11y.headingOrder",
    positive: "<!DOCTYPE html><html><body><h1>Título</h1><h2>Sección</h2></body></html>",
    negative: "<!DOCTYPE html><html><body><h1>Título</h1><h3>Sección</h3></body></html>",
  },
  {
    type: "a11y.linkText",
    positive: "<!DOCTYPE html><html><body><a href=\"#destino\">Leer la guía</a></body></html>",
    negative: "<!DOCTYPE html><html><body><a href=\"#destino\"></a></body></html>",
  },
  {
    type: "a11y.formLabel",
    positive: "<!DOCTYPE html><html><body><label for=\"nombre\">Nombre</label><input id=\"nombre\"></body></html>",
    negative: "<!DOCTYPE html><html><body><input id=\"nombre\"></body></html>",
  },
  {
    type: "source.tagBalance",
    positive: "<!DOCTYPE html><html><body><div><p>Texto</p></div></body></html>",
    negative: "<!DOCTYPE html><html><body><div><p>Texto</p></body></html>",
  },
];
