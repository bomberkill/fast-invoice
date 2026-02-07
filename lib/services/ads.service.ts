import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';

import { AdConfig } from '../adConfig';

const adUnitId = AdConfig.interstitialId;

let interstitial: InterstitialAd | null = null;
let isLoaded = false;

export const initInterstitialAd = () => {
    interstitial = InterstitialAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
        isLoaded = true;
        console.log('Interstitial Ad loaded');
    });

    const unsubscribeClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
        isLoaded = false;
        console.log('Interstitial Ad closed');
        // Reload the ad for next time
        interstitial?.load();
    });

    const unsubscribeError = interstitial.addAdEventListener(AdEventType.ERROR, (error) => {
        console.warn('Interstitial Ad failed to load, retrying in 30s...', error);
        isLoaded = false;
        // Retry logic could be more sophisticated (exponential backoff)
        // For now, simple retry after delay
        setTimeout(() => {
            interstitial?.load();
        }, 30000);
    });

    interstitial.load();

    return () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeError();
    };
};

export const showInterstitialAd = async (): Promise<void> => {
    return new Promise((resolve) => {
        if (!interstitial || !isLoaded) {
            console.log('Interstitial Ad not ready', "interstitial: " + interstitial, "isLoaded: " + isLoaded);
            // If ad is not ready, just continue
            resolve();
            return;
        }

        const unsubscribe = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
            unsubscribe();
            resolve();
        });

        interstitial.show().catch(() => {
            unsubscribe();
            resolve();
        });
    });
};
