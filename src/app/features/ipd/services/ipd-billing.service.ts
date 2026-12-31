import { Injectable } from '@angular/core';
import { db, IPDBill } from '../../../core/db/db';

@Injectable({
  providedIn: 'root'
})
export class IpdBillingService {

  constructor() { }

  async generateBill(patientId: number, paymentMode: 'CASH'|'UPI'|'CARD') {
    const items = await db.ipdLedger
      .where('patientId').equals(patientId)
      .and(x => x.status === 'ISSUED')
      .toArray();

    if (!items.length) throw 'No items to bill';

    const subtotal = items.reduce((s,i)=>s+i.total,0);
    const gstTotal = items.reduce((s,i)=> s+(i.total*i.gstPercent/100),0);

    const bill: IPDBill = {
      patientId,
      billNo: `IPD-${Date.now()}`,
      fromDate: items[0].date,
      toDate: new Date().toISOString(),
      subtotal,
      gstTotal,
      grandTotal: +(subtotal+gstTotal).toFixed(2),
      paymentMode,
      createdAt: new Date().toISOString()
    };

    const id = await db.ipdBills.add(bill);

    for(const i of items){
      await db.ipdLedger.update(i.id!, { status:'BILLED' });
    }

    await db.ipdPatients.update(patientId,{
      status:'DISCHARGED',
      dischargeDate:new Date().toISOString()
    });

    return { ...bill, id };
  }
}
