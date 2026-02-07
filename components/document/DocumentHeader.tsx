import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import React, { useState } from 'react';
import { Control, Controller } from 'react-hook-form';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import i18n from '../../lib/i18n';
import { ThemedInput } from '../ui/ThemedInput';
import { ThemedSelect } from '../ui/ThemedSelect';
import { useTheme } from '../useTheme';

interface DocumentHeaderProps {
    control: Control<any>;
}

export function DocumentHeader({ control }: DocumentHeaderProps) {
    const [showDatePicker, setShowDatePicker] = useState(false);
    const { colors, isDark } = useTheme();

    return (
        <View style={styles.container}>
            <Controller
                control={control}
                name="type"
                render={({ field: { onChange, value } }) => (
                    <View style={styles.typeSelector}>
                        <Text style={[styles.typeLabel, { color: colors.textTertiary }, value === 'INVOICE' && { color: colors.primary }]}>{i18n.t('editor.invoice')}</Text>
                        <Switch
                            value={value === 'PROFORMA'}
                            onValueChange={(v) => onChange(v ? 'PROFORMA' : 'INVOICE')}
                            thumbColor={colors.primary}
                            trackColor={{ false: colors.border, true: colors.border }}
                        />
                        <Text style={[styles.typeLabel, { color: colors.textTertiary }, value === 'PROFORMA' && { color: colors.primary }]}>{i18n.t('editor.proforma')}</Text>
                    </View>
                )}
            />

            <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Controller
                        control={control}
                        name="number"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('editor.number')}
                                value={value}
                                onChangeText={onChange}
                                placeholder="FACT-001"
                            />
                        )}
                    />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                    <Controller
                        control={control}
                        name="date"
                        render={({ field: { onChange, value } }) => (
                            <View>
                                <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>{i18n.t('editor.date')}</Text>
                                <Pressable
                                    style={[
                                        styles.dateButton,
                                        {
                                            backgroundColor: colors.inputBackground,
                                            borderColor: colors.border
                                        }
                                    ]}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Text style={[styles.dateText, { color: colors.text }]}>{value}</Text>
                                    <Calendar size={18} color={colors.textTertiary} />
                                </Pressable>
                                {showDatePicker && (
                                    <DateTimePicker
                                        value={new Date(value)}
                                        mode="date"
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={(event, selectedDate) => {
                                            setShowDatePicker(Platform.OS === 'ios');
                                            if (selectedDate) {
                                                onChange(selectedDate.toISOString().split('T')[0]);
                                            }
                                        }}
                                        textColor={colors.text}
                                        themeVariant={isDark ? 'dark' : 'light'}
                                    />
                                )}
                            </View>
                        )}
                    />
                </View>
            </View>

            <View style={{ marginTop: 12 }}>
                <Controller
                    control={control}
                    name="currency"
                    render={({ field: { onChange, value } }) => (
                        <ThemedSelect
                            label={i18n.t('settings.currencyLabel')}
                            value={value}
                            onSelect={onChange}
                            options={CURRENCIES}
                            placeholder="Devise"
                        />
                    )}
                />
            </View>
        </View>
    );
}

const CURRENCIES = [
    { label: 'Euro (€)', value: '€' },
    { label: 'US Dollar ($)', value: '$' },
    { label: 'CFA Franc (XAF)', value: 'XAF' },
    { label: 'CFA Franc (XOF)', value: 'XOF' },
    { label: 'British Pound (£)', value: '£' },
    { label: 'Swiss Franc (CHF)', value: 'CHF' },
];

const styles = StyleSheet.create({
    container: { marginBottom: 16 },
    typeSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, gap: 12 },
    typeLabel: { fontSize: 16, fontWeight: '600' },
    row: { flexDirection: 'row' },
    dateLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        // height: 48,
    },
    dateText: { fontSize: 16 },
});
