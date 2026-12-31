import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class InvoiceNumberService {

  constructor() { }

  private key = 'invoice_counter';

  getNextInvoiceNo(): string {
    const year = new Date().getFullYear();

    let counter = Number(localStorage.getItem(this.key) || 0);
    counter++;

    localStorage.setItem(this.key, counter.toString());

    return `INV-${year}-${counter.toString().padStart(4, '0')}`;
  }
}
