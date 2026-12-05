---
name: presentar-html
description: Cómo construir y presentar las páginas HTML de este repo (rutinas de ejercicio, menús/dietas, retos y seguimiento de pesajes). Úsalo siempre que se cree un HTML nuevo, se agregue una sección/persona/rutina a uno existente, se rediseñe una página, o se enlace una página nueva en el README.
---

# Presentar los HTML de exercise-routine

Las páginas de este repo son **mini-apps de un solo archivo**, en español, pensadas para abrirse en el **celular** durante el entrenamiento o al planear comidas. Hay 4 archivos y cada uno muestra un paso de cómo fue mejorando el diseño:

| Archivo | Qué es | Estado |
|---|---|---|
| `rutina_app_camilo_johanna.html` | V1: rutina 5 días + menú, 2 personas | Legado |
| `rutina_app_camilo_johanna_con_menus.html` | V2: igual + selector de persona en el menú | Legado |
| `rutina_app_camilo_johanna_con_menus_v2.html.html` | V3: menú lateral (Ejercicio/Dieta/Tracking/FAQs) | Legado |
| `fitParaLosTamales.html` | Reto familiar: ranking, pesajes, dieta y ejercicio por persona | **Referencia actual** |

**Toda página nueva o rediseño sigue el estilo de `fitParaLosTamales.html`.** Las versiones V1–V3 solo sirven para conservar su contenido (rutinas `R`/`C`, `MENUS`).

`template.html`, en la carpeta de este skill, es un esqueleto listo para copiar que ya trae los tokens, el shell y los componentes.

## 1. Estructura del archivo

- Un solo `.html` autocontenido: CSS en `<style id="css">`, JS en `<script id="main">` dentro de una IIFE con `'use strict'`. Sin frameworks ni build. Lo único externo son las Google Fonts.
- `<html lang="es">`, `meta viewport` con `viewport-fit=cover` y `<title>` descriptivo.
- **Los datos van separados del render.** El contenido se guarda en constantes (`PEOPLE`, `ORDER`, `DIETS`, `GYM`, `HOME`, `PORTIONS`…) como arrays de tuplas cortas, por ejemplo `['Sentadilla','4','6–8','90 s']`. Para agregar una persona o un día se editan datos, no HTML.
- Si hay datos que cambian (como los pesajes), van en `<script type="application/json" id="...">` y se leen con `JSON.parse`, siempre con fallback.
- El render es una función `shell()` → `view()` que arma strings y los asigna a `#app.innerHTML`. Los eventos se manejan con **delegación** en `document`, usando `data-go`, `data-act`, `data-tab`, `data-day`, `data-chk`. No se usa `onclick` inline.
- Todo texto que venga del usuario pasa por `esc()`.

## 2. Diseño visual (tokens)

Se usan solo variables CSS en `:root`, nunca colores sueltos:

- Superficies: `--bg`, `--surface`, `--sunk`, `--line`. Texto: `--ink`, `--muted`. Acción: `--accent` / `--accent-ink`.
- Estados: `--good`/`--good-bg`, `--bad`/`--bad-bg`, `--warn`/`--warn-bg`.
- Color por persona: `--p-<id>` (avatar con la inicial, `.av` con `--pc`).
- Tipografía: `--display` (Bricolage Grotesque) para títulos y números grandes, `--body` (Inter) para el resto. Los números usan `font-variant-numeric: tabular-nums` (`.num`).
- **Modo oscuro obligatorio**: con `@media (prefers-color-scheme:dark)` y con `:root[data-theme="dark"]`, redefiniendo todos los tokens, incluidos los de cada persona.
- Una sola columna de `max-width:760px`, tarjetas `.card` con `border-radius:16px` y borde de 1px, y separación de 16px entre bloques.
- Hay que respetar `env(safe-area-inset-*)` en la barra superior, el drawer y los márgenes, porque la página se usa como app en iPhone.
- Íconos: SVG inline con `stroke="currentColor"` (objeto `IC`). **Nada de emojis como íconos de UI.** Las V1–V3 los usaban y el diseño actual los reemplazó.

## 3. Navegación

- **Barra superior fija** (`.top`): botón ☰ (`.icon-btn`), una línea pequeña (`.eyebrow`) con el nombre de la app y un `h1` con la vista actual.
- **Drawer lateral** (`.drawer` + `.scrim`) con grupos (`.nav-group` + `.nav-label`): primero las personas (con su avatar) y luego las secciones generales (con ícono y subtítulo). Se cierra con Escape y tocando el scrim. El ítem activo lleva `aria-current="page"`.
- Las rutas van en `location.hash`, así cada vista tiene un enlace directo, y se escucha `hashchange`.
- Dentro de una persona hay un **segmented control fijo** (`.seg`, por ejemplo Dieta | Ejercicio) y, debajo, **chips de días** que se desplazan en horizontal (`.days`).
- La pestaña y el día elegidos se guardan en `localStorage` (`lsGet`/`lsSet` envueltos en try/catch).

## 4. Componentes y cuándo usarlos

| Contenido | Componente |
|---|---|
| Cabecera de una persona | `.hero` (avatar `.av.lg`, nombre y tag con kcal/meta) + `.stats` (4 métricas, que pasan a 2 columnas en <520px) |
| Lista de ejercicios | `.card` > `.list-head` (título + "x / n completados") > `.row.ex` con checkbox `.chk`, nombre `.nm`, indicación `.how` y series×reps `.sr` |
| Descanso entre series | `.timer` con Iniciar/Pausar y presets de 0:45 / 1:00 / 1:30; vibra al terminar |
| Comidas | `.row.meal`: nombre `.mn`, porciones `.mp` (color accent) y ejemplo `.me` u opciones `.opts` |
| Avisos | `.callout` y sus variantes `.good` / `.warn` / `.bad` (`.bad` para advertencias médicas) |
| Reglas numeradas | `ol.rules` (con contador en un círculo) |
| Listas de consejos | `ul.bullets` |
| Datos tabulares | `.tbl-wrap > table` (desplazable en horizontal, la primera columna alineada a la izquierda) |
| Cambio vs. la medición inicial | `.chip.good/.bad/.warn` con signo (`+`, `−`, `±`) |
| Detalle opcional | `<details><summary>` (historial de pesajes) |
| Intro de una vista | `p.lead` (muted, máximo 62ch) |

## 5. Comportamiento

- El progreso de la rutina se guarda por persona y día: `localStorage` con la clave `reto_chk_<persona>_<día>`. El ejercicio marcado queda tachado.
- Botones y checkboxes llevan `aria-label`, `aria-pressed` o `aria-selected`, y hay estilos de `:focus-visible`.
- `prefers-reduced-motion` desactiva las transiciones del drawer.
- En las páginas que se publican como artifact y se editan (como el formulario de pesajes), se usa `window.claude.use('artifact')` y `canEdit`. Fuera de un artifact, la página tiene que seguir funcionando en solo lectura.

## 6. Contenido y tono

- Español de Costa Rica, cercano y directo: "pinto", "tortiricas", "Turrialba", "galleta soda".
- Cada valor lleva su unidad: `g`, `kg`, `kcal`, `s`, `min`. Para rangos se usa el guion largo `–` (`8–10`), para separar se usa `·` y para el aproximado se usa `≈`.
- Las porciones se dan en medidas caseras y en gramos de alimento cocido.
- Toda indicación de dieta para personas con diabetes o con medicamentos va acompañada de un `.callout.bad` que diga que deben consultar al médico.

## 7. Publicar y enlazar

1. Nombre del archivo en minúsculas, con `_` o camelCase y **una sola** extensión `.html` (no repetir el error de `..._v2.html.html`).
2. Agregarlo a la lista del `README.md` con el formato `* [Nombre descriptivo](./archivo.html)`.
3. Antes de terminar, revisar la página en un ancho de 375px y en modo oscuro. Abrir el drawer, cambiar de pestaña, marcar un ejercicio, recargar y confirmar que el progreso sigue ahí.
