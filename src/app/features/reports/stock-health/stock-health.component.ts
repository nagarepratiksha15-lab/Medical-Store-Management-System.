import { Component } from '@angular/core';
import { MedicineInterface } from '../../../core/db/db';
import { MedicineService } from '../../../core/services/medicine.service';
import { CommonModule } from '@angular/common';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-stock-health',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-health.component.html',
  styleUrl: './stock-health.component.scss',
})
export class StockHealthComponent {
  all: MedicineInterface[] = [];

  expired: MedicineInterface[] = [];
  nearExpiry: MedicineInterface[] = [];
  lowStock: MedicineInterface[] = [];
  reorder: MedicineInterface[] = [];
  healthy: MedicineInterface[] = [];

  view: 'ALL' | 'EXPIRED' | 'NEAR' | 'LOW' | 'REORDER' = 'ALL';

  constructor(private medicineService: MedicineService) {}

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.all = await this.medicineService.getAll();

    this.expired = this.all.filter((m) => this.isExpired(m));
    this.nearExpiry = this.all.filter(
      (m) => !this.isExpired(m) && this.isNearExpiry(m)
    );
    this.lowStock = this.all.filter((m) => m.stock <= m.minStockLevel);
    this.reorder = this.all.filter((m) => m.stock <= m.reorderLevel);

    this.healthy = this.all.filter(
      (m) =>
        !this.isExpired(m) && !this.isNearExpiry(m) && m.stock > m.reorderLevel
    );
  }

  isExpired(m: MedicineInterface) {
    return new Date(m.expiry) < new Date();
  }

  isNearExpiry(m: MedicineInterface, days = 30) {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + days);
    const exp = new Date(m.expiry);
    return exp > today && exp <= limit;
  }

  get list(): MedicineInterface[] {
    switch (this.view) {
      case 'EXPIRED':
        return this.expired;
      case 'NEAR':
        return this.nearExpiry;
      case 'LOW':
        return this.lowStock;
      case 'REORDER':
        return this.reorder;
      default:
        return this.all;
    }
  }

  getExportList() {
    return this.list.map((m, i) => ({
      No: i + 1,
      Name: m.name,
      Batch: m.batchNo,
      Stock: m.stock,
      Expiry: new Date(m.expiry).toLocaleDateString(),
      Status: this.getStatus(m),
    }));
  }

  getStatus(m: any) {
    if (this.isExpired(m)) return 'Expired';
    if (this.isNearExpiry(m)) return 'Near Expiry';
    if (m.stock <= m.reorderLevel) return 'Reorder';
    return 'OK';
  }
  exportExcel() {
    const data = this.getExportList();

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Stock Health');

    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    saveAs(
      new Blob([buffer]),
      `stock-health-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }
  exportPdf() {
    const doc = new jsPDF('p', 'mm', 'a4');

    doc.setFontSize(14);
    doc.text('Stock Health Report', 14, 15);

    const rows = this.getExportList().map((r) => [
      r.No,
      r.Name,
      r.Batch,
      r.Stock,
      r.Expiry,
      r.Status,
    ]);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Medicine', 'Batch', 'Stock', 'Expiry', 'Status']],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [21, 53, 88] },
    });

    doc.save(`stock-health-${new Date().toISOString().slice(0, 10)}.pdf`);
  }
}
