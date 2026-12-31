import { Injectable } from '@angular/core';
import { db, MedicineInterface } from '../db/db';

@Injectable({ providedIn: 'root' })
export class MedicineService {
  async add(med: MedicineInterface) {
    this.validate(med);
    return db.medicines.add(med);
  }

  getAll() {
      console.log('MedicineService.getAll() CALLED');
    return db.medicines.toArray();
  }

  getById(id: number) {
    return db.medicines.get(id);
  }

  async update(id: number, med: MedicineInterface) {
    this.validate(med);
    return db.medicines.update(id, med);
  }

  delete(id: number) {
    return db.medicines.delete(id);
  }

  async search(keyword: string) {
    const k = keyword.toLowerCase();

    return (await db.medicines.toArray()).filter(
      (m) =>
        m.name.toLowerCase().includes(k) ||
        m.brand.toLowerCase().includes(k) ||
        m.batchNo.toLowerCase().includes(k) ||
        (m.barcode || '').includes(k)
    );
  }

  async getLowStock() {
    return (await db.medicines.toArray()).filter(
      (m) => m.stock <= m.minStockLevel
    );
  }

  async getExpired() {
    const today = new Date();
    return (await db.medicines.toArray()).filter(
      (m) => new Date(m.expiry) < today
    );
  }

  async getNearExpiry(days: number = 30) {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + days);

    return (await db.medicines.toArray()).filter((m) => {
      const exp = new Date(m.expiry);
      return exp > today && exp <= limit;
    });
  }

  async getReorderList() {
    return (await db.medicines.toArray()).filter(
      (m) => m.stock <= m.reorderLevel
    );
  }

  async addOrUpdate(med: MedicineInterface) {
    this.validate(med);
 
    const existing = await db.medicines
      .where('batchNo')
      .equals(med.batchNo)
      .and((m) => m.name.toLowerCase() === med.name.toLowerCase())
      .first();

    if (existing) { 
      return db.medicines.update(existing.id!, {
        ...existing,
        ...med,
        stock: existing.stock + med.stock,
      });
    } else {
      return db.medicines.add(med);
    }
  }

  private validate(m: MedicineInterface) {
    if (!m.name) throw new Error('Medicine name required');
    if (!m.batchNo) throw new Error('Batch no required');
    if (!m.manufacturer) throw new Error('Manufacturer required');

    if (m.mrp <= 0) throw new Error('MRP must be > 0');
    if (m.sellingPrice <= 0) throw new Error('Selling price must be > 0');
    if (m.purchasePrice <= 0) throw new Error('Purchase price must be > 0');

    if (m.stock < 0) throw new Error('Stock cannot be negative');
    if (m.reorderLevel < 0) throw new Error('Reorder level invalid');

    if (new Date(m.expiry) <= new Date())
      throw new Error('Expiry must be future date');

    if (m.schedule === 'X')
      throw new Error('Schedule X drugs need special authorization');
  }
}
