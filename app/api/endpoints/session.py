from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from uuid import uuid4
from app.core.security import session_store, get_session_id
from pydantic import BaseModel

router = APIRouter()

class SessionCreated(BaseModel):
    session_id: str
    consent_required: bool = True

class ConsentState(BaseModel):
    session_id: str
    consent_acknowledged: bool
    acknowledged_at: datetime | None

class ConsentAckRequest(BaseModel):
    authorized_use_only: bool
    ethical_use_only: bool

@router.post("/", response_model=SessionCreated, status_code=201)
async def create_session():
    """
    Create a new anonymous session.
    """
    session_id = f"radar_sess_{uuid4().hex[:8]}"
    session_store[session_id] = {
        "created_at": datetime.now(),
        "consent": False,
        "consent_at": None
    }
    return SessionCreated(session_id=session_id)

@router.get("/consent", response_model=ConsentState)
async def get_consent_state(session_id: str = Depends(get_session_id)):
    """
    Check if consent has been granted for this session.
    """
    session = session_store[session_id]
    return ConsentState(
        session_id=session_id,
        consent_acknowledged=session["consent"],
        acknowledged_at=session["consent_at"]
    )

@router.post("/consent", response_model=ConsentState)
async def acknowledge_consent(
    req: ConsentAckRequest, 
    session_id: str = Depends(get_session_id)
):
    """
    Acknowledge ethical guidelines. Must be done before any scans.
    """
    if not req.authorized_use_only or not req.ethical_use_only:
        raise HTTPException(
            status_code=400, 
            detail="You must acknowledge both authorization and ethical requirements."
        )
    
    session_store[session_id]["consent"] = True
    session_store[session_id]["consent_at"] = datetime.now()
    
    return ConsentState(
        session_id=session_id,
        consent_acknowledged=True,
        acknowledged_at=session_store[session_id]["consent_at"]
    )
