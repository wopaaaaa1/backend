import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class ProductsService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createProduct(data: {
    category_id?: number | null;
    title: string;
    slug: string;
    description?: string | null;
    is_active?: boolean;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO products (category_id, title, slug, description, is_active)
       VALUES (?, ?, ?, ?, ?)`,
      [
        data.category_id ?? null,
        data.title,
        data.slug,
        data.description ?? null,
        data.is_active ?? true,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM products WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM products');
    return rows;
  }

  async updateProduct(id: number, partial: Record<string, any>) {
    const allowed = ['category_id', 'title', 'slug', 'description', 'is_active'];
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
    await this.pool().execute(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteProduct(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM products WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}