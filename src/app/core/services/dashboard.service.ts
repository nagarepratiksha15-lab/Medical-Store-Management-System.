import { Injectable } from '@angular/core';
import { db } from '../db/db';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {

  private todayISO() {
    return new Date().toISOString().slice(0, 10);  
  }
 
  // Sales Summury
  async getSummary() {
    const bills = await db.sales.toArray();

    const totalSalesAmount = bills.reduce((s, b) => s + b.grandTotal, 0);

    const today = this.todayISO();
     const todayBills = bills.filter(b => b.date.startsWith(today));
     const todaySalesAmount = todayBills.reduce((s, b) => s + b.grandTotal, 0);

    return {
      totalSalesAmount,
       todaySalesAmount,
       totalBills: bills.length,
     };
   }
 
  async getMonthlySales() {
    const bills = await db.sales.toArray();
    const map: any = {};

    bills.forEach(b => {
      const d = new Date(b.date);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;

      if (!map[key]) map[key] = 0;
      map[key] += b.grandTotal;
    });

    return Object.keys(map).map(k => ({
      month: k,
      total: map[k]
    }));
  }
 
  async getGSTSummary() {
    const bills = await db.sales.toArray();

    let cgst = 0;
    let sgst = 0;

    bills.forEach(b => {
      cgst += b.gstTotal / 2;
      sgst += b.gstTotal / 2;
    });

    return { cgst, sgst };
  }
 
  async getTodaySalesSummary() {
    const today = this.todayISO();

    const bills = await db.sales
      .filter(b => b.date.startsWith(today))
      .toArray();

    const totalAmount = bills.reduce((s, b) => s + b.grandTotal, 0);

    const paymentSplit = {
      CASH: 0,
      UPI: 0,
      CARD: 0,
    };

    bills.forEach(b => {
      paymentSplit[b.paymentMode] += b.grandTotal;
    });

    return {
      billCount: bills.length,
      totalAmount,
      paymentSplit,
      bills,
    };
  }
 
  async getHourlySales() {
    const today = this.todayISO();

    const bills = await db.sales
      .filter(b => b.date.startsWith(today))
      .toArray();

    const hours = Array.from({ length: 24 }, (_, i) => i);
    const map: any = {};

    hours.forEach(h => (map[h] = 0));

    bills.forEach(b => {
      const h = new Date(b.date).getHours();
      map[h] += b.grandTotal;
    });

    return hours.map(h => ({
      hour: `${h}:00`,
      total: map[h],
    }));
  }

  // Medicines Summury
  async getTopMedicinesToday() {
    const today = this.todayISO();
    const bills = await db.sales.filter(b => b.date.startsWith(today)).toArray();

    const map: any = {};
    bills.forEach(b =>
      b.items.forEach(i => {
        if (!map[i.name]) map[i.name] = 0;
        map[i.name] += i.qty;
      })
    );

    return Object.keys(map)
      .map(k => ({ name: k, qty: map[k] }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }

  async getExpiryAlerts(days: number) {
    const now = new Date();
    const limit = new Date();
    limit.setDate(now.getDate() + days);

    const meds = await db.medicines.toArray();
    return meds.filter(m => {
      const exp = new Date(m.expiry);
      return exp >= now && exp <= limit;
    });
  }

  async getLowStock() {
    const meds = await db.medicines.toArray();
    return meds.filter(m => m.stock <= m.reorderLevel);
  }

  async getZeroStock() {
    const meds = await db.medicines.toArray();
    return meds.filter(m => m.stock <= 0);
  }

  async getStockHealth() {
    const meds = await db.medicines.toArray();

    return {
      ok: meds.filter(m => m.stock > m.reorderLevel).length,
      low: meds.filter(m => m.stock <= m.reorderLevel && m.stock > 0).length,
      zero: meds.filter(m => m.stock <= 0).length,
    };
  }
}
