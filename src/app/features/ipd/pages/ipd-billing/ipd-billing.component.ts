// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { IpdBillingService } from '../../services/ipd-billing.service';
// import { IpdPatientService } from '../../services/ipd-patient.service';
// import { IpdLedgerService } from '../../services/ipd-ledger.service';
// import { IPDPatient, IPDLedgerEntry } from '../../../../core/db/db';
// import * as QRCode from 'qrcode';
// import { IpdPatientInvoceComponent } from "../ipd-patient-invoce/ipd-patient-invoce.component";

// @Component({
//   selector: 'app-ipd-billing',
//   standalone: true,
//   imports: [CommonModule, FormsModule, IpdPatientInvoceComponent],
//   templateUrl: './ipd-billing.component.html',
//   styleUrl: './ipd-billing.component.scss'
// })
// export class IpdBillingComponent implements OnInit {
//   activePatients: IPDPatient[] = [];
//   pendingItems: IPDLedgerEntry[] = [];
//   selectedPatient: IPDPatient | null = null;
  
//   patientId: number | null = null;
//   paymentMode: 'CASH' | 'UPI' | 'CARD' = 'CASH';
//   isProcessing = false;
//   today = new Date();

//   upiQrDataUrl = '';
//   showUpiModal = false;
//   isUpiVerified = false;
//   printedBill: any = null;
//   showInvoice = false;

//   constructor(
//     private billing: IpdBillingService,
//     private patientService: IpdPatientService,
//     private ledgerService: IpdLedgerService
//   ) {}

//   async ngOnInit() {
//     this.activePatients = await this.patientService.getActive();
//   }

//   async onPatientSelect() {
//     this.isUpiVerified = false;
//     if (!this.patientId) {
//       this.resetData();
//       return;
//     }
    
//     this.selectedPatient = this.activePatients.find(p => p.id === Number(this.patientId)) || null;
//     const allItems = await this.ledgerService.getByPatient(Number(this.patientId)); 
//     this.pendingItems = allItems.filter(item => item.status === 'ISSUED');
//   }
 
//   get subtotal() {
//     return this.pendingItems.reduce((acc, item) => acc + item.total, 0);
//   }

//   get taxTotal() {
//     return this.pendingItems.reduce((acc, item) => acc + (item.total * (item.gstPercent || 0) / 100), 0);
//   }

//   get grandTotal() {
//     return +(this.subtotal + this.taxTotal).toFixed(2);
//   }

//   async onPaymentModeChange() {
//     this.isUpiVerified = false;
//     if (this.paymentMode === 'UPI' && this.grandTotal > 0) {
//       const upiLink = `upi://pay?pa=avinashraut278-1@okhdfcbank&pn=Matoshree%20Medical&am=${this.grandTotal}&cu=INR`;
//       this.upiQrDataUrl = await QRCode.toDataURL(upiLink);
//       this.showUpiModal = true;
//     }
//   }
//   confirmUpiSuccess() {
//     this.isUpiVerified = true;
//     this.showUpiModal = false;
//   }

// async generate() {
//   if (!this.patientId || this.pendingItems.length === 0) {
//     alert('No billable items found for this patient.');
//     return;
//   }

//   if (this.paymentMode === 'UPI' && !this.isUpiVerified) {
//     alert('Please complete UPI payment verification first.');
//     this.showUpiModal = true;
//     return;
//   }

//   if (!confirm(`Generate final bill for ${this.selectedPatient?.name} totaling ₹${this.grandTotal}?`)) return;

//   this.isProcessing = true;
//   try { 
//     // STEP 1: Capture patient details BEFORE clearing the form
//     const invoicePatientDetails = {
//       name: this.selectedPatient?.name,
//       ward: this.selectedPatient?.ward,
//       bedNo: this.selectedPatient?.bedNo
//     };

//     // STEP 2: Generate the bill in the database via IpdBillingService
//     const bill = await this.billing.generateBill(Number(this.patientId), this.paymentMode);
    
//     // STEP 3: Fetch the items that were just updated to 'BILLED' status
//     const billedItems = await this.ledgerService.getByPatient(Number(this.patientId));
    
//     // STEP 4: Populate the printedBill object using the saved details
//     this.printedBill = {
//       ...bill,
//       patientName: invoicePatientDetails.name,
//       ward: invoicePatientDetails.ward,
//       bedNo: invoicePatientDetails.bedNo,
//       items: billedItems.filter((i: any) => i.status === 'BILLED')
//     };

//     // STEP 5: Open the modal
//     this.showInvoice = true;

//     // STEP 6: Reset form variables, but printedBill remains populated
//     this.patientId = null;
//     this.selectedPatient = null;
//     this.pendingItems = [];
//     this.isUpiVerified = false;
//     this.upiQrDataUrl = '';
    
//     // Refresh the list for Matoshree Medical's next transaction
//     this.activePatients = await this.patientService.getActive();
    
//   } catch (err) {
//     alert('Billing Error: ' + err);
//     console.error(err);
//   } finally {
//     this.isProcessing = false;
//   }
// }

//   resetData() {
//     this.patientId = null;
//     this.selectedPatient = null;
//     this.pendingItems = [];
//     this.isUpiVerified = false;
//     this.upiQrDataUrl = '';
//     this.showInvoice = false;
//     this.printedBill = null;
//   }
// }



import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IpdBillingService } from '../../services/ipd-billing.service';
import { IpdPatientService } from '../../services/ipd-patient.service';
import { IpdLedgerService } from '../../services/ipd-ledger.service';
import { IPDPatient, IPDLedgerEntry } from '../../../../core/db/db';
import * as QRCode from 'qrcode';
import { IpdPatientInvoceComponent } from "../ipd-patient-invoce/ipd-patient-invoce.component";

@Component({
  selector: 'app-ipd-billing',
  standalone: true,
  imports: [CommonModule, FormsModule, IpdPatientInvoceComponent],
  templateUrl: './ipd-billing.component.html',
  styleUrl: './ipd-billing.component.scss'
})
export class IpdBillingComponent implements OnInit {
  activePatients: IPDPatient[] = [];
  pendingItems: IPDLedgerEntry[] = [];
  selectedPatient: IPDPatient | null = null;
  
  patientId: number | null = null;
  paymentMode: 'CASH' | 'UPI' | 'CARD' = 'CASH';
  isProcessing = false;
  today = new Date();

  upiQrDataUrl = '';
  showUpiModal = false;
  isUpiVerified = false;
  printedBill: any = null;
  showInvoice = false;

  constructor(
    private billing: IpdBillingService,
    private patientService: IpdPatientService,
    private ledgerService: IpdLedgerService
  ) {}

  async ngOnInit() {
    this.activePatients = await this.patientService.getActive();
  }

  async onPatientSelect() {
    this.isUpiVerified = false;
    if (!this.patientId) {
      this.resetData();
      return;
    }
    
    this.selectedPatient = this.activePatients.find(p => p.id === Number(this.patientId)) || null;
    const allItems = await this.ledgerService.getByPatient(Number(this.patientId)); 
    this.pendingItems = allItems.filter(item => item.status === 'ISSUED');
  }
 
  get subtotal() {
    return this.pendingItems.reduce((acc, item) => acc + item.total, 0);
  }

  get taxTotal() {
    return this.pendingItems.reduce((acc, item) => acc + (item.total * (item.gstPercent || 0) / 100), 0);
  }

  get grandTotal() {
    return +(this.subtotal + this.taxTotal).toFixed(2);
  }

  async onPaymentModeChange() {
    this.isUpiVerified = false;
    if (this.paymentMode === 'UPI' && this.grandTotal > 0) {
      // pa: address, pn: name, am: amount, cu: currency
      const upiLink = `upi://pay?pa=avinashraut278-1@okhdfcbank&pn=Matoshree%20Medical&am=${this.grandTotal}&cu=INR`;
      this.upiQrDataUrl = await QRCode.toDataURL(upiLink);
      this.showUpiModal = true;
    }
  }

  confirmUpiSuccess() {
    this.isUpiVerified = true;
    this.showUpiModal = false;
  }

  async generate() {
    if (!this.patientId || this.pendingItems.length === 0) {
      alert('No billable items found.');
      return;
    }

    if (this.paymentMode === 'UPI' && !this.isUpiVerified) {
      this.showUpiModal = true;
      return;
    }

    this.isProcessing = true;
    try { 
      // Snapshot patient details before we clear selection
      const details = { name: this.selectedPatient?.name, ward: this.selectedPatient?.ward, bedNo: this.selectedPatient?.bedNo };

      const bill = await this.billing.generateBill(Number(this.patientId), this.paymentMode);
      const allItems = await this.ledgerService.getByPatient(Number(this.patientId));
      
      this.printedBill = {
        ...bill,
        patientName: details.name,
        ward: details.ward,
        bedNo: details.bedNo,
        items: allItems.filter((i: any) => i.status === 'BILLED')
      };

      this.showInvoice = true;
      this.resetUI();
      this.activePatients = await this.patientService.getActive();
      
    } catch (err) {
      alert('Error: ' + err);
    } finally {
      this.isProcessing = false;
    }
  }

  resetUI() {
    this.patientId = null;
    this.selectedPatient = null;
    this.pendingItems = [];
    this.isUpiVerified = false;
  }

  resetData() {
    this.resetUI();
    this.showInvoice = false;
    this.printedBill = null;
  }
}