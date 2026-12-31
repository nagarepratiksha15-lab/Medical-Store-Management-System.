import { Injectable } from '@angular/core';
import { db, SaleInterface, SaleItem } from '../db/db';

@Injectable({
  providedIn: 'root',
})
export class SalesService {

  async createInvoice(items: SaleItem[]) {
    if (!items.length) throw new Error('No items to create invoice');

    let subtotal = 0;
    let gstTotal = 0;

    for (const item of items) {
      const medicine = await db.medicines.get(item.medicineId);

      if (!medicine) throw new Error('Medicine not found');
      if (medicine.stock < item.qty)
        throw new Error(`Insufficient stock for ${medicine.name}`);

      const base = item.price * item.qty;
      const gst = base * (item.gstPercent / 100);

      subtotal += base;
      gstTotal += gst;

      await db.medicines.update(item.medicineId, {
        stock: medicine.stock - item.qty,
      });
    }

    const sale: SaleInterface = {
      date: new Date().toISOString(),
      billNo: `BILL-${Date.now()}`,
      items,
      subtotal,
      gstTotal,
      grandTotal: +(subtotal + gstTotal).toFixed(2),
      paymentMode: 'CASH',
    };

    await db.sales.add(sale);
    return sale;
  }
}
