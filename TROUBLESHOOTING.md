# 🔧 Playable Ads Lite - Troubleshooting Guide

## 🚨 Problemas Comunes

### ❌ "Load Failed" / "Failed to fetch"

**Causa:** El backend no está corriendo o no responde.

**Solución:**

1. **Verifica que el backend esté corriendo:**
   ```bash
   cd /Users/pablo_rsc/playable-ads-lite/backend
   python diagnose.py
   ```

2. **Si el backend no está corriendo, inícialo:**
   ```bash
   cd /Users/pablo_rsc/playable-ads-lite/backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 5056
   ```

3. **Verifica el indicador en la UI:**
   - 🟢 **Backend** = Todo OK
   - 🔴 **Offline** = Backend no conectado

---

### 📋 AI Steps no se guardan

**Síntomas:** 
- Generas código con la IA
- No aparece ningún "step" en la lista de pasos
- La consola del navegador muestra errores

**Diagnóstico:**

1. **Abre la consola del navegador** (F12 → Console)
2. Busca mensajes que empiecen con:
   - `🔍 Debug AI Step saving:`
   - `❌ Cannot save AI Step:`
   - `✅ AI Step saved successfully:`

3. **Problemas comunes:**

   **A) `sectionId is undefined`**
   - **Causa:** La base de datos no tiene el proyecto/ad/sección correctamente
   - **Solución:** 
     ```bash
     cd /Users/pablo_rsc/playable-ads-lite/backend
     python diagnose.py
     ```
     Verifica que el proyecto tenga ads y secciones.

   **B) `Error saving AI step: 404`**
   - **Causa:** El endpoint del backend no existe o la ruta es incorrecta
   - **Solución:** Reinicia el backend y verifica que se carguen todos los routers

   **C) `Error saving AI step: Network error`**
   - **Causa:** Backend offline o problemas de red
   - **Solución:** Verifica que el backend esté corriendo en puerto 5056

---

### 🔴 Indicador "Backend Offline" siempre rojo

**Causa:** El health check no puede conectar con el backend.

**Solución:**

1. **Verifica que el backend esté corriendo:**
   ```bash
   # En otra terminal
   cd /Users/pablo_rsc/playable-ads-lite/backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 5056
   ```

2. **Verifica manualmente el endpoint:**
   ```bash
   curl http://localhost:5056/health
   ```
   
   Deberías ver: `{"status":"ok"}`

3. **Problemas de puerto:**
   - Verifica que nada más esté usando el puerto 5056
   ```bash
   lsof -i :5056
   ```

---

### 🤖 "model not found" al generar con IA

**Causa:** El modelo de Claude configurado no existe o la API key es inválida.

**Solución:**

1. **Abre AI Settings** (botón ⚙️ en la barra superior)

2. **Verifica el modelo:**
   - Usa: `claude-sonnet-4-5-20250929` (recomendado)
   - O: `claude-haiku-4-5-20251001` (más rápido)

3. **Verifica la API Key:**
   - Debe ser una key válida de Anthropic
   - Empieza con `sk-ant-`
   - Obtenla en: https://console.anthropic.com/

4. **Guarda la configuración** y prueba de nuevo

---

### 💾 Base de datos corrupta o problemas de datos

**Solución: Diagnóstico completo**

```bash
cd /Users/pablo_rsc/playable-ads-lite/backend
python diagnose.py
```

Este script verificará:
- ✅ Database existe y es accesible
- ✅ Tablas creadas correctamente
- ✅ Datos de proyectos, ads, secciones
- ✅ Configuración de IA
- ✅ AI Steps guardados
- ✅ Dependencias instaladas
- ✅ Puertos en uso

---

### 🔍 Modo Debug - Ver todos los logs

**En el navegador:**

1. Abre DevTools (F12)
2. Ve a la pestaña **Console**
3. Filtra por:
   - `🔍` = Logs de debugging
   - `✅` = Operaciones exitosas
   - `❌` = Errores
   - `💾` = Operaciones de guardado

**En el backend:**

Los logs aparecen directamente en la terminal donde ejecutaste `uvicorn`:
```
INFO:     127.0.0.1:54321 - "POST /ai/generate HTTP/1.1" 200 OK
INFO:     127.0.0.1:54321 - "POST /sections/1/ai-steps HTTP/1.1" 201 Created
```

---

## 🆘 Solución Nuclear - Reset Completo

Si nada funciona, puedes hacer un reset completo:

```bash
# 1. Detén todos los servidores (Ctrl+C en cada terminal)

# 2. Resetea la base de datos (CUIDADO: Perderás todos los datos)
cd /Users/pablo_rsc/playable-ads-lite/backend
rm data.sqlite

# 3. Reinstala dependencias del backend
pip install -r requirements.txt

# 4. Reinstala dependencias del frontend
cd ../frontend
rm -rf node_modules package-lock.json
npm install

# 5. Inicia todo de nuevo
# Backend
cd ../backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 5056

# Frontend (en otra terminal)
cd ../frontend
npm run dev
```

---

## 📞 Información de Contacto

Si encuentras un bug o necesitas ayuda:

1. **Revisa los logs** (consola del navegador + terminal del backend)
2. **Ejecuta el diagnóstico:** `python backend/diagnose.py`
3. **Copia los mensajes de error** exactos
4. **Describe qué estabas haciendo** cuando ocurrió el problema

---

## 🎯 Checklist de Operación Normal

Antes de reportar un problema, verifica:

- [ ] ✅ Backend corriendo en puerto 5056
- [ ] ✅ Frontend corriendo en puerto 5175
- [ ] ✅ Indicador 🟢 **Backend** en la UI
- [ ] ✅ AI Key configurada en AI Settings
- [ ] ✅ Modelo válido seleccionado
- [ ] ✅ Sin errores en la consola del navegador
- [ ] ✅ `python diagnose.py` pasa todos los checks

Si todo está ✅, el sistema debería funcionar correctamente.
