from typing import Dict, Optional
from datetime import datetime
from uuid import uuid4
from fastapi import Header, HTTPException, Depends
from pydantic import BaseModel

# In-memory session store
# Format: {session_id: {"created_at": datetime, "consent": bool, "consent_at": datetime}}
# In a production app, use Redis. For this project, memory is fine per PRD "Session-Based" requirement.
session_store: Dict[str, dict] = {}

class SessionData(BaseModel):
    session_id: str
    consent: bool
    created_at: datetime
    consent_at: Optional[datetime] = None

async def get_session_id(x_session_id: Optional[str] = Header(None)) -> str:
    """
    Dependency to validate session ID from header.
    Returns session_id if valid, raises 401/403 if missing or invalid.
    """
    if not x_session_id:
        raise HTTPException(status_code=401, detail="Missing X-Session-Id header")
    
    if x_session_id not in session_store:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
        
    return x_session_id

async def verify_consent(session_id: str = Depends(get_session_id)) -> str:
    """
    Dependency to ensure the current session has given consent.
    Use this to protect Recon endpoints.
    """
    session = session_store.get(session_id)
    if not session or not session.get("consent"):
        raise HTTPException(
            status_code=403, 
            detail="Ethical consent required. Please accept the usage terms."
        )
    return session_id
