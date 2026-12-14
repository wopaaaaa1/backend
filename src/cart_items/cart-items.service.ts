import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CartItemsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createCartItem(data: { cart_id: number; variant_id: number; quantity: number }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO cart_items (cart_id, variant_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [data.cart_id, data.variant_id, data.quantity],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM cart_items WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM cart_items');
    return rows;
  }

  async updateCartItem(id: number, partial: { variant_id?: number; quantity?: number }) {
    const fields: string[] = [];
    const values: any[] = [];
    if (partial.variant_id !== undefined) {
      fields.push('variant_id = ?');
      values.push(partial.variant_id);
    }
    if (partial.quantity !== undefined) {
      fields.push('quantity = ?');
      values.push(partial.quantity);
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    await this.pool().execute(`UPDATE cart_items SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteCartItem(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM cart_items WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}