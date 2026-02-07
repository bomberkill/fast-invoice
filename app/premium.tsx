import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { Check, Crown, X, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/useTheme';
import { useMonetization } from '../lib/contexts/MonetizationContext';
import i18n from '../lib/i18n';
import { getLocalizedPrice } from '../lib/utils/pricing';
import * as WebBrowser from 'expo-web-browser';
import { PaymentService } from '../lib/services/payment.service';
import { useAuth } from '../lib/contexts/AuthContext';
import { CustomModal } from '../components/ui/CustomModal';

const { width } = Dimensions.get('window');

const PremiumScreen = () => {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const { tier } = useMonetization();
    const { refreshProfile } = useAuth();
    const [isProcessing, setIsProcessing] = React.useState(false);

    const [modalState, setModalState] = React.useState<{
        visible: boolean;
        type: 'success' | 'error' | 'warning' | 'info';
        title: string;
        message: string;
        action?: { label: string; onPress: () => void };
    }>({
        visible: false,
        type: 'info',
        title: '',
        message: ''
    });

    const showModal = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string, action?: { label: string; onPress: () => void }) => {
        setModalState({ visible: true, type, title, message, action });
    };

    const handleSubscribe = async (selectedTier: 'premium' | 'pro') => {
        if (isProcessing) return;
        setIsProcessing(true);
        try {
            // 1. Initialize Payment
            // Capitalize tier for backend: 'PREMIUM' or 'PRO'
            const backendTier = selectedTier.toUpperCase() as 'PREMIUM' | 'PRO';
            const initData = await PaymentService.initializePayment(backendTier);

            if (initData && initData.authorization_url) {
                // 2. Open Browser for Payment
                // Redirect Scheme: fastinvoice://payment-return
                // We redirect directly to the return screen which handles verification
                await WebBrowser.openBrowserAsync(initData.authorization_url);

                // We don't need to wait or show modal here, the deep link will handle the return
            }
        } catch (error) {
            console.error(error);
            showModal(
                'error',
                i18n.t('premium.errorTitle', { defaultValue: 'Erreur' }),
                i18n.t('premium.error', { defaultValue: 'Une erreur est survenue lors de l\'initialisation.' })
            );
        } finally {
            setIsProcessing(false);
        }
    };

    const FeatureRow = ({ text, included = true }: { text: string; included?: boolean }) => (
        <View style={styles.featureRow}>
            <View style={[
                styles.checkCircle,
                { backgroundColor: included ? colors.success : colors.surfaceHighlight }
            ]}>
                {included ? (
                    <Check size={12} color="#FFF" />
                ) : (
                    <View style={[styles.dash, { backgroundColor: colors.textTertiary }]} />
                )}
            </View>
            <Text style={[
                styles.featureText,
                { color: included ? colors.text : colors.textTertiary }
            ]}>
                {text}
            </Text>
        </View>
    );

    const PlanCard = ({
        planKey,
        isPopular = false,
        gradientColors
    }: {
        planKey: 'free' | 'premium' | 'pro',
        isPopular?: boolean,
        gradientColors?: string[]
    }) => {
        const plan = i18n.t(`premium.plans.${planKey}`, { returnObjects: true }) as any;
        const isActive = tier === planKey;

        // Calculate localized price if not free
        let displayPrice = plan.price;
        if (planKey !== 'free') {
            // Assume the translation key "period" contains "/month" or "/year" or empty
            // We want to show monthly price primarily as requested
            displayPrice = getLocalizedPrice(planKey as 'premium' | 'pro', 'monthly');
        }

        return (
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => planKey !== 'free' && handleSubscribe(planKey as 'premium' | 'pro')}
                style={[
                    styles.card,
                    {
                        backgroundColor: colors.surface,
                        borderColor: isActive ? colors.primary : colors.border,
                        borderWidth: isActive ? 2 : 1
                    }
                ]}
            >
                {isPopular && (
                    <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.popularBadgeText}>{plan.popular}</Text>
                    </View>
                )}

                <View style={styles.cardHeader}>
                    <Text style={[styles.cardTier, { color: colors.textSecondary }]}>{plan.name}</Text>
                    <View style={styles.priceContainer}>
                        <Text style={[styles.cardPrice, { color: colors.text }]}>{displayPrice}</Text>
                        {planKey !== 'free' && (
                            <Text style={[styles.pricePeriod, { color: colors.textSecondary }]}>/mois</Text>
                        )}
                    </View>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <View style={styles.featuresList}>
                    {plan.features.map((feature: string, index: number) => (
                        <FeatureRow key={index} text={feature} />
                    ))}
                </View>

                {planKey !== 'free' && (
                    <TouchableOpacity
                        style={[
                            styles.subscribeBtn,
                            { backgroundColor: isActive ? colors.surfaceHighlight : (planKey === 'pro' ? '#111' : colors.primary) }
                        ]}
                        onPress={() => !isActive && handleSubscribe(planKey as 'premium' | 'pro')}
                        disabled={isProcessing || isActive}
                    >
                        {isProcessing && !isActive ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={[styles.subscribeBtnText, isActive && { color: colors.text }]}>
                                {isActive ? "Plan Actuel" : i18n.t('premium.subscribe')}
                            </Text>
                        )}
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <Stack.Screen options={{ headerShown: false }} />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <TouchableOpacity
                    style={[styles.closeButton, { backgroundColor: colors.surfaceHighlight }]}
                    onPress={() => router.back()}
                >
                    <X size={20} color={colors.text} />
                </TouchableOpacity>

                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                    <Sparkles size={40} color={colors.primary} />
                </View>
                <Text style={[styles.title, { color: colors.text }]}>{i18n.t('premium.title')}</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{i18n.t('premium.subtitle')}</Text>


                <View style={styles.plansContainer}>
                    <PlanCard planKey="free" />
                    <PlanCard planKey="premium" isPopular />
                    <PlanCard planKey="pro" />
                </View>

                <Text style={[styles.footerNote, { color: colors.textTertiary }]}>
                    {i18n.t('premium.cancelAnytime')}
                </Text>
                <View style={styles.header}>
                </View>
            </ScrollView>

            <CustomModal
                visible={modalState.visible}
                type={modalState.type}
                title={modalState.title}
                message={modalState.message}
                onClose={() => setModalState(prev => ({ ...prev, visible: false }))}
                primaryAction={modalState.action}
            />
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingTop: Platform.OS === 'ios' ? 0 : 40,
    },
    closeButton: {
        alignSelf: 'flex-end',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    header: {
        // alignItems: 'center',
        // marginBottom: 40,:
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        paddingHorizontal: 20,
        lineHeight: 22,
        marginBottom: 8,
    },
    plansContainer: {
        marginBottom: 8,
        gap: 20,
    },
    card: {
        borderRadius: 24,
        padding: 24,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    popularBadge: {
        position: 'absolute',
        top: -12,
        right: 24,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    popularBadgeText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    cardHeader: {
        marginBottom: 16,
    },
    cardTier: {
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    cardPrice: {
        fontSize: 32,
        fontWeight: '800',
    },
    pricePeriod: {
        fontSize: 16,
        marginLeft: 4,
    },
    divider: {
        height: 1,
        marginBottom: 20,
    },
    featuresList: {
        gap: 12,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    dash: {
        width: 8,
        height: 2,
        borderRadius: 1,
    },
    featureText: {
        fontSize: 15,
    },
    subscribeBtn: {
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 24,
    },
    subscribeBtnText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    footerNote: {
        fontSize: 13,
        textAlign: 'center',
        marginTop: 30,
        marginBottom: 40,
    }
});

export default PremiumScreen;
