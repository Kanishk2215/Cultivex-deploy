# 🌱 Cultivex — Smart Crop Advisory System

> AI-powered crop management for Indian farmers — multilingual voice assistant, disease detection, mandi price analytics, weather advisor, and more.

![Tech Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20SQLite%20%7C%20Gemini%20AI%20%7C%20TensorFlow-green)
![Deploy](https://img.shields.io/badge/Deploy-Render%20%2B%20Vercel-blue)

---

## 🚀 Live Links

| Service | URL |
|---|---|
| 🌐 Frontend | https://v0-cultivex.vercel.app/ |
| ⚡ Backend API | https://cultivex-backend.onrender.com |
| 📖 API Docs | https://cultivex-backend.onrender.com/docs |

---

## 📦 Project Structure

```
Cultivex_Deploy/
├── backend/
│   ├── main.py               ← FastAPI app (all routes)
│   ├── models.py             ← SQLAlchemy DB models
│   ├── helpers.py            ← Utility functions
│   ├── crop_model.pkl        ← Trained Random Forest model
│   ├── recovery_timeline.json
│   ├── treatment_data.json
│   ├── requirements.txt
│   ├── Procfile              ← Render.com startup
│   └── Dockerfile            ← Docker support
├── frontend/
│   └── dashboard.html        ← Full-featured SPA dashboard
├── render.yaml               ← One-click Render deploy
├── .gitignore
└── README.md
```

---

## 🧠 Modules

| Module | Tech |
|---|---|
| Crop Recommendation | Random Forest (scikit-learn) |
| Disease Detection | TensorFlow / CNN (PlantVillage) |
| Weather Advisor | OpenWeatherMap API |
| Mandi Price | AGMARKNET / mock data |
| Gemini AI Chatbot | Google Generative AI |
| Voice Assistant | ElevenLabs TTS + Web Speech API |
| Prediction Analytics | Chart.js dashboard |
| Multi-language | Tamil, Hindi, Telugu, Malayalam, Kannada + 5 more |

---

## ⚙️ Run Locally

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/cultivex.git
cd cultivex
```

### 2. Set up Python backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt
```

### 3. Set environment variables
```bash
cp .env.example .env
# Edit .env with your actual API keys
```

### 4. Start the backend
```bash
uvicorn main:app --host 0.0.0.0 --port 8085 --reload
```

### 5. Open the frontend
Open `frontend/dashboard.html` in your browser.

**OR** to serve via Python:
```bash
cd ..
python -m http.server 8000
# Visit: http://localhost:8000/frontend/dashboard.html
```

> ⚠️ For local dev, change line 2302 of `dashboard.html`:
> ```js
> const API = 'http://localhost:8085';
> ```

---

## 🌐 Deploy to Render (Backend)

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml`
5. Add environment variables in Render dashboard:
   - `GEMINI_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `OPENWEATHER_API_KEY`
6. Click **Deploy** ✅

---

## 🌐 Deploy Frontend to Vercel / Netlify

Vercel:
```bash
npx vercel --prod
# Select frontend/ as root directory
```

Netlify:
- Drag & drop the `frontend/` folder at [app.netlify.com/drop](https://app.netlify.com/drop)

---

## 🔑 Required API Keys

| Key | Get From |
|---|---|
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) |
| `OPENWEATHER_API_KEY` | [openweathermap.org](https://openweathermap.org/api) |
| `ELEVENLABS_API_KEY` | [elevenlabs.io](https://elevenlabs.io) |

---

## 📜 License

MIT © 2026 Cultivex Team
