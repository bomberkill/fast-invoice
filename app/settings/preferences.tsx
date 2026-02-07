import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { useTheme } from '../../components/useTheme';
import { useStore } from '../../lib/store';
import i18n from '../../lib/i18n';
import { ThemedButton } from '../../components/ui/ThemedButton';
import { Check, Globe, Moon, Sun, Monitor } from 'lucide-react-native';

export default function PreferencesScreen() {
    const { colors } = useTheme();
    const { settings, saveSettings } = useStore();

    const handleLanguageChange = (lang: 'system' | 'en' | 'fr') => {
        saveSettings({ language: lang });
    };

    const handleThemeChange = (mode: 'system' | 'light' | 'dark') => {
        saveSettings({ themeMode: mode });
    };

    const OptionItem = ({
        label,
        selected,
        onPress,
        icon: Icon
    }: {
        label: string,
        selected: boolean,
        onPress: () => void,
        icon: any
    }) => (
        <ThemedButton
            title={label}
            onPress={onPress}
            variant={selected ? "primary" : "secondary"}
            icon={selected ? Check : Icon}
            style={{ marginBottom: 8 }}
        />
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>

            {/* Language Section */}
            <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.header, { borderBottomColor: colors.border }]}>
                    <Globe size={20} color={colors.primary} />
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {i18n.t('settings.language', { defaultValue: 'Langue' })}
                    </Text>
                </View>

                <View style={styles.content}>
                    <OptionItem
                        label={i18n.t('settings.system', { defaultValue: 'Système' })}
                        selected={settings.language === 'system'}
                        onPress={() => handleLanguageChange('system')}
                        icon={Monitor}
                    />
                    <OptionItem
                        label="English"
                        selected={settings.language === 'en'}
                        onPress={() => handleLanguageChange('en')}
                        icon={Globe}
                    />
                    <OptionItem
                        label="Français"
                        selected={settings.language === 'fr'}
                        onPress={() => handleLanguageChange('fr')}
                        icon={Globe}
                    />
                </View>
            </View>

            {/* Theme Section */}
            <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.header, { borderBottomColor: colors.border }]}>
                    <Sun size={20} color={colors.primary} />
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {i18n.t('settings.theme', { defaultValue: 'Thème' })}
                    </Text>
                </View>

                <View style={styles.content}>
                    <OptionItem
                        label={i18n.t('settings.system', { defaultValue: 'Système' })}
                        selected={settings.themeMode === 'system'}
                        onPress={() => handleThemeChange('system')}
                        icon={Monitor}
                    />
                    <OptionItem
                        label={i18n.t('settings.light', { defaultValue: 'Clair' })}
                        selected={settings.themeMode === 'light'}
                        onPress={() => handleThemeChange('light')}
                        icon={Sun}
                    />
                    <OptionItem
                        label={i18n.t('settings.dark', { defaultValue: 'Sombre' })}
                        selected={settings.themeMode === 'dark'}
                        onPress={() => handleThemeChange('dark')}
                        icon={Moon}
                    />
                </View>
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    section: {
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 24,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderBottomWidth: 1,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    content: {
        padding: 16,
    }
});
