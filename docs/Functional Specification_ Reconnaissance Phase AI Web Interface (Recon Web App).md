### Functional Specification: Reconnaissance Phase AI Web Interface (Recon Web App)

#### 1\. Project Overview and Ethical Scope

##### 1.1 Core Purpose

The Reconnaissance Phase AI Web Interface (Recon Web App) is a proactive security engineering tool designed to facilitate the "Information gathering and vulnerability scanning" phase of a penetration test, as defined by the CompTIA PenTest+ methodology. The system’s primary objective is to identify vulnerabilities before exploitation by malicious actors, providing organizations with a gap analysis to fulfill due diligence and due care requirements.

##### 1.2 Legal and Compliance Constraints

The system shall enforce strict adherence to international, federal, and state laws. The backend must validate that all activities remain within the following legal guardrails:

* **Computer Fraud and Abuse Act (CFAA):**  
* **Section 1030:**  Strictly prohibits unauthorized access or exceeding authorized access to protected computers.  
* **Section 1029:**  Prohibits fraud and related activity involving "access devices" (hardware/software designed to generate access credentials).  
* **Wassenaar Arrangement:**  The system distribution must comply with export controls regarding "intrusion software" and dual-use technologies.  
* **Data Privacy Regulations:**  The system shall implement data handling controls compliant with  **GDPR** ,  **CCPA**  (specifically for web application and social engineering assessments),  **HIPAA**  (protection of e-PHI),  **PIPEDA**  (Canada),  **APPI**  (Japan), and the  **NIS Directive**  (EU critical infrastructure).  
* **Regional Variance:**  The interface shall allow users to select the jurisdiction (State/Country) of both the tester and the target to align with local statutes, as per legal counsel recommendations.

##### 1.3 Authorization Workflow

The system shall implement a mandatory blocking mechanism for all scanning modules. Execution is prohibited until the following artifacts are uploaded and verified:

1. **Statement of Work (SOW):**  Must define project scope, methodologies, and approved timelines.  
2. **Written Authorization:**  Explicit consent from the client's senior management acknowledging potential risks and granting permission for specific IP ranges and system names.  
3. **Scope Validation:**  The system shall parse the uploaded SOW to ensure that entered IP ranges do not exceed the authorized boundaries.

#### 2\. Module 1: Passive Reconnaissance (OSINT & Infrastructure Mapping)

##### 2.1 OSINT Gathering Requirements

The backend engine shall automate the harvesting of Open Source Intelligence from the following required data input fields:

* **Corporate Intelligence:**  Automated parsing of online articles, news items, and corporate press releases.  
* **Human Intelligence:**  Extraction of employee names and email addresses from social media and job boards.  
* **Technical Footprinting:**  Identification of subdomains and leaked credentials, utilizing the harvesting logic found in tools like  *theHarvester* .

##### 2.2 Domain & DNS Enumeration

The system shall perform automated DNS queries and store results in the centralized database.| Record Type | Requirement | Source Tool/API || \------ | \------ | \------ || **A** | Map hostnames to IPv4 addresses | dig, nslookup || **MX** | Identify mail exchange servers | dig, nslookup || **NS** | Discover authoritative name servers | dig, nslookup || **TXT** | Extract SPF, DKIM, and verification records | dig || **CNAME** | Identify canonical names and aliasing | nslookup || **WHOIS** | Query domain ownership and registration | WHOIS API |

##### 2.3 Third-Party API Integrations

To ensure a "Passive" state, the backend must use third-party APIs for infrastructure discovery. The system is strictly prohibited from sending direct packets to the target during this phase.

* **Shodan/Censys Integration:**  The system shall use these APIs to identify Internet-facing assets and IoT devices.  
* **Passive Discovery Policy:**  All findings must be derived from cached third-party data to maintain the stealth profile.

#### 3\. Module 2: Active Reconnaissance (Host & Service Discovery)

##### 3.1 Host Discovery Protocols

The backend engine shall accept a CIDR range as input and execute an asynchronous ICMP echo request (ping sweep). Discovered live hosts must be stored in the assets table with a last\_seen timestamp and the responding IP address.

##### 3.2 Port & Service Scanning (Nmap Integration)

The system shall integrate Nmap or custom Python socket scripts for deep discovery.

* **Protocol Support:**  Identification of open TCP and UDP ports.  
* **Banner Grabbing Logic:**  The system must capture the raw socket response (the banner). The backend shall use regex parsing to extract the following attributes: Service Name, Version Number, and OS Type.  
* **Time Management:**  The engine must allow users to define "Blackout Windows" where scanning is automatically paused to comply with SOW-defined business hour restrictions.

##### 3.3 Web Application Crawling

The crawler shall map web structures by executing the following:

* **Configuration Parsing:**  Automated extraction of directory structures from robots.txt and sitemap.xml.  
* **Hidden Asset Discovery:**  Recursive identification of non-linked directories and potential entry points.

#### 4\. Module 3: AI Analysis & Reporting Engine

##### 4.1 Automated Risk Scoring

The AI engine shall assign risk scores based on CVSS metrics. The UI must provide a toggle to calculate the final risk score using two distinct methodologies:

1. **Methodology A:**  Risk \= Threat x Vulnerability (Probability of threat exploiting a specific weakness).  
2. **Methodology B:**  Risk \= Probability x Impact (Likelihood vs. Business Disruption).

##### 4.2 AI-Driven Attack Vector Suggestions

The engine shall implement an "Attack Narrative" logic. If the banner grabbing module identifies an outdated service version, the AI shall cross-reference the Service Name and Version Number against known CVEs to recommend specific payloads and TTPs (Tactics, Techniques, and Procedures).

##### 4.3 Root Cause Analysis (RCA)

The AI analysis engine must implement logic to categorize findings using the following methodologies:

* **The 5 Whys:**  Iterative interrogation of a vulnerability to find its origin (e.g., "Why was the port open?" \-\> "Why was the firewall misconfigured?").  
* **Fishbone Diagram:**  Visual categorization of contributing factors (Lax policy, outdated protocols, lack of patching, etc.).

##### 4.4 Automated Report Generation

The system shall generate reports with the following "Security Markings" available for user selection: Confidential, Internal Use Only, or Restricted. The selected label must be watermarked on every page.

* **Executive Report:**  High-level summary of risks, business impact analysis, and posture relative to risk appetite.  
* **Technical Report:**  Detailed findings including the Attack Narrative, Proof of Concept (PoC) steps, raw scan data, and specific remediation patches.

#### 5\. System Architecture & Technical Stack

##### 5.1 Backend Specification

* **Framework:**  Python-based (Django or Flask).  
* **Task Queue:**  Use of Celery/Redis for asynchronous execution of reconnaissance scripts to prevent UI freezing.  
* **Data Storage:**  Centralized asset management database modeled after Dradis/Faraday for findings consolidation.

##### 5.2 Frontend Dashboard

The dashboard shall provide real-time visualization of:

* **Target Asset List:**  Grouped by first-party vs. third-party (Cloud) hosting.  
* **Risk Matrix:**  A visual grid (Likelihood x Impact) for finding prioritization.  
* **NIST CSF Visualization:**  A chart showing the assessment's alignment with NIST CSF Functions (Identify, Protect, Detect, Respond, Recover).

##### 5.3 Peer Review Workflow

The system shall implement the "four-eyes principle" via a state-change requirement:

* Finding status defaults to Draft.  
* A second user with 'Reviewer' privileges must validate the entry.  
* Only upon validation does the state transition to Verified, allowing it to be included in the final report.

#### 6\. Security & Data Handling

##### 6.1 Secure Distribution and Audit

* **Encryption at Rest:**  All discovery data and reports must be encrypted using industry-standard algorithms.  
* **Audit Log:**  The system must maintain an immutable log of all users who access, modify, or download reconnaissance data, including timestamps and specific changes made.

##### 6.2 Retention and Cleanup

* **Retention Policy:**  Reports shall be retained for a period of 3–7 years to meet compliance mandates.  
* **NIST-Compliant Deletion:**  Upon reaching the retention limit, the backend must execute a secure wipe protocol to ensure data is "irretrievable" from all storage media.  
* **Cleanup Checklist:**  Before project closure, the system shall prompt the user to verify the following:  
*  Removal of temporary scripts and artifacts from target systems.  
*  Verification that client system backups are intact.  
*  Final notification of stakeholders regarding the cessation of active testing.  
*  Verification of administrative account password resets if used during testing.

