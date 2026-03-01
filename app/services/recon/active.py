import asyncio
import socket
import httpx
import logging
from typing import Dict, List, Any, Optional, Tuple

logger = logging.getLogger(__name__)

COMMON_PORTS = {
    21: "FTP", 22: "SSH", 23: "Telnet", 25: "SMTP", 
    53: "DNS", 80: "HTTP", 443: "HTTPS", 
    3306: "MySQL", 3389: "RDP", 5432: "PostgreSQL", 8080: "HTTP-Proxy"
}

class ActiveReconService:
    def __init__(self):
        self.http_client = httpx.AsyncClient(timeout=5.0, verify=False) # Skip cert verification for recon

    async def run_all(self, target: str, ports: List[int] = None, depth: str = "standard") -> Dict[str, Any]:
        """
        Run active recon modules.
        """
        results = {
            "hosts": [],
            "web_map": {}
        }

        # Resolve target to IP first
        try:
            ip = socket.gethostbyname(target)
        except socket.gaierror:
            return {"error": "Could not resolve target"}

        # 1. Port Scan & Banner Grab
        scan_ports = ports if ports else list(COMMON_PORTS.keys())
        if depth == "deep":
            # Add more ports or scan range (kept limited for this demo/safety)
            scan_ports.extend([8000, 8081, 8443, 27017, 6379]) 
        
        open_ports = await self.scan_ports(ip, scan_ports)
        
        host_finding = {
            "ip": ip,
            "is_up": True, # valid assumption if we scanning
            "ports": open_ports,
            "traceroute": [] # Not implemented in python-native efficiently without raw sockets (admin privs)
        }
        results["hosts"].append(host_finding)

        # 2. Web Crawl (Robots/Sitemap)
        # Only if 80 or 443 is open
        has_web = any(p["port"] in [80, 443, 8000, 8080, 8443] for p in open_ports)
        if has_web:
            web_data = await self.crawl_web(target, open_ports)
            results["web_map"] = web_data

        return results

    async def scan_ports(self, ip: str, ports: List[int]) -> List[Dict[str, Any]]:
        """
        Async port scanner with banner grabbing.
        """
        results = []
        # Semaphore to limit concurrency
        sem = asyncio.Semaphore(50)

        async def check_port(port: int):
            async with sem:
                try:
                    conn = asyncio.open_connection(ip, port)
                    reader, writer = await asyncio.wait_for(conn, timeout=1.5)
                    
                    # Connection successful
                    banner = None
                    # Try to grab banner
                    try:
                        # Send simple probe based on port?
                        # For now, just wait for banner usually sent by SSH/FTP/SMTP
                        if port in [80, 443, 8080]:
                            writer.write(b"HEAD / HTTP/1.0\r\n\r\n")
                        else:
                            # Just wait a bit for a greeting
                            pass
                        
                        await writer.drain()
                        
                        # Read limited amount
                        data = await asyncio.wait_for(reader.read(1024), timeout=1.0)
                        if data:
                            banner = data.decode('utf-8', errors='ignore').strip()
                            
                    except Exception:
                        pass
                    finally:
                        writer.close()
                        await writer.wait_closed()

                    results.append({
                        "port": port,
                        "protocol": "tcp",
                        "state": "open",
                        "service": COMMON_PORTS.get(port, "unknown"),
                        "banner": banner
                    })
                except (asyncio.TimeoutError, ConnectionRefusedError, OSError):
                    pass # Port closed or filtered

        await asyncio.gather(*[check_port(p) for p in ports])
        return sorted(results, key=lambda x: x["port"])

    async def crawl_web(self, target: str, open_ports: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Lightweight web crawler for robots.txt and sitemap.xml.
        """
        # Determine protocol and port
        base_urls = []
        for p in open_ports:
            if p["port"] in [80, 8080]:
                base_urls.append(f"http://{target}:{p['port']}")
            elif p["port"] in [443, 8443]:
                base_urls.append(f"https://{target}:{p['port']}")
        
        # Deduplicate and prioritize HTTPS
        # For simplicity, just pick the first viable one or check both standard ports
        if not base_urls:
            base_urls = [f"http://{target}"] # Fallback

        web_results = {
            "robots_txt": [],
            "sitemap_urls": [],
            "crawled_urls": []
        }

        for base in base_urls[:2]: # Check max 2 variations
            try:
                # Check robots.txt
                resp = await self.http_client.get(f"{base}/robots.txt")
                if resp.status_code == 200:
                    web_results["robots_txt"].append(resp.text[:2000]) # Cap size
                    # Naively parse sitemap
                    for line in resp.text.splitlines():
                        if "sitemap" in line.lower():
                            web_results["sitemap_urls"].append(line.split(": ")[-1].strip())
            
                # Check headers
                resp_head = await self.http_client.head(base)
                web_results["crawled_urls"].append(f"{base} (Status: {resp_head.status_code})")
                
            except Exception:
                pass

        return web_results

    async def close(self):
        await self.http_client.aclose()
