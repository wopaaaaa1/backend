import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class PaymentsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createPayment(data: {
    order_id: number;
    provider: string;
    provider_transaction_id?: string | null;
    amount_cents: number;
    currency?: string;
    status?: 'initiated' | 'succeeded' | 'failed' | 'refunded';
    paid_at?: string | null;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO payments (
         order_id, provider, provider_transaction_id, amount_cents, currency, status, paid_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.order_id,
        data.provider,
        data.provider_transaction_id ?? null,
        data.amount_cents,
        data.currency ?? 'USD',
        data.status ?? 'initiated',
        data.paid_at ?? null,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM payments WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM payments');
    return rows;
  }

  async updatePayment(id: number, partial: Record<string, any>) {
    const allowed = ['provider', 'provider_transaction_id', 'amount_cents', 'currency', 'status', 'paid_at'];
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
    await this.pool().execute(`UPDATE payments SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deletePayment(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM payments WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}