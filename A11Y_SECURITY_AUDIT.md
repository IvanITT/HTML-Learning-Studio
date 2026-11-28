# A11Y_SECURITY_AUDIT — HTML Learning Studio

Fecha: **2026-11-27** · Versión: **1.0.0** · Alcance: runtime local, rutas clave y sandbox.

## Resultado

| Área | Resultado | Evidencia |
|---|---|---|
| Estructura semántica | ✅ | `h1` único, `main`, `html[lang]`, skip link en 10 rutas |
| Nombres accesibles | ✅ | 0 botones/enlaces/controles sin nombre en la auditoría DOM |
| Duplicados `id` | ✅ | 0 en las rutas auditadas |
| Imágenes sin `alt` | ✅ | 0 |
| `tabindex` positivo | ✅ | 0 |
| Contraste de texto | ✅ | Muestreo de color/fondo en 10 rutas; corregidos hint técnico y separador |
| Teclado | ✅ | Skip link, foco visible, Ctrl+K, diálogos y Escape verificados |
| Sandbox | ✅ | 970/970 harness; scripts, storage, parent/top, frames, objetos y handlers bloqueados |
| CSP | ✅ | `default-src 'none'`, `script-src 'none'`, `connect-src 'none'`, `form-action 'none'`, `frame-src 'none'` |
| Offline estático | ✅ | 97 archivos de runtime sin URLs remotas |
| Rendimiento observado | ✅ | ~0,5 s de carga local; ~477 nodos en la portada |

## Correcciones aplicadas

- Los hints sobre superficies oscuras usan `--editor-muted` para alcanzar contraste AA.
- El separador decorativo de las migas usa `--muted`.
- El input de archivo oculto tiene nombre accesible.
- El sandbox elimina `iframe`, `object`, `embed`, atributos `on*` y URLs `javascript:` además de scripts, base y meta refresh.

## NO EJECUTADO

Estas comprobaciones no se ejecutaron en esta fase y **no se presentan como aprobadas**:

- Prueba formal con lector de pantalla (NVDA/JAWS/VoiceOver).
- Firefox y Safari reales.
- Zoom 200 % con navegador real (se probaron anchos responsive, no zoom).
- Desconexión física de la red; solo se ejecutó la auditoría estática offline.
- Certificación WCAG externa.

Estas tareas quedan para la Fase 13 o una auditoría externa.
