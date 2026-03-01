from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from typing import List, Optional
from app.core.security import verify_consent
from app.services.recon.active import ActiveReconService
from pydantic import BaseModel
from uuid import uuid4
from app.api.endpoints.recon import recon_results # Shared results store

router = APIRouter()

class ActiveReconRequest(BaseModel):
    target: str
    depth: str = "standard" # light, standard, deep
    ports: Optional[List[int]] = None

class ActiveJobResponse(BaseModel):
    job_id: str
    run_id: str
    status: str

async def background_active_recon(run_id: str, target: str, context: ActiveReconRequest):
    service = ActiveReconService()
    try:
        recon_results[run_id]["status"] = "running"
        results = await service.run_all(target, ports=context.ports, depth=context.depth)
        recon_results[run_id]["result"] = results
        recon_results[run_id]["status"] = "succeeded"
    except Exception as e:
        recon_results[run_id]["status"] = "failed"
        recon_results[run_id]["error"] = str(e)
    finally:
        await service.close()

@router.post("/run", response_model=ActiveJobResponse, status_code=202)
async def run_active_recon(
    req: ActiveReconRequest, 
    background_tasks: BackgroundTasks,
    session_id: str = Depends(verify_consent)
):
    """
    Start an active reconnaissance job.
    Consent required.
    """
    run_id = f"run_act_{uuid4().hex[:8]}"
    job_id = f"job_act_{uuid4().hex[:8]}"
    
    recon_results[run_id] = {
        "status": "queued",
        "target": req.target,
        "type": "active",
        "result": None
    }
    
    background_tasks.add_task(background_active_recon, run_id, req.target, req)
    
    return ActiveJobResponse(
        job_id=job_id,
        run_id=run_id,
        status="queued"
    )
