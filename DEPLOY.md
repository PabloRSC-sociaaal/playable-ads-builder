# 🚀 Deploy Playable Ads Builder (5 minutos)

Esta guía te permite poner la app online para que **cualquier persona** pueda usarla desde su navegador.

---

## Paso 1: Subir a GitHub

1. Ve a [github.com/new](https://github.com/new)
2. Crea un repositorio nuevo (puede ser privado)
3. Sigue las instrucciones de GitHub para subir el código

---

## Paso 2: Deploy en Render.com (Gratis)

### 2.1 Crear cuenta
1. Ve a [render.com](https://render.com)
2. Regístrate con tu cuenta de GitHub

### 2.2 Deploy Backend
1. Click en **"New +"** → **"Web Service"**
2. Conecta tu repositorio de GitHub
3. Configura:
   - **Name**: `playable-ads-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Click **"Create Web Service"**
5. **¡Copia la URL!** (ej: `https://playable-ads-backend.onrender.com`)

### 2.3 Deploy Frontend
1. Click en **"New +"** → **"Static Site"**
2. Conecta el mismo repositorio
3. Configura:
   - **Name**: `playable-ads-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. En **Environment Variables**, añade:
   - `VITE_API_URL` = `https://playable-ads-backend.onrender.com` (la URL del paso anterior)
5. Click **"Create Static Site"**

---

## Paso 3: ¡Listo!

Tu app estará en algo como: `https://playable-ads-frontend.onrender.com`

**Comparte esa URL** con quien quieras. Solo necesitan:
1. Abrir el link en su navegador
2. Ir a Settings (⚙️) y poner su API key de Anthropic

---

## ⚡ Alternativa: Railway (Aún más fácil)

1. Ve a [railway.app](https://railway.app)
2. Click **"Start a New Project"**
3. Selecciona **"Deploy from GitHub repo"**
4. Railway detecta automáticamente los servicios
5. En 2 minutos tienes tu URL

---

## 🔑 API Key de Anthropic

Cada usuario necesita su propia API key:
1. Ir a [console.anthropic.com](https://console.anthropic.com)
2. Crear cuenta
3. Ir a **API Keys** → **Create Key**
4. Copiar y pegar en la app

---

## 💡 Tips

- El tier gratis de Render puede tardar ~30s en "despertar" si nadie ha usado la app en 15 min
- Railway es más rápido pero tiene límites de uso mensual
- Los datos se guardan en el servidor (SQLite), no en el navegador del usuario
