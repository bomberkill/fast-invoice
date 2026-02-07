import React from 'react';
import { Modal, View, Text, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { useTheme } from '../useTheme';
import { Check, FileText, X } from 'lucide-react-native';

interface DownloadModalProps {
    visible: boolean;
    status: 'idle' | 'downloading' | 'success' | 'error';
    filePath?: string;
    onClose: () => void;
}

export const DownloadModal = ({ visible, status, filePath, onClose }: DownloadModalProps) => {
    const { colors } = useTheme();

    if (!visible) return null;

    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={[styles.modalView, { backgroundColor: colors.surface }]}>
                    {status === 'downloading' && (
                        <>
                            <ActivityIndicator size="large" color={colors.primary} style={{ marginBottom: 16 }} />
                            <Text style={[styles.modalText, { color: colors.text }]}>Téléchargement en cours...</Text>
                            <Text style={[styles.subText, { color: colors.textSecondary }]}>Préparation de votre document PDF</Text>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <View style={[styles.iconContainer, { backgroundColor: colors.success + '20' }]}>
                                <Check size={32} color={colors.success} />
                            </View>
                            <Text style={[styles.modalText, { color: colors.text }]}>Document Téléchargé !</Text>
                            <Text style={[styles.subText, { color: colors.textSecondary, marginBottom: 4 }]}>
                                Sauvegardé avec succès.
                            </Text>
                            {filePath && filePath !== 'shared' && (
                                <View style={[styles.pathContainer, { backgroundColor: colors.background, borderColor: colors.border }]}>
                                    <FileText size={16} color={colors.textSecondary} />
                                    <Text numberOfLines={2} style={[styles.pathText, { color: colors.textSecondary }]}>
                                        {decodeURIComponent(filePath)
                                            .replace(/^.*\/primary:/, 'Mémoire Interne > ') // Generic Replace for standard raw paths
                                            .replace(/^content:\/\/.*\/tree\/primary%3A/, 'Mémoire Interne > ')
                                            .replace(/^content:\/\/.*\/document\/primary%3A/, 'Mémoire Interne > ')
                                            .replace(/%2F/g, ' > ')}
                                    </Text>
                                </View>
                            )}
                            <Pressable
                                style={[styles.button, { backgroundColor: colors.primary }]}
                                onPress={onClose}
                            >
                                <Text style={styles.textStyle}>Fermer</Text>
                            </Pressable>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <View style={[styles.iconContainer, { backgroundColor: colors.danger + '20' }]}>
                                <X size={32} color={colors.danger} />
                            </View>
                            <Text style={[styles.modalText, { color: colors.text }]}>Erreur</Text>
                            <Text style={[styles.subText, { color: colors.textSecondary }]}>Impossible de sauvegarder le document.</Text>
                            <Pressable
                                style={[styles.button, { backgroundColor: colors.border }]}
                                onPress={onClose}
                            >
                                <Text style={[styles.textStyle, { color: colors.text }]}>Fermer</Text>
                            </Pressable>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalView: {
        margin: 20,
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '85%',
        maxWidth: 340,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    button: {
        borderRadius: 12,
        padding: 12,
        elevation: 2,
        width: '100%',
        marginTop: 16,
        alignItems: 'center'
    },
    textStyle: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    modalText: {
        marginBottom: 8,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: 'bold',
    },
    subText: {
        textAlign: 'center',
        fontSize: 14,
        marginBottom: 16,
    },
    pathContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        width: '100%',
    },
    pathText: {
        fontSize: 12,
        flex: 1,
    }
});
