import { Injectable } from '@angular/core';
import { MedicineInterface } from '../db/db';
import { BehaviorSubject } from 'rxjs';

export interface NotificationItem {
  id: number;
  type: 'expiry' | 'stock' | 'near-expiry' | 'system';
  message: string;
  medicineId?: number;

  route?: string;
  queryParams?: any;

  read: boolean;
  createdAt: string;
  priority?: 'low' | 'medium' | 'high';
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private storageKey = 'medical_notifications';
  private notifications$ = new BehaviorSubject<NotificationItem[]>([]);

  constructor() {
    this.loadFromStorage();
    this.syncAcrossTabs();
  }

  getNotifications() {
    return this.notifications$.asObservable();
  }

  private update(list: NotificationItem[]) {
    this.notifications$.next(list);
    localStorage.setItem(this.storageKey, JSON.stringify(list));
  }

  private loadFromStorage() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      this.notifications$.next(JSON.parse(saved));
    }
  }

  setNotifications(list: NotificationItem[]) {
    const withMeta = list.map((n) => this.decorate(n));
    this.update(withMeta);
  }

  add(n: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) {
    const current = this.notifications$.value;
    const item = this.decorate(n);

    this.playSound();
    this.update([item, ...current]);
  }

  private decorate(n: any): NotificationItem {
    return {
      ...n,
      id: Date.now() + Math.floor(Math.random() * 1000),
      read: false,
      createdAt: new Date().toISOString(),
      priority: n.priority || 'medium',
    };
  }

  markAsRead(id: number) {
    const list = this.notifications$.value.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    this.update(list);
  }

  clearAll() {
    this.update([]);
  }

  clearOld(days = 7) {
    const limit = new Date();
    limit.setDate(limit.getDate() - days);

    const list = this.notifications$.value.filter(
      (n) => new Date(n.createdAt) >= limit
    );

    this.update(list);
  }

  generateFromMedicines(medicines: MedicineInterface[]) {
    const list: any[] = [];
    const today = new Date();

    medicines.forEach((m) => {
      if (new Date(m.expiry) < today) {
        list.push({
          type: 'expiry',
          medicineId: m.id,
          message: `${m.name} expired`,
          route: '/app/medicines',
          priority: 'high',
        });
      } else if (m.stock <= m.minStockLevel) {
        list.push({
          type: 'stock',
          medicineId: m.id,
          message: `${m.name} low stock (${m.stock})`,
          route: '/app/medicines',
          priority: 'medium',
        });
      }
    });

    this.setNotifications(list);
  }

  private playSound() {
    const audio = new Audio('/assets/sounds/notify.mp3');
    audio.play().catch(() => {});
  }

  private syncAcrossTabs() {
    window.addEventListener('storage', (e) => {
      if (e.key === this.storageKey && e.newValue) {
        this.notifications$.next(JSON.parse(e.newValue));
      }
    });
  }

  remove(id: number) {
    const list = this.notifications$.value.filter((n) => n.id !== id);
    this.update(list);
  }
}
