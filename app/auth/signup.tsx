import { Stack, useRouter } from 'expo-router';
import { Lock, Mail, User as UserIcon, Eye, EyeOff } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { CustomModal } from '../../components/ui/CustomModal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../components/useTheme';
import { useAuth } from '../../lib/contexts/AuthContext';
import i18n from '../../lib/i18n';

export default function SignupScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { signup, isGuest, linkAccount, loginWithGoogle } = useAuth();

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [isLoading, setIsLoading] = useState(false);
    const [modalConfig, setModalConfig] = useState<{ visible: boolean; title: string; message: string; type: 'error' | 'success' }>({
        visible: false,
        title: '',
        message: '',
        type: 'error'
    });

    const showError = (title: string, message: string) => {
        setModalConfig({ visible: true, title, message, type: 'error' });
    };

    const handleSignup = async () => {
        if (!email || !password || !displayName) {
            showError(i18n.t('profile.error'), i18n.t('profile.fillAllFields'));
            return;
        }

        setIsLoading(true);
        try {
            if (isGuest) {
                await linkAccount(email, password, displayName);
            } else {
                await signup(email, password, displayName);
            }
            router.back();
        } catch (error) {
            console.error('Signup error:', error);
            showError(i18n.t('profile.error'), isGuest ? i18n.t('profile.linkError') : i18n.t('profile.signupError'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
            <Stack.Screen
                options={{
                    title: i18n.t('profile.signup'),
                    headerShown: true,
                    headerStyle: { backgroundColor: colors.background },
                    headerTintColor: colors.primary,
                    headerTitleStyle: { color: colors.text },
                }}
            />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.text }]}>{i18n.t('profile.signup')}</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{i18n.t('profile.signupSubtitle')}</Text>
                    </View>

                    <View style={styles.form}>
                        <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <UserIcon size={20} color={colors.textSecondary} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder={i18n.t('profile.displayName')}
                                placeholderTextColor={colors.textTertiary}
                                value={displayName}
                                onChangeText={setDisplayName}
                            />
                        </View>

                        <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Mail size={20} color={colors.textSecondary} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder={i18n.t('profile.email')}
                                placeholderTextColor={colors.textTertiary}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                            <Lock size={20} color={colors.textSecondary} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder={i18n.t('profile.password')}
                                placeholderTextColor={colors.textTertiary}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                                {showPassword ? (
                                    <EyeOff size={20} color={colors.textSecondary} />
                                ) : (
                                    <Eye size={20} color={colors.textSecondary} />
                                )}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.signupButton, { backgroundColor: colors.primary }, isLoading && styles.disabledButton]}
                            onPress={handleSignup}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.signupButtonText}>{i18n.t('profile.signup')}</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.separatorContainer}>
                            <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
                            <Text style={[styles.separatorText, { color: colors.textSecondary }]}>{i18n.t('profile.or')}</Text>
                            <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
                        </View>

                        <TouchableOpacity
                            style={[styles.googleButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={async () => {
                                try {
                                    await loginWithGoogle();
                                    // If successful, the auth state change will trigger navigation or we can manually back
                                    // Usually AuthContext handles state, but router.back() ensures we leave auth screen
                                    router.back();
                                } catch (e) {
                                    // Error logged in context
                                }
                            }}
                            disabled={isLoading}
                        >
                            <Text style={[styles.googleButtonText, { color: colors.text }]}>Continue with Google</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.loginLink}
                            onPress={() => router.replace('/auth/login')}
                        >
                            <Text style={[styles.loginText, { color: colors.textSecondary }]}>
                                {i18n.t('profile.haveAccount')} <Text style={[styles.loginLinkText, { color: colors.primary }]}>{i18n.t('profile.login')}</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

            </KeyboardAvoidingView>
            <CustomModal
                visible={modalConfig.visible}
                type={modalConfig.type}
                title={modalConfig.title}
                message={modalConfig.message}
                onClose={() => setModalConfig(prev => ({ ...prev, visible: false }))}
            />
        </SafeAreaView >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 24,
        flexGrow: 1,
        paddingTop: 40,
    },
    header: {
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        lineHeight: 22,
    },
    form: {
        gap: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    signupButton: {
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
    },
    disabledButton: {
        opacity: 0.7,
    },
    signupButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
    separatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    separatorLine: {
        flex: 1,
        height: 1,
    },
    separatorText: {
        paddingHorizontal: 16,
        fontSize: 14,
    },
    googleButton: {
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        marginBottom: 8,
    },
    googleButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    loginLink: {
        marginTop: 24,
        alignItems: 'center',
    },
    loginText: {
        fontSize: 15,
    },
    loginLinkText: {
        fontWeight: '600',
    },
});
