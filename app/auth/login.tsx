import { Stack, useRouter } from 'expo-router';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react-native';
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

export default function LoginScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { login, loginWithGoogle } = useAuth();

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

    const handleLogin = async () => {
        if (!email || !password) {
            showError(i18n.t('profile.error'), i18n.t('profile.fillAllFields'));
            return;
        }

        setIsLoading(true);
        try {
            await login(email, password);
            router.back();
        } catch (error) {
            console.error('Login error:', error);
            showError(i18n.t('profile.error'), i18n.t('profile.loginError'));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
            <Stack.Screen
                options={{
                    title: i18n.t('profile.login'),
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
                        <Text style={[styles.title, { color: colors.text }]}>{i18n.t('profile.login')}</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{i18n.t('profile.loginSubtitle')}</Text>
                    </View>

                    <View style={styles.form}>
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
                            style={[styles.loginButton, { backgroundColor: colors.primary }, isLoading && styles.disabledButton]}
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.loginButtonText}>{i18n.t('profile.login')}</Text>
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
                                    router.back();
                                } catch (e) {
                                    // Error already logged in context
                                }
                            }}
                            disabled={isLoading}
                        >
                            {/* Simple text or Icon if avail. For now just text */}
                            <Text style={[styles.googleButtonText, { color: colors.text }]}>Continue with Google</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.signupLink}
                            onPress={() => router.replace('/auth/signup')}
                        >
                            <Text style={[styles.signupText, { color: colors.textSecondary }]}>
                                {i18n.t('profile.noAccount')} <Text style={[styles.signupLinkText, { color: colors.primary }]}>{i18n.t('profile.signup')}</Text>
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
    loginButton: {
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
    },
    disabledButton: {
        opacity: 0.7,
    },
    loginButtonText: {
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
    signupLink: {
        marginTop: 24,
        alignItems: 'center',
    },
    signupText: {
        fontSize: 15,
    },
    signupLinkText: {
        fontWeight: '600',
    },
});
