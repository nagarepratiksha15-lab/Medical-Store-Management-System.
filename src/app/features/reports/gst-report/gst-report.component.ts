import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { db, SaleInterface } from '../../../core/db/db';

@Component({
  selector: 'app-gst-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gst-report.component.html',
  styleUrl: './gst-report.component.scss',
})
export class GstReportComponent {
  fromDate = '';
  toDate = '';

  allSales: SaleInterface[] = [];
  filtered: SaleInterface[] = [];

  totalGst = 0;
  totalRevenue = 0;
  totalBills = 0;

  currentPage = 1;
  pageSize = 10;

  async ngOnInit() {
    this.allSales = await db.sales.toArray();
    this.applyFilter();
  }

  applyFilter() {
    let data = [...this.allSales];

    if (this.fromDate) {
      const f = new Date(this.fromDate);
      data = data.filter((s) => new Date(s.date) >= f);
    }

    if (this.toDate) {
      const t = new Date(this.toDate);
      t.setHours(23, 59, 59, 999);
      data = data.filter((s) => new Date(s.date) <= t);
    }

    this.filtered = data;
    this.calculateSummary();
    this.currentPage = 1;
  }

  calculateSummary() {
    this.totalBills = this.filtered.length;

    this.totalGst = this.filtered.reduce((sum, s) => sum + s.gstTotal, 0);

    this.totalRevenue = this.filtered.reduce((sum, s) => sum + s.grandTotal, 0);

    this.totalGst = +this.totalGst.toFixed(2);
    this.totalRevenue = +this.totalRevenue.toFixed(2);
  }

  get pagedSales() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(p: number) {
    this.currentPage = p;
  }
}
