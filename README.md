# Playable Ads Builder

A visual tool for creating interactive playable ads using AI.

## Quick Start

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.10+ (for backend)
- **Anthropic API Key** (Claude)

### 1. Clone the repository
```bash
git clone <repository-url>
cd playable-ads-lite
```

### 2. Setup Backend
```bash
cd backend

# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run backend
uvicorn app.main:app --reload --port 5056
```

### 3. Setup Frontend
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

### 4. Open the app
Navigate to `http://localhost:5173` (or the port shown in terminal)

### 5. Configure API Key
1. Click the ⚙️ (settings) icon in the top right
2. Enter your Anthropic API Key
3. Save configuration

---

## Sharing with Others

### Option A: Share as ZIP (Easiest)

1. **Package the project:**
```bash
# From the playable-ads-lite folder
zip -r playable-ads-builder.zip . -x "*.git*" -x "*node_modules*" -x "*.venv*" -x "*__pycache__*" -x "*.db"
```

2. **Share the ZIP file** via Google Drive, Dropbox, etc.

3. **Recipients follow Quick Start** instructions above

---

### Option B: Docker (Recommended for teams)

Create a `docker-compose.yml`:

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5056:5056"
    volumes:
      - ./data:/app/data

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
```

Run with:
```bash
docker-compose up
```

---

### Option C: Deploy to Cloud

#### Render.com (Free tier available)
1. Create a new **Web Service** for backend
2. Create a new **Static Site** for frontend
3. Configure environment variables

#### Railway.app
1. Connect GitHub repository
2. Auto-deploy both services

#### Vercel + Fly.io
- Frontend on Vercel (free)
- Backend on Fly.io (free tier)

---

## Project Structure

```
playable-ads-lite/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── routes/          # API endpoints
│   │   ├── db.py            # SQLite database
│   │   └── models.py        # Pydantic models
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main React component
│   │   ├── styles.css       # Styling
│   │   └── services/api.ts  # API client
│   └── package.json
│
└── README.md
```

---

## API Configuration

The app uses **Anthropic Claude** for AI generation.

| Setting | Value |
|---------|-------|
| API URL | `https://api.anthropic.com/v1/messages` |
| Models | claude-haiku-4-5-20251001, claude-sonnet-4-5-20250929 |
| Auth Header | x-api-key |

---

## Troubleshooting

### Backend won't start
```bash
# Make sure you're in the virtual environment
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend can't connect to backend
- Check backend is running on port 5056
- Check CORS settings in backend

### AI generation fails
- Verify API key is correct
- Check Anthropic API status
- Try a simpler prompt

---

## License

MIT License
