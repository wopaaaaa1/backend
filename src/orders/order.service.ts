import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class OrdersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createOrder(data: {
    order_number: string;
    customer_id: number;
    shipping_address_id?: number | null;
    billing_address_id?: number | null;
    status?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
    subtotal_cents: number;
    shipping_cents?: number;
    tax_cents?: number;
    total_cents: number;
    currency?: string;
    notes?: string | null;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO orders (
         order_number, customer_id, shipping_address_id, billing_address_id,
         status, subtotal_cents, shipping_cents, tax_cents, total_cents, currency, notes
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.order_number,
        data.customer_id,
        data.shipping_address_id ?? null,
        data.billing_address_id ?? null,
        data.status ?? 'pending',
        data.subtotal_cents,
        data.shipping_cents ?? 0,
        data.tax_cents ?? 0,
        data.total_cents,
        data.currency ?? 'USD',
        data.notes ?? null,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM orders WHERE id = ?', [id]);
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM orders ORDER BY created_at DESC',
    );
    return rows;
  }

  async updateOrder(id: number, partial: Record<string, any>) {
    const allowed = [
      'shipping_address_id',
      'billing_address_id',
      'status',
      'subtotal_cents',
      'shipping_cents',
      'tax_cents',
      'total_cents',
      'currency',
      'notes',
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
    await this.pool().execute(`UPDATE orders SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteOrder(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM orders WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}