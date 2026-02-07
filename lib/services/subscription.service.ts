import api from '../api';
import { SubscriptionSnapshot, UserTier } from '../types';

export const subscriptionService = {
    /**
     * Get the latest subscription snapshot for the current user
     */
    async getSnapshot(): Promise<SubscriptionSnapshot> {
        const { data } = await api.get<SubscriptionSnapshot>('/subscription/snapshot');
        return data;
    },

    /**
     * Initialize a payment locally and get the Notch Pay initialization data
     */
    async initializePayment(tier: UserTier): Promise<any> {
        const { data } = await api.post('/payments/initialize', { tier });
        return data;
    },
};
