import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../core/services/report.service';
import { RouterModule } from "@angular/router";

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent {
  fromDate = '';
  toDate = '';

  salesResult: any = null;
  lowStock: any[] = [];
  zeroStock: any[] = [];

  loading = false;
  error = '';

  constructor(private reportService: ReportService) {}

  async loadSalesReport() {
    if (!this.fromDate || !this.toDate) {
      this.error = 'Select from & to dates';
      return;
    }

    this.loading = true;
    this.error = '';

    this.salesResult = await this.reportService.getSalesBetween(
      this.fromDate,
      this.toDate
    );

    this.lowStock = await this.reportService.getLowStock();
    this.zeroStock = await this.reportService.getZeroStock();

    this.loading = false;
  }
}
