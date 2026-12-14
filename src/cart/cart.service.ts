import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CartsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createCart(customerId: number) {
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO carts (customer_id) VALUES (?)',
      [customerId],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM carts WHERE id = ?', [id]);
    return rows[0];
  }

  async findByCustomerId(customerId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM carts WHERE customer_id = ?',
      [customerId],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM carts');
    return rows;
  }

  async deleteCart(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM carts WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}