import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

// ------------------------------------------------------
// 🚨 IMPORTANT: REPLACE THESE WITH YOUR REAL ADMOB IDS
// ------------------------------------------------------
const PRODUCTION_IDS = {
    android: {
        banner: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with Android Banner ID
        interstitial: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with Android Interstitial ID
        rewarded: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with Android Rewarded ID
    },
    ios: {
        banner: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with iOS Banner ID
        interstitial: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with iOS Interstitial ID
        rewarded: 'ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy', // Replace with iOS Rewarded ID
    },
};

const getAdId = (type: 'banner' | 'interstitial' | 'rewarded') => {
    if (__DEV__) {
        // Return Test IDs in Development
        switch (type) {
            case 'banner': return TestIds.BANNER;
            case 'interstitial': return TestIds.INTERSTITIAL;
            case 'rewarded': return TestIds.REWARDED;
        }
    }

    // Return Production IDs based on Platform
    const ids = Platform.select({
        android: PRODUCTION_IDS.android,
        ios: PRODUCTION_IDS.ios,
    });

    return ids?.[type] || '';
};

export const AdConfig = {
    bannerId: getAdId('banner'),
    interstitialId: getAdId('interstitial'),
    rewardedId: getAdId('rewarded'),
};
