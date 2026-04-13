"""
Fitzy AI Fitness Coach — Flask Server
============================================

This is a lightweight Python Flask server. 
It serves your 'index.html' frontend web application.

Because the Gemini API key is securely stored in your Google Apps Script backend,
this Python server does NOT need a .env file and does NOT need the Gemini API key.
You can safely push this file to GitHub without exposing any secrets!

Usage:
  1. pip install -r requirements.txt
  2. python app.py
  3. Open http://localhost:5000 in your browser
"""

from flask import Flask, send_from_directory
import os

# Initialize Flask app, telling it the current directory is the root
app = Flask(__name__, static_folder='.', static_url_path='')

@app.route('/')
def home():
    """Serves the main index.html file."""
    return send_from_directory('.', 'index.html')

@app.route('/health')
def health_check():
    """Simple health check endpoint useful for server platforms like PythonAnywhere."""
    return {"status": "ok", "service": "Fitzy AI Fitness Coach Frontend Server"}

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    print("🚀 Starting Fitzy AI Fitness Coach server...")
    print(f"🌐 Access the app at http://localhost:{port}")
    # Host '0.0.0.0' allows external connections if you host this on a VPS
    app.run(host='0.0.0.0', port=port, debug=False)
