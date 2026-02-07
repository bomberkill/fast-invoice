
import { subscriptionService } from '../services';
import { SubscriptionSnapshot, UserTier } from '../types';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { CustomModal } from '../../components/ui/CustomModal';
import { useRouter } from 'expo-router';
import i18n from '../../lib/i18n';
import { View } from 'react-native';

const SNAPSHOT_STORAGE_KEY = 'subscription_snapshot';
const LAST_SEEN_KEY = 'last_seen_timestamp';
const USAGE_KEY = 'generation_usage_count';

interface MonetizationContextType {
    tier: UserTier;
    isPremium: boolean;
    isPro: boolean;
    isExpired: boolean;
    isDateTampered: boolean;
    snapshot: SubscriptionSnapshot | null;
    refreshSnapshot: () => Promise<void>;
    limits: {
        maxGenerations: number;
        unlockedTemplates: string[];
    };
    usage: number;
    canGenerateDocument: () => boolean;
    canCreateDocument: (currentCount: number) => boolean;
    recordGeneration: () => Promise<void>;
    isTemplateUnlocked: (templateId: string) => boolean;
}

const TIER_LIMITS: Record<UserTier, { maxGenerations: number; unlockedTemplates: string[]; maxDocuments: number }> = {
    free: {
        maxGenerations: 10,
        unlockedTemplates: ['standard'],
        maxDocuments: 10,
    },
    premium: {
        maxGenerations: 100,
        unlockedTemplates: ['standard', 'minimal', 'modern', 'corporate', 'bold'],
        maxDocuments: Infinity,
    },
    pro: {
        maxGenerations: Infinity,
        unlockedTemplates: ['standard', 'minimal', 'modern', 'corporate', 'bold'],
        maxDocuments: Infinity,
    },
};

export const [MonetizationProvider, useMonetization] = createContextHook(() => {
    const [snapshot, setSnapshot] = useState<SubscriptionSnapshot | null>(null);
    const [usage, setUsage] = useState(0);
    const [isDateTampered, setIsDateTampered] = useState(false);
    const [limitModalVisible, setLimitModalVisible] = useState(false);
    const { user } = useAuth();
    const router = useRouter();

    // 1. Anti-Tamper Check
    useEffect(() => {
        const checkTime = async () => {
            const lastSeenStr = await AsyncStorage.getItem(LAST_SEEN_KEY);
            const now = Date.now();

            if (lastSeenStr) {
                const lastSeen = parseInt(lastSeenStr, 10);
                // Allow a small buffer (e.g. 1 hour) for timezone craziness, but generally time shouldn't go back
                // If now is significantly less than lastSeen (e.g. > 24 hours back), flag it
                if (now < lastSeen - 86400000) {
                    setIsDateTampered(true);
                } else {
                    // Update last seen to max(now, lastSeen) to prevent creeping back
                    await AsyncStorage.setItem(LAST_SEEN_KEY, Math.max(now, lastSeen).toString());
                }
            } else {
                await AsyncStorage.setItem(LAST_SEEN_KEY, now.toString());
            }
        };
        checkTime();
    }, []);

    // 2. Load Usage
    useEffect(() => {
        AsyncStorage.getItem(USAGE_KEY).then(val => {
            if (val) setUsage(parseInt(val, 10));
        });
    }, []);

    const isExpired = useMemo(() => {
        if (!snapshot || !snapshot.expiresAt) return false;
        return new Date(snapshot.expiresAt).getTime() < Date.now();
    }, [snapshot]);

    const effectiveTier = useMemo((): UserTier => {
        if (isDateTampered) return 'free'; // Force free if cheating

        // 1. Trust the snapshot if valid
        if (snapshot && !isExpired) return snapshot.tier;

        // 2. Fallback to User object
        if (user && user.subscriptionTier !== 'free') {
            if (user.subscriptionExpiresAt) {
                const userExpired = new Date(user.subscriptionExpiresAt).getTime() < Date.now();
                if (!userExpired) return user.subscriptionTier;
            } else {
                return user.subscriptionTier;
            }
        }

        return 'free';
    }, [snapshot, isExpired, user, isDateTampered]);

    const loadSnapshot = useCallback(async () => {
        try {
            const stored = await AsyncStorage.getItem(SNAPSHOT_STORAGE_KEY);
            if (stored) {
                setSnapshot(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Failed to load snapshot:', e);
        }
    }, []);

    const refreshSnapshot = useCallback(async () => {
        if (!user) return;
        try {
            const data = await subscriptionService.getSnapshot();
            setSnapshot(data);
            await AsyncStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('Failed to refresh snapshot:', e);
        }
    }, [user]);

    const recordGeneration = useCallback(async () => {
        const newUsage = usage + 1;
        setUsage(newUsage);
        await AsyncStorage.setItem(USAGE_KEY, newUsage.toString());
    }, [usage]);

    const canGenerateDocument = useCallback(() => {
        const limit = TIER_LIMITS[effectiveTier].maxGenerations;
        if (limit === Infinity) return true;

        if (usage >= limit) {
            if (usage >= limit) {
                setLimitModalVisible(true);
                return false;
            }
            return false;
        }
        return true;
    }, [effectiveTier, usage]);

    const canCreateDocument = useCallback((currentCount: number) => {
        const limit = TIER_LIMITS[effectiveTier].maxDocuments;
        if (limit === Infinity) return true;
        return currentCount < limit;
    }, [effectiveTier]);

    useEffect(() => {
        loadSnapshot();
    }, [loadSnapshot]);

    const value = useMemo(() => ({
        tier: effectiveTier,
        isPremium: effectiveTier === 'premium' || effectiveTier === 'pro',
        isPro: effectiveTier === 'pro',
        isExpired,
        isDateTampered,
        snapshot,
        refreshSnapshot,
        limits: TIER_LIMITS[effectiveTier],
        usage,
        canGenerateDocument,
        recordGeneration,
        isTemplateUnlocked: (templateId: string) => TIER_LIMITS[effectiveTier].unlockedTemplates.includes(templateId),
        canCreateDocument,
        limitModalVisible,
        setLimitModalVisible
    }), [effectiveTier, isExpired, isDateTampered, snapshot, refreshSnapshot, usage, canGenerateDocument, recordGeneration, canCreateDocument, limitModalVisible]);

    return value;
});

