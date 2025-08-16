import { initializeDatabase, queryAll, queryFirst, runBatch } from './db';
import { Platform } from 'react-native';

export type Model = {
  id: number;
  castingId?: string;
  name: string;
  year?: number;
  series?: string;
  number?: string;
  color?: string;
  imageUrl?: string;
};

export type CollectionEntry = {
  modelId: number;
  quantity: number;
  notes?: string;
  condition?: string;
  purchasePrice?: number;
  isForSale?: boolean;
  isForTrade?: boolean;
  updatedAt?: number;
};

function mapRowToModel(row: any): Model {
  return {
    id: row.id,
    castingId: row.casting_id ?? undefined,
    name: row.name,
    year: row.year ?? undefined,
    series: row.series ?? undefined,
    number: row.number ?? undefined,
    color: row.color ?? undefined,
    imageUrl: row.image_url ?? undefined,
  };
}

export async function ensureSeedData(): Promise<void> {
  if (Platform.OS === 'web') return; // skip on web for now

  await initializeDatabase();
  const countRow = await queryFirst<{ count: number }>('SELECT COUNT(1) AS count FROM models');
  const count = countRow?.count ?? 0;

  if (count > 0) return;

  const data: Model[] = require('@/assets/data/sample-models.json');

  const inserts = data.map((m) => ({
    sql: `INSERT OR REPLACE INTO models (id, casting_id, name, year, series, number, color, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)` ,
    params: [m.id, m.castingId ?? null, m.name, m.year ?? null, m.series ?? null, m.number ?? null, m.color ?? null, m.imageUrl ?? null],
  }));

  await runBatch(inserts);
}

export async function searchModels(query: string, limit = 100): Promise<Model[]> {
  const q = `%${query.trim()}%`;
  const rows = await queryAll<any>(
    `SELECT * FROM models WHERE name LIKE ? OR series LIKE ? OR casting_id LIKE ? ORDER BY year DESC, name ASC LIMIT ?`,
    [q, q, q, limit]
  );
  return rows.map(mapRowToModel);
}

export async function listModels(limit = 100, offset = 0): Promise<Model[]> {
  const rows = await queryAll<any>(
    `SELECT * FROM models ORDER BY year DESC, name ASC LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  return rows.map(mapRowToModel);
}

export async function getModelById(id: number): Promise<Model | null> {
  const row = await queryFirst<any>(`SELECT * FROM models WHERE id = ?`, [id]);
  return row ? mapRowToModel(row) : null;
}

export async function getCollection(): Promise<(Model & { quantity: number })[]> {
  const rows = await queryAll<any>(
    `SELECT m.*, c.quantity FROM collection c JOIN models m ON c.model_id = m.id ORDER BY c.updated_at DESC`,
    []
  );
  return rows.map((r) => ({ ...mapRowToModel(r), quantity: r.quantity }));
}

export async function getCollectionEntry(modelId: number): Promise<CollectionEntry | null> {
  const row = await queryFirst<any>(`SELECT * FROM collection WHERE model_id = ?`, [modelId]);
  if (!row) return null;
  return {
    modelId: row.model_id,
    quantity: row.quantity,
    notes: row.notes ?? undefined,
    condition: row.condition ?? undefined,
    purchasePrice: row.purchase_price ?? undefined,
    isForSale: !!row.is_for_sale,
    isForTrade: !!row.is_for_trade,
    updatedAt: row.updated_at ?? undefined,
  };
}

export async function setCollectionQuantity(modelId: number, quantity: number): Promise<void> {
  const now = Date.now();
  await runBatch([
    {
      sql: `INSERT INTO collection (model_id, quantity, updated_at) VALUES (?, ?, ?)
            ON CONFLICT(model_id) DO UPDATE SET quantity = excluded.quantity, updated_at = excluded.updated_at`,
      params: [modelId, quantity, now],
    },
  ]);
}

export async function incrementCollection(modelId: number, delta = 1): Promise<void> {
  const existing = await getCollectionEntry(modelId);
  const newQty = Math.max(0, (existing?.quantity ?? 0) + delta);
  await setCollectionQuantity(modelId, newQty);
}