import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  InventoryHistoryItem,
  InventoryHistoryService,
} from '../../../core/services/inventory-history.service';

@Component({
  selector: 'app-stock-movement',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-movement.component.html',
  styleUrl: './stock-movement.component.scss',
})
export class StockMovementComponent {
  fromDate = '';
  toDate = '';
  typeFilter: '' | 'INWARD' | 'ADJUSTMENT' | 'SALE' = '';

  allData: InventoryHistoryItem[] = [];
  filtered: InventoryHistoryItem[] = [];

  totalInward = 0;
  totalOutward = 0;
  netMovement = 0;

  currentPage = 1;
  pageSize = 10;

  constructor(private service: InventoryHistoryService) {}

  async ngOnInit() {
    this.allData = await this.service.getAll();
    this.applyFilter();
  }

  applyFilter() {
    let data = [...this.allData];

    if (this.typeFilter) {
      data = data.filter((x) => x.type === this.typeFilter);
    }

    if (this.fromDate) {
      const f = new Date(this.fromDate);
      data = data.filter((x) => new Date(x.date) >= f);
    }

    if (this.toDate) {
      const t = new Date(this.toDate);
      t.setHours(23, 59, 59, 999);
      data = data.filter((x) => new Date(x.date) <= t);
    }

    this.filtered = data;
    this.calculateSummary();
    this.currentPage = 1;
  }

  calculateSummary() {
    let inward = 0;
    let outward = 0;

    this.filtered.forEach((x) => {
      if (x.qty > 0) inward += x.qty;
      else outward += Math.abs(x.qty);
    });

    this.totalInward = inward;
    this.totalOutward = outward;
    this.netMovement = inward - outward;
  }

  resetFilter() {
    this.typeFilter = '';
    this.fromDate = '';
    this.toDate = '';
    this.applyFilter();
  }

  get pagedData() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }
}
