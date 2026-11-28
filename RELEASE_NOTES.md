# Release 1.0.0 — HTML Learning Studio

Fecha: **2026-11-27** · Tipo: **release local-first** · Runtime: navegador + servidor estático.

## Incluido

- **20 módulos, 69 lecciones y 214 ejercicios bilingües** evaluados.
- **26 retos y proyectos**, incluido un capstone multiarchivo.
- **190 entradas de referencia** (84 elementos, 46 atributos, 60 términos).
- **Búsqueda local de 499 entradas** con Ctrl+K, ranking, filtros y resultados agrupados.
- Simulador con editor, autocompletado, formato, find/replace, preview aislado, auto-run y viewports.
- Progreso local con IndexedDB v3, migraciones, exportación/importación JSON, racha y dashboard.
- Temas claro/oscuro, español/inglés y diseño responsive.
- Documentación, cobertura, auditoría de accesibilidad/seguridad y harness de navegador.

## Verificación del release

| Prueba | Resultado |
|---|---|
| Unitarias | **92/92** |
| Harness de navegador | **970/970** |
| Validador de contenido | ✅ |
| Cobertura | 20 módulos, 69 lecciones, 214 ejercicios, 26 retos, 190 referencias |
| Sandbox | ✅ sin escapes en ataques probados |
| Offline estático | ✅ 97 archivos sin URLs remotas |
| Instalación limpia | ✅ copia nueva, `start.bat --no-open`, app y harness correctos |
| Lanzador `.exe` | ✅ `HTML Learning Studio.exe --no-open` inicia la app; doble clic no confirmado |
| Consola | ✅ sin errores propios |
| Estado limpio | ✅ español, tema claro, 0 %, sin borradores |

## Arranque

En Windows, doble clic en **`HTML Learning Studio.exe`** (recomendado) o en `start.bat`. El ejecutable inicia `node server\serve.mjs` desde la raíz y el servidor abre el navegador. También puedes ejecutar:

```powershell
node server\serve.mjs
```

Abre `http://127.0.0.1:4173/`. Requiere Node.js 20+ o Python como alternativa estática. No hay CDN, cuentas ni servicios remotos.

## Límites conocidos

- Prueba formal con lector de pantalla, Firefox/Safari, zoom 200 % y desconexión física de red: **no ejecutadas**; quedan documentadas en `A11Y_SECURITY_AUDIT.md`.
- La revisión editorial externa del contenido no se ha certificado.
- El editor no ejecuta JavaScript del alumno ni evalúa CSS/layout.
- El capstone no ejecuta JavaScript; es HTML/CSS local.
- `start.bat` y `HTML Learning Studio.exe` con doble clic y auto-apertura del navegador no se han confirmado por el usuario; `--no-open` sí está verificado.
