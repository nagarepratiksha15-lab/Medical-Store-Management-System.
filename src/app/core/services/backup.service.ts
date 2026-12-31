import { Injectable } from '@angular/core';
import { version } from 'os';
import { db } from '../db/db';

@Injectable({
  providedIn: 'root',
})
export class BackupService {
  constructor() {}

  async exportAll() {
    const data = {
      meta: {
        app: 'MedicalStorePWA',
        version: '1.0',
        createdAt: new Date().toISOString(),
      },
      data: {
        medicines: await db.medicines.toArray(),
        sales: await db.sales.toArray(),
        stockInward: await db.stockInward.toArray(),
        stockAdjustment: await db.stockAdjustment.toArray(),
        inventoryHistory: await db.inventoryHistory.toArray(),
      },
    };

    return data;
  }

  async restoreAll(backup: any) {
    if (!backup?.data) throw new Error('Invalid backup file');

    await db.transaction('rw', db.tables, async () => {
      await db.medicines.clear();
      await db.sales.clear();
      await db.stockInward.clear();
      await db.stockAdjustment.clear();
      await db.inventoryHistory.clear();

      await db.medicines.bulkAdd(backup.data.medicines || []);
      await db.sales.bulkAdd(backup.data.sales || []);
      await db.stockInward.bulkAdd(backup.data.stockInward || []);
      await db.stockAdjustment.bulkAdd(backup.data.stockAdjustment || []);
      await db.inventoryHistory.bulkAdd(backup.data.inventoryHistory || []);
    });
  }
}
