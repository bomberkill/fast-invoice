import api from '../api';

export interface PaymentInitializationResponse {
    status: string;
    message: string;
    transaction: {
        amount: number;
        currency: string;
        reference: string;
        sandbox: boolean;
        status: string;
    };
    authorization_url: string;
}

export interface PaymentVerificationResponse {
    status: 'success' | 'pending' | 'failed';
    tier?: string;
    validUntil?: string;
}

export const PaymentService = {
    async initializePayment(tier: 'PRO' | 'PREMIUM'): Promise<PaymentInitializationResponse> {
        // We map PRO/PREMIUM to the backend enum if needed, but backend expects 'PRO' or 'PREMIUM' strings presumably.
        // In User schema: enum SubscriptionTier { FREE = 'FREE', PRO = 'PRO', PREMIUM = 'PREMIUM' }
        const response = await api.post('/payments/initialize', { tier });
        return response.data;
    },

    async verifyPayment(reference: string): Promise<PaymentVerificationResponse> {
        const response = await api.post(`/payments/verify/${reference}`, {});
        return response.data;
    }
};
