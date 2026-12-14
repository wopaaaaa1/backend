import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CustomersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createCustomer(data: {
    user_id: number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    phone?: string | null;
    date_of_birth?: string | null;
    gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say' | null;
    company_name?: string | null;
    tax_id?: string | null;
    marketing_opt_in?: boolean;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO customers (
         user_id, first_name, middle_name, last_name, email, phone,
         date_of_birth, gender, company_name, tax_id, marketing_opt_in
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.user_id,
        data.first_name,
        data.middle_name ?? null,
        data.last_name,
        data.email,
        data.phone ?? null,
        data.date_of_birth ?? null,
        data.gender ?? null,
        data.company_name ?? null,
        data.tax_id ?? null,
        data.marketing_opt_in ?? false,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM customers WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async findByUserId(userId: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM customers WHERE user_id = ?',
      [userId],
    );
    return rows[0] ?? null;
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM customers');
    return rows;
  }

  async updateCustomer(id: number, partial: Record<string, any>) {
    const allowed = [
      'first_name',
      'middle_name',
      'last_name',
      'email',
      'phone',
      'date_of_birth',
      'gender',
      'company_name',
      'tax_id',
      'marketing_opt_in',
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
    await this.pool().execute(`UPDATE customers SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteCustomer(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM customers WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}