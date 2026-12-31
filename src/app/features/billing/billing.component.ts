import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SalesService } from '../../core/services/sales.service';
import { db, MedicineInterface } from '../../core/db/db';
import { InvoiceService } from '../../core/services/invoice.service'; 
import { InvoicePrintComponent } from './invoice-print/invoice-print.component';
import { InvoiceNumberService } from '../../core/services/invoice-number.service';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './billing.component.html',
  styleUrl: './billing.component.scss',
})
export class BillingComponent {
  medicines: MedicineInterface[] = [];
  billItems: any[] = [];

  selectedMedicineId!: number;
  quantity = 1;

  totalAmount = 0;
  error = '';
  gst: any = {};
  subTotal = 0;

  constructor(
    private salesService: SalesService,
    private invoiceService: InvoiceService,
    private invoiceNumberService: InvoiceNumberService
  ) {}

  async ngOnInit() {
    this.medicines = await db.medicines.toArray();
  }

  addToBill() {
    const med = this.medicines.find((m) => m.id === +this.selectedMedicineId);
    if (!med) return;

    if (med.stock < this.quantity) {
      this.error = 'Insufficient stock';
      return;
    }

    const existing = this.billItems.find((i) => i.id === med.id);

    if (existing) {
      existing.qty += this.quantity;
      existing.subTotal = existing.qty * existing.price;
    } else {
      this.billItems.push({
        id: med.id,
        name: med.name,
        price: med.sellingPrice,
        qty: this.quantity,
        subTotal: med.sellingPrice * this.quantity,
      });
    }

    this.calculateTotal();
    this.quantity = 1;
    this.error = '';
  }

  removeItem(index: number) {
    this.billItems.splice(index, 1);
    this.calculateTotal();
  }

  calculateTotal() {
    this.totalAmount = this.billItems.reduce((sum, i) => sum + i.subTotal, 0);

    this.subTotal = this.billItems.reduce((sum, i) => sum + i.subTotal, 0);

    this.gst = this.invoiceService.calculateGST(this.subTotal);
    this.totalAmount = this.gst.grandTotal;
  }

  async generateInvoice() {
    try {
      const total = await this.salesService.createInvoice(this.billItems);
      alert(`Invoice generated. Total: ₹${total}`);

      this.billItems = [];
      this.totalAmount = 0;
    } catch (e: any) {
      alert(e.message);
    }
  }

  printInvoice() {
    const printContents = document.getElementById('invoice')!.innerHTML;
    const win = window.open('', '', 'height=700,width=500');
    win!.document.write(`
    <html>
      <head><title>GST Invoice</title></head>
      <body>${printContents}</body>
    </html>
  `);
    win!.document.close();
    win!.print();
  }

  async onBarcodeScan(code: string) {
    if (!code) return;

    const med = this.medicines.find((m) => m.id?.toString() === code);

    if (!med) {
      alert('Medicine not found for barcode: ' + code);
      return;
    }

    this.selectedMedicineId = med.id!;
    this.quantity = 1;
    this.addToBill();
  }

  onCameraScan(code: string) {
    this.onBarcodeScan(code);
  }
}
