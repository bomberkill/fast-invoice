import { X } from 'lucide-react-native';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';

interface ActionSheetOption {
    label: string;
    icon?: React.ElementType;
    onPress: () => void;
    isDestructive?: boolean;
}

interface ActionSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    options: ActionSheetOption[];
}

export function ActionSheet({ visible, onClose, title, options }: ActionSheetProps) {
    const { colors } = useTheme();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable
                    style={[styles.content, { backgroundColor: colors.surface }]}
                    onPress={(e) => e.stopPropagation()}
                >
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: colors.text }]}>{title || 'Options'}</Text>
                        <Pressable onPress={onClose} hitSlop={20}>
                            <X size={24} color={colors.textTertiary} />
                        </Pressable>
                    </View>

                    <View style={styles.options}>
                        {options.map((option, index) => (
                            <Pressable
                                key={index}
                                style={({ pressed }) => [
                                    styles.option,
                                    { backgroundColor: colors.surfaceHighlight },
                                    pressed && { opacity: 0.7 }
                                ]}
                                onPress={() => {
                                    option.onPress();
                                    onClose();
                                }}
                            >
                                {option.icon && (
                                    <View style={[styles.iconContainer]}>
                                        <option.icon size={20} color={option.isDestructive ? colors.danger : colors.text} />
                                    </View>
                                )}
                                <Text style={[
                                    styles.optionLabel,
                                    { color: colors.text },
                                    option.isDestructive && { color: colors.danger }
                                ]}>
                                    {option.label}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    content: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 40,
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    options: {
        gap: 8,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 12,
    },
    iconContainer: {
        marginRight: 12,
    },
    optionLabel: {
        fontSize: 16,
        fontWeight: '500',
    }
});
