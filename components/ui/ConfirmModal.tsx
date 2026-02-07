import { AlertTriangle } from 'lucide-react-native';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';
import { ThemedButton } from './ThemedButton';

import i18n from '../../lib/i18n';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
    // Optional variant, default is 'danger'
    variant?: 'danger' | 'primary';
}

export function ConfirmModal({
    visible,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText,
    cancelText,
    variant = 'danger'
}: ConfirmModalProps) {
    const { colors } = useTheme();

    // Determine defaults based on variant
    const defaultConfirmText = variant === 'danger' ? (i18n.t('editor.delete') || 'Delete') : (i18n.t('common.continue') || 'Confirm');
    const effectiveConfirmText = confirmText || defaultConfirmText;
    const effectiveCancelText = cancelText || i18n.t('common.cancel') || 'Cancel';

    // Styles based on variant
    const iconColor = variant === 'danger' ? colors.danger : colors.primary;
    const iconBg = variant === 'danger' ? (colors.danger + '20') : (colors.primary + '20');
    const buttonVariant = variant === 'danger' ? 'danger' : 'primary';

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>
                <View style={[styles.content, { backgroundColor: colors.surface }]}>
                    <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
                        <AlertTriangle size={32} color={iconColor} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                    <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>

                    <View style={styles.buttons}>
                        <ThemedButton
                            title={effectiveCancelText}
                            onPress={onCancel}
                            variant="secondary"
                            style={{ flex: 1 }}
                        />
                        <ThemedButton
                            title={effectiveConfirmText}
                            onPress={onConfirm}
                            variant={buttonVariant}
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
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    content: {
        borderRadius: 20,
        padding: 24,
        width: '100%',
        maxWidth: 320,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center'
    },
    message: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24
    },
    buttons: {
        flexDirection: 'row',
        gap: 12,
        width: '100%'
    }
});
