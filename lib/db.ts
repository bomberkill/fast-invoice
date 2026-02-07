import * as SQLite from 'expo-sqlite';

// Ouverture synchrone de la base de données (nouveau standard Expo)
const db = SQLite.openDatabaseSync('fastinvoice.db');

export interface Document {
  id: string;
  type: 'INVOICE' | 'PROFORMA';
  number: string;
  date: string;
  status: 'DRAFT' | 'SENT' | 'PAID';
  client_json: string; // JSON
  items_json: string; // JSON
  currency: string;
  totals_json: string; // JSON
  tax_enabled?: number; // 0 or 1
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const initDb = async () => {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY NOT NULL,
        type TEXT NOT NULL,
        number TEXT,
        date TEXT NOT NULL,
        status TEXT NOT NULL,
        client_json TEXT NOT NULL,
        items_json TEXT NOT NULL,
        currency TEXT NOT NULL,
        totals_json TEXT NOT NULL,
        tax_enabled INTEGER DEFAULT 1,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL
      );
    `);
    console.log('Database initialized successfully');

    // Migration logic for existing users
    const tableInfo = await db.getAllAsync<{ name: string }>('PRAGMA table_info(documents)');
    const hasNotes = tableInfo.some(col => col.name === 'notes');
    if (!hasNotes) {
      await db.execAsync('ALTER TABLE documents ADD COLUMN notes TEXT;');
      console.log('Migration: Added notes column to documents table');
    }

    const hasTaxEnabled = tableInfo.some(col => col.name === 'tax_enabled');
    if (!hasTaxEnabled) {
      await db.execAsync('ALTER TABLE documents ADD COLUMN tax_enabled INTEGER DEFAULT 1;');
      console.log('Migration: Added tax_enabled column to documents table');
    }
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
};

export default db;
