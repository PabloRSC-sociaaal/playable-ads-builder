# 🎨 Guía de Uso de Assets

## 📋 Tipos de Assets

Al subir un asset al proyecto, se te pedirá que especifiques **cómo debe ser usado**. Hay 4 tipos:

### 1. 🎨 **Referencia de Estilo** (`style_reference`)

**Qué hace:**
- La IA **ve** esta imagen y analiza su estilo visual
- Extrae: colores, tipografía, sombras, gradientes, estética general
- Aplica ese estilo al código generado

**Ejemplo:**
```
Subes: Screenshot de un juego con estilo neón cyberpunk
Resultado: La IA genera código con colores neón, tipografías futuristas
```

**Cuándo usar:**
- Quieres mantener un estilo visual consistente
- Tienes un mockup o referencia de diseño
- Necesitas que todas las secciones compartan la misma paleta de colores

---

### 2. 📐 **Referencia de Layout** (`layout_reference`)

**Qué hace:**
- La IA **ve** esta imagen y analiza la estructura espacial
- Extrae: posición de elementos, proporciones, distribución
- Replica esa estructura en el código

**Ejemplo:**
```
Subes: Wireframe con botón grande centrado abajo
Resultado: La IA genera código con esa misma distribución
```

**Cuándo usar:**
- Tienes un diseño específico que seguir
- Quieres replicar una estructura de UI existente
- Necesitas mantener consistencia en el posicionamiento

---

### 3. 💾 **Asset para Código** (`code_asset`)

**Qué hace:**
- El archivo se **almacena** para ser usado directamente en el código
- NO se envía como imagen de referencia a la IA
- Se puede referenciar en el código generado con: `globalAssets['nombre.png']`

**Ejemplo:**
```
Subes: logo.png como code_asset
Resultado: La IA puede usar en el código:
  document.getElementById('logo').src = globalAssets['logo.png'];
```

**Cuándo usar:**
- Logos, sprites, backgrounds que van en el playable
- Archivos de audio o video
- Cualquier asset que necesite ser usado directamente

---

### 4. 💡 **Concepto / Idea** (`concept`)

**Qué hace:**
- La IA **ve** esta imagen como inspiración conceptual
- Entiende la dirección creativa general
- No necesariamente copia el estilo, solo capta la idea

**Ejemplo:**
```
Subes: Foto de un juego de carreras con acción intensa
Resultado: La IA genera código con sensación de velocidad y dinamismo
```

**Cuándo usar:**
- Inspiración general para el proyecto
- Referencias de mood o atmósfera
- Ejemplos de lo que quieres lograr (sin copiar exactamente)

---

## 🔄 **Flujo de trabajo recomendado:**

1. **Al inicio del proyecto:**
   - Sube 1-2 imágenes como **Referencia de Estilo** (paleta de colores, diseño)
   - Agrega **Notas de Consistencia** en Project Details (ej: "Usar colores #FF0000 y #0000FF")

2. **Para cada sección:**
   - Si necesitas un layout específico: sube **Referencia de Layout**
   - Si necesitas logos/sprites: sube como **Asset para Código**
   - En el prompt, adjunta imágenes adicionales si necesitas algo específico para esa sección

3. **Las imágenes de Consistencia se envían AUTOMÁTICAMENTE** a todas las secciones
   - No necesitas adjuntarlas en cada prompt
   - Mantienen el estilo consistente en Hook, Action y End Card

---

## 📸 **Qué ve la IA:**

Cuando generas código, la IA recibe (en este orden):

1. ✅ **Consistency Media** (de Project Details)
2. ✅ **Reference Assets** (style_reference, layout_reference, concept)
3. ✅ **Prompt Attachments** (imágenes adjuntas en ese prompt específico)
4. ❌ **Code Assets** NO se envían como imágenes (solo se mencionan por nombre)

---

## 💡 **Ejemplo completo:**

### Proyecto: "Space Shooter"

**Assets subidos:**

1. `game_style.png` → **Referencia de Estilo**
   - Mockup con colores azul espacial y purpura neón

2. `layout_endcard.png` → **Referencia de Layout**
   - Wireframe del end card con botón grande centrado

3. `spaceship_sprite.png` → **Asset para Código**
   - Sprite de la nave espacial para usar en el juego

4. `inspiration.jpg` → **Concepto**
   - Captura de otro juego espacial para inspiración

**Consistency Notes:**
```
- Colores principales: #1a1f3a (azul oscuro), #b794f6 (púrpura neón)
- Fuente: Orbitron para títulos, Roboto para texto
- Animaciones suaves y futuristas
```

**Resultado:**
- Hook, Action y End Card mantienen los mismos colores y tipografía
- End Card replica el layout del wireframe
- La nave espacial se usa en el código del juego
- El estilo general captura la atmósfera espacial futurista

---

## ⚠️ **Importante:**

- **Style Reference ≠ Code Asset**: Una referencia de estilo NO se puede usar en el código, solo inspira el diseño
- **La IA NO extrae archivos**: Si necesitas usar un logo, súbelo como "Code Asset"
- **Consistencia automática**: Las Consistency Media se envían a TODAS las secciones
- **Orden importa**: Las imágenes se procesan en orden (Consistency → References → Prompt)

---

## 🚀 **Para empezar:**

1. Ve a **Project Details** → Agrega notas de consistencia
2. Sube 1-2 **Consistency Media** (imágenes de estilo general)
3. Ve a **Assets** → Sube tus archivos y elige el tipo
4. Genera código → ¡La IA verá todo el contexto visual!
