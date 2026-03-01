from fastapi import APIRouter
from app.api.endpoints import session, recon, active, analysis, reports

api_router = APIRouter()
api_router.include_router(session.router, prefix="/session", tags=["Session"])
api_router.include_router(recon.router, prefix="/recon/passive", tags=["Recon - Passive"])
api_router.include_router(active.router, prefix="/recon/active", tags=["Recon - Active"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["Analysis"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
