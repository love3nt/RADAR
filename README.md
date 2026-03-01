# RADAR (Reconnaissance Asset Discovery & Risk Assessment)

A comprehensive, ethical-first reconnaissance platform designed for educational purposes and authorized pentesting workflows.

## Features
- **Ethical Guardrails**: Strict session-based consent and "no-exploitation" policy.
- **Passive Recon**: Subdomain discovery (crt.sh), RDAP/Whois lookups.
- **Active Recon**: Async port scanning, banner grabbing, web presence detection.
- **Risk Analysis**: Automated risk scoring (CVSS-aligned) and defensive insights.
- **Reporting**: Professional PDF report generation.

## Project Structure

```
RADAR/
├── app/           # Backend API & services
├── frontend/      # React dashboard
├── docs/          # Specifications, PRD & API reference
├── scripts/       # Utility scripts
├── requirements.txt
└── start_radar.bat   # Quick launcher (Windows)
```

## Prerequisites
- **Python 3.10+**
- **Node.js 18+**

## Quick Start

### 1. Backend Setup
Navigate to the root directory:
```bash
# Install dependencies
pip install -r requirements.txt

# Run the API server
uvicorn app.main:app --reload
```
The API will be available at `http://localhost:8000`.
Swagger Docs: `http://localhost:8000/docs`

### 2. Frontend Setup
Open a new terminal and navigate to `frontend`:
```bash
cd frontend

# Install dependencies (if not already done)
npm install

# Start the dashboard
npm run dev
```
The dashboard will be available at `http://localhost:5173`.

## Usage
1.  Open the dashboard.
2.  Accept the **Ethical Usage Consent** modal.
3.  Enter a target (e.g., `scanme.nmap.org`).
4.  Select **Passive** or **Active** mode.
5.  Click **Initiate Scan**.
6.  View results in real-time and download the **PDF Report**.

## Configuration
- Environment variables can be set in `.env` (see `app/core/config.py`).
- Supported Keys: `URLSCAN_API_KEY`, `GITHUB_TOKEN` (Optional).

## License
Educational Use Only.
