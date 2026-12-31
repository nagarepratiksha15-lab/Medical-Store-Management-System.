import { Injectable } from '@angular/core';
import { db } from '../db/db';

export interface InventoryHistoryItem {
  date: string;
  type: 'INWARD' | 'ADJUSTMENT' | 'SALE';
  medicineId: number;
  medicineName: string;
  batchNo: string;
  qty: number;
  reason?: string;
}

@Injectable({
  providedIn: 'root',
})
export class InventoryHistoryService {
  constructor() {}

  async getAll(): Promise<InventoryHistoryItem[]> {
    const inward = await db.stockInward.toArray();
    const adjustment = await db.stockAdjustment.toArray();
    const sales = await db.sales.toArray();

    const inwardRows: InventoryHistoryItem[] = inward.map((i) => ({
      date: i.date,
      type: 'INWARD',
      medicineId: i.medicineId,
      medicineName: i.medicineName,
      batchNo: i.batchNo,
      qty: i.qty,
      reason: i.invoiceNo ? `Invoice ${i.invoiceNo}` : 'Purchase',
    }));

    const adjustRows: InventoryHistoryItem[] = adjustment.map((a) => ({
      date: a.date,
      type: 'ADJUSTMENT',
      medicineId: a.medicineId,
      medicineName: a.medicineName,
      batchNo: a.batchNo,
      qty: -a.qty,
      reason: a.reason,
    }));

    const saleRows: InventoryHistoryItem[] = [];

    sales.forEach((s) => {
      s.items.forEach((it: any) => {
        saleRows.push({
          date: s.date,
          type: 'SALE',
          medicineId: it.medicineId,
          medicineName: it.name,
          batchNo: it.batchNo,
          qty: -it.qty,
          reason: `Bill`,
        });
      });
    });

    const all = [...inwardRows, ...adjustRows, ...saleRows];

    return all.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }
}
