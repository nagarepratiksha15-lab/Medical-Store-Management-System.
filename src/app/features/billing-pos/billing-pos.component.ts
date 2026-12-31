import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DraftSale, MedicineInterface, SaleInterface } from '../../core/db/db';
import { MedicineService } from '../../core/services/medicine.service';
import { BillingService } from '../../core/services/billing.service';
import { BillNumberService } from '../../core/services/bill-number.service';
import { Router } from '@angular/router';
import { InvoicePrintComponent } from '../billing/invoice-print/invoice-print.component';
import * as QRCode from 'qrcode';

interface CartItem {
  medicineId: number;
  name: string;
  batchNo: string;
  price: number;
  gstPercent: number;
  qty: number;
  grandTotal: number;
}

@Component({
  selector: 'app-billing-pos',
  standalone: true,
  imports: [CommonModule, FormsModule, InvoicePrintComponent],
  templateUrl: './billing-pos.component.html',
  styleUrl: './billing-pos.component.scss',
})
export class BillingPosComponent {
  medicines: MedicineInterface[] = [];
  searchText = '';
  filtered: MedicineInterface[] = [];

  cart: CartItem[] = [];

  subtotal = 0;
  gstTotal = 0;
  grandTotal = 0;

  paymentMode: 'CASH' | 'UPI' | 'CARD' = 'CASH';

  printedBill?: SaleInterface | null = null;
  showInvoice = false;

  upiQrDataUrl = '';
  showUpiBox = false;
  paymentConfirmed = false;

  constructor(
    private medicineService: MedicineService,
    private billingService: BillingService,
    private billNoService: BillNumberService,
    private router: Router
  ) {}

  async ngOnInit() {
    this.medicines = await this.medicineService.getAll();

    const temp = this.billingService.getTempBill();
    if (temp) {
      this.printedBill = temp;
      this.showInvoice = true;
      this.billingService.setTempBill(undefined as any);
    }
  }

  filterMedicines() {
    const k = this.searchText.toLowerCase();
    this.filtered = this.medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(k) || m.batchNo.toLowerCase().includes(k)
    );
  }

  addToCart(m: MedicineInterface) {
    const existing = this.cart.find((c) => c.medicineId === m.id);

    if (existing) {
      existing.qty++;
    } else {
      const item: CartItem = {
        medicineId: m.id!,
        name: m.name,
        batchNo: m.batchNo,
        price: m.sellingPrice,
        gstPercent: m.gstPercent,
        qty: 1,
        grandTotal: 0,
      };
      this.cart.push(item);
    }

    this.calculateTotals();

    this.searchText = '';
    this.filtered = [];
  }

  updateItem(item: CartItem) {
    if (item.qty < 1) item.qty = 1;
    this.calculateTotals();
  }

  removeItem(item: CartItem) {
    this.cart = this.cart.filter((c) => c !== item);
    this.calculateTotals();
  }

  calculateTotals() {
    this.subtotal = 0;
    this.gstTotal = 0;

    this.cart.forEach((i) => {
      const base = i.price * i.qty;
      const gst = base * (i.gstPercent / 100);

      i.grandTotal = +(base + gst).toFixed(2);

      this.subtotal += base;
      this.gstTotal += gst;
    });

    this.grandTotal = +(this.subtotal + this.gstTotal).toFixed(2);
  }

  clearBill() {
    if (!confirm('Clear current bill?')) return;
    this.clearCart();
  }

  clearCart() {
    this.cart = [];
    this.subtotal = 0;
    this.gstTotal = 0;
    this.grandTotal = 0;
  }

  openInvoice(bill: SaleInterface) {
    window.open(`/print-invoice/${bill.billNo}`);
  }

  async payAndSave() {
    if (!this.cart.length) {
      alert('Cart is empty');
      return;
    }

    const draft: DraftSale = {
      date: new Date().toISOString(),
      items: this.cart.map((i) => ({
        medicineId: i.medicineId,
        name: i.name,
        batchNo: i.batchNo,
        qty: i.qty,
        price: i.price,
        gstPercent: i.gstPercent,
        total: i.grandTotal,
      })),
      subtotal: this.subtotal,
      gstTotal: this.gstTotal,
      grandTotal: this.grandTotal,
      paymentMode: this.paymentMode,
    };

    try {
      const savedBill = await this.billingService.saveBill(draft);

      this.printedBill = savedBill;
      this.showInvoice = true;

      this.clearCart();
    } catch (err) {
      console.error(err);
      alert('Failed to save bill');
    }
  }

  async onPaymentModeChange() {
    if (this.paymentMode === 'UPI') {
      this.showUpiBox = true;

      const text = this.buildUpiQrText(this.grandTotal);
      this.upiQrDataUrl = await QRCode.toDataURL(text);
    } else {
      this.showUpiBox = false;
      this.upiQrDataUrl = '';
    }
  }
 
  // UPI Helper
  private buildUpiQrText(amount: number): string {
    const upiId = 'avinashraut278-1@okhdfcbank';
    const name = 'Matoshree Medical Store';

    return `upi://pay?pa=${upiId}&pn=${encodeURIComponent(
      name
    )}&am=${amount}&cu=INR`;
  }

  confirmUpiPayment() {
    this.paymentConfirmed = true;
  }
}
