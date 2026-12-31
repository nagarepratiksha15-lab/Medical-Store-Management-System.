import { Component } from '@angular/core';
import { db, SaleInterface } from '../../../core/db/db';
import { SalesService } from '../../../core/services/sales.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-sales-summary',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sales-summary.component.html',
  styleUrl: './sales-summary.component.scss',
})
export class SalesSummaryComponent {
  fromDate = '';
  toDate = '';
  period: '' | 'today' | 'week' | 'month' = '';

  allSales: SaleInterface[] = [];
  filtered: SaleInterface[] = [];

  totalSales = 0;
  totalBills = 0;
  avgBill = 0;

  currentPage = 1;
  pageSize = 10;

  constructor(private salesService: SalesService) {}

  async ngOnInit() {
    await this.loadSales();
  }

  async loadSales() {
    this.allSales = await db.sales.toArray();
    this.applyFilter();
  }

  applyFilter() {
    let data = [...this.allSales];
    const now = new Date();

    if (this.period) {
      let start: Date;

      if (this.period === 'today') {
        start = new Date();
        start.setHours(0, 0, 0, 0);
      } else if (this.period === 'week') {
        start = new Date();
        const day = start.getDay();
        const diff = start.getDate() - day;
        start = new Date(start.setDate(diff));
        start.setHours(0, 0, 0, 0);
      } else if (this.period === 'month') {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
      }

      data = data.filter((s) => new Date(s.date) >= start!);
    }

    if (this.fromDate) {
      const from = new Date(this.fromDate);
      data = data.filter((s) => new Date(s.date) >= from);
    }

    if (this.toDate) {
      const to = new Date(this.toDate);
      to.setHours(23, 59, 59, 999);
      data = data.filter((s) => new Date(s.date) <= to);
    }

    this.filtered = data;
    this.calculateSummary();
    this.currentPage = 1;
  }

  calculateSummary() {
    this.totalBills = this.filtered.length;

    this.totalSales = this.filtered.reduce((sum, s) => sum + s.grandTotal, 0);

    this.avgBill =
      this.totalBills > 0 ? +(this.totalSales / this.totalBills).toFixed(2) : 0;
  }

  get pagedSales() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(p: number) {
    this.currentPage = p;
  }

  exportExcel() {
    const data = this.filtered.map((s, i) => ({
      No: i + 1,
      Date: new Date(s.date).toLocaleString(),
      BillNo: s.billNo,
      Payment: s.paymentMode,
      Amount: s.grandTotal,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Summary');

    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(
      new Blob([buffer]),
      `sales-summary-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  exportPdf() {
    const doc = new jsPDF('p', 'mm', 'a4');

    doc.setFontSize(14);
    doc.text('Sales Summary Report', 14, 15);

    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

    const tableData = this.filtered.map((s, i) => [
      i + 1,
      new Date(s.date).toLocaleString(),
      s.billNo,
      s.paymentMode,
      `₹${s.grandTotal}`,
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['#', 'Date', 'Bill No', 'Payment', 'Amount']],
      body: tableData,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [21, 53, 88] },
    });

    doc.save(`sales-summary-${new Date().toISOString().slice(0, 10)}.pdf`);
  }
}
