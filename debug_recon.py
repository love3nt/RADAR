import asyncio
from app.services.recon.passive import PassiveReconService

async def test_passive():
    print("--- Testing Passive Recon ---")
    recon = PassiveReconService()
    target = "example.com"
    print(f"Target: {target}")
    
    try:
        print("Fetching subdomains...")
        subs = await recon.get_crt_subdomains(target)
        print(f"Subdomains found: {len(subs)}")
        print(subs[:5])
    except Exception as e:
        print(f"Subdomain fetch failed: {e}")

    try:
        print("Fetching WHOIS/RDAP...")
        rdap = await recon.get_rdap_data(target)
        print(f"RDAP Keys: {rdap.keys()}")
    except Exception as e:
        print(f"RDAP failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_passive())
