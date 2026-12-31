
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';

interface OnlineOrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface OnlineOrder {
  orderId: string;
  customerName: string;
  mobile: string;
  address: string;
  items: OnlineOrderItem[];
  total: number;
  status: string;
  orderDate: string;
}

@Component({
  selector: 'app-online-orders-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './online-orders-admin.component.html',
  styleUrls: ['./online-orders-admin.component.css']
})
export class OnlineOrdersAdminComponent implements OnInit {
  orders: OnlineOrder[] = [];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    try {
      const data = localStorage.getItem('medicalStoreOnlineOrders');
      this.orders = data ? JSON.parse(data) as OnlineOrder[] : [];
      this.orders.reverse();
    } catch {
      this.orders = [];
    }
  }

  updateStatus(order: OnlineOrder, status: string): void {
    const data = localStorage.getItem('medicalStoreOnlineOrders');

    if (!data) {
      return;
    }

    const allOrders = JSON.parse(data) as OnlineOrder[];
    const index = allOrders.findIndex(
      item => item.orderId === order.orderId
    );

    if (index !== -1) {
      allOrders[index].status = status;

      localStorage.setItem(
        'medicalStoreOnlineOrders',
        JSON.stringify(allOrders)
      );

      this.loadOrders();
    }
  }

  get totalOrders(): number {
    return this.orders.length;
  }

  get pendingOrders(): number {
    return this.orders.filter(order => order.status === 'Pending').length;
  }

  get totalSales(): number {
    return this.orders
      .filter(order => order.status !== 'Cancelled')
      .reduce((sum, order) => sum + order.total, 0);
  }
}
