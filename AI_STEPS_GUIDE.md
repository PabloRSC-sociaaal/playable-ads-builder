# 🔄 Sistema de Versionado de Pasos con IA

## 📋 **Concepto**

Cada vez que la IA genera, mejora o añade una función al código, se crea automáticamente un **"paso" (AI Step)** que guarda:
- El código generado (HTML, CSS, JS)
- El prompt original y mejorado
- Los assets usados
- Las imágenes de referencia
- El modo (regenerate, enhance, addFeature)

Esto permite **volver atrás** en el desarrollo y explorar diferentes ramas.

---

## 🏷️ **Sistema de Etiquetado**

Cada paso tiene una etiqueta única que sigue este formato: `[Letra][Número][_Subíndice]`

### **Ejemplos:**
- `A1` - Primer paso
- `A2` - Segundo paso (continuando desde A1)
- `B3` - Tercer paso, pero desde una rama alternativa
- `A5_1` - Primera regeneración completa desde A5
- `A1_1` - Primer paso después de regenerar desde A5_1

---

## 🌳 **Reglas de Versionado**

### **1. Continuar desde el último paso**
Si continúas desde el paso más reciente: **incrementa el número**

```
A1 → A2 → A3 → A4
```

**Ejemplo:**
```
Usuario: Genera un botón (modo: regenerate)
  → Crea: A1

Usuario: Añade animación al botón (modo: addFeature)
  → Continúa desde A1 → Crea: A2

Usuario: Mejora la animación (modo: enhance)
  → Continúa desde A2 → Crea: A3
```

---

### **2. Volver a un paso anterior (Branching)**
Si vuelves a un paso anterior y lo modificas: **incrementa la letra**

```
A1 → A2 → A3 → A4 → A5
      ↓
      B2 → B3
```

**Ejemplo:**
```
Tienes: A1 → A2 → A3 → A4 → A5

Usuario: Restaura A2 y pide "añade otra animación"
  → Toma A2 como base → Crea: B2

Usuario: Continúa desde B2
  → Crea: B3

Usuario: Vuelve a A2 y prueba otra cosa
  → Toma A2 como base → Crea: C2
```

**Árbol resultante:**
```
A1 → A2 → A3 → A4 → A5
      ├─→ B2 → B3
      └─→ C2
```

---

### **3. Regenerar completamente (Reset con subíndice)**
Si usas el modo **"Regenerate Complete"**, se añade un **subíndice** y se resetea a A1:

```
A1 → A2 → A3 → A4 → A5
                    ↓ (regenerate)
                    A5_1
                    ↓
                    A1_1 → A2_1 → A3_1
```

**Ejemplo:**
```
Tienes: A1 → A2 → A3 → A4 → A5

Usuario: "Regenerate Complete" (empieza desde cero)
  → Crea: A5_1 (marca el punto de regeneración)
  → Siguiente paso: A1_1 (nueva rama)

Usuario: Continúa en la nueva rama
  → Crea: A2_1 → A3_1
```

**Árbol resultante:**
```
A1 → A2 → A3 → A4 → A5 → A5_1
                          ↓
                          A1_1 → A2_1 → A3_1
```

---

## 💾 **¿Qué se guarda en cada paso?**

Cada AI Step incluye:

```typescript
{
  step_label: "B3",
  parent_step_label: "B2",  // De dónde vino
  mode: "enhance",           // regenerate | enhance | addFeature
  prompt: "Añade sombra al botón",
  improved_prompt: "Add a subtle drop shadow...",
  html: "<button>...</button>",
  css: ".button { box-shadow: ... }",
  js: "...",
  assets_used: ["logo.png", "background.jpg"],
  reference_images: ["style_ref.png"],
  created_at: "2026-01-29T18:00:00Z"
}
```

---

## 🔙 **Restaurar un paso anterior**

Para volver a un paso:

1. **Visualizar**: Ve a la lista de pasos en la UI
2. **Seleccionar**: Haz clic en el paso que quieres restaurar
3. **Restaurar**: El código de ese paso se carga en el editor
4. **Continuar**: El siguiente paso que generes usará ese paso como base

```
Estás en: A5
Restauras: A2
Generas nuevo código → Crea: B2 (rama nueva)
```

---

## 📊 **Visualización del Árbol**

El árbol de pasos se muestra así:

```
Hook:
├─ A1 (regenerate) - "Create button"
├─ A2 (addFeature) - "Add animation"
├─ A3 (enhance) - "Improve animation"
├─ A4 (addFeature) - "Add sound effect"
├─ A5 (enhance) - "Polish styles"  ← (actual)
│
├─ B2 (addFeature) - "Different animation"
│   └─ B3 (enhance) - "Smooth transitions"
│
└─ C2 (regenerate) - "Restart with new approach"
```

---

## 🎯 **Casos de uso**

### **Caso 1: Exploración de alternativas**
```
A1 → A2 → A3
      ↓
      B2 (pruebo otra animación)
      ↓
      C2 (pruebo otro diseño)
```
Puedes comparar B2 vs C2 y elegir el mejor.

### **Caso 2: Vuelta atrás después de error**
```
A1 → A2 → A3 → A4 (¡error!)
      ↓
      Restauro A2 → B2 (lo arreglo)
```

### **Caso 3: Iteración desde un buen punto**
```
A1 → A2 → A3 (¡me gusta!)
           ↓
           A4 → A5 → A6 (continúo)
```

### **Caso 4: Empezar de cero pero mantener historial**
```
A1 → A2 → A3 → A4 → A5
                    ↓ (regenerate)
                    A5_1
                    ↓
                    A1_1 (nueva línea)
```

---

## 🚀 **Funcionamiento automático**

**NO necesitas hacer nada manual**. El sistema:

1. ✅ Guarda automáticamente cada generación de IA
2. ✅ Calcula automáticamente la etiqueta correcta
3. ✅ Detecta si es continuación o rama
4. ✅ Mantiene el historial completo

**Tú solo:**
- Generas código con IA
- Vuelves atrás cuando quieras
- Exploras diferentes ramas

---

## 🔍 **Diferencia con Safe Points**

| Característica | AI Steps | Safe Points |
|----------------|----------|-------------|
| **Creación** | Automática | Manual |
| **Propósito** | Historial de IA | Checkpoints manuales |
| **Versionado** | Árbol (A1, B2, C3) | Simple lista |
| **Info guardada** | Prompt, assets, referencias | Solo código |
| **Cuándo usar** | Siempre (automático) | Puntos importantes |

---

## 💡 **Consejos**

1. **No te preocupes por las etiquetas** - Se generan automáticamente
2. **Experimenta sin miedo** - Siempre puedes volver atrás
3. **Explora ramas** - Prueba diferentes enfoques desde el mismo punto
4. **Usa Regenerate con cuidado** - Crea una nueva línea de desarrollo
5. **Revisa el árbol** - Visualiza tu progreso y ramas

---

## 📝 **Ejemplo completo**

```
Hook Section - Desarrollo del botón principal:

A1 (regenerate) - "Create a CTA button"
  ├─ A2 (addFeature) - "Add pulsing animation"
  │   ├─ A3 (enhance) - "Smoother pulse"
  │   │   └─ A4 (addFeature) - "Add sound on click"  ← (me gusta, sigo aquí)
  │   │       └─ A5 (enhance) - "Better sound timing"
  │   │
  │   └─ B3 (enhance) - "Bounce animation instead"  ← (probé pero no me gustó)
  │
  └─ C2 (addFeature) - "Add glow effect instead of pulse"  ← (otra alternativa)

Action Section - Juego:
A1 (regenerate) - "Create matching game"
  └─ A2 (addFeature) - "Add score counter"
      └─ A3 (enhance) - "Animated score"
          └─ A3_1 (regenerate) - "Restart game from scratch"
              └─ A1_1 (regenerate) - "New game concept"
```

---

## ⚡ **Próximamente**

- UI para visualizar el árbol gráficamente
- Comparar dos pasos lado a lado
- Exportar una rama completa
- Fusionar cambios de diferentes ramas

---

¡El sistema de versionado te permite desarrollar sin miedo a perder progreso!
