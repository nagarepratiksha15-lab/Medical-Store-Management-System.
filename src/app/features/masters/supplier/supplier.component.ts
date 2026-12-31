
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Supplier {
  id: number;
  name: string;
  contact: string;
  email: string;
  address: string;
}

@Component({
  selector: 'app-supplier',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './supplier.component.html',
  styleUrl: './supplier.component.css'
})
export class SupplierComponent {
  suppliers: Supplier[] = [];
  supplierName = '';
  contact = '';
  email = '';
  address = '';
  editingId: number | null = null;

  constructor() {
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    const data = localStorage.getItem('medicalStoreSuppliers');
    this.suppliers = data ? JSON.parse(data) : [];
  }

  saveToStorage(): void {
    localStorage.setItem(
      'medicalStoreSuppliers',
      JSON.stringify(this.suppliers)
    );
  }

  saveSupplier(): void {
    const name = this.supplierName.trim();

    if (!name) {
      alert('Please enter supplier name.');
      return;
    }

    if (this.editingId !== null) {
      const supplier = this.suppliers.find(
        item => item.id === this.editingId
      );

      if (supplier) {
        supplier.name = name;
        supplier.contact = this.contact.trim();
        supplier.email = this.email.trim();
        supplier.address = this.address.trim();
      }
    } else {
      this.suppliers.push({
        id: Date.now(),
        name,
        contact: this.contact.trim(),
        email: this.email.trim(),
        address: this.address.trim()
      });
    }

    this.saveToStorage();
    this.resetForm();
  }

  editSupplier(supplier: Supplier): void {
    this.editingId = supplier.id;
    this.supplierName = supplier.name;
    this.contact = supplier.contact;
    this.email = supplier.email;
    this.address = supplier.address;
  }

  deleteSupplier(id: number): void {
    if (confirm('Are you sure you want to delete this supplier?')) {
      this.suppliers = this.suppliers.filter(
        item => item.id !== id
      );

      this.saveToStorage();
      this.resetForm();
    }
  }

  resetForm(): void {
    this.supplierName = '';
    this.contact = '';
    this.email = '';
    this.address = '';
    this.editingId = null;
  }
}

