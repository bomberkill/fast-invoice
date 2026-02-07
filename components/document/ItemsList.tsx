import { Info, Plus, Trash2 } from 'lucide-react-native';
import { Control, Controller, useFieldArray, useWatch } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import i18n from '../../lib/i18n';
import { useStore } from '../../lib/store';
import { formatCurrency } from '../../lib/utils';
import { AutocompleteInput } from '../ui/AutocompleteInput';
import { ThemedButton } from '../ui/ThemedButton';
import { ThemedInput } from '../ui/ThemedInput';
import { useTheme } from '../useTheme';
import { CustomModal } from '../ui/CustomModal';
import { useState } from 'react';

interface ItemsListProps {
    control: Control<any>;
}

function ItemRow({ index, control, remove, suggestions, settings, onHelp }: { index: number, control: Control<any>, remove: (index: number) => void, suggestions: any, settings: any, onHelp: () => void }) {
    const item = useWatch({
        control,
        name: `items.${index}`
    });
    const taxEnabled = useWatch({ control, name: 'tax_enabled' });
    const taxRate = useWatch({ control, name: 'taxRate' });
    const { colors } = useTheme();

    const isTaxable = (taxEnabled !== 0) && (item?.taxable !== false);
    const qty = (item?.quantity === '' || item?.quantity === undefined) ? 1 : Number(item?.quantity);
    const amountHT = qty * Number(item?.unitPrice || 0);
    const total = isTaxable ? amountHT * (1 + Number(taxRate || 0) / 100) : amountHT;

    return (
        <View style={[styles.itemRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.itemHeader}>
                <Text style={[styles.itemIndex, { color: colors.textTertiary }]}>#{index + 1}</Text>
                <Pressable onPress={() => remove(index)} style={styles.deleteBtn}>
                    <Trash2 size={18} color={colors.danger} />
                </Pressable>
            </View>

            <Controller
                control={control}
                name={`items.${index}.description`}
                render={({ field: { onChange, value } }) => (
                    <View style={{ marginBottom: 8, zIndex: 20 }}>
                        <AutocompleteInput
                            placeholder="Description"
                            value={value}
                            onChangeText={onChange}
                            onSelect={onChange}
                            data={suggestions.items}
                        />
                    </View>
                )}
            />

            <View style={styles.numbersRow}>
                <Controller
                    control={control}
                    name={`items.${index}.quantity`}
                    render={({ field: { onChange, value } }) => (
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <Pressable
                                onPress={onHelp}
                                style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}
                            >
                                <Text style={[styles.inputLabel, { color: colors.textSecondary, marginBottom: 0 }]}>{i18n.t('editor.qtyLabel')}</Text>
                                <Info size={14} color={colors.primary} style={{ marginLeft: 4 }} />
                            </Pressable>
                            <ThemedInput
                                placeholder="Qté (opt.)"
                                value={String(value)}
                                onChangeText={(v) => onChange(v ? Number(v) : '')}
                                keyboardType="numeric"
                            />
                        </View>
                    )}
                />
                <Controller
                    control={control}
                    name={`items.${index}.unitPrice`}
                    render={({ field: { onChange, value } }) => (
                        <View style={{ flex: 2 }}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>{i18n.t('editor.priceLabel')}</Text>
                            <ThemedInput
                                placeholder="Prix"
                                value={value !== undefined ? String(value).replace('.', i18n.locale.startsWith('fr') ? ',' : '.') : ''}
                                onChangeText={(text) => {
                                    const normalized = text.replace(',', '.');
                                    if (/^\d*\.?\d*$/.test(normalized)) {
                                        onChange(normalized);
                                    }
                                }}
                                keyboardType="decimal-pad"
                            />
                        </View>
                    )}
                />
            </View>

            <View style={[styles.numbersRow, { marginTop: 12, alignItems: 'center' }]}>
                <Controller
                    control={control}
                    name={`items.${index}.taxable`}
                    render={({ field: { onChange, value } }) => (
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                            <Switch
                                value={value !== false}
                                onValueChange={onChange}
                                thumbColor={value !== false ? colors.primary : colors.textTertiary}
                                trackColor={{ false: colors.border, true: colors.primary + '40' }}
                                style={{ transform: [{ scale: 0.9 }] }}
                                disabled={taxEnabled === 0}
                            />
                            <Text style={[styles.inputLabel, { color: taxEnabled === 0 ? colors.textTertiary : colors.textSecondary, marginLeft: 4, marginBottom: 0 }]}>
                                {i18n.t('editor.itemTaxable')}
                            </Text>
                        </View>
                    )}
                />

                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={[styles.inputLabel, { color: colors.textSecondary, marginBottom: 2 }]}>
                        {isTaxable ? 'Total TTC' : 'Total'}
                    </Text>
                    <Text style={[styles.totalText, { color: colors.text }]}>
                        {formatCurrency(total, settings.currency || '€')}
                    </Text>
                </View>
            </View>
        </View>
    );
}

export function ItemsList({ control }: ItemsListProps) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "items"
    });

    const [helpVisible, setHelpVisible] = useState(false);
    const { suggestions, settings } = useStore();
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('editor.itemsSection')}</Text>

            {fields.map((field, index) => (
                <ItemRow
                    key={field.id}
                    index={index}
                    control={control}
                    remove={remove}
                    suggestions={suggestions}
                    settings={settings}
                    onHelp={() => setHelpVisible(true)}
                />
            ))}

            <ThemedButton
                title={i18n.t('editor.addItem')}
                variant="outline"
                icon={Plus}
                onPress={() => append({ description: '', quantity: 1, unitPrice: 0, currency: settings.currency || '€' })}
                style={{ zIndex: 0 }}
            />

            <CustomModal
                visible={helpVisible}
                type="info"
                title={i18n.t('editor.qtyHelpTitle')}
                message={i18n.t('editor.qtyHelpMessage')}
                onClose={() => setHelpVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: 24, zIndex: 1 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
    itemRow: { padding: 12, borderRadius: 12, marginBottom: 12, borderWidth: 1, zIndex: 10 },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    itemIndex: { fontWeight: '600' },
    deleteBtn: { padding: 4 },
    numbersRow: { flexDirection: 'row', justifyContent: 'space-between', zIndex: 0 },
    inputLabel: { fontSize: 12, marginBottom: 4, fontWeight: '500' },
    readOnlyTotal: { height: 48, justifyContent: 'center', paddingHorizontal: 4 },
    totalText: { fontSize: 16, fontWeight: 'bold' },
});
