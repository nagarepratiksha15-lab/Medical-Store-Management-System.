
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MedicineInterface } from '../../core/db/db';
import { MedicineService } from '../../core/services/medicine.service';

interface ReorderRecommendation {
  medicine: MedicineInterface;
  currentStock: number;
  reorderLevel: number;
  targetStock: number;
  recommendedQuantity: number;
  estimatedCost: number;
}

@Component({
  selector: 'app-smart-reorder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './smart-reorder.component.html',
  styleUrl: './smart-reorder.component.css'
})
export class SmartReorderComponent implements OnInit {
  recommendations: ReorderRecommendation[] = [];
  searchText = '';
  loading = true;
  errorMessage = '';

  constructor(private medicineService: MedicineService) {}

  async ngOnInit(): Promise<void> {
    await this.loadRecommendations();
  }

  async loadRecommendations(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      const medicines = await this.medicineService.getAll();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      this.recommendations = medicines
        .filter(medicine => {
          const expiryDate = new Date(medicine.expiry);
          expiryDate.setHours(0, 0, 0, 0);

          // Do not recommend expired medicines for reorder.
          return (
            medicine.stock <= medicine.reorderLevel &&
            expiryDate >= today
          );
        })
        .map(medicine => {
          const currentStock = Number(medicine.stock) || 0;
          const reorderLevel = Number(medicine.reorderLevel) || 0;
          const minStockLevel = Number(medicine.minStockLevel) || 0;

          // Rule-based target: at least 10 units or twice the stock thresholds.
          const targetStock = Math.max(
            10,
            reorderLevel * 2,
            minStockLevel * 2
          );

          const recommendedQuantity = Math.max(
            0,
            Math.ceil(targetStock - currentStock)
          );

          const purchasePrice = Number(medicine.purchasePrice) || 0;

          return {
            medicine,
            currentStock,
            reorderLevel,
            targetStock,
            recommendedQuantity,
            estimatedCost: recommendedQuantity * purchasePrice
          };
        })
        .filter(item => item.recommendedQuantity > 0)
        .sort((a, b) => a.currentStock - b.currentStock);
    } catch (error) {
      console.error('Failed to load reorder recommendations:', error);
      this.errorMessage =
        'Unable to load medicines. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  get filteredRecommendations(): ReorderRecommendation[] {
    const keyword = this.searchText.trim().toLowerCase();

    if (!keyword) {
      return this.recommendations;
    }

    return this.recommendations.filter(item =>
      item.medicine.name.toLowerCase().includes(keyword) ||
      (item.medicine.brand || '').toLowerCase().includes(keyword) ||
      (item.medicine.batchNo || '').toLowerCase().includes(keyword)
    );
  }

  get totalRecommendedMedicines(): number {
    return this.recommendations.length;
  }

  get totalRecommendedUnits(): number {
    return this.recommendations.reduce(
      (total, item) => total + item.recommendedQuantity,
      0
    );
  }

  get totalEstimatedCost(): number {
    return this.recommendations.reduce(
      (total, item) => total + item.estimatedCost,
      0
    );
  }

  trackByMedicine(
    index: number,
    item: ReorderRecommendation
  ): number | string {
    return item.medicine.id ?? item.medicine.batchNo ?? index;
  }
}
