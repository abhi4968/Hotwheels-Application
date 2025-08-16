import { SQLiteDatabase, openDatabaseAsync } from 'expo-sqlite';
import { Platform } from 'react-native';

let databasePromise: Promise<SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (!databasePromise) {
    databasePromise = openDatabaseAsync('hotwheels.db');
  }
  return databasePromise;
}

export async function initializeDatabase(): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.withTransactionAsync(async () => {
    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS models (
          id INTEGER PRIMARY KEY NOT NULL,
          casting_id TEXT,
          name TEXT NOT NULL,
          year INTEGER,
          series TEXT,
          number TEXT,
          color TEXT,
          image_url TEXT
        );
        CREATE TABLE IF NOT EXISTS collection (
          model_id INTEGER PRIMARY KEY NOT NULL,
          quantity INTEGER DEFAULT 1,
          notes TEXT,
          condition TEXT,
          purchase_price REAL,
          is_for_sale INTEGER DEFAULT 0,
          is_for_trade INTEGER DEFAULT 0,
          updated_at INTEGER,
          FOREIGN KEY(model_id) REFERENCES models(id)
        );
        CREATE TABLE IF NOT EXISTS posts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          model_id INTEGER,
          image_url TEXT,
          price REAL,
          is_trade INTEGER DEFAULT 0,
          created_at INTEGER,
          FOREIGN KEY(model_id) REFERENCES models(id)
        );`
    );
  });
}

export async function queryAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDatabase();
  if (!db) return [];
  return db.getAllAsync<T>(sql, params);
}

export async function queryFirst<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const db = await getDatabase();
  if (!db) return null;
  return db.getFirstAsync<T>(sql, params);
}

export async function runBatch(queries: { sql: string; params?: any[] }[]): Promise<void> {
  const db = await getDatabase();
  if (!db) return;

  await db.withExclusiveTransactionAsync(async (txn) => {
    for (const { sql, params } of queries) {
      await txn.runAsync(sql, params ?? []);
    }
  });
}