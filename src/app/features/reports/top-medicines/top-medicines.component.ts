import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { db } from '../../../core/db/db';

interface TopMedicineRow {
  medicineId: number;
  name: string;
  batchNo: string;
  totalQty: number;
  totalRevenue: number;
  billsCount: number;
}

@Component({
  selector: 'app-top-medicines',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './top-medicines.component.html',
  styleUrl: './top-medicines.component.scss',
})
export class TopMedicinesComponent {
  topList: TopMedicineRow[] = [];
  filtered: TopMedicineRow[] = [];

  currentPage = 1;
  pageSize = 10;

  limit = 10;
  sortBy: 'qty' | 'revenue' = 'qty';

  async ngOnInit() {
    await this.loadReport();
  }

  async loadReport() {
    const sales = await db.sales.toArray();

    const map = new Map<number, TopMedicineRow>();

    sales.forEach((s) => {
      s.items.forEach((it) => {
        if (!map.has(it.medicineId)) {
          map.set(it.medicineId, {
            medicineId: it.medicineId,
            name: it.name,
            batchNo: it.batchNo,
            totalQty: 0,
            totalRevenue: 0,
            billsCount: 0,
          });
        }

        const row = map.get(it.medicineId)!;
        row.totalQty += it.qty;
        row.totalRevenue += it.total;
        row.billsCount += 1;
      });
    });

    this.topList = Array.from(map.values());
    this.applyFilter();
  }

  applyFilter() {
    let data = [...this.topList];

    if (this.sortBy === 'qty') {
      data.sort((a, b) => b.totalQty - a.totalQty);
    } else {
      data.sort((a, b) => b.totalRevenue - a.totalRevenue);
    }

    this.filtered = data.slice(0, this.limit);

    this.currentPage = 1;
  }

  get pagedMedicines() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }
}
