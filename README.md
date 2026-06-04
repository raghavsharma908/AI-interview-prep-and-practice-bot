# Elevate - AI Interview Prep & Practice Bot

Elevate is a premium, modern dark-themed single-page web application designed to help candidates prepare for job interviews.

## ✨ Key Features
*   **Role & Topic Configurator**: Preconfigured templates for Software Engineer, Product Manager, Data Scientist, and UX Designer roles, with support for custom roles.
*   **Dual Engine Modes**:
    *   *Local Mode*: Fallback to a high-quality, pre-populated interview question database.
    *   *Gemini Live AI Mode*: Connects to the Gemini API (`gemini-1.5-flash`) for infinite, customized questions and real-time assessments based on user inputs.
*   **Interactive Timer Circle**: SVG-driven progress ring mapping target answer duration alerts.
*   **Voice Dictation Input**: Seamless browser speech-to-text dictation via the HTML5 Web Speech API.
*   **Multi-Dimensional Self-Rating**: Grading indicators for STAR Structure, Technical Depth, and Communication Clarity.
*   **Dynamic Visual Analytics**: Active dashboards using Chart.js charting score trends and practice allocations.
*   **LocalStorage Persistence**: Automated state recovery, history exports, and data resets.

## 🛠️ Execution & Development
To launch the Elevate application locally:
1. Run the Python host script:
   ```powershell
   python project.py
   ```
2. Open your browser and navigate to `http://localhost:8000/index.html`.

This script initializes a local web server at `http://localhost:8000` and automatically opens the application page in your default web browser.
