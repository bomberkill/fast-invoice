import api from '../api';
import { Document } from '../db';

export interface SyncPushPayload {
    invoices?: Document[];
    settings?: Record<string, string>;
}

export interface SyncPullResponse {
    invoices: Document[];
    settings: Record<string, string>;
}

export const syncService = {
    /**
     * Push local FastInvoice data to the cloud
     */
    async push(payload: SyncPushPayload): Promise<{ success: boolean }> {
        const { data } = await api.post<{ success: boolean }>('/sync/push', payload);
        return data;
    },

    /**
     * Pull all FastInvoice data from the cloud
     */
    async pull(): Promise<SyncPullResponse> {
        const { data } = await api.get<SyncPullResponse>('/sync/pull');
        return data;
    },
};
