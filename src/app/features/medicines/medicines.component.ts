
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';

import { MedicineInterface } from '../../core/db/db';
import { MedicineService } from '../../core/services/medicine.service';
import { NotificationService } from '../../core/services/notification.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { StockInwardService } from '../../core/services/stock-inward.service';
import { StockAdjustmentService } from '../../core/services/stock-adjustment.service';

@Component({
  selector: 'app-medicines',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './medicines.component.html',
  styleUrl: './medicines.component.scss',
})
export class MedicinesComponent {
  currentPage = 1;
  pageSize = 10;

  medicines: MedicineInterface[] = [];
  filtered: MedicineInterface[] = [];

  // Masters dropdown data
  categories: { name: string }[] = [];
  companies: { name: string }[] = [];
  suppliers: { name: string }[] = [];
  units: { name: string }[] = [];

  form!: FormGroup;
  editingId: number | null = null;

  stockForm!: FormGroup;
  selectedMedicine!: MedicineInterface;

  adjustForm!: FormGroup;

  searchText = '';
  error = '';

  viewMode:
    | 'list'
    | 'form'
    | 'stock-inward'
    | 'stock-adjustment' = 'list';

  constructor(
    private fb: FormBuilder,
    private medicineService: MedicineService,
    private notificationService: NotificationService,
    private stockInwardService: StockInwardService,
    private stockAdjustmentService: StockAdjustmentService
  ) {}

  async ngOnInit() {
    this.loadMasterOptions();

    this.form = this.fb.group({
      name: ['', Validators.required],
      brand: ['', Validators.required],
      category: ['', Validators.required],
      unit: [''],

      batchNo: ['', Validators.required],
      manufacturer: ['', Validators.required],
      supplier: [''],

      mrp: ['', [Validators.required, Validators.min(1)]],
      sellingPrice: ['', [Validators.required, Validators.min(1)]],
      purchasePrice: ['', [Validators.required, Validators.min(1)]],
      gstPercent: ['', [Validators.required, Validators.min(0)]],

      stock: ['', [Validators.required, Validators.min(0)]],
      minStockLevel: ['', [Validators.required, Validators.min(0)]],
      reorderLevel: ['', [Validators.required, Validators.min(0)]],

      manufactureDate: ['', Validators.required],
      expiry: ['', Validators.required],

      barcode: [''],
      hsnCode: [''],
      schedule: ['OTC'],
      rackLocation: [''],
      notes: [''],
    });

    this.stockForm = this.fb.group({
      medicineId: ['', Validators.required],
      qty: ['', [Validators.required, Validators.min(1)]],
      purchasePrice: ['', [Validators.required, Validators.min(1)]],
      supplier: [''],
      invoiceNo: [''],
      notes: [''],
    });

    this.adjustForm = this.fb.group({
      medicineId: ['', Validators.required],
      qty: ['', [Validators.required, Validators.min(1)]],
      reason: ['Expired', Validators.required],
      notes: [''],
    });

    await this.loadMedicines();
  }

  // Load dropdown values from Masters localStorage
  loadMasterOptions(): void {
    try {
      this.categories = JSON.parse(
        localStorage.getItem('medicalStoreCategories') || '[]'
      );

      this.companies = JSON.parse(
        localStorage.getItem('medicalStoreCompanies') || '[]'
      );

      this.suppliers = JSON.parse(
        localStorage.getItem('medicalStoreSuppliers') || '[]'
      );

      this.units = JSON.parse(
        localStorage.getItem('medicalStoreUnits') || '[]'
      );

      console.log('Categories:', this.categories);
      console.log('Companies:', this.companies);
      console.log('Suppliers:', this.suppliers);
      console.log('Units:', this.units);
    } catch (error) {
      console.error('Error loading Masters data:', error);
      this.categories = [];
      this.companies = [];
      this.suppliers = [];
      this.units = [];
    }
  }

  mapExcelRowToMedicine(r: any) {
    const excelDateToJS = (value: any) => {
      if (!value) return '';

      if (typeof value === 'number') {
        return new Date(
          (value - 25569) * 86400 * 1000
        ).toISOString();
      }

      return new Date(value).toISOString();
    };

    return {
      name: String(r.Name || '').trim(),
      brand: String(r.Brand || '').trim(),
      category: String(r.Category || '').trim(),
      unit: String(r.Unit || '').trim(),

      batchNo: String(r.Batch || '').trim(),
      manufacturer: String(r.Manufacturer || '').trim(),
      supplier: String(r.Supplier || '').trim(),

      mrp: Number(r.MRP || 0),
      sellingPrice: Number(r.SellingPrice || 0),
      purchasePrice: Number(r.PurchasePrice || 0),
      gstPercent: Number(r.GST || 0),

      stock: Number(r.Stock || 0),
      minStockLevel: Number(r.MinStockLevel || 0),
      reorderLevel: Number(r.ReorderLevel || 0),

      manufactureDate: excelDateToJS(r.ManufactureDate),
      expiry: excelDateToJS(r.Expiry),

      barcode: String(r.Barcode || '').trim(),
      hsnCode: String(r.HSNCode || '').trim(),
      schedule: r.Schedule || 'OTC',
      rackLocation: String(r.Rack || '').trim(),
      notes: String(r.Notes || '').trim(),
    };
  }

  async loadMedicines() {
    this.medicines = await this.medicineService.getAll();
    this.filtered = [...this.medicines];
    this.currentPage = 1;

    this.notificationService.generateFromMedicines(this.medicines);

    const near = this.medicines.filter((m) => this.isNearExpiry(m));

    if (near.length) {
      this.notificationService.add({
        type: 'near-expiry',
        message: `${near.length} medicines are near expiry`,
      });
    }

    const reorder = this.medicines.filter((m) =>
      this.isReorderNeeded(m)
    );

    if (reorder.length) {
      this.notificationService.add({
        type: 'stock',
        message: `${reorder.length} medicines need reorder`,
      });
    }
  }

  openAddForm() {
    this.loadMasterOptions();
    this.viewMode = 'form';
    this.editingId = null;
    this.error = '';
    this.form.reset({ schedule: 'OTC' });
  }

  cancelForm() {
    this.viewMode = 'list';
    this.editingId = null;
    this.error = '';
  }

  edit(med: MedicineInterface) {
    this.loadMasterOptions();
    this.editingId = med.id!;
    this.form.patchValue(med);
    this.viewMode = 'form';
  }

  async save() {
    try {
      if (this.form.invalid) {
        this.form.markAllAsTouched();
        return;
      }

      const medicine: MedicineInterface = this.form.value;

      if (this.editingId) {
        await this.medicineService.update(
          this.editingId,
          medicine
        );
      } else {
        await this.medicineService.add(medicine);
      }

      await this.loadMedicines();
      this.viewMode = 'list';
    } catch (e: any) {
      this.error = e.message;
    }
  }

  async delete(id: number) {
    if (!confirm('Delete this medicine?')) return;

    await this.medicineService.delete(id);
    await this.loadMedicines();
  }

  async search() {
    if (!this.searchText) {
      this.filtered = [...this.medicines];
      this.currentPage = 1;
      return;
    }

    this.filtered = await this.medicineService.search(
      this.searchText
    );
    this.currentPage = 1;
  }

  isExpired(m: MedicineInterface) {
    return new Date(m.expiry) < new Date();
  }

  isLowStock(m: MedicineInterface) {
    return m.stock <= m.minStockLevel;
  }

  openStockInward() {
    this.loadMasterOptions();
    this.viewMode = 'stock-inward';

    if (!this.medicines.length) {
      this.loadMedicines();
    }

    this.stockForm.reset();
  }

  async saveStockInward() {
    try {
      if (this.stockForm.invalid) {
        alert('Please fill all required fields');
        return;
      }

      const medicineId = Number(this.stockForm.value.medicineId);

      if (!medicineId) {
        alert('Please select a medicine');
        return;
      }

      const med = await this.medicineService.getById(medicineId);

      if (!med) {
        throw new Error('Medicine not found');
      }

      await this.stockInwardService.add({
        medicineId: med.id!,
        medicineName: med.name,
        batchNo: med.batchNo,
        qty: this.stockForm.value.qty,
        purchasePrice: this.stockForm.value.purchasePrice,
        supplier: this.stockForm.value.supplier,
        invoiceNo: this.stockForm.value.invoiceNo,
        date: new Date().toISOString(),
        notes: this.stockForm.value.notes,
      });

      await this.loadMedicines();
      this.viewMode = 'list';
    } catch (e: any) {
      alert(e.message);
    }
  }

  isNearExpiry(m: MedicineInterface, days: number = 30) {
    const today = new Date();
    const limit = new Date();

    limit.setDate(today.getDate() + days);

    const exp = new Date(m.expiry);
    return exp > today && exp <= limit;
  }

  isReorderNeeded(m: MedicineInterface) {
    return m.stock <= m.reorderLevel;
  }

  openStockAdjustment() {
    this.viewMode = 'stock-adjustment';

    if (!this.medicines.length) {
      this.loadMedicines();
    }

    this.adjustForm.reset({ reason: 'Expired' });
  }

  async saveStockAdjustment() {
    try {
      if (this.adjustForm.invalid) {
        alert('Please fill all required fields');
        return;
      }

      const medicineId = Number(this.adjustForm.value.medicineId);

      if (!medicineId) {
        alert('Please select a medicine');
        return;
      }

      const med = await this.medicineService.getById(medicineId);

      if (!med) {
        throw new Error('Medicine not found');
      }

      await this.stockAdjustmentService.adjust({
        medicineId: med.id!,
        medicineName: med.name,
        batchNo: med.batchNo,
        qty: this.adjustForm.value.qty,
        reason: this.adjustForm.value.reason,
        date: new Date().toISOString(),
        notes: this.adjustForm.value.notes,
      });

      await this.loadMedicines();
      this.viewMode = 'list';
    } catch (e: any) {
      alert(e.message);
    }
  }

  async importFromExcel(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = async (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: any[] = XLSX.utils.sheet_to_json(sheet);

        if (!rows.length) {
          alert('Excel file is empty');
          return;
        }

        let success = 0;
        let failed = 0;

        for (const r of rows) {
          try {
            const medicine = this.mapExcelRowToMedicine(r);
            await this.medicineService.addOrUpdate(medicine);
            success++;
          } catch (err) {
            console.error('Row failed', r, err);
            failed++;
          }
        }

        await this.loadMedicines();

        alert(
          `Import completed.\nSuccess: ${success}\nFailed: ${failed}`
        );
      } catch (err) {
        console.error(err);
        alert('Invalid Excel file');
      }
    };

    reader.readAsArrayBuffer(file);
    event.target.value = '';
  }

  exportToExcel() {
    const data = this.filtered.map((m) => ({
      Name: m.name,
      Brand: m.brand,
      Category: m.category,
      Unit: (m as any).unit || '',

      Batch: m.batchNo,
      Manufacturer: m.manufacturer,
      Supplier: m.supplier || '',

      MRP: m.mrp,
      SellingPrice: m.sellingPrice,
      PurchasePrice: m.purchasePrice,
      GST: m.gstPercent,

      Stock: m.stock,
      MinStockLevel: m.minStockLevel,
      ReorderLevel: m.reorderLevel,

      ManufactureDate: m.manufactureDate,
      Expiry: m.expiry,

      Barcode: m.barcode || '',
      HSNCode: m.hsnCode || '',
      Schedule: m.schedule || 'OTC',

      Rack: m.rackLocation || '',
      Notes: m.notes || '',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, 'Medicines');

    const buffer = XLSX.write(wb, {
      bookType: 'xlsx',
      type: 'array',
    });

    saveAs(
      new Blob([buffer]),
      `medicines-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  }

  get pagedMedicines() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }
}
