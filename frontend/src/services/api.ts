import axios from 'axios';

// Backend URL - assumes localhost:8000 for development
// In production this would be env var
const API_URL = 'http://localhost:8000/api/v1';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface SessionCreated {
    session_id: string;
    consent_required: boolean;
}

export interface ConsentState {
    session_id: string;
    consent_acknowledged: boolean;
    acknowledged_at: string | null;
}

export const SessionAPI = {
    create: async () => {
        const res = await api.post<SessionCreated>('/session/');
        return res.data;
    },
    getConsent: async (sessionId: string) => {
        const res = await api.get<ConsentState>('/session/consent', {
            headers: { 'X-Session-Id': sessionId }
        });
        return res.data;
    },
    acknowledgeConsent: async (sessionId: string) => {
        const res = await api.post<ConsentState>('/session/consent',
            { authorized_use_only: true, ethical_use_only: true },
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    }
};

export const ReconAPI = {
    runPassive: async (sessionId: string, target: string) => {
        const res = await api.post('/recon/passive/run',
            { target },
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    runActive: async (sessionId: string, target: string, depth: string = 'standard') => {
        const res = await api.post('/recon/active/run',
            { target, depth },
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    getResults: async (sessionId: string, runId: string) => {
        // Note: Passive and Active endpoints differ slightly in URL for results if using separate lookups
        // But usually we just fetch by run_id.
        // For MVP we reused the store in memory, but endpoints are specific.
        // Let's assume we know if it was passive or active, OR we just try both?
        // Actually, backend `passive.py` has `/results/{run_id}` and `active.py` shares `recon_results`.
        // So both endpoints `.../active/results/{id}` and `.../passive/results/{id}` access the same dict.
        // I'll just use passive endpoint to read any result for simplicity as they share the store.
        const res = await api.get(`/recon/passive/results/${runId}`,
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    runAnalysis: async (sessionId: string, runId: string) => {
        const res = await api.post('/analysis/run',
            { run_id: runId },
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    getAnalysis: async (sessionId: string, analysisId: string) => {
        const res = await api.get(`/analysis/results/${analysisId}`,
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    generateReport: async (sessionId: string, runId: string, analysisId?: string) => {
        const res = await api.post('/reports/pdf',
            { run_id: runId, analysis_id: analysisId },
            { headers: { 'X-Session-Id': sessionId } }
        );
        return res.data;
    },
    downloadReport: async (sessionId: string, reportId: string) => {
        const res = await api.get(`/reports/${reportId}`, {
            headers: { 'X-Session-Id': sessionId },
            responseType: 'blob'
        });
        return res.data;
    }
};
