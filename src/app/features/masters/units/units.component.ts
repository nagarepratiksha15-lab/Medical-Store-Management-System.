
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Unit {
  id: number;
  name: string;
  shortName: string;
}

@Component({
  selector: 'app-unit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './units.component.html',
  styleUrl: './units.component.css'
})
export class UnitComponent {
  units: Unit[] = [];
  unitName = '';
  shortName = '';
  editingId: number | null = null;

  constructor() {
    this.loadUnits();
  }

  loadUnits(): void {
    const data = localStorage.getItem('medicalStoreUnits');
    this.units = data ? JSON.parse(data) : [];
  }

  saveToStorage(): void {
    localStorage.setItem(
      'medicalStoreUnits',
      JSON.stringify(this.units)
    );
  }

  saveUnit(): void {
    const name = this.unitName.trim();
    const short = this.shortName.trim();

    if (!name || !short) {
      alert('Please enter unit name and short name.');
      return;
    }

    if (this.editingId !== null) {
      const unit = this.units.find(
        item => item.id === this.editingId
      );

      if (unit) {
        unit.name = name;
        unit.shortName = short;
      }
    } else {
      this.units.push({
        id: Date.now(),
        name,
        shortName: short
      });
    }

    this.saveToStorage();
    this.resetForm();
  }

  editUnit(unit: Unit): void {
    this.editingId = unit.id;
    this.unitName = unit.name;
    this.shortName = unit.shortName;
  }

  deleteUnit(id: number): void {
    if (confirm('Are you sure you want to delete this unit?')) {
      this.units = this.units.filter(
        item => item.id !== id
      );

      this.saveToStorage();

      if (this.editingId === id) {
        this.resetForm();
      }
    }
  }

  resetForm(): void {
    this.unitName = '';
    this.shortName = '';
    this.editingId = null;
  }
}
