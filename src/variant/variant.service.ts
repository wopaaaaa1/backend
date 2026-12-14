import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class ProductVariantsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createVariant(data: {
    product_id: number;
    sku: string;
    attributes: Record<string, any> | string;
    price_cents: number;
    currency?: string;
    stock_quantity?: number;
    is_active?: boolean;
  }) {
    const attrs =
      typeof data.attributes === 'string' ? data.attributes : JSON.stringify(data.attributes ?? {});
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO product_variants (
         product_id, sku, attributes, price_cents, currency, stock_quantity, is_active
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.product_id,
        data.sku,
        attrs,
        data.price_cents,
        data.currency ?? 'USD',
        data.stock_quantity ?? 0,
        data.is_active ?? true,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM product_variants WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM product_variants');
    return rows;
  }

  async updateVariant(id: number, partial: Record<string, any>) {
    const allowed = [
      'product_id',
      'sku',
      'attributes',
      'price_cents',
      'currency',
      'stock_quantity',
      'is_active',
    ];
    const fields: string[] = [];
    const values: any[] = [];
    for (const key of allowed) {
      if (partial[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(
          key === 'attributes' && typeof partial[key] !== 'string'
            ? JSON.stringify(partial[key])
            : partial[key],
        );
      }
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    await this.pool().execute(`UPDATE product_variants SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteVariant(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM product_variants WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}