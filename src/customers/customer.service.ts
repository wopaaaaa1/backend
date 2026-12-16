import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class CustomersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  private normalizeGender(gender?: string | null) {
    if (!gender) return null;
    const normalized = gender.trim().toLowerCase().replace(/\s+/g, '_');
    const allowed = ['male', 'female', 'non_binary', 'prefer_not_to_say'];
    return allowed.includes(normalized) ? normalized : 'prefer_not_to_say';
  }

  private normalizeDate(dateStr?: string | null) {
    if (!dateStr) return null;
    const trimmed = dateStr.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parts = trimmed.split('/');
    if (parts.length === 3) {
      const [mm, dd, yyyy] = parts;
      return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
    }
    return trimmed;
  }

  async createCustomer(data: {
    user_id: number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    phone?: string | null;
    date_of_birth?: string | null;
    gender?: string | null;
    company_name?: string | null;
    tax_id?: string | null;
    marketing_opt_in?: boolean;
  }) {
    const existing = await this.findByUserId(data.user_id);
    if (existing) {
      return this.updateCustomer(existing.id, data);
    }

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
        this.normalizeDate(data.date_of_birth),
        this.normalizeGender(data.gender),
        data.company_name ?? null,
        data.tax_id ?? null,
        Boolean(data.marketing_opt_in),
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
        let val = partial[key];
        if (key === 'gender') val = this.normalizeGender(val);
        if (key === 'date_of_birth') val = this.normalizeDate(val);
        fields.push(`${key} = ?`);
        values.push(val);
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
