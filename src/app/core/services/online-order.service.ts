
import { Injectable } from '@angular/core';
import { db, OnlineOrderDB } from '../db/db';

@Injectable({
  providedIn: 'root'
})
export class OnlineOrderService {

  // Get all orders
  async getOrders(): Promise<OnlineOrderDB[]> {
    return db.onlineOrders
      .orderBy('createdAt')
      .reverse()
      .toArray();
  }

  // Save new order
  async addOrder(order: OnlineOrderDB): Promise<number> {
    return db.onlineOrders.add(order);
  }

  // Get order by database ID
  async getOrderById(
    id: number
  ): Promise<OnlineOrderDB | undefined> {
    return db.onlineOrders.get(id);
  }

  // Update order status
  async updateStatus(
    id: number,
    status: OnlineOrderDB['status']
  ): Promise<number> {
    return db.onlineOrders.update(id, { status });
  }
}
