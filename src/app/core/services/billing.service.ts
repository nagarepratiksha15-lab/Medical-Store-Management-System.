import { Injectable } from '@angular/core';
import {
  db,
  SaleInterface,
  InventoryHistoryInterface,
  DraftSale,
} from '../db/db';
import { MedicineService } from './medicine.service';
import { BillNumberService } from './bill-number.service';

@Injectable({
  providedIn: 'root',
})
export class BillingService {
  private tempBill?: SaleInterface;

  constructor(
    private medicineService: MedicineService,
    private billNoService: BillNumberService
  ) {}

  async saveBill(draft: DraftSale): Promise<SaleInterface> {
    const billNo = await this.billNoService.generateBillNo();

    const finalBill: SaleInterface = {
      ...draft,
      billNo,
    };

    await db.sales.add(finalBill);

    for (const item of finalBill.items) {
      const med = await this.medicineService.getById(item.medicineId);
      if (!med) continue;

      await this.medicineService.update(med.id!, {
        ...med,
        stock: med.stock - item.qty,
      });

      await db.inventoryHistory.add({
        date: new Date().toISOString(),
        type: 'SALE',
        medicineId: med.id!,
        medicineName: med.name,
        batchNo: med.batchNo,
        qty: -item.qty,
        reason: `Sold in bill ${billNo}`,
      });
    }

    return finalBill;
  }

  async getBillByNo(billNo: string) {
    return db.sales.where('billNo').equals(billNo).first();
  }

  async getAllBills(): Promise<SaleInterface[]> {
    return db.sales.orderBy('date').reverse().toArray();
  }

  async searchBills(filter: {
    billNo?: string;
    fromDate?: string;
    toDate?: string;
    paymentMode?: string;
  }): Promise<SaleInterface[]> {
    let collection = db.sales.toCollection();

    if (filter.billNo) {
      collection = db.sales.where('billNo').startsWithIgnoreCase(filter.billNo);
    }

    let bills = await collection.toArray();

    if (filter.fromDate) {
      bills = bills.filter((b) => b.date >= filter.fromDate!);
    }

    if (filter.toDate) {
      bills = bills.filter((b) => b.date <= filter.toDate!);
    }

    if (filter.paymentMode) {
      bills = bills.filter((b) => b.paymentMode === filter.paymentMode);
    }

    return bills.sort((a, b) => b.date.localeCompare(a.date));
  }

  setTempBill(bill?: SaleInterface) {
    this.tempBill = bill;
  }

  getTempBill() {
    return this.tempBill;
  }
}
