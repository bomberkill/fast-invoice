import * as ImagePicker from 'expo-image-picker';
import { Stack, useRouter } from 'expo-router';
import { Camera, Image as ImageIcon, Save, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedButton } from '../../components/ui/ThemedButton';
import { ThemedInput } from '../../components/ui/ThemedInput';
import { ThemedSelect } from '../../components/ui/ThemedSelect';
import { Toast } from '../../components/ui/Toast';
import { useTheme } from '../../components/useTheme';
import i18n from '../../lib/i18n';
import { useStore } from '../../lib/store';

const CURRENCIES = [
    { label: 'Euro (€)', value: '€' },
    { label: 'US Dollar ($)', value: '$' },
    { label: 'CFA Franc (XAF)', value: 'XAF' },
    { label: 'CFA Franc (XOF)', value: 'XOF' },
    { label: 'British Pound (£)', value: '£' },
    { label: 'Swiss Franc (CHF)', value: 'CHF' },
];

export default function CompanySettingsScreen() {
    const { settings, saveSettings } = useStore();
    const router = useRouter();
    const [toastVisible, setToastVisible] = useState(false);
    const { colors, isDark } = useTheme();

    const { control, handleSubmit, reset } = useForm({
        defaultValues: settings
    });

    useEffect(() => {
        reset(settings);
    }, [settings, reset]);

    const onSubmit = async (data: any) => {
        await saveSettings(data);
        setToastVisible(true);
        setTimeout(() => {
            router.back();
        }, 1200);
    };

    const pickImage = async (onSelect: (uri: string) => void) => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: 'images',
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled) {
            onSelect(result.assets[0].uri);
        }
    };

    const ImagePickerField = ({ label, hint, value, onChange, icon: Icon }: any) => (
        <View style={styles.imagePickerContainer}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            {hint ? <Text style={[styles.hint, { color: colors.textTertiary }]}>{hint}</Text> : null}
            {value ? (
                <View style={[styles.imagePreviewContainer, { borderColor: colors.border }]}>
                    <Image source={{ uri: value }} style={styles.previewImage} resizeMode="contain" />
                    <Pressable
                        style={[styles.removeImage, { backgroundColor: colors.danger }]}
                        onPress={() => onChange('')}
                    >
                        <X size={16} color="#fff" />
                    </Pressable>
                </View>
            ) : (
                <Pressable
                    style={[styles.imagePlaceholder, { backgroundColor: colors.surfaceHighlight, borderColor: colors.border }]}
                    onPress={() => pickImage(onChange)}
                >
                    <Icon size={24} color={colors.textTertiary} />
                    <Text style={{ color: colors.textTertiary, marginTop: 8, fontSize: 12 }}>{i18n.t('settings.pickImage') || 'Choisir une image'}</Text>
                </Pressable>
            )}
        </View>
    );

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: colors.background }}>
            <Stack.Screen options={{
                title: i18n.t('settings.companyInfo'),
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
            }} />
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.section}>
                    <Controller
                        control={control}
                        name="name"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.nameLabel')}
                                value={value}
                                onChangeText={onChange}
                                placeholder={i18n.t('settings.namePlaceholder')}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="address"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.addressLabel')}
                                value={value}
                                onChangeText={onChange}
                                multiline
                                style={{ height: 80, textAlignVertical: 'top' }}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="email"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.emailLabel')}
                                value={value}
                                onChangeText={onChange}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="phone"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.phoneLabel') || 'Numéro de téléphone'}
                                value={value}
                                onChangeText={onChange}
                                keyboardType="phone-pad"
                                placeholder={i18n.t('settings.phonePlaceholder')}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="vatNumber"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.vatLabel')}
                                value={value}
                                onChangeText={onChange}
                                placeholder={i18n.t('settings.vatPlaceholder')}
                            />
                        )}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('settings.templateLabel')}</Text>
                    <Controller
                        control={control}
                        name="pdfTemplate"
                        render={({ field: { onChange, value } }) => (
                            <ThemedSelect
                                label={i18n.t('settings.templateLabel')}
                                value={value}
                                onSelect={onChange}
                                options={[
                                    { label: i18n.t('settings.templateStandard'), value: 'standard' },
                                    { label: i18n.t('settings.templateMinimal'), value: 'minimal' },
                                    { label: i18n.t('settings.templateModern'), value: 'modern' },
                                    { label: i18n.t('settings.templateCorporate'), value: 'corporate' },
                                    { label: i18n.t('settings.templateBold'), value: 'bold' },
                                ]}
                                placeholder={i18n.t('settings.templateLabel')}
                            />
                        )}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('settings.brandingSection') || 'Identité Visuelle'}</Text>

                    <Controller
                        control={control}
                        name="logo"
                        render={({ field: { onChange, value } }) => (
                            <ImagePickerField
                                label={i18n.t('settings.logoLabel')}
                                hint={i18n.t('settings.logoHint')}
                                value={value}
                                onChange={onChange}
                                icon={ImageIcon}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="headerImage"
                        render={({ field: { onChange, value } }) => (
                            <ImagePickerField
                                label={i18n.t('settings.headerLabel')}
                                hint={i18n.t('settings.headerHint')}
                                value={value}
                                onChange={onChange}
                                icon={Camera}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="footerImage"
                        render={({ field: { onChange, value } }) => (
                            <ImagePickerField
                                label={i18n.t('settings.footerLabel')}
                                hint={i18n.t('settings.footerHint')}
                                value={value}
                                onChange={onChange}
                                icon={ImageIcon}
                            />
                        )}
                    />
                </View>

                <View style={styles.section}>
                    <Controller
                        control={control}
                        name="currency"
                        render={({ field: { onChange, value } }) => (
                            <ThemedSelect
                                label={i18n.t('settings.currencyLabel')}
                                value={value}
                                onSelect={onChange}
                                options={CURRENCIES}
                                placeholder={i18n.t('settings.currencyPlaceholder')}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="legalInfo"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('settings.legalLabel')}
                                value={value}
                                onChangeText={onChange}
                                placeholder={i18n.t('settings.legalPlaceholder')}
                                multiline
                            />
                        )}
                    />
                </View>

                <ThemedButton
                    title={i18n.t('settings.save')}
                    onPress={handleSubmit(onSubmit)}
                    icon={Save}
                    style={{ marginBottom: 40 }}
                />
            </ScrollView>

            <Toast
                visible={toastVisible}
                message={i18n.t('settings.success')}
                onHide={() => setToastVisible(false)}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    section: { marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
    label: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
    hint: { fontSize: 12, marginBottom: 8, fontStyle: 'italic' },
    imagePickerContainer: { marginBottom: 20 },
    imagePreviewContainer: {
        height: 120,
        borderRadius: 8,
        borderWidth: 1,
        borderStyle: 'dashed',
        overflow: 'hidden',
        position: 'relative'
    },
    previewImage: { width: '100%', height: '100%' },
    removeImage: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3
    },
    imagePlaceholder: {
        height: 120,
        borderRadius: 8,
        borderWidth: 1,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center'
    }
});
