import { Injectable } from '@angular/core';
import { db, IPDLedgerEntry, IPDPatient } from '../../../core/db/db';

@Injectable({
  providedIn: 'root',
})
export class IpdPatientService {
  constructor() {}

  getAll() {
    return db.ipdPatients.toArray();
  }

  getActive() {
    return db.ipdPatients.where('status').equals('ADMITTED').toArray();
  }

  add(p: IPDPatient) {
    return db.ipdPatients.add(p);
  }

  update(id: number, data: Partial<IPDPatient>) {
    return db.ipdPatients.update(id, data);
  }

  getById(id: number) {
    return db.ipdPatients.get(id);
  }

  async existsByRegNo(regNo: string) {
    const c = await db.ipdPatients.where('regNo').equals(regNo).count();
    return c > 0;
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
