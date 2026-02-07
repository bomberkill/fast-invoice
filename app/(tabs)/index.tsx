import { useFocusEffect, useRouter } from 'expo-router';
import { requestNotificationPermissions, sendDownloadNotification } from '../../lib/services/notifications.service';
import { Download, Edit, FileText, MoreVertical, Plus, Search, Share, Trash2 } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionSheet } from '../../components/ui/ActionSheet';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { PermissionModal } from '../../components/ui/PermissionModal';
import { useTheme } from '../../components/useTheme';
import i18n from '../../lib/i18n';
import { printPdf, sharePdf, downloadPdf } from '../../lib/pdf';
import { useStore } from '../../lib/store';
import { useMonetization } from '../../lib/contexts/MonetizationContext';
import { AdBanner } from '../../components/ui/AdBanner';
import { formatCurrency } from '../../lib/utils';
import { showInterstitialAd } from '../../lib/services/ads.service';

import { DownloadModal } from '../../components/ui/DownloadModal';

export default function DocumentList() {
    const router = useRouter();
    const { colors } = useTheme();
    const { documents, loadDocuments, deleteDocument, syncPush } = useStore();
    const { settings } = useStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<'ALL' | 'INVOICE' | 'PROFORMA'>('ALL');
    const [selectedDoc, setSelectedDoc] = useState<any>(null); // Changed from Document | null to any to match original
    const [actionSheetVisible, setActionSheetVisible] = useState(false); // Replaced isActionSheetVisible

    // Download Modal State
    const [downloadVisible, setDownloadVisible] = useState(false);
    const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading' | 'success' | 'error'>('idle');
    const [downloadPath, setDownloadPath] = useState<string | undefined>(undefined);



    const handleDownload = async (doc: any) => {
        if (!canGenerateDocument()) return;

        // Ask for permissions first
        const hasNotifPermission = await requestNotificationPermissions();

        setActionSheetVisible(false);
        setDownloadVisible(true);
        setDownloadStatus('downloading');



        // Give UI a moment to show modal
        setTimeout(async () => {
            const result = await downloadPdf(doc, settings);
            if (result && result.success) {
                setDownloadStatus('success');
                setDownloadPath(result.uri);
                await recordGeneration();
                if (hasNotifPermission) {
                    await sendDownloadNotification('Téléchargement terminé', `Votre document ${doc.number} a été sauvegardé.`);
                }
            } else {
                setDownloadStatus('error');
                if (hasNotifPermission) {
                    await sendDownloadNotification('Echec du téléchargement', 'Une erreur est survenue.');
                }
            }
        }, 500);
    };

    const [confirmVisible, setConfirmVisible] = useState(false);
    const [permissionModalVisible, setPermissionModalVisible] = useState(false);
    const { isDark } = useTheme(); // Removed colors as it's already destructured above
    const { isPremium, canGenerateDocument, recordGeneration } = useMonetization();

    useFocusEffect(
        useCallback(() => {
            loadDocuments();
        }, [])
    );

    const handleAction = (doc: any) => {
        setSelectedDoc(doc);
        setActionSheetVisible(true);
    };

    const handlePreview = async (doc: any) => {
        if (!canGenerateDocument()) return;
        try {
            if (!isPremium) await showInterstitialAd();
            await printPdf(doc, { ...settings, isPremium });
            await recordGeneration();
            setSelectedDoc(null);
        } catch (e) { console.error(e) }
    };

    const confirmDelete = (doc: any) => {
        setSelectedDoc(doc);
        setConfirmVisible(true);
    };

    const handleDelete = async (doc: any) => {
        // console.log('Deleting document:', doc);
        if (doc) {
            await deleteDocument(doc.id);
            setConfirmVisible(false);
            setSelectedDoc(null);
        }
    };

    const handleShare = async (doc: any) => {
        if (!canGenerateDocument()) return;
        try {
            if (!isPremium) await showInterstitialAd();
            await sharePdf(doc, { ...settings, isPremium });
            await recordGeneration();
            setSelectedDoc(null);
        } catch (e) { console.error(e) }
    };

    const filteredDocuments = useMemo(() => {
        if (!searchQuery.trim()) return documents;

        const query = searchQuery.toLowerCase();
        return documents.filter(doc => {
            const client = JSON.parse(doc.client_json);
            return (
                doc.number.toLowerCase().includes(query) ||
                (client.name && client.name.toLowerCase().includes(query))
            );
        });
    }, [documents, searchQuery]);

    const renderItem = ({ item }: { item: any }) => {
        const client = JSON.parse(item.client_json);
        const totals = JSON.parse(item.totals_json);

        return (
            <Pressable
                style={[styles.card, { backgroundColor: colors.surface }]}
                onPress={() => router.push(`/editor/${item.id}`)}
                onLongPress={() => handleAction(item)}
            >
                <View style={[styles.cardIcon, { backgroundColor: colors.surfaceHighlight }]}>
                    <FileText size={24} color={colors.primary} />
                </View>
                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <Text
                            style={[styles.cardTitle, { color: colors.text }]}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                        >
                            {item.number}
                        </Text>
                        <Text style={[styles.cardDate, { color: colors.textTertiary }]}>{item.date}</Text>
                    </View>
                    <Text
                        style={[styles.clientName, { color: colors.textSecondary }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {client.name || 'Client inconnu'}
                    </Text>
                    <Text style={[styles.cardTotal, { color: colors.primary }]}>
                        {formatCurrency(Number(totals.totalTTC), item.currency)}
                    </Text>
                </View>
                <Pressable onPress={() => { handleAction(item) }} hitSlop={20} style={{ padding: 4 }}>
                    <MoreVertical size={20} color={colors.textTertiary} />
                </Pressable>
            </Pressable>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchInput, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}>
                    <Search size={20} color={colors.textTertiary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchTextInput, { color: colors.text }]}
                        placeholder={i18n.t('home.search') || 'Rechercher...'}
                        placeholderTextColor={colors.textTertiary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {filteredDocuments.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={[styles.emptyText, { color: colors.text }]}>
                        {searchQuery.trim() ? i18n.t('home.noResults') : i18n.t('home.empty')}
                    </Text>
                    <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                        {searchQuery.trim() ? i18n.t('home.noResultsSub') : i18n.t('home.emptySub')}
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredDocuments}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={<AdBanner />}
                />
            )}

            <Pressable
                style={({ pressed }) => [
                    styles.fab,
                    { backgroundColor: colors.primary },
                    pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] }
                ]}
                onPress={() => {
                    router.push('/editor/new');
                }}
            >
                <Plus color={colors.primaryForeground} size={24} />
                <Text style={[styles.fabText, { color: colors.primaryForeground }]}>{i18n.t('home.new')}</Text>
            </Pressable>

            <ActionSheet
                visible={actionSheetVisible}
                onClose={() => {
                    setActionSheetVisible(false);
                }}
                title={selectedDoc?.number}
                options={[
                    {
                        label: i18n.t('editor.edit'),
                        icon: Edit,
                        onPress: () => {
                            setActionSheetVisible(false);
                            router.push(`/editor/${selectedDoc?.id}`);
                            setSelectedDoc(null);
                        }
                    },
                    {
                        label: i18n.t('editor.preview'),
                        icon: FileText,
                        onPress: () => {
                            setActionSheetVisible(false);
                            handlePreview(selectedDoc);
                        }
                    },
                    {
                        label: i18n.t('editor.generatePdf'),
                        icon: Share,
                        onPress: () => {
                            setActionSheetVisible(false);
                            handleShare(selectedDoc);
                        }
                    },
                    {
                        label: "Télécharger",
                        icon: Download,
                        onPress: () => {
                            // Don't close ActionSheet here, handleDownload does it
                            if (selectedDoc) handleDownload(selectedDoc);
                        }
                    },
                    {
                        label: i18n.t('editor.delete'),
                        icon: Trash2,
                        isDestructive: true,
                        onPress: () => {
                            setActionSheetVisible(false);
                            confirmDelete(selectedDoc);
                        }
                    }
                ]}
            />

            <ConfirmModal
                visible={confirmVisible}
                title={i18n.t('editor.deleteTitle')}
                message={i18n.t('editor.deleteMessage', { number: selectedDoc?.number || '' })}
                onCancel={() => {
                    setConfirmVisible(false);
                    setSelectedDoc(null);
                }}
                onConfirm={() => {
                    if (selectedDoc) {
                        handleDelete(selectedDoc);
                    }
                }}
                confirmText={i18n.t('editor.delete')}
                cancelText={i18n.t('editor.cancel')}
            />

            <PermissionModal
                visible={permissionModalVisible}
                onConfirm={async () => {
                    setPermissionModalVisible(false);
                    if (selectedDoc) {
                        if (!isPremium) await showInterstitialAd();
                        downloadPdf(selectedDoc, settings);
                        setSelectedDoc(null);
                    }
                }}
                onCancel={() => {
                    setPermissionModalVisible(false);
                    setSelectedDoc(null);
                }}
            />
            <DownloadModal
                visible={downloadVisible}
                status={downloadStatus}
                filePath={downloadPath}
                onClose={() => setDownloadVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    searchContainer: { marginBottom: 8 },
    searchInput: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 16
    },
    searchIcon: { marginRight: 8 },
    searchTextInput: { flex: 1, fontSize: 16 },
    emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
    emptySubtext: { fontSize: 14, textAlign: 'center' },
    fab: {
        position: 'absolute', bottom: 30, right: 30,
        paddingVertical: 16, paddingHorizontal: 24,
        borderRadius: 9999, flexDirection: 'row', alignItems: 'center', gap: 8,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4.65, elevation: 8
    },
    fabText: { fontWeight: 'bold', fontSize: 16 },
    card: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    cardContent: { flex: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', flex: 1, marginRight: 8 },
    cardDate: { fontSize: 12 },
    clientName: { fontSize: 14, marginBottom: 4 },
    cardTotal: { fontSize: 12, fontWeight: 'bold' },
});
