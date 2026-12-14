import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CategoriesService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createCategory(data: { name: string; slug: string; parent_id?: number | null }) {
    const [result] = await this.pool().execute<OkPacket>(
      'INSERT INTO categories (parent_id, name, slug) VALUES (?, ?, ?)',
      [data.parent_id ?? null, data.name, data.slug],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM categories WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM categories');
    return rows;
  }

  async updateCategory(id: number, partial: { parent_id?: number | null; name?: string; slug?: string }) {
    const fields: string[] = [];
    const values: any[] = [];
    if (partial.parent_id !== undefined) {
      fields.push('parent_id = ?');
      values.push(partial.parent_id);
    }
    if (partial.name !== undefined) {
      fields.push('name = ?');
      values.push(partial.name);
    }
    if (partial.slug !== undefined) {
      fields.push('slug = ?');
      values.push(partial.slug);
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    await this.pool().execute(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteCategory(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM categories WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}