export type UserTier = 'free' | 'premium' | 'pro';

export interface User {
    id: string;
    email?: string;
    displayName: string;
    createdAt: string;
    lastSyncAt: string | null;
    isGuest: boolean;
    deviceId: string;
    subscriptionTier: UserTier;
    subscriptionExpiresAt?: string | null;
}

export interface SubscriptionSnapshot {
    tier: UserTier;
    expiresAt: string | null;
    userId: string;
    appId: string;
    version: number;
    createdAt: string;
    signature: string;
}
