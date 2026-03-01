import httpx
import logging
import re
from typing import Dict, List, Any, Optional, TypedDict, cast
import dns.resolver
import asyncio
from app.core.config import settings

logger = logging.getLogger(__name__)

class ReconResults(TypedDict):
    subdomains: List[str]
    dns: Dict[str, List[str]]
    rdap: Dict[str, Any]
    sources: List[str]

class RDAPResult(TypedDict):
    handle: Optional[str]
    status: List[str]
    events: List[Dict[str, Any]]
    registrar: Optional[str]
    abuse_contact: Optional[str]
    registrant: Optional[str]
    raw: Dict[str, Any]

class PassiveReconService:
    def __init__(self):
        self.client: httpx.AsyncClient = httpx.AsyncClient(timeout=30.0)

    async def run_all(self, target: str) -> ReconResults:
        """
        Run all configured passive recon modules.
        """
        results: ReconResults = {
            "subdomains": [],
            "dns": {},
            "rdap": {},
            "sources": []
        }

        # 1. Certificate Transparency (crt.sh)
        try:
            print(f"DEBUG: Querying crt.sh for {target}")
            subdomains = await self.get_crt_subdomains(target)
            print(f"DEBUG: crt.sh returned {len(subdomains)} subdomains")
            results["subdomains"] = list(set(subdomains))
            results["sources"].append("crt.sh")
        except Exception as e:
            print(f"DEBUG: crt.sh failed with error: {e}")
            logger.error(f"crt.sh failed: {str(e)}")

        # 2. RDAP / WHOIS (RDAP first, WHOIS fallback when RDAP has no data)
        try:
            rdap_data = await self.get_rdap_data(target)
            if rdap_data.get("error"):
                whois_data = await self.get_whois_data(target)
                if not whois_data.get("error"):
                    results["rdap"] = whois_data
                    results["sources"].append("whois")
                else:
                    results["rdap"] = rdap_data
                    results["sources"].append("rdap")
            else:
                results["rdap"] = rdap_data
                results["sources"].append("rdap")
        except Exception as e:
            logger.error(f"RDAP failed: {str(e)}")
            try:
                whois_data = await self.get_whois_data(target)
                if not whois_data.get("error"):
                    results["rdap"] = whois_data
                    results["sources"].append("whois")
            except Exception as we:
                logger.error(f"WHOIS fallback failed: {str(we)}")

        # 3. DNS Resolution (Light Touch)
        # Verify subdomains are actually resolving
        try:
            resolved_subs = await self.resolve_subdomains(target, results["subdomains"])
            # Update subdomains list to only valid ones? 
            # Or keep all and mark active? For now, we keep all found but add resolution data.
            # actually, let's just do basic DNS for the main target first
            main_dns = await self.get_dns_records(target)
            results["dns"] = main_dns
        except Exception as e:
            logger.error(f"DNS failed: {str(e)}")

        return results

    async def get_crt_subdomains(self, domain: str) -> List[str]:
        """
        Query crt.sh for subdomains.
        """
        url = f"https://crt.sh/?q=%25.{domain}&output=json"
        resp = await self.client.get(url)
        resp.raise_for_status()
        data = resp.json()
        
        subs = set()
        for entry in data:
            name_value = entry.get("name_value", "")
            # Split lines because crt.sh can return multiple per entry
            for part in name_value.split("\n"):
                # Basic cleanup
                part = part.strip().lower()
                if part.endswith(domain) and "*" not in part:
                    subs.add(part)
        
        return list(subs)

    async def get_rdap_data(self, domain: str) -> Dict[str, Any]:
        """
        Query RDAP. For generic TLDs, we can often query rdap.org which redirects.
        """
        url = f"https://rdap.org/domain/{domain}"
        resp = await self.client.get(url, follow_redirects=True)
        if resp.status_code == 404:
            return {"error": "Domain not found in RDAP"}
        resp.raise_for_status()
        data = resp.json()

        # Parsing Logic
        name_servers: List[str] = []
        if "nameservers" in data:
            for ns in data["nameservers"]:
                if isinstance(ns, dict) and "ldhName" in ns:
                    name_servers.append(ns["ldhName"])
                elif isinstance(ns, str):
                    name_servers.append(ns)

        parsed: Dict[str, Any] = {
            "handle": data.get("handle"),
            "status": data.get("status", []),
            "events": [],
            "registrar": None,
            "abuse_contact": None,
            "registrant": None,
            "name_servers": name_servers,
            "raw": data
        }

        # 1. Dates (Events)
        if "events" in data:
            for evt in data["events"]:
                parsed["events"].append({
                    "action": evt.get("eventAction"),
                    "date": evt.get("eventDate")
                })

        # 2. Entities (Registrar, Registrant, Admin, etc.)
        if "entities" in data:
            for entity in data["entities"]:
                roles = entity.get("roles", [])
                
                # Helper to get vcard fn (Full Name)
                def get_fn(ent):
                    if "vcardArray" in ent:
                        # vcardArray is like ["vcard", [ ["version", {}, "text", "4.0"], ["fn", {}, "text", "Name Here"] ]]
                        # It is very messy standard.
                        try:
                            for item in ent["vcardArray"][1]:  # type: ignore
                                if item[0] == "fn":
                                    return item[3]
                        except:
                            pass
                    return None

                name = get_fn(entity)

                if "registrar" in roles:
                    parsed["registrar"] = name
                    # Look for abuse contact inside registrar entity usually
                    if "entities" in entity:
                        for sub_ent in entity["entities"]:
                            sub_roles = sub_ent.get("roles", [])
                            if "abuse" in sub_roles:
                                # Try to find email
                                if "vcardArray" in sub_ent:
                                    try:
                                        for item in sub_ent["vcardArray"][1]:
                                            if item[0] == "email":
                                                parsed["abuse_contact"] = item[3]
                                    except:
                                        pass
                
                if "registrant" in roles:
                    parsed["registrant"] = name

        return parsed

    def _extract_registrable_domain(self, domain: str) -> str:
        """Extract registrable domain (eTLD+1) for WHOIS lookup. e.g. my.csusb.edu -> csusb.edu"""
        parts = domain.lower().strip().split(".")
        if len(parts) <= 2:
            return domain
        # Common 2-part TLDs
        two_part_tlds = {"edu", "co", "com", "org", "net", "gov", "mil"}
        if len(parts) >= 3 and parts[-1] in two_part_tlds and parts[-2] in ("edu", "co", "com", "org", "gov"):
            return ".".join(parts[-3:])  # e.g. example.co.uk
        return ".".join(parts[-2:])  # e.g. my.csusb.edu -> csusb.edu

    async def get_whois_data(self, domain: str) -> Dict[str, Any]:
        """
        Query WHOIS as fallback when RDAP has no data (e.g. .edu domains).
        Returns same structure as RDAP for UI compatibility.
        """
        import whois

        lookup_domain = self._extract_registrable_domain(domain)
        loop = asyncio.get_event_loop()

        def _whois_lookup() -> Any:
            return whois.whois(lookup_domain)

        try:
            w = await loop.run_in_executor(None, _whois_lookup)
        except Exception as e:
            logger.warning(f"WHOIS lookup failed for {lookup_domain}: {e}")
            return {"error": f"WHOIS lookup failed: {str(e)}"}

        if not w:
            return {"error": "No WHOIS data returned"}

        raw_text = getattr(w, "text", None) or ""

        def _parse_raw(pattern: str) -> Optional[str]:
            m = re.search(pattern, raw_text, re.IGNORECASE | re.MULTILINE | re.DOTALL)
            return m.group(1).strip() if m else None

        def _parse_block(header: str) -> Optional[str]:
            """Extract multi-line block after header until next section or blank line."""
            pattern = rf"{re.escape(header)}\s*:\s*\n([\s\S]+?)(?=\n[A-Za-z].*:|\n\n\n|\Z)"
            return _parse_raw(pattern)

        def _parse_block_lines(header: str) -> List[str]:
            """Extract lines from block (stripped, non-empty)."""
            block = _parse_block(header)
            if not block:
                return []
            return [ln.strip() for ln in block.split("\n") if ln.strip()]

        events: List[Dict[str, Any]] = []
        if getattr(w, "creation_date", None):
            for d in (w.creation_date if isinstance(w.creation_date, list) else [w.creation_date]):
                if d:
                    events.append({"action": "registration", "date": str(d)})
        if getattr(w, "expiration_date", None):
            for d in (w.expiration_date if isinstance(w.expiration_date, list) else [w.expiration_date]):
                if d:
                    events.append({"action": "expiration", "date": str(d)})
        if getattr(w, "updated_date", None):
            for d in (w.updated_date if isinstance(w.updated_date, list) else [w.updated_date]):
                if d:
                    events.append({"action": "last changed", "date": str(d)})

        registrant = None
        if getattr(w, "org", None):
            registrant = w.org if isinstance(w.org, str) else (w.org[0] if w.org else None)
        elif getattr(w, "name", None):
            registrant = w.name if isinstance(w.name, str) else (w.name[0] if w.name else None)
        if not registrant and raw_text:
            registrant = _parse_raw(r"Registrant:\s*\n\s*([^\n]+)")
            if not registrant:
                registrant = _parse_raw(r"Registrant:\s*(.+)")

        abuse_contact = None
        if getattr(w, "emails", None):
            emails = w.emails if isinstance(w.emails, list) else [w.emails]
            for e in (emails or []):
                if e and "abuse" in str(e).lower():
                    abuse_contact = e
                    break
            if not abuse_contact and emails:
                abuse_contact = emails[0]
        if not abuse_contact and raw_text:
            abuse_contact = _parse_raw(r"Abuse\s*Contact[^:]*:\s*[\S\s]*?([a-zA-Z0-9_.+-]+@[a-zA-Z0-9.-]+)")
            if not abuse_contact:
                abuse_contact = _parse_raw(r"Administrative Contact[^:]*:[\S\s]*?([a-zA-Z0-9_.+-]+@[a-zA-Z0-9.-]+)")

        registrar_name = getattr(w, "registrar", None)
        if not registrar_name and lookup_domain.lower().endswith(".edu"):
            registrar_name = "EDUCAUSE"
        if not registrar_name:
            registrar_name = _parse_raw(r"Registrar:\s*([^\n]+)")

        # Full registrant address (multi-line block)
        registrant_address: Optional[str] = None
        if raw_text:
            reg_block = _parse_block("Registrant")
            if reg_block:
                registrant_address = "\n".join(ln.strip() for ln in reg_block.split("\n") if ln.strip())

        # Administrative Contact (full block)
        admin_contact: Optional[str] = None
        if raw_text:
            admin_block = _parse_block("Administrative Contact")
            if admin_block:
                admin_contact = "\n".join(ln.strip() for ln in admin_block.split("\n") if ln.strip())

        # Technical Contact (full block)
        tech_contact: Optional[str] = None
        if raw_text:
            tech_block = _parse_block("Technical Contact")
            if tech_block:
                tech_contact = "\n".join(ln.strip() for ln in tech_block.split("\n") if ln.strip())

        # Name Servers (from WHOIS registry - may differ from DNS NS query)
        name_servers: List[str] = []
        if getattr(w, "name_servers", None):
            ns = w.name_servers
            name_servers = list(ns) if isinstance(ns, list) else [ns] if ns else []
        if not name_servers and raw_text:
            ns_block = _parse_block("Name Servers")
            if ns_block:
                name_servers = [ln.strip() for ln in ns_block.split("\n") if ln.strip()]

        parsed: Dict[str, Any] = {
            "handle": getattr(w, "registrar", None),
            "status": [],
            "events": events,
            "registrar": registrar_name or "N/A",
            "abuse_contact": abuse_contact,
            "registrant": registrant or "Redacted",
            "registrant_address": registrant_address,
            "admin_contact": admin_contact,
            "tech_contact": tech_contact,
            "name_servers": name_servers,
            "raw": {"source": "whois", "domain_name": getattr(w, "domain_name", None), "name_servers": name_servers or getattr(w, "name_servers", None)},
            "source": "whois",
        }
        return parsed

    async def get_dns_records(self, domain: str) -> Dict[str, List[str]]:
        """
        Perform standard DNS queries (A, MX, TXT, NS).
        """
        loop = asyncio.get_event_loop()
        records = {}
        for rtype in ["A", "MX", "TXT", "NS", "CNAME"]:
            try:
                # Wrap blocking dnspython call in executor
                answers = await loop.run_in_executor(
                    None, 
                    lambda: dns.resolver.resolve(domain, rtype, lifetime=3.0) # type: ignore
                )
                records[rtype] = [str(r) for r in answers]
            except (dns.resolver.NoAnswer, dns.resolver.NXDOMAIN, dns.resolver.LifetimeTimeout):
                records[rtype] = []
            except Exception as e:
                records[rtype] = [f"Error: {str(e)}"]
        return records

    async def resolve_subdomains(self, parent: str, subdomains: List[str]) -> List[str]:
        """
        Verify which subdomains resolve.
        """
        # Limiting to a small number of concurrent checks to be polite/light-touch
        # Not implementing full mass-resolve here yet.
        return subdomains

    async def close(self):
        await self.client.aclose()
