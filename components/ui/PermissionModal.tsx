import { FolderOpen } from 'lucide-react-native';
import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';
import { ThemedButton } from './ThemedButton';

import i18n from '../../lib/i18n';

interface PermissionModalProps {
    visible: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function PermissionModal({
    visible,
    onConfirm,
    onCancel,
}: PermissionModalProps) {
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
                    <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                        <FolderOpen size={32} color={colors.primary} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>
                        Permission Requise
                    </Text>
                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                        Pour sauvegarder le document sur votre appareil, nous avons besoin que vous choisissiez un dossier de destination.
                    </Text>

                    <View style={styles.buttons}>
                        <ThemedButton
                            title={i18n.t('editor.cancel') || 'Annuler'}
                            onPress={onCancel}
                            variant="secondary"
                            style={{ flex: 1 }}
                        />
                        <ThemedButton
                            title="Choisir dossier"
                            onPress={onConfirm}
                            variant="primary"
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
