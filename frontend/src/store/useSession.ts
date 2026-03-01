import { create } from 'zustand';
import { SessionAPI } from '../services/api';

interface SessionState {
    sessionId: string | null;
    hasConsent: boolean;
    isLoading: boolean;
    initSession: () => Promise<void>;
    giveConsent: () => Promise<void>;
}

export const useSession = create<SessionState>((set, get) => ({
    sessionId: sessionStorage.getItem('radar_session_id'),
    hasConsent: false,
    isLoading: false,

    initSession: async () => {
        // If ID exists, check consent
        const existingId = get().sessionId;
        if (existingId) {
            try {
                const state = await SessionAPI.getConsent(existingId);
                set({ hasConsent: state.consent_acknowledged });
                return;
            } catch (e) {
                // Session invalid, create new
                sessionStorage.removeItem('radar_session_id');
            }
        }

        // Create new
        try {
            const sess = await SessionAPI.create();
            sessionStorage.setItem('radar_session_id', sess.session_id);
            set({ sessionId: sess.session_id, hasConsent: false });
        } catch (e) {
            console.error("Failed to init session", e);
        }
    },

    giveConsent: async () => {
        const id = get().sessionId;
        if (!id) return;
        try {
            await SessionAPI.acknowledgeConsent(id);
            set({ hasConsent: true });
        } catch (e) {
            console.error("Failed to give consent", e);
        }
    }
}));
