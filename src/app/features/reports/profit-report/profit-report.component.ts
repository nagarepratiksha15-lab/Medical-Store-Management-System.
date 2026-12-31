import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { db, SaleInterface } from '../../../core/db/db';

@Component({
  selector: 'app-profit-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profit-report.component.html',
  styleUrl: './profit-report.component.scss',
})
export class ProfitReportComponent {
  fromDate = '';
  toDate = '';

  allSales: SaleInterface[] = [];
  filtered: SaleInterface[] = [];

  totalRevenue = 0;
  totalCost = 0;
  totalProfit = 0;
  totalGst = 0;
  netProfit = 0;

  currentPage = 1;
  pageSize = 10;

  async ngOnInit() {
    this.allSales = await db.sales.toArray();
    this.applyFilter();
  }

  async applyFilter() {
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
    await this.calculateProfit();
    this.currentPage = 1;
  }

  async calculateProfit() {
    this.totalRevenue = 0;
    this.totalCost = 0;
    this.totalProfit = 0;
    this.totalGst = 0;

    for (const sale of this.filtered) {
      this.totalRevenue += sale.grandTotal;
      this.totalGst += sale.gstTotal;

      for (const item of sale.items) {
        const med = await db.medicines.get(item.medicineId);
        if (med) {
          this.totalCost += med.purchasePrice * item.qty;
        }
      }
    }

    this.totalProfit = +(this.totalRevenue - this.totalCost).toFixed(2);
    this.netProfit = +(this.totalProfit - this.totalGst).toFixed(2);
  }

  get pagedSales() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(p: number) {
    this.currentPage = p;
  }
}
