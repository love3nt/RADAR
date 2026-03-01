from fastapi import APIRouter, Depends, HTTPException, Response
from typing import Dict, Any, Optional
from app.core.security import verify_consent
from app.services.reporting.pdf_generator import PDFGenerator
from app.api.endpoints.recon import recon_results
from app.api.endpoints.analysis import analysis_results
from pydantic import BaseModel
from uuid import uuid4

router = APIRouter()

# Store reports (in memory blobs for now)
report_store: Dict[str, bytes] = {}

class ReportGenerateRequest(BaseModel):
    run_id: str
    analysis_id: Optional[str] = None

class ReportJobResponse(BaseModel):
    job_id: str
    report_id: str
    status: str

@router.post("/pdf", response_model=ReportJobResponse, status_code=202)
async def generate_report_job(
    req: ReportGenerateRequest,
    session_id: str = Depends(verify_consent)
):
    """
    Generate a PDF report.
    """
    if req.run_id not in recon_results:
        raise HTTPException(status_code=404, detail="Run ID not found")
    
    recon_data = recon_results[req.run_id]
    analysis_data = None
    if req.analysis_id:
        if req.analysis_id not in analysis_results:
             raise HTTPException(status_code=404, detail="Analysis ID not found")
        analysis_data = analysis_results[req.analysis_id]

    generator = PDFGenerator()
    try:
        pdf_bytes = generator.generate(recon_data, analysis_data)
        report_id = f"rpt_{uuid4().hex[:8]}"
        report_store[report_id] = pdf_bytes
        
        return ReportJobResponse(
            job_id="job_sync_rpt",
            report_id=report_id,
            status="succeeded"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF Generation failed: {str(e)}")

@router.get("/{report_id}")
async def download_report(report_id: str, session_id: str = Depends(verify_consent)):
    if report_id not in report_store:
        raise HTTPException(status_code=404, detail="Report not found")
    
    pdf_bytes = report_store[report_id]
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=radar_report_{report_id}.pdf"}
    )
