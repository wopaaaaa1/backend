import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class OrderItemsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createOrderItem(data: {
    order_id: number;
    variant_id?: number | null;
    product_title_snapshot: string;
    sku_snapshot: string;
    unit_price_cents: number;
    quantity: number;
    line_total_cents: number;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO order_items (
         order_id, variant_id, product_title_snapshot, sku_snapshot,
         unit_price_cents, quantity, line_total_cents
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.order_id,
        data.variant_id ?? null,
        data.product_title_snapshot,
        data.sku_snapshot,
        data.unit_price_cents,
        data.quantity,
        data.line_total_cents,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM order_items WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM order_items');
    return rows;
  }

  async updateOrderItem(id: number, partial: Record<string, any>) {
    const allowed = [
      'variant_id',
      'product_title_snapshot',
      'sku_snapshot',
      'unit_price_cents',
      'quantity',
      'line_total_cents',
    ];
    const fields: string[] = [];
    const values: any[] = [];
    for (const key of allowed) {
      if (partial[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(partial[key]);
      }
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    await this.pool().execute(`UPDATE order_items SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteOrderItem(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM order_items WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}