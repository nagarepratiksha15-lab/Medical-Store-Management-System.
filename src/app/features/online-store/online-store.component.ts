
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { MedicineInterface } from '../../core/db/db';
import { MedicineService } from '../../core/services/medicine.service';

interface OnlineMedicine {
  id: number;
  name: string;
  brand: string;
  category: string;
  stock: number;
  sellingPrice: number;
  expiry: string;
  prescriptionRequired: boolean;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  stock: number;
  prescriptionRequired: boolean;
}

interface SavedOrder {
  orderId: string;
  customerName: string;
  mobile: string;
  address: string;
  items: CartItem[];
  total: number;
  prescriptionAcknowledged: boolean;
  status: string;
  orderDate: string;
}

@Component({
  selector: 'app-online-store',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './online-store.component.html',
  styleUrls: ['./online-store.component.css']
})
export class OnlineComponent implements OnInit {
  error = '';
  message = '';
  loading = false;

  searchText = '';

  customerName = '';
  mobile = '';
  address = '';
  prescriptionAcknowledged = false;

  cart: CartItem[] = [];
  availableMedicines: OnlineMedicine[] = [];

  constructor(private medicineService: MedicineService) {}

  async ngOnInit(): Promise<void> {
    this.loadCart();
    await this.loadAvailableMedicines();
  }

  async loadAvailableMedicines(): Promise<void> {
    this.loading = true;
    this.error = '';

    try {
      const medicines: MedicineInterface[] =
        await this.medicineService.getAll();

      this.availableMedicines = medicines
        .filter(medicine => {
          const expiryDate = new Date(medicine.expiry);
          expiryDate.setHours(0, 0, 0, 0);

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          return (
            medicine.stock > 0 &&
            !Number.isNaN(expiryDate.getTime()) &&
            expiryDate >= today
          );
        })
        .map(medicine => ({
          id: medicine.id!,
          name: medicine.name,
          brand: medicine.brand,
          category: medicine.category,
          stock: medicine.stock,
          sellingPrice: medicine.sellingPrice,
          expiry: medicine.expiry,
          prescriptionRequired:
            String(medicine.schedule || '').toUpperCase() !== 'OTC'
        }));

      // Refresh cart with the latest inventory.
      this.cart = this.cart
        .map(item => {
          const medicine = this.availableMedicines.find(
            med => med.id === item.id
          );

          if (!medicine) {
            return null;
          }

          return {
            ...item,
            name: medicine.name,
            price: medicine.sellingPrice,
            stock: medicine.stock,
            quantity: Math.min(item.quantity, medicine.stock),
            prescriptionRequired: medicine.prescriptionRequired
          };
        })
        .filter((item): item is CartItem => item !== null);

      this.saveCart();
    } catch (e) {
      console.error('Unable to load inventory medicines:', e);
      this.error = 'Unable to load medicines from inventory.';
    } finally {
      this.loading = false;
    }
  }

  get filteredMedicines(): OnlineMedicine[] {
    const search = this.searchText.trim().toLowerCase();

    if (!search) {
      return this.availableMedicines;
    }

    return this.availableMedicines.filter(medicine =>
      medicine.name.toLowerCase().includes(search) ||
      medicine.brand.toLowerCase().includes(search) ||
      medicine.category.toLowerCase().includes(search)
    );
  }

  get total(): number {
    return this.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  get needsPrescription(): boolean {
    return this.cart.some(item => item.prescriptionRequired);
  }

  requiresPrescription(medicine: OnlineMedicine): boolean {
    return medicine.prescriptionRequired;
  }

  addToCart(medicine: OnlineMedicine): void {
    this.error = '';
    this.message = '';

    if (medicine.stock <= 0) {
      this.error = 'This medicine is out of stock.';
      return;
    }

    const existingItem = this.cart.find(
      item => item.id === medicine.id
    );

    if (existingItem) {
      if (existingItem.quantity >= medicine.stock) {
        this.error = 'Available stock limit reached.';
        return;
      }

      existingItem.quantity++;
    } else {
      this.cart.push({
        id: medicine.id,
        name: medicine.name,
        price: medicine.sellingPrice,
        quantity: 1,
        stock: medicine.stock,
        prescriptionRequired: medicine.prescriptionRequired
      });
    }

    this.saveCart();
    this.message = `${medicine.name} added to cart.`;
  }

  changeQuantity(item: CartItem, change: number): void {
    this.error = '';
    this.message = '';

    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      this.removeFromCart(item);
      return;
    }

    if (newQuantity > item.stock) {
      this.error = 'Available stock limit reached.';
      return;
    }

    item.quantity = newQuantity;
    this.saveCart();
  }

  removeFromCart(item: CartItem): void {
    this.cart = this.cart.filter(
      cartItem => cartItem.id !== item.id
    );

    this.saveCart();
    this.error = '';
    this.message = `${item.name} removed from cart.`;
  }

  async placeOrder(): Promise<void> {
    this.error = '';
    this.message = '';

    if (this.loading) {
      return;
    }

    if (this.cart.length === 0) {
      this.error = 'Please add medicines to your cart.';
      return;
    }

    if (!this.customerName.trim()) {
      this.error = 'Please enter your full name.';
      return;
    }

    if (!/^[6-9]\d{9}$/.test(this.mobile.trim())) {
      this.error = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    if (!this.address.trim()) {
      this.error = 'Please enter your delivery address.';
      return;
    }

    if (this.needsPrescription && !this.prescriptionAcknowledged) {
      this.error =
        'Please acknowledge the prescription verification requirement.';
      return;
    }

    this.loading = true;

    try {
      const latestMedicines: MedicineInterface[] =
        await this.medicineService.getAll();

      // Step 1: Validate every medicine before updating stock.
      for (const item of this.cart) {
        const current = latestMedicines.find(
          med => med.id === item.id
        );

        if (!current) {
          throw new Error(`${item.name} not found in inventory.`);
        }

        const expiryDate = new Date(current.expiry);
        expiryDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
          Number.isNaN(expiryDate.getTime()) ||
          expiryDate < today
        ) {
          throw new Error(`${item.name} is expired or has an invalid expiry date.`);
        }

        if (current.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${item.name}. Available stock: ${current.stock}`
          );
        }
      }

      const orders: SavedOrder[] = this.loadOrders();

      const order: SavedOrder = {
        orderId: 'ORD-' + Date.now(),
        customerName: this.customerName.trim(),
        mobile: this.mobile.trim(),
        address: this.address.trim(),
        items: this.cart.map(item => ({ ...item })),
        total: this.total,
        prescriptionAcknowledged: this.prescriptionAcknowledged,
        status: 'Pending',
        orderDate: new Date().toISOString()
      };

      // Step 2: Decrease stock in Medicine Management.
      const updatedMedicines: MedicineInterface[] = [];

      try {
        for (const item of this.cart) {
          const current = latestMedicines.find(
            med => med.id === item.id
          )!;

          const updatedMedicine: MedicineInterface = {
            ...current,
            stock: current.stock - item.quantity
          };

          await this.medicineService.update(
            current.id!,
            updatedMedicine
          );

          updatedMedicines.push(current);
        }

        // Step 3: Save the order after stock updates.
        orders.push(order);

        localStorage.setItem(
          'medicalStoreOnlineOrders',
          JSON.stringify(orders)
        );
      } catch (orderError) {
        // Attempt to restore stock if a later operation fails.
        for (const previous of [...updatedMedicines].reverse()) {
          try {
            await this.medicineService.update(
              previous.id!,
              previous
            );
          } catch (rollbackError) {
            console.error('Stock rollback failed:', rollbackError);
          }
        }

        throw orderError;
      }

      this.cart = [];
      this.customerName = '';
      this.mobile = '';
      this.address = '';
      this.prescriptionAcknowledged = false;

      this.saveCart();
      await this.loadAvailableMedicines();

      this.message =
        `Order placed successfully! Order ID: ${order.orderId}. Stock updated.`;

    } catch (e) {
      console.error('Order placement failed:', e);

      this.error = e instanceof Error
        ? e.message
        : 'Unable to place order. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  private saveCart(): void {
    try {
      localStorage.setItem(
        'medicalStoreOnlineCart',
        JSON.stringify(this.cart)
      );
    } catch {
      this.error = 'Unable to save cart data.';
    }
  }

  private loadCart(): void {
    try {
      const savedCart = localStorage.getItem(
        'medicalStoreOnlineCart'
      );

      if (savedCart) {
        this.cart = JSON.parse(savedCart) as CartItem[];
      }
    } catch {
      this.cart = [];
    }
  }

  private loadOrders(): SavedOrder[] {
    try {
      const savedOrders = localStorage.getItem(
        'medicalStoreOnlineOrders'
      );

      return savedOrders
        ? JSON.parse(savedOrders) as SavedOrder[]
        : [];
    } catch {
      return [];
    }
  }
}
