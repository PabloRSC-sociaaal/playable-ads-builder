#!/bin/bash

# Playable Ads Lite - Launcher
# Doble click para iniciar frontend y backend automáticamente

echo "🚀 Iniciando Playable Ads Lite..."
echo ""

# Obtener la ruta del directorio donde está este script
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Función para abrir una nueva terminal y ejecutar un comando
open_terminal() {
    osascript <<EOF
tell application "Terminal"
    activate
    do script "cd '$DIR/$1' && $2"
end tell
EOF
}

echo "📡 Iniciando Backend (FastAPI)..."
open_terminal "backend" "uvicorn app.main:app --reload --host 0.0.0.0 --port 5056"

echo "⏳ Esperando 3 segundos..."
sleep 3

echo "🎨 Iniciando Frontend (Vite)..."
open_terminal "frontend" "npm run dev"

echo ""
echo "✅ ¡Listo!"
echo ""
echo "Se han abierto 2 ventanas de Terminal:"
echo "  1️⃣  Backend → http://localhost:5056"
echo "  2️⃣  Frontend → http://localhost:5175"
echo ""
echo "Abre tu navegador en: http://localhost:5175"
echo ""
echo "Para detener los servidores: Cierra las ventanas de Terminal o presiona Ctrl+C en cada una"
echo ""
echo "Esta ventana se cerrará en 5 segundos..."
sleep 5
