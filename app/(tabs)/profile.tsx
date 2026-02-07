import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Building2, ChevronRight, Cloud, Crown, LogIn, LogOut, Settings, UserCircle, UserPlus } from 'lucide-react-native';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ThemedButton } from '../../components/ui/ThemedButton';
import { useTheme } from '../../components/useTheme';
import { useAuth } from '../../lib/contexts/AuthContext';
import { useStore } from '../../lib/store';
import { useMonetization } from '../../lib/contexts/MonetizationContext';
import { AdBanner } from '../../components/ui/AdBanner';
import i18n from '../../lib/i18n';

export default function ProfileScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { user, isAuthenticated, logout } = useAuth();
    const { isSyncing, syncPush, syncPull, documents, loadDocuments } = useStore();

    const { tier, isPremium, limits, usage, isDateTampered } = useMonetization();
    const [logoutModalVisible, setLogoutModalVisible] = React.useState(false);

    useEffect(() => {
        loadDocuments();
    }, []);

    const getTierLabel = () => {
        if (tier === 'pro') return 'Pro';
        if (tier === 'premium') return 'Premium';
        return null;
    };

    const handleLogout = () => {
        setLogoutModalVisible(true);
    };

    const confirmLogout = () => {
        setLogoutModalVisible(false);
        logout();
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* User Account Section */}
            <View style={[styles.authSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {user ? (
                    <View>
                        <View style={styles.userInfo}>
                            <UserCircle size={40} color={colors.primary} />
                            <View>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    <Text style={[styles.userName, { color: colors.text }]}>
                                        {user?.displayName || i18n.t('profile.guestUser')}
                                    </Text>
                                    {getTierLabel() && (
                                        <View style={[styles.tierBadge, { backgroundColor: colors.primary + '20' }]}>
                                            <Crown size={12} color={colors.primary} />
                                            <Text style={[styles.tierBadgeText, { color: colors.primary }]}>{getTierLabel()}</Text>
                                        </View>
                                    )}
                                </View>
                                {isAuthenticated && <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>}

                                {isPremium && user?.subscriptionExpiresAt && (
                                    <Text style={{ fontSize: 12, color: colors.textTertiary, marginTop: 4 }}>
                                        Expire le : {new Date(user.subscriptionExpiresAt).toLocaleDateString()}
                                    </Text>
                                )}
                            </View>
                        </View>

                        {isPremium && (
                            <View style={{ marginTop: 16 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                    <Text style={{ color: colors.text, fontSize: 14 }}>{i18n.t('profile.exportsUsage')}</Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                                        <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{usage}</Text>
                                        <Text style={{ color: colors.textSecondary }}> / {limits.maxGenerations === Infinity ? 'Illimité' : limits.maxGenerations}</Text>
                                    </View>
                                </View>
                                {isDateTampered && (
                                    <View style={{ backgroundColor: colors.danger + '20', padding: 8, borderRadius: 8, marginTop: 8 }}>
                                        <Text style={{ color: colors.danger, fontSize: 12 }}>
                                            {i18n.t('profile.dateTampered')}
                                        </Text>
                                    </View>
                                )}

                                <ThemedButton
                                    title={i18n.t('profile.manageSubscription')}
                                    onPress={() => router.push('/premium')}
                                    variant="secondary"
                                    style={{ marginTop: 8 }}
                                    icon={Crown}
                                />

                            </View>
                        )}

                        {isAuthenticated ? (
                            <ThemedButton
                                title={i18n.t('profile.logout')}
                                onPress={handleLogout}
                                variant="secondary"
                                style={{ marginTop: 8 }}
                                icon={LogOut}
                            />
                        ) : (
                            <View style={{ marginTop: 16 }}>
                                <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8, textAlign: 'center' }}>
                                    {i18n.t('profile.secureSubscription')}
                                </Text>
                                <View style={styles.authButtons}>
                                    <ThemedButton
                                        title={i18n.t('profile.signup')}
                                        onPress={() => router.push('/auth/signup')}
                                        style={{ flex: 1, backgroundColor: colors.primary }}
                                        icon={UserPlus}
                                    />
                                    <ThemedButton
                                        title={i18n.t('profile.login')}
                                        onPress={() => router.push('/auth/login')}
                                        variant="secondary"
                                        style={{ flex: 1 }}
                                        icon={LogIn}
                                    />
                                </View>
                            </View>
                        )}
                    </View>
                ) : (
                    <View style={{ padding: 20, alignItems: 'center' }}>
                        <ActivityIndicator color={colors.primary} />
                    </View>
                )}
            </View>

            {/* Premium Entry Point */}
            {
                !isPremium && (
                    <Pressable
                        style={({ pressed }) => [
                            styles.premiumBanner,
                            { borderColor: colors.primary, backgroundColor: colors.surface },
                            pressed && { opacity: 0.9 }
                        ]}
                        onPress={() => router.push('/premium')}
                    >
                        <View style={styles.premiumBannerContent}>
                            <View style={[styles.premiumIconContainer, { backgroundColor: colors.primary + '20' }]}>
                                <Crown size={24} color={colors.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.premiumTitle, { color: colors.text }]}>{i18n.t('profile.goPremium')}</Text>
                                <Text style={[styles.premiumSubtitle, { color: colors.textSecondary }]}>{i18n.t('premium.subtitle')}</Text>
                            </View>
                            <ChevronRight size={20} color={colors.primary} />
                        </View>
                    </Pressable>
                )
            }

            {/* Cloud Sync Section */}
            {
                isAuthenticated && (
                    <View style={[styles.syncSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.syncHeader}>
                            <View style={styles.syncTitleGroup}>
                                <Cloud size={20} color={colors.primary} />
                                <Text style={[styles.syncTitle, { color: colors.text }]}>{i18n.t('profile.syncTitle')}</Text>
                            </View>
                            {isSyncing && <ActivityIndicator size="small" color={colors.primary} />}
                        </View>

                        <Text style={[styles.syncStatus, { color: colors.textSecondary }]}>
                            {user && user.lastSyncAt ? i18n.t('profile.lastSync', { date: new Date(user.lastSyncAt).toLocaleString() }) : i18n.t('profile.never')}
                        </Text>

                        <View style={styles.syncButtons}>
                            <ThemedButton
                                title={i18n.t('profile.syncNow')}
                                onPress={syncPush}
                                variant="primary"
                                disabled={isSyncing}
                                style={{ flex: 1 }}
                            />
                            <ThemedButton
                                title={i18n.t('profile.restore')}
                                onPress={syncPull}
                                variant="secondary"
                                disabled={isSyncing}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                )
            }

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={[styles.menu, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <MenuLink
                    icon={Building2}
                    title={i18n.t('settings.companyInfo')}
                    subtitle={i18n.t('settings.companySubtitle')}
                    onPress={() => router.push('/settings/company')}
                />
                <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
                <MenuLink
                    icon={Settings}
                    title={i18n.t('settings.preferences')}
                    subtitle={i18n.t('settings.preferencesSubtitle')}
                    onPress={() => router.push('/settings/preferences')}
                />
            </View>

            <Text style={[styles.version, { color: colors.textTertiary }]}>{i18n.t('profile.version')}</Text>
            <View style={{ marginBottom: 20 }}>
                <AdBanner />
            </View>

            <ConfirmModal
                visible={logoutModalVisible}
                title={i18n.t('profile.logout')}
                message={i18n.t('profile.logoutConfirmation', { defaultValue: 'Êtes-vous sûr de vouloir vous déconnecter ?' })}
                onConfirm={confirmLogout}
                onCancel={() => setLogoutModalVisible(false)}
                confirmText={i18n.t('profile.logout')}
                variant="danger"
            />
        </ScrollView >
    );
}

function MenuLink({ icon: Icon, title, subtitle, onPress }: any) {
    const { colors } = useTheme();
    return (
        <Pressable
            style={({ pressed }) => [styles.menuLink, pressed && { backgroundColor: colors.surfaceHighlight }]}
            onPress={onPress}
        >
            <View style={styles.menuIconInfo}>
                <View style={[styles.iconContainer, { backgroundColor: colors.surfaceHighlight }]}>
                    <Icon size={24} color={colors.primary} />
                </View>
                <View>
                    <Text style={[styles.menuTitle, { color: colors.text }]}>{title}</Text>
                    {subtitle && <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
                </View>
            </View>
            <ChevronRight size={20} color={colors.textTertiary} />
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    authSection: { padding: 20, borderRadius: 16, marginBottom: 16, borderWidth: 1 },
    authHeader: { marginBottom: 16 },
    authTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
    authSubtitle: { fontSize: 13 },
    authButtons: { flexDirection: 'row', gap: 12 },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    userName: { fontSize: 18, fontWeight: 'bold' },
    tierBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8
    },
    tierBadgeText: { fontSize: 10, fontWeight: '700' },
    userEmail: { fontSize: 14 },
    premiumBanner: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 2,
        marginBottom: 24,
    },
    premiumBannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    premiumIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    premiumTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2,
    },
    premiumSubtitle: {
        fontSize: 12,
        lineHeight: 16,
    },
    syncSection: { padding: 20, borderRadius: 16, marginBottom: 24, borderWidth: 1 },
    syncHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    syncTitleGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    syncTitle: { fontSize: 16, fontWeight: '600' },
    syncStatus: { fontSize: 12, marginBottom: 16 },
    syncButtons: { flexDirection: 'row', gap: 12 },
    divider: { height: 1, marginBottom: 24 },
    menu: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
    menuLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
    menuIconInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    iconContainer: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
    menuTitle: { fontSize: 16, fontWeight: '600' },
    menuSubtitle: { fontSize: 13 },
    menuDivider: { height: 1, marginLeft: 72 },
    version: { textAlign: 'center', marginTop: 32, fontSize: 12, marginBottom: 40 }
});
