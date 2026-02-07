import { RewardedAd, RewardedAdEventType, TestIds, AdEventType } from 'react-native-google-mobile-ads';

import { AdConfig } from '../adConfig';

const adUnitId = AdConfig.rewardedId;

let rewarded: RewardedAd | null = null;
let isLoaded = false;

export const initRewardedAd = () => {
    rewarded = RewardedAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
        isLoaded = true;
        console.log('Rewarded Ad loaded');
    });

    const unsubscribeClosed = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
        console.log('Rewarded Ad earned reward', reward);
        // Reward event usually handled in show promise, but good to have
    });

    // Auto reload on close
    const unsubscribeClosedAd = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
        isLoaded = false;
        rewarded?.load();
    });

    rewarded.load();

    return () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeClosedAd();
    };
};

export const showRewardedAd = async (): Promise<boolean> => {
    return new Promise((resolve) => {
        if (!rewarded || !isLoaded) {
            console.log('Rewarded Ad not ready', "rewarded: " + rewarded, "isLoaded: " + isLoaded);
            // Ad not ready or failed to load
            resolve(false);
            return;
        }

        let earned = false;

        const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
            earned = true;
        });

        const unsubscribeClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
            unsubscribeEarned();
            unsubscribeClosed();
            resolve(earned);
        });

        rewarded.show().catch(() => {
            unsubscribeEarned();
            unsubscribeClosed();
            resolve(false);
        });
    });
};
