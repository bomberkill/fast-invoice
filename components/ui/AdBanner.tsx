import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { useMonetization } from '../../lib/contexts/MonetizationContext';

import { useIsFocused } from '@react-navigation/native';

import { AdConfig } from '../../lib/adConfig';

const adUnitId = AdConfig.bannerId;

export const AdBanner = () => {
    const { isPremium } = useMonetization();
    const isFocused = useIsFocused();

    if (isPremium) {
        return null;
    }

    // Only render the ad when the screen is focused to avoid conflicts
    // between multiple instances (e.g. Home and Profile tabs)
    if (!isFocused) {
        return <View style={[styles.container, { height: 60 }]} />; // Placeholder to prevent layout jump
    }

    return (
        <View style={styles.container}>
            <BannerAd
                unitId={adUnitId}
                size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
                requestOptions={{
                    requestNonPersonalizedAdsOnly: true,
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        backgroundColor: 'transparent',
    },
});
