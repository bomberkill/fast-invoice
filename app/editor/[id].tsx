import * as Crypto from 'expo-crypto';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Eye, Save, Share as ShareIcon } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { ClientForm } from '../../components/document/ClientForm';
import { DocumentHeader } from '../../components/document/DocumentHeader';
import { ItemsList } from '../../components/document/ItemsList';
import { TotalsSummary } from '../../components/document/TotalsSummary';
import { ThemedButton } from '../../components/ui/ThemedButton';
import { useTheme } from '../../components/useTheme';
import { Document } from '../../lib/db';
import i18n from '../../lib/i18n';
import { printPdf, sharePdf } from '../../lib/pdf';
import { useStore } from '../../lib/store';
import { useMonetization } from '../../lib/contexts/MonetizationContext';
import { showInterstitialAd } from '../../lib/services/ads.service';
import { showRewardedAd } from '../../lib/services/rewarded.service';

import { RewardGateModal } from '../../components/ui/RewardGateModal';
import { CustomModal } from '../../components/ui/CustomModal';

const TAX_RATE = 20;

export default function Editor() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { documents, addDocument, settings } = useStore();
    const { colors, isDark } = useTheme();
    const { isPremium, canCreateDocument } = useMonetization();
    const isNew = id === 'new';
    const [isSaving, setIsSaving] = useState(false);
    const [rewardModalVisible, setRewardModalVisible] = useState(false);
    const [pendingAction, setPendingAction] = useState<'preview' | 'generate' | null>(null);

    const [pendingData, setPendingData] = useState<any>(null);
    const [errorModal, setErrorModal] = useState<{ visible: boolean; message: string }>({ visible: false, message: '' });

    // Find existing doc or init new
    const existingDoc = useMemo(() =>
        !isNew ? documents.find(d => d.id === id) : null
        , [id, documents]);

    const defaultValues = existingDoc ? {
        ...existingDoc,
        client: JSON.parse(existingDoc.client_json),
        items: JSON.parse(existingDoc.items_json),
        // Use saved tax rate from total_json if we stored it, or infer/default
        taxRate: JSON.parse(existingDoc.totals_json)?.taxRate || 20,
        tax_enabled: existingDoc.tax_enabled ?? 1
    } : {
        type: 'INVOICE',
        number: `FACT-${Math.floor(Math.random() * 10000)}`,
        date: new Date().toISOString().split('T')[0],
        client: { name: '', address: '', email: '', vatNumber: '' },
        items: [{ description: 'Prestation', quantity: 1, unitPrice: 0 }],
        currency: settings.currency || '€',
        taxRate: 20,
        tax_enabled: 1,
        notes: ''
    };

    const { control, handleSubmit, getValues, reset, setValue } = useForm({
        defaultValues: defaultValues as any
    });

    const items = useWatch({ control, name: 'items' });
    const taxRate = useWatch({ control, name: 'taxRate' });
    const currency = useWatch({ control, name: 'currency' });

    const taxEnabled = useWatch({ control, name: 'tax_enabled' });

    // Totals Calculation
    const totals = useMemo(() => {
        const totalHT = items.reduce((acc: number, item: any) => {
            const qty = (item.quantity === '' || item.quantity === undefined) ? 1 : Number(item.quantity);
            return acc + (qty * Number(item.unitPrice));
        }, 0);
        const rate = Number(taxRate || 0);

        // Only items where taxable is true (default true) contribute to the base
        const taxableHT = items.reduce((acc: number, item: any) => {
            const isTaxable = item.taxable !== false; // Default to true if undefined
            const qty = (item.quantity === '' || item.quantity === undefined) ? 1 : Number(item.quantity);
            return isTaxable ? acc + (qty * Number(item.unitPrice)) : acc;
        }, 0);

        const totalTVA = taxEnabled !== 0 ? taxableHT * (rate / 100) : 0;
        const totalTTC = totalHT + totalTVA;
        return { totalHT, totalTVA, totalTTC, taxRate: rate, taxableHT, taxEnabled: taxEnabled !== 0 };
    }, [items, taxRate, taxEnabled]);

    const saveDocument = async (data: any) => {
        const docId = existingDoc?.id || (isNew ? Crypto.randomUUID() : id); // Use ID if not new

        const docToSave: Document = {
            id: docId,
            type: data.type,
            number: data.number.trim(),
            date: data.date,
            status: 'DRAFT',
            client_json: JSON.stringify(data.client),
            items_json: JSON.stringify(data.items),
            currency: data.currency,
            totals_json: JSON.stringify(totals),
            tax_enabled: data.tax_enabled !== undefined ? (data.tax_enabled ? 1 : 0) : 1,
            notes: data.notes || '',
            created_at: existingDoc?.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        await addDocument(docToSave);
        return docToSave;
    };

    const handleSaveAndExit = async (data: any) => {
        if (isSaving) return;
        setIsSaving(true);
        try {
            await saveDocument(data);
            router.replace('/(tabs)');
        } catch (e) {
            console.error(e);
            setIsSaving(false);
        }
    };

    const executePreview = async (data: any) => {
        setIsSaving(true);
        try {
            const savedDoc = await saveDocument(data);
            await printPdf(savedDoc, { ...settings, isPremium });
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const executeGenerate = async (data: any) => {
        setIsSaving(true);
        try {
            const savedDoc = await saveDocument(data);
            if (isNew) {
                // handle new doc logic if needed
            }
            await sharePdf(savedDoc, { ...settings, isPremium });
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const handlePreviewPdf = async (data: any) => {
        if (isSaving) return;

        // Validate minimal data
        if (!data.client.name) {
            alert(i18n.t('editor.saveFirst'));
            return;
        }

        if (!isPremium) {
            // Check quota
            if (!canCreateDocument(documents.length)) {
                setPendingData(data);
                setPendingAction('preview');
                setRewardModalVisible(true);
                return;
            }
            // Otherwise show interstitial
            await showInterstitialAd();
        }

        executePreview(data);
    };

    const handleGeneratePdf = async () => {
        if (isSaving) return;
        const data = getValues();

        // Validate minimal data
        if (!data.client.name) {
            alert(i18n.t('editor.saveFirst'));
            return;
        }

        if (!isPremium) {
            // Check quota
            if (!canCreateDocument(documents.length)) {
                setPendingData(data);
                setPendingAction('generate');
                setRewardModalVisible(true);
                return;
            }
            // Otherwise show interstitial
            await showInterstitialAd();
        }

        executeGenerate(data);
    };

    const handleWatchAd = async () => {
        // Hide modal but maybe keep a loader?
        // Actually showRewardedAd returns promise. 
        // We can keep modal visible or hide it. 
        // Better to hide it and show "Loading ad..."? 
        // showRewardedAd shows the ad immediately when loaded or waits?
        // It shows it.
        setRewardModalVisible(false);
        // Maybe show specific loader?
        setIsSaving(true); // Re-use saving loader to block interaction
        try {
            const earned = await showRewardedAd();
            if (earned) {
                // Determine action
                if (pendingAction === 'preview' && pendingData) {
                    await executePreview(pendingData);
                } else if (pendingAction === 'generate' && pendingData) {
                    await executeGenerate(pendingData);
                }
            } else {
                // Failed or cancelled
                setIsSaving(false);
                // Optional: Alert user "Ad not finished"
            }
        } catch (e) {
            console.error(e);
            setIsSaving(false);
        } finally {
            setPendingAction(null);
            setPendingData(null);
        }
    };

    // Auto-save disabled or restricted? User asked for "loader during execution", implies manual save.
    // We will Disable Debounce Autosave for now to strictly follow "loader prevents action" request
    // OR keep it silent. User said "when clicking save button... loader... redirect".
    // Autosave might conflict with "redirect to index". Removing autosave for safety/compliance with request.

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1, backgroundColor: colors.background }}
        >
            <Stack.Screen options={{
                title: isNew ? i18n.t('editor.newTitle') : i18n.t('editor.editTitle', { number: existingDoc?.number || '' }),
                headerRight: () => <PressableSave onPress={handleSubmit(handleSaveAndExit)} loading={isSaving} />,
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.text,
                contentStyle: { backgroundColor: colors.background },
            }} />

            {isSaving && (
                <View style={[styles.loaderOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            )}

            <ScrollView
                style={[styles.container, { backgroundColor: colors.background }]}
                contentContainerStyle={{ paddingBottom: 100 }}
                pointerEvents={isSaving ? 'none' : 'auto'}
            >
                <DocumentHeader control={control} />

                {/* Global Tax Input */}
                <View style={{ gap: 12 }}>
                    <Controller
                        control={control}
                        name="currency"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('editor.currency')}
                                value={value}
                                onChangeText={onChange}
                                placeholder="€, $, XAF..."
                                style={{ textAlign: 'center' }}
                            />
                        )}
                    />

                    <View style={[styles.taxContainer, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingVertical: 16 }]}>
                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 180 }}>
                            <Controller
                                control={control}
                                name="tax_enabled"
                                render={({ field: { onChange, value } }) => (
                                    <Switch
                                        value={!!value}
                                        onValueChange={(v) => {
                                            onChange(v ? 1 : 0);
                                            // Side effect: update all items to match global state
                                            const currentItems = getValues('items');
                                            if (currentItems && Array.isArray(currentItems)) {
                                                const updated = currentItems.map(item => ({ ...item, taxable: v }));
                                                setValue('items', updated);
                                            }
                                        }}
                                        thumbColor={!!value ? colors.primary : colors.textTertiary}
                                        trackColor={{ false: colors.border, true: colors.primary + '40' }}
                                    />
                                )}
                            />
                            <Text style={[styles.taxLabel, { color: colors.text, marginLeft: 12, fontSize: 15 }]} numberOfLines={1}>{i18n.t('editor.taxEnabled')}</Text>
                        </View>

                        {!!taxEnabled && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginLeft: 'auto' }}>
                                <Text style={[styles.taxLabel, { color: colors.textSecondary, marginRight: 12, fontSize: 14 }]}>{i18n.t('editor.taxLabel')}</Text>
                                <Controller
                                    control={control}
                                    name="taxRate"
                                    render={({ field: { onChange, value } }) => (
                                        <ThemedInput
                                            value={value !== undefined ? String(value).replace('.', i18n.locale.startsWith('fr') ? ',' : '.') : ''}
                                            onChangeText={(text) => {
                                                const normalized = text.replace(',', '.');
                                                if (/^\d*\.?\d*$/.test(normalized)) {
                                                    onChange(normalized);
                                                }
                                            }}
                                            keyboardType="decimal-pad"
                                            style={{ width: 80, textAlign: 'center', height: 48, fontSize: 18, fontWeight: 'bold' }}
                                        />
                                    )}
                                />
                            </View>
                        )}
                    </View>
                </View>

                <ClientForm control={control} />
                <ItemsList control={control} />
                <TotalsSummary {...totals} taxRate={Number(taxRate || 0)} currency={currency || "€"} />

                {/* Notes Section */}
                <View style={{ marginTop: 24 }}>
                    <Controller
                        control={control}
                        name="notes"
                        render={({ field: { onChange, value } }) => (
                            <ThemedInput
                                label={i18n.t('editor.notesLabel') || 'Remarques / Infos importantes'}
                                value={value}
                                onChangeText={onChange}
                                multiline
                                placeholder={i18n.t('editor.notesPlaceholder') || 'Ex: Paiement sous 30 jours, garantie 12 mois...'}
                                style={{ minHeight: 80, textAlignVertical: 'top' }}
                            />
                        )}
                    />
                </View>

                <View style={{ marginTop: 32, gap: 12 }}>
                    <ThemedButton
                        title={isSaving ? "Traitement..." : i18n.t('editor.preview')}
                        onPress={handleSubmit(handlePreviewPdf)}
                        disabled={isSaving}
                        loading={isSaving}
                        variant="outline"
                        icon={Eye}
                    />

                    <ThemedButton
                        title={isSaving ? "Traitement..." : i18n.t('editor.generatePdf')}
                        onPress={handleGeneratePdf}
                        disabled={isSaving}
                        loading={isSaving}
                        icon={ShareIcon}
                        style={{ backgroundColor: isDark ? colors.surfaceHighlight : colors.text }}
                    />

                    {existingDoc && (
                        <ThemedButton
                            title={i18n.t('editor.duplicate')}
                            variant="secondary"
                            onPress={async () => {
                                setIsSaving(true);
                                const newDoc = {
                                    ...existingDoc,
                                    id: Crypto.randomUUID(),
                                    number: `FACT-${Math.floor(Math.random() * 10000)}`,
                                    date: new Date().toISOString().split('T')[0],
                                    status: 'DRAFT' as const,
                                    created_at: new Date().toISOString(),
                                    updated_at: new Date().toISOString()
                                };
                                await addDocument(newDoc);
                                // Small delay to ensure store propagates if needed, though await should suffice
                                // If using replace, we want to ensure the component remounts or updates
                                setIsSaving(false);
                                router.replace(`/editor/${newDoc.id}`);
                            }}
                            disabled={isSaving}
                        />
                    )}
                </View>
            </ScrollView>

            <RewardGateModal
                visible={rewardModalVisible}
                onWatchAd={handleWatchAd}
                onGoPremium={() => {
                    setRewardModalVisible(false);
                    router.push('/premium');
                }}
                onCancel={() => {
                    setRewardModalVisible(false);
                    setPendingAction(null);
                    setPendingData(null);
                }}

            />

            <CustomModal
                visible={errorModal.visible}
                type="error"
                title={i18n.t('editor.errorTitle', { defaultValue: 'Erreur' })}
                message={errorModal.message}
                onClose={() => setErrorModal({ visible: false, message: '' })}
            />
        </KeyboardAvoidingView >
    );
}

import { Controller } from 'react-hook-form';
import { ActivityIndicator } from 'react-native';
import { ThemedInput } from '../../components/ui/ThemedInput';

function PressableSave({ onPress, loading }: { onPress: () => void, loading: boolean }) {
    // if (loading) return <ActivityIndicator />;
    return (
        <ThemedButton title={i18n.t('editor.save')} onPress={onPress} variant="outline" style={{ paddingVertical: 6, paddingHorizontal: 12, borderWidth: 0 }} icon={Save} />
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    loaderOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 999, justifyContent: 'center', alignItems: 'center'
    },
    taxContainer: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 12, borderRadius: 8, borderWidth: 1, marginBottom: 16
    },
    taxLabel: { fontWeight: '600', fontSize: 16 }
});
