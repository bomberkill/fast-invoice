import { useRouter } from 'expo-router';
import { CheckCircle, FileText, WifiOff, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedButton } from '../../components/ui/ThemedButton';
import { useTheme } from '../../components/useTheme';
import i18n from '../../lib/i18n';
import { useStore } from '../../lib/store';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const { saveSettings, settings } = useStore();
    const [step, setStep] = useState(0);

    // If user is already onboarded (e.g. manual access), redirect home
    useEffect(() => {
        if (settings.hasOnboarded) {
            router.replace('/(tabs)');
        }
    }, []);

    const STEPS = [
        { icon: Zap, title: 'onboarding.step1_title', text: 'onboarding.step1_text' },
        { icon: WifiOff, title: 'onboarding.step2_title', text: 'onboarding.step2_text' },
        { icon: FileText, title: 'onboarding.step3_title', text: 'onboarding.step3_text' },
        { icon: CheckCircle, title: 'onboarding.step4_title', text: 'onboarding.step4_text' },
    ];

    const handleNext = async () => {
        if (step < STEPS.length - 1) {
            setStep(step + 1);
        } else {
            await saveSettings({ hasOnboarded: true });
            router.replace('/settings/company');
        }
    };

    const handleSkip = async () => {
        await saveSettings({ hasOnboarded: true });
        router.replace('/(tabs)');
    };

    const CurrentIcon = STEPS[step].icon;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <View style={[styles.iconContainer, { backgroundColor: isDark ? '#1f2937' : '#eff6ff' }]}>
                    <CurrentIcon size={64} color={colors.primary} />
                </View>

                <Text style={[styles.title, { color: colors.text }]}>
                    {i18n.t(STEPS[step].title)}
                </Text>

                <Text style={[styles.text, { color: colors.textSecondary }]}>
                    {i18n.t(STEPS[step].text)}
                </Text>

                <View style={styles.dots}>
                    {STEPS.map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                { backgroundColor: i === step ? colors.primary : colors.border, width: i === step ? 24 : 8 }
                            ]}
                        />
                    ))}
                </View>

                <View style={styles.buttons}>
                    <ThemedButton
                        title={step === STEPS.length - 1 ? i18n.t('onboarding.configure') : i18n.t('onboarding.next')}
                        onPress={handleNext}
                        style={{ width: '100%' }}
                    />
                    <ThemedButton
                        title={i18n.t('onboarding.later')}
                        onPress={handleSkip}
                        variant="ghost"
                        style={{ marginTop: 12, width: '100%' }}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
    iconContainer: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
    text: { fontSize: 16, textAlign: 'center', marginBottom: 48, lineHeight: 24, paddingHorizontal: 20 },
    dots: { flexDirection: 'row', gap: 8, marginBottom: 48 },
    dot: { height: 8, borderRadius: 4 },
    buttons: { width: '100%' }
});
