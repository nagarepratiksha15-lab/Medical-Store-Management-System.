import { Component } from '@angular/core';
import { SaleInterface } from '../../core/db/db';
import { BillingService } from '../../core/services/billing.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-billing-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './billing-history.component.html',
  styleUrl: './billing-history.component.scss',
})
export class BillingHistoryComponent {
  currentPage = 1;
  pageSize = 10;
  pageSizes = [10, 20, 50];

  bills: SaleInterface[] = [];
  filtered: SaleInterface[] = [];

  searchBillNo = '';
  fromDate = '';
  toDate = '';
  paymentMode = '';

  loading = false;

  constructor(private billingService: BillingService, private router: Router) {}

  async ngOnInit() {
    await this.loadAll();
  }

  async loadAll() {
    this.loading = true;
    this.bills = await this.billingService.getAllBills();
    this.filtered = [...this.bills];
    this.currentPage = 1;
    this.loading = false;
  }

  async search() {
    this.loading = true;

    this.filtered = await this.billingService.searchBills({
      billNo: this.searchBillNo || undefined,
      fromDate: this.fromDate || undefined,
      toDate: this.toDate || undefined,
      paymentMode: this.paymentMode || undefined,
    });
    this.currentPage = 1;
    this.loading = false;
  }

  clearFilters() {
    this.searchBillNo = '';
    this.fromDate = '';
    this.toDate = '';
    this.paymentMode = '';
    this.loadAll();
  }

  async reprint(bill: SaleInterface) {
    const fullBill = await this.billingService.getBillByNo(bill.billNo);
    if (!fullBill) return;

    this.billingService.setTempBill(fullBill);

    this.router.navigateByUrl('/app/billing');
  }

  get pagedBills() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }
  onPageChange(page: number) {
    this.currentPage = page;
  }
  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 1; 
  }
}
