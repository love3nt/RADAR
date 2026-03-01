from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from typing import Dict, Any
from app.core.security import verify_consent
from app.services.recon.passive import PassiveReconService
from pydantic import BaseModel
from uuid import uuid4

router = APIRouter()

# In-memory results store (Proof of Concept)
# Format: {run_id: {"status": str, "result": dict}}
recon_results: Dict[str, Dict[str, Any]] = {}

class PassiveReconRequest(BaseModel):
    target: str

class ReconJobResponse(BaseModel):
    job_id: str
    run_id: str
    status: str

async def background_passive_recon(run_id: str, target: str):
    service = PassiveReconService()
    try:
        recon_results[run_id]["status"] = "running"
        results = await service.run_all(target)
        recon_results[run_id]["result"] = results
        recon_results[run_id]["status"] = "succeeded"
    except Exception as e:
        recon_results[run_id]["status"] = "failed"
        recon_results[run_id]["error"] = str(e)
    finally:
        await service.close()

@router.post("/run", response_model=ReconJobResponse, status_code=202)
async def run_passive_recon(
    req: PassiveReconRequest, 
    background_tasks: BackgroundTasks,
    session_id: str = Depends(verify_consent)
):
    """
    Start a passive reconnaissance job.
    Consent required.
    """
    run_id = f"run_{uuid4().hex[:8]}"
    job_id = f"job_{uuid4().hex[:8]}"
    
    recon_results[run_id] = {
        "status": "queued",
        "target": req.target,
        "result": None
    }
    
    background_tasks.add_task(background_passive_recon, run_id, req.target)
    
    return ReconJobResponse(
        job_id=job_id,
        run_id=run_id,
        status="queued"
    )

@router.get("/results/{run_id}")
async def get_recon_results(run_id: str, session_id: str = Depends(verify_consent)):
    if run_id not in recon_results:
        raise HTTPException(status_code=404, detail="Run not found")
    return recon_results[run_id]
