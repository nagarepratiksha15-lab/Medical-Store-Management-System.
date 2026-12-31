import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class InvoiceService {

  calculateGST(total: number) {
    const gstRate = 0.05;
    const gst = total * gstRate;

    return {
      cgst: gst / 2,
      sgst: gst / 2,
      totalGst: gst,
      grandTotal: total + gst
    };
  }
}
