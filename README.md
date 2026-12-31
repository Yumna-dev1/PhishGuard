
# 🛡️ PhishGuard

### Think Before You Click.

PhishGuard is a web-based cybersecurity tool designed to analyse suspicious URLs and identify potential phishing indicators.

It combines rule-based URL analysis with VirusTotal threat intelligence to help users make more informed decisions before visiting unfamiliar websites.

## ✨ Features

- **URL Security Scanner** – Analyse website URLs for suspicious patterns.
- **Risk Score** – View a risk score from 0 to 100.
- **Risk Classification** – Categorises URLs as Low, Medium or High Risk.
- **VirusTotal Integration** – Retrieves existing URL threat intelligence reports.
- **Security Dashboard** – Displays total scans and risk distribution.
- **Scan History** – Stores previous scans using SQLite.
- **Live Activity Feed** – Displays recent scanning activity.
- **Download Reports** – Download individual security scan reports.
- **Copy Reports** – Copy scan results to the clipboard.
- **Animated Interface** – Features a dynamic cybersecurity-inspired background and scanning animation.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web framework |
| HTML | Website structure |
| CSS | Styling and animations |
| JavaScript | Frontend functionality |
| SQLite | Scan history database |
| VirusTotal API | Threat intelligence |

## 📂 Project Structure

```text
PhishGuard/
│
├── app.py
├── detector.py
├── vt_checker.py
├── database.py
├── requirements.txt
├── .env
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    ├── script.js
    └── background.js
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd PhishGuard
```

### 2. Create a virtual environment

```bash
py -m venv venv
```

### 3. Activate the environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
py -m pip install -r requirements.txt
```

### 5. Configure VirusTotal API

Create a `.env` file in the main project folder.

Add:

```env
VIRUSTOTAL_API_KEY=YOUR_API_KEY
```

Never upload your API key to GitHub.

### 6. Run the application

```bash
py app.py
```

Open your browser:

```text
http://127.0.0.1:5000
```

## Screenshots

### Homepage
![PhishGuard Homepage](screenshots/homepage.png)

### Scan Results
![URL Scan Results](screenshots/scan-results.png)

### Security Dashboard
![Security Dashboard](screenshots/dashboard.png)

## 🔍 How It Works

1. The user enters a website URL.
2. PhishGuard performs basic rule-based URL analysis.
3. Suspicious URL characteristics contribute to a risk score.
4. The application retrieves an existing VirusTotal URL report when available.
5. Scan results are displayed on the dashboard.
6. Scan history is stored in a local SQLite database.

## ⚠️ Disclaimer

PhishGuard is an educational cybersecurity project.

Its rule-based analysis is not a complete phishing detection system. A low risk score does not guarantee that a website is safe.

VirusTotal results depend on the availability of existing reports and security vendor detections.

Always verify unfamiliar websites before sharing sensitive information.

## 👩‍💻 Author

**Yumna Amber**

B.Tech – Computer Science and Engineering (IoT)

REVA University

---

*Think Before You Click. Stay Alert. Stay Protected.*
