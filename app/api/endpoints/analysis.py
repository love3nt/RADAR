from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from typing import Dict, Any, Optional
from app.core.security import verify_consent
from app.services.analysis.risk_engine import RiskEngine
from app.api.endpoints.recon import recon_results
from pydantic import BaseModel
from uuid import uuid4

router = APIRouter()

# Store analysis results
analysis_results: Dict[str, Dict[str, Any]] = {}

class AnalysisRunRequest(BaseModel):
    run_id: str
    include_defensive_insight: bool = False

class AnalysisJobResponse(BaseModel):
    job_id: str
    analysis_id: str
    status: str

@router.post("/run", response_model=AnalysisJobResponse, status_code=202)
async def run_analysis(
    req: AnalysisRunRequest,
    session_id: str = Depends(verify_consent)
):
    """
    Run analysis on a completed recon job.
    """
    if req.run_id not in recon_results:
        raise HTTPException(status_code=404, detail="Recon run not found")
    
    recon_data = recon_results[req.run_id]
    if recon_data["status"] != "succeeded":
        raise HTTPException(status_code=400, detail="Recon run is not complete or failed")

    engine = RiskEngine()
    result = engine.analyze_run(recon_data)
    
    analysis_id = f"anl_{uuid4().hex[:8]}"
    analysis_results[analysis_id] = {
        "run_id": req.run_id,
        "result": result
    }
    
    # Analysis is fast enough to run synchronously for this heuristic engine
    # In a real heavy ML app, use background_tasks.
    
    return AnalysisJobResponse(
        job_id="job_sync_completed",
        analysis_id=analysis_id,
        status="succeeded"
    )

@router.get("/results/{analysis_id}")
async def get_analysis_results(analysis_id: str, session_id: str = Depends(verify_consent)):
    if analysis_id not in analysis_results:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis_results[analysis_id]
