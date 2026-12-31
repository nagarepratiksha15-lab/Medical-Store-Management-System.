import { Injectable } from '@angular/core';
import { MedicineService } from './medicine.service';
import { db, StockInwardInterface } from '../db/db';

@Injectable({
  providedIn: 'root',
})
export class StockInwardService {
  constructor(private medicineService: MedicineService) {}

  async add(entry: StockInwardInterface) {
    if (entry.qty <= 0) throw new Error('Quantity must be > 0');

    await db.stockInward.add(entry);

    const med = await this.medicineService.getById(entry.medicineId);
    if (!med) throw new Error('Medicine not found');

    await this.medicineService.update(med.id!, {
      ...med,
      stock: med.stock + entry.qty,
    });
  }

  getAll() {
    return db.stockInward.toArray();
  }
}
