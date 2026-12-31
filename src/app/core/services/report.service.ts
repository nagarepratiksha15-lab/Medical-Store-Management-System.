import { Injectable } from '@angular/core';
import { db } from '../db/db';
import { count } from 'console';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  constructor() {}

  async getSalesBetween(from: string, to: string) {
    const sales = await db.sales.toArray();

    const fromDate = new Date(from);
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);

    const filtered = sales.filter((s) => {
      const d = new Date(s.date);
      return d >= fromDate && d <= toDate;
    });

    const totalAmount = filtered.reduce((sum, s) => sum + s.grandTotal, 0);

    return {
      invoices: filtered,
      count: filtered.length,
      totalAmount,
    };
  }

  async getLowStock(threshold = 10) {
    return (await db.medicines.toArray()).filter(
      (m) => m.stock > 0 && m.stock <= threshold
    );
  }

  async getZeroStock() {
    return (await db.medicines.toArray()).filter((m) => m.stock === 0);
  }
}
