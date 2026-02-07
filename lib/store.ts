import { create } from 'zustand';
import db, { Document } from './db';
import { syncService } from './services';

interface Store {
    documents: Document[];
    suggestions: {
        clients: string[];
        items: string[];
    };
    settings: {
        name: string;
        address: string;
        email: string;
        phone: string;
        vatNumber: string;
        logo: string;
        headerImage: string;
        footerImage: string;
        currency: string;
        legalInfo: string;
        pdfTemplate: string;
        hasOnboarded: boolean;
        language: 'system' | 'en' | 'fr';
        themeMode: 'system' | 'light' | 'dark';
    };
    loadDocuments: () => Promise<void>;
    addDocument: (doc: Document) => Promise<void>;
    refreshSuggestions: () => void;
    loadSettings: () => Promise<void>;
    saveSettings: (settings: Partial<Store['settings']>) => Promise<void>;
    deleteDocument: (id: string) => Promise<void>;
    isInitialized: boolean;
    // Cloud Sync
    isSyncing: boolean;
    syncPush: () => Promise<void>;
    syncPull: () => Promise<void>;
}

export const useStore = create<Store>((set, get) => ({
    documents: [],
    suggestions: { clients: [], items: [] },
    settings: {
        name: '',
        address: '',
        email: '',
        phone: '',
        vatNumber: '',
        logo: '',
        headerImage: '',
        footerImage: '',
        currency: '€',
        legalInfo: '',
        pdfTemplate: 'standard',
        hasOnboarded: false,
        language: 'system',
        themeMode: 'system'
    },
    isInitialized: false,
    isSyncing: false,

    loadSettings: async () => {
        try {
            const rows = await db.getAllAsync<{ key: string, value: string }>('SELECT * FROM settings');
            const loadedSettings = { ...get().settings };
            rows.forEach(r => {
                // @ts-ignore
                if (loadedSettings[r.key] !== undefined) {
                    if (r.key === 'hasOnboarded') {
                        // @ts-ignore
                        // Handle "true", "1", or native 1/true if the driver returned it
                        loadedSettings[r.key] = String(r.value) === 'true' || String(r.value) === '1';
                    } else {
                        // @ts-ignore
                        loadedSettings[r.key] = r.value;
                    }
                }
            });

            // Apply language
            // @ts-ignore
            if (loadedSettings.language !== 'system') {
                // @ts-ignore
                const i18n = require('./i18n').default;
                // @ts-ignore
                i18n.locale = loadedSettings.language;
            }

            set({ settings: loadedSettings, isInitialized: true });
        } catch (e) { console.error('Error loading settings', e) }
    },

    saveSettings: async (newSettings) => {
        try {
            await Promise.all(Object.entries(newSettings).map(([key, value]) => {
                // Explicitly convert booleans to string to match load logic
                const valToStore = typeof value === 'boolean' ? String(value) : value;
                return db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, valToStore]);
            }));

            const updatedSettings = { ...get().settings, ...newSettings };

            // Apply language change immediately
            if (newSettings.language && newSettings.language !== get().settings.language) {
                const i18n = require('./i18n').default;
                if (newSettings.language === 'system') {
                    const { getLocales } = require('expo-localization');
                    i18n.locale = getLocales()[0].languageCode ?? 'en';
                } else {
                    i18n.locale = newSettings.language;
                }
            }

            set({ settings: updatedSettings });
            // Automatic cloud sync
            get().syncPush().catch(() => { });
        } catch (e) { console.error('Error saving settings', e) }
    },

    loadDocuments: async () => {
        try {
            const result = await db.getAllAsync<Document>('SELECT * FROM documents ORDER BY created_at DESC');
            set({ documents: result });
            get().refreshSuggestions();
            get().loadSettings();
        } catch (e) {
            console.error("Error loading documents", e);
        }
    },
    addDocument: async (doc) => {
        try {
            await db.runAsync(
                'INSERT OR REPLACE INTO documents (id, type, number, date, status, client_json, items_json, currency, totals_json, tax_enabled, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [doc.id, doc.type, doc.number, doc.date, doc.status, doc.client_json, doc.items_json, doc.currency, doc.totals_json, doc.tax_enabled ?? 1, doc.notes ?? null, doc.created_at, doc.updated_at]
            );
            set((state) => {
                const exists = state.documents.find(d => d.id === doc.id);
                if (exists) {
                    return { documents: state.documents.map(d => d.id === doc.id ? doc : d) };
                }
                return { documents: [doc, ...state.documents] };
            });
            get().refreshSuggestions();
            // Automatic cloud sync
            get().syncPush().catch(() => { });
        } catch (e) {
            console.error("Error adding document", e);
        }
    },
    deleteDocument: async (id) => {
        try {
            await db.runAsync('DELETE FROM documents WHERE id = ?', [id]);
            set((state) => ({ documents: state.documents.filter(d => d.id !== id) }));
            get().refreshSuggestions();
            // Automatic cloud sync
            get().syncPush().catch(() => { });
        } catch (e) {
            console.error("Error deleting document", e);
        }
    },
    refreshSuggestions: () => {
        const docs = get().documents;
        const clients = new Set<string>();
        const items = new Set<string>();

        docs.forEach(d => {
            try {
                const c = JSON.parse(d.client_json);
                if (c.name) clients.add(c.name);

                const iList = JSON.parse(d.items_json);
                iList.forEach((item: any) => {
                    if (item.description) items.add(item.description);
                });
            } catch (e) { }
        });

        set({ suggestions: { clients: Array.from(clients), items: Array.from(items) } });
    },

    syncPush: async () => {
        try {
            set({ isSyncing: true });
            const docs = get().documents;
            const settings = get().settings;

            // Filter out internal state from settings if needed, or just send all
            const settingsMap: Record<string, string> = {};
            Object.entries(settings).forEach(([k, v]) => {
                settingsMap[k] = String(v);
            });

            await syncService.push({
                invoices: docs,
                settings: settingsMap,
            });
            console.log('Push sync successful');
        } catch (e) {
            // Log error but don't throw to avoid crashing UI for background sync
            console.warn('Silent error during push sync:', e);
        } finally {
            set({ isSyncing: false });
        }
    },

    syncPull: async () => {
        try {
            set({ isSyncing: true });
            const { invoices, settings } = await syncService.pull();

            // Store invoices in SQLite
            for (const doc of invoices) {
                await db.runAsync(
                    'INSERT OR REPLACE INTO documents (id, type, number, date, status, client_json, items_json, currency, totals_json, tax_enabled, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [doc.id, doc.type, doc.number, doc.date, doc.status, doc.client_json, doc.items_json, doc.currency, doc.totals_json, doc.tax_enabled ?? 1, doc.notes ?? null, doc.created_at, doc.updated_at]
                );
            }

            // Store settings in SQLite
            await Promise.all(Object.entries(settings).map(([key, value]) => {
                return db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value]);
            }));

            // Reload store state
            await get().loadDocuments();
            await get().loadSettings();

            console.log('Pull sync successful');
        } catch (e) {
            console.error('Error during pull sync', e);
            throw e;
        } finally {
            set({ isSyncing: false });
        }
    }
}));
