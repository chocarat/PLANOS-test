# PLANOS TEST · Prueba de división en varios archivos

Copia de **PLANOS v2.12** dividida en 12 archivos `.js`, para comprobar que el troceado funciona antes de hacerlo en el repositorio definitivo. **No es la app de trabajo**: es solo una prueba.

**Abrir la app:** https://chocarat.github.io/PLANOS-test/

> **Aviso.** Esta aplicación se ha creado para uso personal de su autor y se publica tal cual, sin garantía de ningún tipo. Quien la utilice lo hace bajo su exclusiva responsabilidad. No sustituye al criterio profesional ni a la normativa aplicable.

## Qué es igual y qué es distinto respecto a PLANOS
- **El código es el mismo**, solo repartido en archivos que se cargan en orden desde `index.html`. No se ha cambiado ninguna función.
- **Datos separados:** usa su propia base de datos (`planostest`), sus propias claves locales (`planostest_…`) y, en la carpeta de guardado, la subcarpeta `Intercambio-TEST`, los archivos `plantest-….json` y la copia `planostest-autocopia.json`. Así no toca los expedientes reales de PLANOS.
- **Aspecto:** cabecera morada, título «PLANOS TEST», versión `2.12-TEST` e icono **TEST**.
- La guía (`guia.pdf`) no está en este repositorio: el botón ? no abrirá nada.

## Archivos
| Archivo | Contenido |
|---|---|
| `index.html` | Estructura, estilos y carga de los módulos |
| `01-medidas.js` | Medidas, geometría y elementos (puertas, ventanas, pilares, escaleras, huecos) |
| `02-datos.js` | Datos, almacenamiento, intercambio, navegación y bloqueo de giro |
| `03-inicio.js` | Pantallas de inicio y datos generales del expediente |
| `04-fotos.js` | Fotos y ráfaga por habitación |
| `05-plantas.js` | Pantalla de planta |
| `06-croquizador.js` | Croquizador de habitaciones |
| `07-planta-conjunta.js` | Planta completa, sanitarios y notas a mano |
| `08-fichas-fotocroquis.js` | Croquis, alzados, detalles y fotocroquis |
| `09-huecos.js` | Tabla de huecos |
| `10-fundir.js` | Fundir plantas, booleanas, visor y enlaces |
| `11-pdf.js` | Generación del PDF |
| `12-ajustes-arranque.js` | Ajustes, expediente, carpeta, copias y arranque |
| `sw.js`, `manifest.json`, `icon-*.png` | Funcionamiento sin conexión e instalación |

Todos los archivos van en la misma carpeta (la raíz del repositorio).

## Qué se quiere comprobar
1. Que la app carga y funciona igual que PLANOS.
2. Que sigue funcionando sin conexión una vez instalada.
3. Que subir y mantener varios archivos resulta cómodo.
