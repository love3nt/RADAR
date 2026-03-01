# RADAR – PRD Clarifying Questions
*Reconnaissance Asset Discovery & Risk Assessment*

> Instructions:
> - Use the checkboxes to select applicable options.
> - Use the **Notes / Details** section under each question to expand or clarify your choices.
> - Bullet points or paragraphs are both fine.

---

## 1. Scope & Academic Constraints

### 1.1 Intended Use
Which environments is RADAR intended for?

- [ ] Educational / lab targets only (HTB, THM, DVWA, etc.)
- [ ] Real-world targets with explicit authorization
- [x] Both (with safeguards) ✅ 2026-02-09

**Notes / Details:**
```text
This web app is originally for my PEN. TEST & HACKING class, however I want to be able to make this a project that I can put onto my resume, as a extra-curiccular project not just something that I had to do for my degree.
```

---

### 1.2 Legal & Authorization Handling
Should RADAR enforce authorization (SOW / scope upload) before enabling active reconnaissance?

- [ ] Mandatory
- [ ] Optional but recommended
- [x] Out of scope for now ✅ 2026-02-09

**Notes / Details:**
```text
This will be a ethical site, we're not looking to damage or hurt any websites in the process, just create a web app that can perform various reconnisance tools.
```

---

### 1.3 Grading & Evaluation Focus
What is the primary evaluation focus for this project?

- [ ] Technical depth
- [ ] Pentest+ alignment
- [ ] UI/UX realism
- [ ] Architecture & system design
- [x] Balanced across all areas ✅ 2026-02-09

**Notes / Details:**
```text
```

---

## 2. Target Users & Personas

### 2.1 Primary User Persona
Who is RADAR primarily built for?

- [x] Cybersecurity students ✅ 2026-02-09
- [x] Junior penetration testers ✅ 2026-02-09
- [ ] Security analysts
- [ ] Other

**Notes / Details:**
```text
RADAR will be built for everyone but like I mentioned before, this is for ethical cybersecurity practices purposes only. I want it to be fully functional but also ensure to the people using it is for ethical purposes only. before they are even able to use it I want them to have to click a checkbox or something of that sort that reminds them its for ethical purposes before they can proceed.

```

---

### 2.2 User Roles
Should RADAR support multiple user roles?

- [ ] Single-user only
- [ ] Multiple users, same permissions
- [ ] Multiple roles (Student / Analyst / Admin)

**Notes / Details:**
```text
Not sure about this. I think it will just be a website you go to and can quickly do a recon on an IP, CIDR, website, etc.

```

---

### 2.3 Workspaces & Projects
Should users have isolated projects or workspaces?

- [ ] Yes
- [ ] No

**Notes / Details:**
```text
As stated in the previous answer I don't think we will be saving user searches.

```

---

## 3. Deployment & Architecture Assumptions

### 3.1 Deployment Model
How is RADAR expected to be deployed?

- [ ] Localhost only
- [ ] Self-hosted (Docker)
- [ ] Cloud-ready (AWS / GCP / Azure)
- [x] Not specified yet ✅ 2026-02-09

**Notes / Details:**
```text
At the very least I will need to be able to localhost it to showcase it.

```

---

### 3.2 Backend Framework
Preferred backend framework:

- [ ] Django
- [ ] Flask
- [x] Other ✅ 2026-02-09

**Notes / Details:**
```text
Not sure, decide the best approach for my needs.

```

---

### 3.3 Database
Preferred database for RADAR:

- [ ] PostgreSQL
- [ ] SQLite (MVP)
- [x] Other ✅ 2026-02-09

**Notes / Details:**
```text
Not sure, decide the best approach for my needs.
```

---

## 4. Reconnaissance Module Boundaries

### 4.1 Passive Recon OSINT Sources
What OSINT techniques should be included?

- [ ] API-based OSINT only (Shodan, Censys, VirusTotal)
- [ ] Light scraping (Google dorks, LinkedIn)
- [x] Both (with warnings) ✅ 2026-02-09

**Notes / Details:**
```text
Not sure, decide the best approach for my needs. I would imagine it would be a combination of both.
```

---

### 4.2 Active Recon Scope
How deep should Active Recon go?

- [ ] Full Nmap-like capability
- [ ] Limited scans (top ports, no exploitation)
- [ ] Configurable scan depth

**Notes / Details:**
```text
```

---

### 4.3 Active Recon Defaults
How should Active Recon be handled by default?

- [ ] Disabled until explicitly enabled
- [ ] Enabled with user confirmation
- [ ] Always enabled

**Notes / Details:**
```text
```

---

## 5. AI Analysis Engine

### 5.1 AI Implementation Style
How should the AI engine operate?

- [ ] Rule-based + heuristics
- [ ] LLM-assisted analysis
- [x] Hybrid approach ✅ 2026-02-09

**Notes / Details:**
```text
```

---

### 5.2 AI Capabilities
What should the AI engine be responsible for?

- [x] Explaining findings ✅ 2026-02-09
- [x] Risk prioritization ✅ 2026-02-09
- [ ] Attack vector suggestions
- [x] Correlation of recon data ✅ 2026-02-09
- [ ] All of the above

**Notes / Details:**
```text
```

---

### 5.3 Risk Scoring
How should risk scoring be calculated?

- [ ] Static CVSS calculation
- [ ] Context-aware AI-adjusted scoring
- [x] Combination of both ✅ 2026-02-09

**Notes / Details:**
```text
```

---

## 6. Reporting & Output

### 6.1 Report Formats
Which formats should RADAR support?

- [x] PDF ✅ 2026-02-09
- [ ] HTML
- [ ] JSON
- [ ] All formats

**Notes / Details:**
```text
```

---

### 6.2 Report Generation
When should reports be generated?

- [ ] Automatically after scans
- [x] Manual (user-triggered) ✅ 2026-02-09
- [ ] Both

**Notes / Details:**
```text
```

---

### 6.3 Report Content
What should reports include?

- [x] Executive summary ✅ 2026-02-09
- [x] Technical findings ✅ 2026-02-09
- [ ] MITRE ATT&CK mapping
- [ ] Pentest+ objective mapping

**Notes / Details:**
```text
risk analysis, give the user ta report of the vulnerabilities found 
```

---

## 7. Dashboard & UX

### 7.1 Scan Feedback
How should scan progress be presented?

- [x] Real-time progress updates ✅ 2026-02-09
- [ ] Post-scan results only

**Notes / Details:**
```text
```

---

### 7.2 Data Visualization
What level of interactivity should charts have?

- [ ] Static charts
- [ ] Interactive (filtering, drill-down)
- [x] Combination of both ✅ 2026-02-09

**Notes / Details:**
```text
```

---

### 7.3 UI Reference
Should the RADAR dashboard concept image be the official UI target?

- [x] Yes ✅ 2026-02-09
- [ ] No

**Notes / Details:**
```text
The concept should be used as a concept, the overall theme and concept of it should be the official UI but if something needs to be added or removed that's fine.
```

---

## 8. Scheduling & Automation

### 8.1 Scheduling Scope
What scans should be schedulable?

- [ ] Passive scans only
- [ ] Passive + Active (with safeguards)

**Notes / Details:**
```text
Scheduling is not needed
```

---

### 8.2 Scheduling Complexity
What scheduling options should be supported?

- [ ] Simple presets (daily / weekly)
- [ ] Cron-like expressions
- [ ] Both

**Notes / Details:**
```text
Scheduling is not needed
```

---

## 9. MVP vs Final Vision

### 9.1 Roadmap Structure
How should the roadmap be defined?

- [ ] MVP only
- [ ] MVP + Phase 2 + Phase 3
- [x] Full ideal system only ✅ 2026-02-09

**Notes / Details:**
```text
we're fixing to make it fully functional with all our services, not looking to do phases
```

---

### 9.2 Timeline
Is there a fixed project deadline?

- [ ] Yes
- [x] No ✅ 2026-02-09

**Notes / Details:**
```text
timeline is not needed im trying to get this done as fast as possible
```

---

## 10. PRD Tone & Usage

### 10.1 PRD Writing Style
Preferred tone for the PRD:

- [ ] Academic
- [ ] Startup / SaaS
- [x] Hybrid ✅ 2026-02-09

**Notes / Details:**
```text
```

---

### 10.2 Intended Use of the PRD
What will this PRD be used for?

- [ ] Course submission
- [ ] Capstone project
- [ ] GitHub portfolio
- [ ] Resume artifact
- [x] All of the above ✅ 2026-02-09

**Notes / Details:**
```text
it will be used by an AI to vibe code the official website, so being descriptive is helpful so the AI knows exactly what to do. But it was also serve as a official document that will be on the github portfolio
```

---

*End of clarifying questions. Upload this completed file to proceed with PRD generation.*
