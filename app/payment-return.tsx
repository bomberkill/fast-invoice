import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, X, ArrowRight, RefreshCw } from 'lucide-react-native';
import { useTheme } from '../components/useTheme';
import { PaymentService } from '../lib/services/payment.service';
import { useAuth } from '../lib/contexts/AuthContext';
import i18n from '../lib/i18n';

export default function PaymentReturnScreen() {
    const { reference } = useLocalSearchParams<{ reference: string }>();
    const router = useRouter();
    const { colors } = useTheme();
    const { refreshProfile } = useAuth();

    // Dynamically set the header title
    React.useLayoutEffect(() => {
        router.setParams({ title: i18n.t('payment.returnTitle') });
    }, []);

    const [status, setStatus] = useState<'loading' | 'success' | 'pending' | 'failed'>('loading');
    const [retries, setRetries] = useState(0);

    const checkPayment = async (isRetry = false) => {
        if (!reference) {
            setStatus('failed');
            return;
        }

        try {
            if (isRetry) setStatus('loading');

            // Verify payment status
            const result = await PaymentService.verifyPayment(reference);

            if (result.status === 'success') {
                await refreshProfile();
                setStatus('success');
            } else if (result.status === 'pending') {
                setStatus('pending');
                // Auto-retry once or twice if pending
                if (retries < 3 && !isRetry) {
                    setTimeout(() => {
                        setRetries(r => r + 1);
                        checkPayment();
                    }, 2000); // Wait 2s
                }
            } else {
                setStatus('failed');
            }
        } catch (error) {
            console.error('Check Payment Error', error);
            setStatus('failed');
        }
    };

    useEffect(() => {
        if (reference) {
            checkPayment();
        }
    }, [reference]);

    const handleContinue = () => {
        // Navigate to profile or back to home
        router.replace('/(tabs)/profile');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <Stack.Screen options={{ title: i18n.t('payment.returnTitle', { defaultValue: 'Statut du Paiement' }) }} />
            <View style={styles.content}>

                {status === 'loading' && (
                    <>
                        <ActivityIndicator size="large" color={colors.primary} style={styles.icon} />
                        <Text style={[styles.title, { color: colors.text }]}>
                            {i18n.t('payment.verifying', { defaultValue: 'Vérification...' })}
                        </Text>
                        <Text style={[styles.message, { color: colors.textSecondary }]}>
                            {i18n.t('payment.pleaseWait', { defaultValue: 'Merci de patienter un instant.' })}
                        </Text>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <View style={[styles.iconCircle, { backgroundColor: colors.success + '20' }]}>
                            <Check size={48} color={colors.success} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>
                            {i18n.t('payment.successTitle', { defaultValue: 'Paiement Réussi !' })}
                        </Text>
                        <Text style={[styles.message, { color: colors.textSecondary }]}>
                            {i18n.t('payment.successMessage', { defaultValue: 'Votre abonnement est maintenant actif.' })}
                        </Text>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: colors.primary }]}
                            onPress={handleContinue}
                        >
                            <Text style={styles.buttonText}>
                                {i18n.t('common.continue', { defaultValue: 'Continuer' })}
                            </Text>
                            <ArrowRight size={20} color="#FFF" style={{ marginLeft: 8 }} />
                        </TouchableOpacity>
                    </>
                )}

                {status === 'pending' && (
                    <>
                        <View style={[styles.iconCircle, { backgroundColor: colors.warning + '20' }]}>
                            <ActivityIndicator size={48} color={colors.warning} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>
                            {i18n.t('payment.pendingTitle', { defaultValue: 'En attente...' })}
                        </Text>
                        <Text style={[styles.message, { color: colors.textSecondary }]}>
                            {i18n.t('payment.pendingMessage', { defaultValue: 'Nous attendons la confirmation finale.' })}
                        </Text>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: colors.surfaceHighlight }]}
                            onPress={() => checkPayment(true)}
                        >
                            <RefreshCw size={20} color={colors.text} style={{ marginRight: 8 }} />
                            <Text style={[styles.buttonText, { color: colors.text }]}>
                                {i18n.t('common.retry', { defaultValue: 'Actualiser' })}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ marginTop: 20 }} onPress={handleContinue}>
                            <Text style={{ color: colors.textTertiary }}>Ignorer pour l'instant</Text>
                        </TouchableOpacity>
                    </>
                )}

                {status === 'failed' && (
                    <>
                        <View style={[styles.iconCircle, { backgroundColor: colors.danger + '20' }]}>
                            <X size={48} color={colors.danger} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>
                            {i18n.t('payment.failedTitle', { defaultValue: 'Échec du paiement' })}
                        </Text>
                        <Text style={[styles.message, { color: colors.textSecondary }]}>
                            {i18n.t('payment.failedMessage', { defaultValue: 'Impossible de confirmer la transaction.' })}
                        </Text>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: colors.surfaceHighlight }]}
                            onPress={() => router.replace('/premium')}
                        >
                            <Text style={[styles.buttonText, { color: colors.text }]}>
                                {i18n.t('common.tryAgain', { defaultValue: 'Réessayer' })}
                            </Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    icon: {
        marginBottom: 24,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 12,
    },
    message: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
    },
    button: {
        flexDirection: 'row',
        height: 56,
        paddingHorizontal: 32,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 200,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    }
});
