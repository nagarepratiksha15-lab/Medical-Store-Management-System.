import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  InventoryHistoryItem,
  InventoryHistoryService,
} from '../../core/services/inventory-history.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inventory-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory-history.component.html',
  styleUrl: './inventory-history.component.scss',
})
export class InventoryHistoryComponent {
  currentPage = 1;
  pageSize = 10;

  history: InventoryHistoryItem[] = [];
  filtered: InventoryHistoryItem[] = [];

  filterText = '';
  filterType: '' | 'INWARD' | 'ADJUSTMENT' | 'SALE' = '';

  constructor(private service: InventoryHistoryService) {}

  async ngOnInit() {
    this.history = await this.service.getAll();
    this.filtered = [...this.history];
    this.currentPage = 1;
  }

  applyFilter() {
    let data = [...this.history];

    if (this.filterType) {
      data = data.filter((x) => x.type === this.filterType);
    }

    if (this.filterText) {
      const k = this.filterText.toLowerCase();
      data = data.filter(
        (x) =>
          x.medicineName.toLowerCase().includes(k) ||
          x.batchNo.toLowerCase().includes(k)
      );
    }

    this.filtered = data;
    this.currentPage = 1;
  }

  get pagedHistory() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }
}
