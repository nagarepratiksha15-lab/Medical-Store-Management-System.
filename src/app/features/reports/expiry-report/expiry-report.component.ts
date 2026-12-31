import { Component } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CommonModule } from '@angular/common';
import { MedicineInterface } from '../../../core/db/db';
import { MedicineService } from '../../../core/services/medicine.service';

@Component({
  selector: 'app-expiry-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expiry-report.component.html',
  styleUrl: './expiry-report.component.scss',
})
export class ExpiryReportComponent {
  all: MedicineInterface[] = [];
  filtered: MedicineInterface[] = [];

  filter: 'ALL' | 'EXPIRED' | '7' | '15' | '30' = 'ALL';

  expiredCount = 0;
  nearCount = 0;

  constructor(private medicineService: MedicineService) {}

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.all = await this.medicineService.getAll();
    this.applyFilter();
  }

  applyFilter() {
    const today = new Date();
    let data = [...this.all];

    if (this.filter === 'EXPIRED') {
      data = data.filter((m) => new Date(m.expiry) < today);
    }

    if (['7', '15', '30'].includes(this.filter)) {
      const days = +this.filter;
      const limit = new Date();
      limit.setDate(today.getDate() + days);

      data = data.filter((m) => {
        const exp = new Date(m.expiry);
        return exp >= today && exp <= limit;
      });
    }

    this.filtered = data;
    this.calculateSummary();
  }

  calculateSummary() {
    const today = new Date();

    this.expiredCount = this.all.filter(
      (m) => new Date(m.expiry) < today
    ).length;

    const limit = new Date();
    limit.setDate(today.getDate() + 30);

    this.nearCount = this.all.filter((m) => {
      const exp = new Date(m.expiry);
      return exp >= today && exp <= limit;
    }).length;
  }

  daysLeft(m: MedicineInterface) {
    const today = new Date();
    const exp = new Date(m.expiry);
    const diff = exp.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  getExportList() {
    return this.filtered.map((m, i) => ({
      No: i + 1,
      Name: m.name,
      Batch: m.batchNo,
      Stock: m.stock,
      Expiry: new Date(m.expiry).toLocaleDateString(),
      DaysLeft: this.daysLeft(m),
    }));
  }

  exportExcel() {
    const data = this.getExportList();

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Expiry Report');

    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    saveAs(
      new Blob([buffer]),
      `expiry-report-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  exportPdf() {
    const doc = new jsPDF('p', 'mm', 'a4');

    doc.setFontSize(14);
    doc.text('Expiry Report', 14, 15);

    const rows = this.getExportList().map((r) => [
      r.No,
      r.Name,
      r.Batch,
      r.Stock,
      r.Expiry,
      r.DaysLeft,
    ]);

    autoTable(doc, {
      startY: 20,
      head: [['#', 'Medicine', 'Batch', 'Stock', 'Expiry', 'Days Left']],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [185, 28, 28] },
    });

    doc.save(`expiry-report-${new Date().toISOString().slice(0, 10)}.pdf`);
  }
}
