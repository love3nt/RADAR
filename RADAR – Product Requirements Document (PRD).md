
*Reconnaissance Asset Discovery & Risk Assessment*  
**Free-tier API Policy:** RADAR may use providers that offer a **free plan/free tier** (API keys allowed). Paid-only APIs are **not required** for core functionality.

---

## 1. Product Overview

### 1.1 Purpose
RADAR is a web-based cybersecurity reconnaissance platform designed to support **ethical, authorization-based reconnaissance activities** aligned with the CompTIA Pentest+ reconnaissance domain. The platform focuses on asset discovery, surface mapping, and risk analysis **without exploitation**, providing clear, professional reporting suitable for both technical and non-technical audiences.

RADAR is built primarily as:
- An academic project
- A portfolio-quality cybersecurity tool
- A realistic simulation of professional reconnaissance workflows

---

### 1.2 Target Users
- Cybersecurity students
- Junior penetration testers
- Learners preparing for Pentest+ and similar certifications

RADAR is not intended for malicious use and explicitly avoids exploit execution or attack simulation.

---

## 2. Guiding Principles
- **Ethical-first design**
- **Reconnaissance only** (no exploitation)
- **Session-based usage** (no stored user history)
- **Clear user consent and responsibility**
- **Professional-grade output**
- **Free-tier-first integrations** (API keys allowed; no paid-only dependency)

---

## 3. Scope Definition

### 3.1 In Scope
- Passive reconnaissance
- Active reconnaissance (non-intrusive, no exploitation)
- AI-assisted analysis and correlation
- Risk scoring
- Defensive insight
- Professional PDF reporting
- Real-time dashboard visualization

### 3.2 Out of Scope
- Exploitation frameworks
- Payload delivery
- Credential attacks / brute force
- Persistence or lateral movement
- CIDR range scanning
- IPv6 scanning
- Scheduling / automation
- User accounts or long-term data storage

---

## 4. Ethical & Legal Safeguards

### 4.1 User Consent Gate (Session-Based)
- On first site entry per browser session, users must acknowledge:
  - Authorized use only
  - Ethical and educational intent
- Consent is stored in session memory (e.g., browser sessionStorage)
- Consent resets when browser session ends
- Scanning functionality is disabled until consent is given

### 4.2 Persistent Warning (Always Visible)
- A banner reminding users of ethical and authorized use
- Applies to both passive and active recon modules
- Framed as **both** an ethical reminder and a legal/authorization safeguard

---

## 5. Supported Target Inputs
RADAR must support the following input types:
- Domain name (example.com)
- Subdomain (app.example.com)
- IPv4 address
- Full URL with protocol (https://example.com)

Invalid or unsupported input types must be rejected with clear error messaging.

---

## 6. Functional Requirements

## 6.1 Passive Reconnaissance Module (Silent Phase)

### 6.1.1 Core Features
**Domain & DNS Mapping**
- RDAP/WHOIS lookups for registrar and domain metadata
- DNS enumeration:
  - Subdomains (passive-first)
  - MX / TXT / NS records
  - Optional direct DNS resolution with clear “light-touch” warning

**OSINT Aggregation (Free-tier-first)**
- Public web intelligence sources and indices
- Search of existing public scan intelligence where available

**IoT/Exposure Intelligence (Free-tier-first)**
- “Exposure intel providers” that return existing public data without the tool actively scanning the Internet on its own
- Core requirement: show what is already known publicly about the target’s surface

**Code Repository Scanning**
- Public repository search and metadata scanning (e.g., GitHub)
- Secret detection using local analysis (patterns + entropy heuristics)
- No exploit steps; findings are risk-focused

### 6.1.2 Free-tier Provider Requirements (Default Build)
RADAR must ship with a working default configuration using only:
- **Certificate Transparency** (e.g., crt.sh) for passive subdomain discovery
- **RDAP** for domain registration metadata
- **Common Crawl Index** (optional but recommended) for discovered URLs/hosts
- **urlscan.io** (free-tier) for existing scan intelligence / tech hints
- **GitHub public search** (optionally enhanced via free personal token)

> Note: Providers like Shodan/Censys/VirusTotal may be implemented only as **optional plugins** and must not be required for MVP/core functionality.

### 6.1.3 Output Requirements
- Structured results suitable for the dashboard:
  - assets discovered
  - domains/subdomains
  - DNS records
  - technologies observed (from public intel)
  - repo findings (secrets exposure indicators)
- Session-lifetime storage; no saved user history

---

## 6.2 Active Reconnaissance Module (Direct Phase)

### 6.2.1 Features
- Ping-based host discovery (for IPv4 targets)
- Traceroute mapping
- TCP/UDP port scanning (configurable depth)
- Service/version detection and banner grabbing
- OS fingerprinting (TTL-based)
- Web crawling:
  - robots.txt
  - sitemap.xml
  - directory structure mapping

### 6.2.2 Constraints
- **No exploitation**
- **No brute force**
- **No aggressive flags intended to evade detection**
- **Configurable scan depth** (light vs deeper discovery)
- Must be gated behind the **single-session consent confirmation**

---

## 7. AI Analysis Engine

### 7.1 Core Responsibilities
- Correlate findings across recon modules
- Identify risk patterns (e.g., outdated service versions, exposed admin panels)
- Assign risk scores
- Explain impact and exposure

### 7.2 Explicit Limitations
- No exploitation guidance
- No step-by-step attack instructions
- No payload or tool instructions for compromise

### 7.3 Risk Scoring (Hybrid)
- CVSS-based baseline scoring (rule/lookup driven)
- Context-aware adjustments based on exposure and confidence

### 7.4 Defensive Insight (User-Triggered)
- A user-click “Defensive Insight” control reveals mitigation guidance:
  - patching/upgrading
  - hardening recommendations
  - exposure reduction (firewall, allowlists, auth)
- Must remain defensive/educational in tone

---

## 8. Reporting System

### 8.1 Report Generation
- Manual, user-triggered
- Generated at end of scan session

### 8.2 Format
- PDF only

### 8.3 Mixed-Audience Structure
1. Cover Page
2. Executive Summary (non-technical)
3. Scope & Methodology (ethical/authorized framing)
4. Key Findings Overview
5. Technical Findings (assets, ports, services, intel sources)
6. Risk Analysis (scores + rationale)
7. Defensive Recommendations
8. Disclaimer & Ethics Statement

---

## 9. Dashboard & User Interface

### 9.1 Dashboard Requirements
- Real-time scan progress
- Asset counts
- Risk level distribution
- Open ports and services
- Identified technologies
- Source attribution badges (e.g., CT, RDAP, urlscan, GitHub)

### 9.2 Visualization
- Combination of static and interactive charts
- Drill-down to asset-level findings
- Clean, dark-themed UI aligned with RADAR concept design

### 9.3 Design Reference
- RADAR dashboard concept image is the primary UI reference
- Flexibility allowed for functional improvements

---

## 10. Architecture Overview

### 10.1 Backend
- **FastAPI** (API-first, async-friendly)
- Background task execution (e.g., Celery/RQ or FastAPI background tasks depending on complexity)
- Session-lifetime data handling (no persistent user history required)

### 10.2 Frontend
- Web UI consuming REST endpoints
- Real-time updates via WebSockets or polling

### 10.3 Provider Plugin Model (Key Requirement)
All external intelligence sources must implement a provider interface so they can be enabled/disabled:
- `DomainIntelProvider` (RDAP)
- `SubdomainProvider` (CT, Common Crawl)
- `WebIntelProvider` (urlscan)
- `RepoIntelProvider` (GitHub)

Provider configuration must support:
- Free-tier API keys stored securely (server env vars)
- Rate limiting / backoff
- Clear “source” labeling in results

---

## 11. Non-Functional Requirements
- Responsive UI
- Clear error handling (invalid targets, provider rate limits)
- API rate-limit awareness (backoff + caching per session)
- Secure handling of API keys (server-side only; never expose to client)
- Reasonable scan performance with progress updates
- Safe defaults (passive-first; consent gate)

---

## 12. Pentest+ Alignment
RADAR aligns directly with:
- Reconnaissance planning
- Passive information gathering
- Active discovery
- Target profiling
- Risk analysis and reporting

---

## 13. Success Criteria
RADAR is successful if:
- Users can perform end-to-end recon workflows ethically
- The dashboard clearly summarizes discovered assets and risk
- Reports resemble real-world pentest deliverables for mixed audiences
- The project demonstrates strong engineering + UX design quality

---

## 14. Intended Use of This PRD
- Academic submission
- GitHub portfolio artifact
- Resume discussion material
- AI-assisted implementation reference

---

*End of Product Requirements Document*
