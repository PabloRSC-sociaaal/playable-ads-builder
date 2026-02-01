# 🚀 Playable Ads Lite - Launcher

## ✨ Inicio Rápido

### **Opción 1: Doble Click (Recomendado)**

1. Ve a la carpeta: `/Users/pablo_rsc/playable-ads-lite/`
2. Busca el archivo: **`start.command`**
3. **Haz doble click** en él
4. Se abrirán 2 ventanas de Terminal automáticamente:
   - 🔴 **Backend** (FastAPI) → Puerto 5056
   - 🔵 **Frontend** (Vite) → Puerto 5175
5. Abre tu navegador en: **http://localhost:5175**

---

## 🛑 Detener los Servidores

### **Opción A: Cerrar ventanas**
Simplemente cierra las 2 ventanas de Terminal que se abrieron.

### **Opción B: Ctrl+C**
En cada ventana de Terminal, presiona `Ctrl + C`

---

## 🔧 Solución de Problemas

### ❌ **"start.command no se puede abrir porque es de un desarrollador no identificado"**

**Solución:**
1. Click derecho en `start.command`
2. Selecciona "Abrir"
3. Confirma "Abrir" en el diálogo
4. (Solo necesitas hacerlo la primera vez)

**O ejecuta en Terminal:**
```bash
xattr -d com.apple.quarantine /Users/pablo_rsc/playable-ads-lite/start.command
```

---

### ❌ **"Error: Cannot find module" en Frontend**

**Solución:**
```bash
cd /Users/pablo_rsc/playable-ads-lite/frontend
npm install
```

---

### ❌ **"ModuleNotFoundError" en Backend**

**Solución:**
```bash
cd /Users/pablo_rsc/playable-ads-lite/backend
pip install -r requirements.txt
```

---

## 📂 Estructura del Proyecto

```
playable-ads-lite/
├── start.command          ← 🚀 DOBLE CLICK AQUÍ
├── backend/
│   ├── app/
│   ├── data.sqlite
│   └── requirements.txt
└── frontend/
    ├── src/
    ├── package.json
    └── vite.config.ts
```

---

## 💡 Inicio Manual (Alternativa)

Si prefieres iniciar manualmente, abre 2 terminales:

**Terminal 1 - Backend:**
```bash
cd /Users/pablo_rsc/playable-ads-lite/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 5056
```

**Terminal 2 - Frontend:**
```bash
cd /Users/pablo_rsc/playable-ads-lite/frontend
npm run dev
```

---

## 🎯 URLs

- **Frontend (App):** http://localhost:5175
- **Backend (API):** http://localhost:5056
- **API Docs:** http://localhost:5056/docs

---

## ✅ Verificación

Después de iniciar, deberías ver:

**Backend:**
```
INFO:     Uvicorn running on http://0.0.0.0:5056
INFO:     Application startup complete.
```

**Frontend:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5175/
```

**En la UI:**
- 🟢 **Backend** (indicador verde en la esquina superior derecha)

---

¡Disfruta creando Playable Ads! 🎮✨
