from typing import Dict, Any, List
from datetime import datetime

class RiskEngine:
    def __init__(self):
        pass

    def analyze_run(self, recon_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Correlate passive and active findings to generate risk report.
        """
        findings: List[Dict[str, Any]] = []


        # 1. Analyze Open Ports (Active)
        if "result" in recon_data and recon_data["result"]:
            active_res = recon_data["result"]
            if "hosts" in active_res:
                for host in active_res["hosts"]:
                    for port in host.get("ports", []):
                        risk = self._evaluate_port(port)
                        if risk:
                            findings.append(risk)

        # 2. Analyze DNS/Subdomains (Passive)
        # (Placeholder for checking massive subdomain sprawl or exposure)
        
        # Calculate score from findings
        total_score = sum(float(f.get("cvss_base_score", 0.0)) for f in findings)

        # Calculate overall level
        overall_level = "low"
        if total_score > 7.0: overall_level = "medium"
        if total_score > 15.0: overall_level = "high"
        if total_score > 30.0: overall_level = "critical"

        return {
            "generated_at": datetime.now(),
            "overall_risk": {
                "score": min(total_score, 10.0), # Cap at 10 for CVSS-like feel, or keep sum? PRD says 0-10.
                "level": overall_level,
                "rationale": f"Identified {len(findings)} risk factors."
            },
            "findings": findings,
            "defensive_insight": self._generate_defensive_insight(findings)
        }

    def _evaluate_port(self, port_info: Dict[str, Any]) -> Dict[str, Any] | None:
        port = port_info["port"]
        service = port_info.get("service", "unknown")
        
        risk = {
            "id": f"port-{port}",
            "title": f"Open Port: {port} ({service})",
            "evidence": [f"Port {port} is open"],
            "severity": "info",
            "cvss_base_score": 0.0,
            "impact": "Exposes service to network",
            "recommendation_summary": "Ensure this service is intended to be public."
        }

        # High Risk Ports
        if port == 23: # Telnet
            risk.update({
                "severity": "critical",
                "cvss_base_score": 9.8,
                "impact": "Unencrypted insecure remote access. Credential theft highly likely.",
                "recommendation_summary": "DISABLE IMMEDIATELY. Use SSH (Port 22)."
            })
            return risk
        
        if port == 21: # FTP
            risk.update({
                "severity": "medium",
                "cvss_base_score": 5.0,
                "impact": "Cleartext authentication possible.",
                "recommendation_summary": "Use SFTP or FTPS."
            })
            return risk

        if port == 3389: # RDP
            risk.update({
                "severity": "high",
                "cvss_base_score": 7.5,
                "impact": "Remote Desktop exposed. Brute force target.",
                "recommendation_summary": "Restrict access via VPN or IP allowlist."
            })
            return risk

        if port in [3306, 5432, 27017, 6379]: # Databases
            risk.update({
                "severity": "high",
                "cvss_base_score": 8.0,
                "impact": "Database exposed directly to internet.",
                "recommendation_summary": "Do not expose databases publicly. Use VPN or SSH tunnel."
            })
            return risk

        if port == 80: # HTTP
             risk.update({
                "severity": "low",
                "cvss_base_score": 3.0,
                "impact": "Unencrypted web traffic.",
                "recommendation_summary": "Enforce HTTPS (Port 443) and HSTS."
            })
             return risk

        return None # Ignore standard safe ports for now or report as info? 
        # PRD says "Risk Analysis", so maybe only report notable risks.
        # But let's return the Info one if strictly needed, but for clutter reduction, return None if low risk?
        # Let's return low risk for HTTP.

    def _generate_defensive_insight(self, findings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        insights = []
        # Deduplicate recommendations
        topics = set()
        for f in findings:
            if "Telnet" in f["title"]:
                topics.add("Legacy Protocols")
            if "Database" in f["title"]:
                topics.add("Database Exposure")
        
        if "Legacy Protocols" in topics:
            insights.append({
                "topic": "Legacy Protocols",
                "guidance": "Services like Telnet transmit data in cleartext. Replace with encrypted alternatives like SSH.",
                "references": ["https://csrc.nist.gov/"]
            })
        
        if "Database Exposure" in topics:
            insights.append({
                "topic": "Database Security",
                "guidance": "Databases should never be directly accessible from the public internet. Use firewalls to restrict access.",
                "references": ["https://cheatsheetseries.owasp.org/"]
            })
            
        return insights
