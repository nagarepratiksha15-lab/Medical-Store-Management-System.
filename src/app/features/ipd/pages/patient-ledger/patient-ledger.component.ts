import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IPDLedgerEntry, IPDPatient, MedicineInterface } from '../../../../core/db/db';
import { IpdLedgerService } from '../../services/ipd-ledger.service';
import { MedicineService } from '../../../../core/services/medicine.service';
import { IpdPatientService } from '../../services/ipd-patient.service';

@Component({
  selector: 'app-patient-ledger',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patient-ledger.component.html',
  styleUrl: './patient-ledger.component.css',
})
export class PatientLedgerComponent implements OnInit {
  /* ================= DATA STATE ================= */
  patients: IPDPatient[] = [];
  medicines: MedicineInterface[] = [];
  allLedgerEntries: IPDLedgerEntry[] = []; 
  currentPatientLedger: IPDLedgerEntry[] = []; 
  
  /* ================= UI STATE ================= */
  expandedPatientId: number | null = null;
  ngModelPatient: any = null;
  today = new Date();

  /* ================= FORM MODEL ================= */
  form = {
    patientId: null as number | null,
    medicineId: null as number | null,
    qty: 1,
  };

  constructor(
    private patientService: IpdPatientService,
    private medicineService: MedicineService,
    private ledgerService: IpdLedgerService
  ) {}

  async ngOnInit() {
    await this.refreshData();
  }

  /**
   * Refreshes all core data to ensure UI matches the database state.
   */
  async refreshData() {
    const [activePatients, allMedicines, allLedger] = await Promise.all([
      this.patientService.getActive(),
      this.medicineService.getAll(),
      this.ledgerService.getAll() // Note: Ensure you added getAll() to your service
    ]);

    this.patients = activePatients;
    this.medicines = allMedicines;
    this.allLedgerEntries = allLedger;
  }

  /**
   * Handles Patient selection from the main dropdown
   */
  async onPatientChange(event: any) {
    const pid = Number(event.target.value);
    if (!pid) {
      this.resetForm();
      return;
    }
    this.form.patientId = pid;
    this.expandedPatientId = pid;
    await this.loadCurrentLedger();
  }

  /**
   * Loads specific ledger entries for the expanded/active patient
   */
  async loadCurrentLedger() {
    if (this.form.patientId) {
      this.currentPatientLedger = await this.ledgerService.getByPatient(this.form.patientId);
    }
  }

  /**
   * Calculates Net Payable for ANY patient ID using the full ledger list.
   * This ensures the value persists even when clicking other rows.
   */
  getNetPayable(pid: number): number {
    const patientEntries = this.allLedgerEntries.filter(x => x.patientId === pid);
    const issued = patientEntries
      .filter(x => x.status === 'ISSUED')
      .reduce((sum, item) => sum + item.total, 0);
    const returned = patientEntries
      .filter(x => x.status === 'RETURNED')
      .reduce((sum, item) => sum + item.total, 0);
    return issued - returned;
  }

  /**
   * Issues medicine: Updates inventory and adds to ledger
   */
  async issue() {
    if (!this.form.patientId || !this.form.medicineId || this.form.qty < 1) {
      alert("Please check patient, medicine selection and quantity.");
      return;
    }
    
    const med = this.medicines.find(m => m.id === this.form.medicineId);
    if (!med) return;

    if (med.stock < this.form.qty) {
      alert(`Insufficient Stock! Available: ${med.stock}`);
      return;
    }

    const entry: IPDLedgerEntry = {
      patientId: this.form.patientId,
      date: new Date().toISOString(),
      medicineId: med.id!,
      medicineName: med.name,
      batchNo: med.batchNo,
      qty: this.form.qty,
      price: med.sellingPrice,
      gstPercent: med.gstPercent,
      total: med.sellingPrice * this.form.qty,
      status: 'ISSUED',
    };

    try {
      // 1. Save Ledger Entry (Your service also handles stock deduction)
      await this.ledgerService.issue(entry);
      
      // 2. Clear Medicine Selection but keep Patient
      this.form.medicineId = null;
      this.form.qty = 1;
      
      // 3. Re-sync everything
      await this.refreshData();
      await this.loadCurrentLedger();
    } catch (err) {
      alert("Error issuing medicine: " + err);
    }
  }

  /**
   * Returns medicine: Marks ledger item and restores inventory stock
   */
  async returnItem(id: number) {
    if (!confirm('Confirm Return? Stock will be credited back to pharmacy inventory.')) return;
    
    try {
      // Your service already handles marking 'RETURNED' and adding stock back
      await this.ledgerService.returnEntry(id);
      
      // Sync UI and recalculate totals
      await this.refreshData();
      await this.loadCurrentLedger();
    } catch (err) {
      alert("Error returning item: " + err);
    }
  }

  /**
   * Toggle the accordion view for a specific patient
   */
  async togglePatient(pid: number) {
    if (this.expandedPatientId === pid) {
      this.expandedPatientId = null;
    } else {
      this.expandedPatientId = pid;
      this.form.patientId = pid;
      this.ngModelPatient = pid; // Sync top dropdown with expanded row
      await this.loadCurrentLedger();
    }
  }

  /**
   * Resets the entire form and clears expanded state
   */
  resetForm() {
    this.form = { patientId: null, medicineId: null, qty: 1 };
    this.expandedPatientId = null;
    this.ngModelPatient = null;
    this.currentPatientLedger = [];
  }
}