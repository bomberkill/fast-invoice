import React from 'react';
import { Modal, StyleSheet, Text, View, Dimensions } from 'react-native';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react-native';
import { useTheme } from '../useTheme';
import { ThemedButton } from './ThemedButton';

// Refactoring to match ConfirmModal's design system

interface CustomModalProps {
    visible: boolean;
    type?: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onClose: () => void;
    primaryAction?: {
        label: string;
        onPress: () => void;
    };
}

const { width } = Dimensions.get('window');

export const CustomModal: React.FC<CustomModalProps> = ({
    visible,
    type = 'info',
    title,
    message,
    onClose,
    primaryAction
}) => {
    const { colors } = useTheme();

    const getIcon = () => {
        switch (type) {
            case 'success': return <CheckCircle size={32} color={colors.success} />;
            case 'error': return <X size={32} color={colors.danger} />;
            case 'warning': return <AlertTriangle size={32} color={colors.warning} />;
            default: return <Info size={32} color={colors.primary} />;
        }
    };

    const getHeaderColor = () => {
        switch (type) {
            case 'success': return colors.success;
            case 'error': return colors.danger;
            case 'warning': return colors.warning;
            default: return colors.primary;
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                {/* Standard Modal Design matching ConfirmModal */}
                <View style={[styles.content, { backgroundColor: colors.surface }]}>
                    <View style={[styles.iconContainer, { backgroundColor: colors.surfaceHighlight }]}>
                        {getIcon()}
                    </View>

                    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                    <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>

                    <View style={styles.buttons}>
                        <ThemedButton
                            title={primaryAction ? 'Annuler' : 'OK'}
                            onPress={onClose}
                            variant="secondary"
                            style={{ flex: 1 }}
                        />

                        {primaryAction && (
                            <ThemedButton
                                title={primaryAction.label}
                                onPress={primaryAction.onPress}
                                variant={type === 'error' ? 'danger' : 'primary'}
                                style={{ flex: 1 }}
                            />
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    content: {
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 320,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8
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
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center'
    },
    message: {
        fontSize: 15,
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 22
    },
    buttons: {
        flexDirection: 'row',
        gap: 12,
        width: '100%'
    }
});
