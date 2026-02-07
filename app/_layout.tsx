import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import mobileAds from 'react-native-google-mobile-ads';
import { initDb } from '../lib/db';
import { initInterstitialAd } from '../lib/services/ads.service';
import { configureGoogleSignIn } from '../lib/services/google.auth';
import { initRewardedAd } from '../lib/services/rewarded.service';
import { useStore } from '../lib/store';

import { AuthProvider, useAuth } from '../lib/contexts/AuthContext';
import { MonetizationProvider, useMonetization } from '../lib/contexts/MonetizationContext';
import { CustomModal } from '../components/ui/CustomModal';
import i18n from '../lib/i18n';

import { useTheme } from '../components/useTheme';

function RootLayout() {
  const { colors, isDark } = useTheme();
  const { loadSettings, settings, isInitialized } = useStore();
  const { limitModalVisible, setLimitModalVisible } = useMonetization();
  const { guestError, retryGuest, dismissError } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    initDb().then(() => {
      loadSettings();
    });

    configureGoogleSignIn();

    mobileAds()
      .initialize()
      .then(adapterStatuses => {
        console.log('Mobile Ads SDK initialized');
        // Initialize ads after SDK is ready
        initInterstitialAd();
        initRewardedAd();
      });
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inOnboarding = segments[0] === 'onboarding';

    if (!settings.hasOnboarded && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [isInitialized, settings.hasOnboarded, segments]);

  // key={settings.language} forces a re-render of the navigation stack when language changes
  // so that all screens update their translated titles and content immediately.
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        key={settings.language}
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
          animation: "flip",
          animationDuration: 500,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="editor/[id]" options={{ title: 'Éditeur', presentation: 'card' }} />
        <Stack.Screen name="settings/preferences" options={{ title: 'Préférences', presentation: 'card' }} />
        <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
      </Stack>

      <CustomModal
        visible={!!limitModalVisible} // Ensure boolean
        type="warning"
        title={i18n.t('premium.limitReachedTitle', { defaultValue: 'Limite atteinte' })}
        message={i18n.t('premium.limitReachedMessage', { defaultValue: 'Vous avez atteint votre quota de générations. Passez Premium pour continuer.' })}
        onClose={() => setLimitModalVisible(false)}
        primaryAction={{
          label: i18n.t('profile.goPremium', { defaultValue: 'Passer Premium' }),
          onPress: () => {
            setLimitModalVisible(false);
            router.push('/premium');
          }
        }}

      />

      <CustomModal
        visible={guestError}
        type="error"
        title="Erreur de connexion"
        message="Impossible de se connecter au serveur. Veuillez vérifier votre connexion internet et réessayer."
        onClose={dismissError}
        primaryAction={{
          label: 'Réessayer',
          onPress: retryGuest
        }}
      />
    </>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <MonetizationProvider>
        <RootLayout />
      </MonetizationProvider>
    </AuthProvider>
  );
}
