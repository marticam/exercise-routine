---
name: fit-app-personal
description: Crear o mantener una Fit App personal (plan de entrenamiento + nutrición + dashboard InBody) para una o varias personas en este repo. Úsalo cuando el usuario mande reportes InBody, PDFs de rutinas o de nutricionista, o pida "una app como la de Alena y Aida", y también para cargar un InBody nuevo o ajustar el plan de fitAlenaAida.html.
---

# Fit App personal

Referencia viva: `fitAlenaAida.html`. Antes de escribir HTML, carga también el skill `presentar-html` (estilo, tokens, navegación) y, si hay gráficos, `dataviz`.

Hay dos flujos: **A. crear una app nueva** y **B. mantener una existente**.

---

## A. Crear una Fit App nueva

### 1. Preguntar antes de inventar (AskUserQuestion, máx. 4 por tanda)
Pregunta solo lo que cambia el diseño:
- **Quién es quién en los InBody.** Los reportes InBody270 traen ID, altura, edad y sexo, pero no el nombre. Pregunta mostrando altura, peso y % de grasa (el ID suele ser la cédula: no lo repitas).
- **Ejercicios fuera del PDF.** Si el PDF no tiene bisagra de cadera con carga, trabajo unilateral o remo pesado, ofrece agregar 4–6 "extra" (recomendado) o quedarse solo con el PDF.
- **Objetivo calórico** cuando el pedido no cuadra con el InBody (por ejemplo, piden déficit y la persona tiene <20 % de grasa en mujeres o <12 % en hombres).
- Datos de estilo de vida que falten: días y duración de gimnasio, días de cardio o deporte, comidas fuera, restricciones, si pesan la comida y sede del gimnasio.

### 2. Analizar y resumir ANTES de diseñar
Entrega un resumen corto con hallazgos:
- **PDF de rutinas:** split, duración en semanas, nivel, si repite los ejercicios, tipo de progresión, si tiene descarga, grupos cortos o con exceso de volumen, si alcanza para el plazo pedido y si la duración por sesión calza con su tiempo real.
- **PDF de nutrición:** proteína diaria estimada contra 1.6–2.2 g/kg, déficit, "detox" o restricciones sin proteína, errores (macros que no suman 100 %) y afirmaciones sin evidencia. Rescata recetas y lista de compras.
- **InBody:** tabla por persona con la medición inicial y la última. Identifica si ya hay recomposición.

### 3. Reglas de diseño (criterio profesional)
- **Calorías:** usar la TMB del InBody (coincide con Katch-McArdle: 370 + 21.6 × masa libre de grasa).
  - Día normal ≈ TMB × 1.4 + gasto de la sesión de pesas (~300 kcal en 1h30–2h).
  - Día de alta demanda ≈ día normal + 400–500 kcal por tenis, boxeo o un deporte similar.
- **Objetivo según % de grasa:**
  - Mujeres >25 % (hombres >20 %): déficit de ~15 %.
  - Mujeres 18–25 % (hombres 12–20 %): déficit de 5–10 % o mantenimiento.
  - Mujeres <18–20 % (hombres <12 %): mantenimiento o +3–5 %.
- **Macros:** proteína ≈ 1.9 g/kg (rango 1.6–2.2); grasa ≈ 0.8–1 g/kg; el resto, carbohidratos. En alta demanda suben los carbos (+60–100 g) y un poco la grasa; la proteína se mantiene.
- **Porciones con la mano** si no pesan la comida:
  - Palma = 100–120 g de proteína cocida (≈ 25 g de proteína).
  - Puño = ≈ 30 g de carbohidratos.
  - Pulgar = ≈ 8–10 g de grasa.
  - Vegetales libres.
  - Cada comida se guarda como `[palmas, puños, pulgares]` y la app calcula los gramos.
- **Comidas:** Desayuno · Merienda AM · Almuerzo · Merienda PM · Cena, con 2–3 opciones intercambiables. Incluir pescado si lo comen.
- **Split:** con énfasis en glúteo y pierna, 4 + 1 días: Pierna A · Jalón · Empuje · Glúteo-femoral B · Glúteo + core opcional. Glúteo ≈ 20–25 series por semana; el resto de grupos, 7–16.
- **Sesiones de 1h30–2h:** 10–12 min de calentamiento + 6–8 ejercicios de 3–4 series + descansos de 1–2:30 min.
- **8 semanas:**
  - Semanas 1–4, acumulación: 8–15 repeticiones, RIR 2.
  - Semanas 5–7, intensificación: cambian 3–4 ejercicios, 6–10 repeticiones, RIR 1–2.
  - Semana 8, descarga: −40 % de series y RIR 3–4. Al terminar, nuevo InBody.
- **Cardio o deporte:** nunca el día antes de un día de pierna. Si hay que moverlo, se mueve el día de torso.
- **Dashboard sin ranking:** cada persona se compara consigo misma.
  - Los chips de color siguen el objetivo de cada una (`PEOPLE[pid].goal`): bajar peso es verde para quien busca déficit, subir peso es verde para quien busca ganar músculo.
  - Metas a 8 semanas realistas: +0.5–1.0 kg de músculo; −0.25–0.4 kg de grasa por semana en déficit.
- Siempre incluir un `.callout.bad` que diga que el plan no reemplaza la consulta con un profesional.

### 4. Construir
1. Branch nuevo y copia de la estructura de `fitAlenaAida.html`. Las constantes a editar son `PEOPLE`, `ORDER`, `START`, `NEXT_INBODY`, `METAS`, `DAYS`, `WARM`, `TRAIN_NOTE`, `PLAN`, `MEALS`, `PORTIONS`, `CAL` y el JSON `inbody`.
2. Colores por persona: valida la paleta con el script de `dataviz` (`validate_palette.js`) en modo claro y oscuro. Pares ya validados: `#b4533c/#3a69a8` en claro y `#c86650/#4f86d9` en oscuro.
3. **Videos del PDF:** los íconos ▷ de los PDFs de rutinas son links, pero el texto extraído no los trae.
   - Busca el archivo en `Downloads` e instala `pypdf` con `pip --target` en el scratchpad.
   - Lee las anotaciones `/Link` de cada página (`/A` → `/URI`, `/Rect`) y ordénalas por posición vertical: siguen el mismo orden que las filas de la tabla.
   - Verifica los títulos con `https://www.youtube.com/oembed?url=<link>&format=json`.
   - Guarda el resultado en el mapa `VIDEOS` (nombre del ejercicio → ID, o `[[etiqueta, ID], …]` en las biseries).
   - Los ejercicios extra no tienen video: muestra "Sin video en el PDF".
4. Agrega el enlace al `README.md`.

### 5. Verificar
- `node .claude/skills/fit-app-personal/smoke.js <archivo.html> <ruta1,ruta2,...> <persona1,persona2>`: renderiza cada vista, pestaña, semana y día, y falla si aparece `undefined` o `NaN`.
- **Vista móvil:** Edge headless no baja de ~500 px de ancho, así que una captura a 390 sale recortada. Mete la app en un `<iframe style="width:375px">` y toma la captura de esa página. Para modo oscuro usa `--blink-settings=preferredColorScheme=0`.
- Commits claros y un resumen final para el usuario.

---

## B. Mantener una Fit App existente

### Cargar un InBody nuevo
1. Confirma de quién es: los reportes no traen nombre. Usa altura y edad (tabla de abajo); si no calza, pregunta.
2. Lee la fecha en formato **DD.MM.YYYY** (InBody270) o **MM/DD/YYYY** (app de báscula en inglés) y guárdala como `YYYY-MM-DD`.
3. Agrega un objeto al JSON `inbody` con estos campos:

| Campo | InBody270 (español) |
|---|---|
| `peso` | Peso |
| `smm` | Masa musculoesquelética |
| `grasa` | Masa grasa corporal |
| `pgc` | Porcentaje de grasa corporal |
| `imc` | IMC |
| `visceral` | Nivel de grasa visceral |
| `tmb` | Tasa metabólica basal |
| `agua` | Agua corporal total |
| `prot` | Proteínas |
| `min` | Minerales |
| `ffm` | Masa libre de grasa |
| `whr` | Relación cintura-cadera |
| `score` | Puntuación InBody |
| `seg.m` / `seg.mp` | Magro por segmentos: kg y % en orden [brazo izq, brazo der, tronco, pierna izq, pierna der] |
| `seg.g` / `seg.gp` | Grasa segmental, mismo orden |

   Agrega también `p`, `f`, `hora`, `edad` y `alt`.
4. Revisa la coherencia: el gráfico de historial del reporte trae los valores anteriores; deben coincidir con el JSON.
5. Si la medición cierra un ciclo de 8 semanas, actualiza `START`, `NEXT_INBODY` y `METAS`, y revisa `PLAN` con la tendencia:
   - Si no baja grasa en 3 semanas: −½ puño en la cena.
   - Si no sube el peso en quien busca músculo: +1 puño al día.
   - Si pierde músculo: más proteína y revisar el volumen de entrenamiento.
6. Corre el smoke test y haz el commit.

### Cómo reconocer a cada persona (fitAlenaAida.html)
| Persona | Altura | Edad (dic 2026) | Pista |
|---|---|---|---|
| Aida | 174 cm | 29 | ≈ 58 kg, ≈ 18 % de grasa |
| Alena | 168 cm | 28 | ≈ 66 kg, ≈ 30 % de grasa |

Si la altura no coincide o hay duda, pregunta.

### Privacidad
- El "ID" del InBody suele ser el **número de cédula**. No lo guardes en la app, en los skills ni en los commits; identifica por altura y edad.
- Las capturas de WhatsApp o del correo del gimnasio traen correos y otros datos personales. Tampoco se copian: solo van las métricas.
