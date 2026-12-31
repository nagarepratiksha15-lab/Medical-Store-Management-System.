import { Injectable } from '@angular/core';
import { db, IPDLedgerEntry } from '../../../core/db/db';

@Injectable({
  providedIn: 'root',
})
export class IpdLedgerService {
  constructor() {}

  getAll() {
    return db.ipdLedger.toArray();
  }
  
  getByPatient(patientId: number) {
    return db.ipdLedger.where('patientId').equals(patientId).toArray();
  }

  async issue(entry: IPDLedgerEntry) {
    const med = await db.medicines.get(entry.medicineId);
    if (!med || med.stock < entry.qty) throw 'Insufficient stock';

    await db.medicines.update(med.id!, { stock: med.stock - entry.qty });
    await db.ipdLedger.add(entry);
  }

  async returnEntry(entryId: number) {
    const e = await db.ipdLedger.get(entryId);
    if (!e) return;

    const med = await db.medicines.get(e.medicineId);
    if (med) {
      await db.medicines.update(med.id!, { stock: med.stock + e.qty });
    }

    await db.ipdLedger.update(entryId, { status: 'RETURNED' });
  }
}
