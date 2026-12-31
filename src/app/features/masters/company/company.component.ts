
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Company {
  id: number;
  name: string;
  contact: string;
  address: string;
}

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company.component.html',
  styleUrl: './company.component.css'
})
export class CompanyComponent {
  companies: Company[] = [];
  companyName = '';
  contact = '';
  address = '';
  editingId: number | null = null;

  constructor() {
    this.loadCompanies();
  }

  loadCompanies(): void {
    const data = localStorage.getItem('medicalStoreCompanies');
    this.companies = data ? JSON.parse(data) : [];
  }

  saveToStorage(): void {
    localStorage.setItem(
      'medicalStoreCompanies',
      JSON.stringify(this.companies)
    );
  }

  saveCompany(): void {
    const name = this.companyName.trim();

    if (!name) {
      alert('Please enter company name.');
      return;
    }

    if (this.editingId !== null) {
      const company = this.companies.find(
        item => item.id === this.editingId
      );

      if (company) {
        company.name = name;
        company.contact = this.contact.trim();
        company.address = this.address.trim();
      }
    } else {
      this.companies.push({
        id: Date.now(),
        name,
        contact: this.contact.trim(),
        address: this.address.trim()
      });
    }

    this.saveToStorage();
    this.resetForm();
  }

  editCompany(company: Company): void {
    this.editingId = company.id;
    this.companyName = company.name;
    this.contact = company.contact;
    this.address = company.address;
  }

  deleteCompany(id: number): void {
    if (confirm('Are you sure you want to delete this company?')) {
      this.companies = this.companies.filter(
        item => item.id !== id
      );
      this.saveToStorage();
    }
  }

  resetForm(): void {
    this.companyName = '';
    this.contact = '';
    this.address = '';
    this.editingId = null;
  }
}
