# 🏋️ Fitzy AI Fitness Coach

A stunning, modern AI-powered fitness chatbot web application. Ask questions about workouts, nutrition, recovery, and more — powered by Google Gemini AI.

![Fitzy AI Fitness Coach](https://img.shields.io/badge/Powered%20by-Gemini%20AI-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 Chat Interface | WhatsApp/ChatGPT-style conversation UI |
| 🤖 AI Responses | Powered by Google Gemini 2.0 Flash |
| 🌙 Dark/Light Mode | Beautiful theme toggle with persistence |
| ⌨️ Typing Animation | Typewriter effect on AI responses |
| 💾 Chat History | Persisted in localStorage across sessions |
| 📱 Responsive | Optimized for mobile, tablet, and desktop |
| 🎨 Glassmorphism | Modern frosted glass UI elements |
| ✨ Animations | Floating orbs, smooth transitions, micro-interactions |
| 🔒 Secure | API key never exposed to the frontend |
| 💡 Suggestions | Quick-start fitness question chips |

---

## 📁 Project Structure

```
fitness-ai-coach/
├── index.html          # Frontend (single file: HTML + CSS + JS)
├── code.gs             # Google Apps Script backend
├── app.py              # Flask backend (optional alternative)
├── requirements.txt    # Python dependencies (for Flask)
├── .env.example        # Environment variables template
└── README.md           # This file
```

---

## 🚀 Deployment Guide

### Option A: Google Apps Script Backend (Recommended)

This is the simplest deployment — no server needed! Your frontend is a static HTML file, and the backend runs on Google's infrastructure for free.

#### Step 1: Set Up Google Apps Script

1. Go to [Google Apps Script](https://script.google.com)
2. Click **New Project**
3. Delete the default code and paste the entire contents of `code.gs`
4. Rename the project to "Fitzy AI Fitness Coach"

#### Step 2: Add Your Gemini API Key

1. In the Apps Script editor, click ⚙️ **Project Settings** (gear icon, left sidebar)
2. Scroll down to **Script Properties**
3. Click **Add script property**
4. Set:
   - **Property**: `GEMINI_API_KEY`
   - **Value**: Your Gemini API key (get one from [Google AI Studio](https://aistudio.google.com/app/apikey))
5. Click **Save**

#### Step 3: Deploy as Web App

1. Click **Deploy** → **New deployment**
2. Click the ⚙️ gear icon next to "Select type" → Choose **Web app**
3. Set:
   - **Description**: "Fitzy AI Fitness Coach v1"
   - **Execute as**: "Me"
   - **Who has access**: "Anyone"
4. Click **Deploy**
5. **Authorize** the script when prompted
6. **Copy the Web App URL** (looks like: `https://script.google.com/macros/s/AKfyc.../exec`)

#### Step 4: Connect Frontend

1. Open `index.html` in a text editor
2. Find this line near the top of the `<script>` section:
   ```javascript
   const GAS_ENDPOINT = 'YOUR_GAS_WEB_APP_URL_HERE';
   ```
3. Replace `'YOUR_GAS_WEB_APP_URL_HERE'` with your actual Web App URL:
   ```javascript
   const GAS_ENDPOINT = 'https://script.google.com/macros/s/AKfyc.../exec';
   ```
4. Save the file

#### Step 5: Open & Use

- Simply double-click `index.html` to open it in your browser
- Or deploy it to any static hosting (GitHub Pages, Netlify, Vercel, etc.)
- Start chatting with your Fitzy AI Fitness Coach! 🎉

---

### Option B: Flask Backend (Alternative)

Use this if you prefer a Python server or want more control over the backend logic.

#### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

#### Step 2: Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_actual_key_here
```

#### Step 3: Run the Server

```bash
python app.py
```

The server starts at `http://localhost:5000`.

#### Step 4: Connect Frontend

1. Open `index.html`
2. Change the endpoint:
   ```javascript
   const GAS_ENDPOINT = 'http://localhost:5000/api/chat';
   ```
3. Open `index.html` in your browser

#### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/api/chat` | Send a message and get AI response |

#### Request Format

```json
POST /api/chat
Content-Type: application/json

{
  "message": "What is a good beginner workout?"
}
```

#### Response Format

```json
{
  "reply": "Here's a great beginner workout plan...",
  "status": 200,
  "timestamp": "2026-04-13T12:00:00Z",
  "metadata": {
    "task_type": "fitness_question",
    "description": "A fitness, nutrition, or health-related question",
    "message_length": 38,
    "timestamp": "2026-04-13T12:00:00Z"
  }
}
```

---

## 🔒 Security Notes

- ✅ API key is **never** exposed in the frontend code
- ✅ Google Apps Script stores the key in **Script Properties** (server-side only)
- ✅ Flask stores the key in **environment variables** (`.env` file, not committed)
- ✅ Input validation prevents abuse (2000 char limit, empty message checks)
- ✅ Safety settings filter harmful content via Gemini API

---

## 🎨 Customization

### Change Colors

Edit the CSS custom properties in `index.html` under `:root`:

```css
--primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--accent-gradient: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
```

### Change AI Persona

Edit the `SYSTEM_INSTRUCTION` in either:
- `code.gs` (line ~25) for Google Apps Script
- `app.py` (`FitnessCoachPersona.SYSTEM_INSTRUCTION`) for Flask

### Change Suggestion Chips

Edit the `data-query` attributes on `.suggestion-chip` buttons in `index.html`.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ and 💪 by Fitzy AI Fitness Coach
</p>
