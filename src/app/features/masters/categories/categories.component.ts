import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Category {
  id: number;
  name: string;
  description: string;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent {
  categories: Category[] = [];
  categoryName = '';
  categoryDescription = '';
  editingId: number | null = null;

  constructor() {
    this.loadCategories();
  }

  loadCategories(): void {
    const data = localStorage.getItem('medicalStoreCategories');
    this.categories = data ? JSON.parse(data) : [];
  }

  saveToStorage(): void {
    localStorage.setItem(
      'medicalStoreCategories',
      JSON.stringify(this.categories)
    );
  }

  saveCategory(): void {
    const name = this.categoryName.trim();

    if (!name) {
      alert('Please enter category name.');
      return;
    }

    if (this.editingId !== null) {
      const category = this.categories.find(
        item => item.id === this.editingId
      );

      if (category) {
        category.name = name;
        category.description = this.categoryDescription.trim();
      }
    } else {
      this.categories.push({
        id: Date.now(),
        name,
        description: this.categoryDescription.trim()
      });
    }

    this.saveToStorage();
    this.resetForm();
  }

  editCategory(category: Category): void {
    this.editingId = category.id;
    this.categoryName = category.name;
    this.categoryDescription = category.description;
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categories = this.categories.filter(
        category => category.id !== id
      );

      this.saveToStorage();
      this.resetForm();
    }
  }

  resetForm(): void {
    this.categoryName = '';
    this.categoryDescription = '';
    this.editingId = null;
  }
}
