import { Crown, PlayCircle } from 'lucide-react-native';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';
import { ThemedButton } from './ThemedButton';

import i18n from '../../lib/i18n';

interface RewardGateModalProps {
    visible: boolean;
    onWatchAd: () => void;
    onGoPremium: () => void;
    onCancel: () => void;
}

export function RewardGateModal({
    visible,
    onWatchAd,
    onGoPremium,
    onCancel,
}: RewardGateModalProps) {
    const { colors } = useTheme();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>
                <View style={[styles.content, { backgroundColor: colors.surface }]}>
                    <View style={[styles.iconContainer, { backgroundColor: colors.warning + '20' }]}>
                        <PlayCircle size={32} color={colors.warning} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>
                        {i18n.t('editor.unlockTitle')}
                    </Text>
                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                        {i18n.t('editor.unlockMessage')}
                    </Text>

                    <View style={styles.buttons}>
                        <ThemedButton
                            title={i18n.t('editor.goPremiumShort')}
                            onPress={onGoPremium}
                            variant="secondary"
                            icon={Crown}
                            style={{ flex: 1 }}
                        />
                    </View>
                    <View style={[styles.buttons, { marginTop: 12 }]}>
                        <ThemedButton
                            title={i18n.t('editor.watchAd')}
                            onPress={onWatchAd}
                            variant="primary" // Highlighting the free option? Or Premium? Usually Premium is highlighted, but here we want to let them proceed.
                            // User said "show modal... suggest upgrade OR watch ad". User wants to "allow generate".
                            // Let's make "Watch Ad" primary as it is the "action" to continue now. Premium is the "upsell".
                            icon={PlayCircle}
                            style={{ flex: 1 }}
                        />
                    </View>
                    <View style={[styles.buttons, { marginTop: 12 }]}>
                        <ThemedButton
                            title={i18n.t('editor.cancel')}
                            onPress={onCancel}
                            variant="ghost"
                            style={{ flex: 1 }}
                        />
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    content: {
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10
    },
    iconContainer: {
        width: 72,
        height: 72,
        borderRadius: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center'
    },
    message: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 22
    },
    buttons: {
        flexDirection: 'row',
        width: '100%'
    }
});
