import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, OkPacket } from 'mysql2';

@Injectable()
export class AddressesService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createAddress(data: {
    customer_id: number;
    label?: string;
    recipient_name: string;
    contact_phone?: string | null;
    line1: string;
    line2?: string | null;
    city: string;
    state_province?: string | null;
    postal_code: string;
    country_code: string;
    is_default_shipping?: boolean;
    is_default_billing?: boolean;
  }) {
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO addresses (
         customer_id, label, recipient_name, contact_phone, line1, line2,
         city, state_province, postal_code, country_code, is_default_shipping, is_default_billing
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.customer_id,
        data.label ?? 'Home',
        data.recipient_name,
        data.contact_phone ?? null,
        data.line1,
        data.line2 ?? null,
        data.city,
        data.state_province ?? null,
        data.postal_code,
        data.country_code,
        data.is_default_shipping ?? false,
        data.is_default_billing ?? false,
      ],
    );
    return this.findById(result.insertId);
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT * FROM addresses WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>('SELECT * FROM addresses');
    return rows;
  }

  async updateAddress(id: number, partial: Record<string, any>) {
    const allowed = [
      'label',
      'recipient_name',
      'contact_phone',
      'line1',
      'line2',
      'city',
      'state_province',
      'postal_code',
      'country_code',
      'is_default_shipping',
      'is_default_billing',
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
    await this.pool().execute(`UPDATE addresses SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteAddress(id: number) {
    const [res] = await this.pool().execute<OkPacket>('DELETE FROM addresses WHERE id = ?', [id]);
    return res.affectedRows > 0;
  }
}