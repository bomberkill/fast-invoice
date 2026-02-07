import { StyleSheet, Text, View } from 'react-native';
import i18n from '../../lib/i18n';
import { formatCurrency } from '../../lib/utils';
import { useTheme } from '../useTheme';

interface TotalsProps {
    totalHT: number;
    totalTVA: number;
    totalTTC: number;
    currency: string;
    taxRate?: number;
}

export function TotalsSummary({ totalHT, totalTVA, totalTTC, currency = '€', taxRate = 0 }: TotalsProps) {
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.surfaceHighlight }]}>
            <View style={styles.row}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{i18n.t('editor.totalHT')}</Text>
                <Text style={[styles.value, { color: colors.text }]}>{formatCurrency(totalHT, currency)}</Text>
            </View>
            <View style={styles.row}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>{i18n.t('editor.totalTVA', { rate: taxRate })}</Text>
                <Text style={[styles.value, { color: colors.text }]}>{formatCurrency(totalTVA, currency)}</Text>
            </View>
            <View style={[styles.row, styles.totalRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>{i18n.t('editor.totalTTC')}</Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>{formatCurrency(totalTTC, currency)}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginTop: 16, padding: 16, borderRadius: 12 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    label: { fontSize: 14 },
    value: { fontSize: 14, fontWeight: '600' },
    totalRow: { marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
    totalLabel: { fontSize: 18, fontWeight: 'bold' },
    totalValue: { fontSize: 18, fontWeight: 'bold' },
});
