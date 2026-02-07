import { ChevronDown } from 'lucide-react-native';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../useTheme';

interface Option {
    label: string;
    value: string;
}

interface ThemedSelectProps {
    label?: string;
    value: string;
    onSelect: (value: string) => void;
    options: Option[];
    placeholder?: string;
}

export function ThemedSelect({ label, value, onSelect, options, placeholder }: ThemedSelectProps) {
    const [modalVisible, setModalVisible] = useState(false);
    const selectedOption = options.find(opt => opt.value === value);
    const { colors, isDark } = useTheme();

    return (
        <View style={styles.container}>
            {label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}
            <Pressable
                style={[
                    styles.select,
                    {
                        backgroundColor: colors.inputBackground,
                        borderColor: colors.border
                    }
                ]}
                onPress={() => setModalVisible(true)}
            >
                <Text style={[styles.value, { color: selectedOption ? colors.text : colors.textTertiary }]}>
                    {selectedOption ? selectedOption.label : (placeholder || 'Select...')}
                </Text>
                <ChevronDown size={20} color={colors.textTertiary} />
            </Pressable>

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <Pressable
                    style={styles.overlay}
                    onPress={() => setModalVisible(false)}
                >
                    <View style={[styles.pickerContainer, { backgroundColor: colors.surface }]}>
                        <ScrollView>
                            {options.map((option) => (
                                <Pressable
                                    key={option.value}
                                    style={[
                                        styles.option,
                                        option.value === value && { backgroundColor: colors.surfaceHighlight }
                                    ]}
                                    onPress={() => {
                                        onSelect(option.value);
                                        setModalVisible(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.optionText,
                                        { color: colors.text },
                                        option.value === value && { color: colors.primary, fontWeight: 'bold' }
                                    ]}>
                                        {option.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: 16 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    select: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    value: { fontSize: 16 },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    pickerContainer: {
        borderRadius: 12,
        width: '100%',
        maxHeight: '60%',
        padding: 8,
    },
    option: {
        padding: 16,
        borderRadius: 8,
    },
    optionText: {
        fontSize: 16,
    },
});
