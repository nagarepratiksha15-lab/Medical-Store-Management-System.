import { Injectable } from '@angular/core';
import { db } from '../db/db';

@Injectable({
  providedIn: 'root'
})
export class BillNumberService {

  constructor() { }

async generateBillNo(): Promise<string> {
    const count = await db.sales.count();
    const next = count + 1;

    const today = new Date();
    const datePart =
      today.getFullYear().toString().slice(2) +
      (today.getMonth() + 1).toString().padStart(2, '0') +
      today.getDate().toString().padStart(2, '0');

    return `INV-${datePart}-${next.toString().padStart(4, '0')}`;
  }
}
