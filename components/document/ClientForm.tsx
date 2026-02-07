import { Control, Controller } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';
import i18n from '../../lib/i18n';
import { useStore } from '../../lib/store';
import { AutocompleteInput } from '../ui/AutocompleteInput';
import { ThemedInput } from '../ui/ThemedInput';
import { useTheme } from '../useTheme';

interface ClientFormProps {
    control: Control<any>;
}

export function ClientForm({ control }: ClientFormProps) {
    const { suggestions } = useStore();
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('editor.clientSection')}</Text>

            <Controller
                control={control}
                name="client.name"
                render={({ field: { onChange, value }, fieldState: { error } }) => (
                    <AutocompleteInput
                        label={i18n.t('settings.nameLabel')}
                        value={value}
                        onChangeText={onChange}
                        onSelect={onChange}
                        data={suggestions.clients}
                        error={error?.message}
                        placeholder="Ex: Entreprise à facturer"
                    />
                )}
            />

            <Controller
                control={control}
                name="client.address"
                render={({ field: { onChange, value } }) => (
                    <ThemedInput
                        label={i18n.t('settings.addressLabel')}
                        value={value}
                        onChangeText={onChange}
                        placeholder="Adresse complète"
                        multiline
                        style={{ height: 80, textAlignVertical: 'top' }}
                    />
                )}
            />

            <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                    <Controller
                        control={control}
                        name="client.email"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.emailLabel')}
                                value={value}
                                onChangeText={onChange}
                                placeholder="client@mail.com"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        )}
                    />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                    <Controller
                        control={control}
                        name="client.phone"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('editor.clientPhoneLabel')}
                                value={value}
                                onChangeText={onChange}
                                placeholder={i18n.t('editor.clientPhonePlaceholder')}
                                keyboardType="phone-pad"
                            />
                        )}
                    />
                </View>
            </View>

            <Controller
                control={control}
                name="client.vatNumber"
                render={({ field: { onChange, value } }) => (
                    <ThemedInput
                        label={i18n.t('settings.vatLabel')}
                        value={value}
                        onChangeText={onChange}
                        placeholder="FRXX..."
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: 24, padding: 16, borderRadius: 12, borderWidth: 1 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
    row: { flexDirection: 'row' }
});
