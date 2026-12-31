import { Injectable } from '@angular/core';
import { MedicineService } from './medicine.service';
import { db, StockAdjustmentInterface } from '../db/db';

@Injectable({
  providedIn: 'root',
})
export class StockAdjustmentService {
  constructor(private medicineService: MedicineService) {}

  async adjust(entry: StockAdjustmentInterface) {
    if (entry.qty <= 0) throw new Error('Quantity must be > 0');

    const med = await this.medicineService.getById(entry.medicineId);
    if (!med) throw new Error('Medicine not found');

    if (med.stock < entry.qty) throw new Error('Not enough stock to adjust');

    await db.stockAdjustment.add(entry);

    await this.medicineService.update(med.id!, {
      ...med,
      stock: med.stock - entry.qty,
    });
  }

  getAll() {
    return db.stockAdjustment.toArray();
  }
}
