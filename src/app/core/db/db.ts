
import Dexie, { Table } from 'dexie';

export interface MedicineInterface {
  id?: number;
  name: string;
  brand: string;
  category: string;
  batchNo: string;
  manufacturer: string;
  supplier?: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  gstPercent: number;
  stock: number;
  minStockLevel: number;
  reorderLevel: number;
  manufactureDate: string;
  expiry: string;
  barcode?: string;
  hsnCode?: string;
  schedule?: 'OTC' | 'H1' | 'X';
  rackLocation?: string;
  notes?: string;
}

export interface StockInwardInterface {
  id?: number;
  medicineId: number;
  medicineName: string;
  batchNo: string;
  supplier?: string;
  invoiceNo?: string;
  qty: number;
  purchasePrice: number;
  date: string;
  notes?: string;
}

export interface StockAdjustmentInterface {
  id?: number;
  medicineId: number;
  medicineName: string;
  batchNo: string;
  qty: number;
  reason: 'Expired' | 'Damaged' | 'Lost' | 'Return';
  date: string;
  notes?: string;
}

export interface SaleItem {
  medicineId: number;
  name: string;
  batchNo: string;
  qty: number;
  price: number;
  gstPercent: number;
  total: number;
}

export type PaymentMode = 'CASH' | 'UPI' | 'CARD';

export interface DraftSale {
  date: string;
  items: SaleItem[];
  subtotal: number;
  gstTotal: number;
  grandTotal: number;
  paymentMode: PaymentMode;
}

export interface SaleInterface extends DraftSale {
  id?: number;
  billNo: string;
}

export interface InventoryHistoryInterface {
  id?: number;
  date: string;
  type: 'INWARD' | 'ADJUSTMENT' | 'SALE';
  medicineId: number;
  medicineName: string;
  batchNo: string;
  qty: number;
  reason: string;
}

export interface IPDPatient {
  id?: number;
  name: string;
  mobile: string;
  regNo: string;
  ward?: string;
  bedNo?: string;
  doctor?: string;
  admitDate: string;
  dischargeDate?: string;
  status: 'ADMITTED' | 'DISCHARGED';
}

export interface IPDLedgerEntry {
  id?: number;
  patientId: number;
  date: string;
  medicineId: number;
  medicineName: string;
  batchNo: string;
  qty: number;
  price: number;
  gstPercent: number;
  total: number;
  status: 'ISSUED' | 'RETURNED' | 'ADJUSTED' | 'BILLED';
}

/* Online Order Items */
export interface OnlineOrderItemDB {
  medicineId: number;
  name: string;
  batchNo: string;
  quantity: number;
  price: number;
  gstPercent: number;
  prescriptionRequired: boolean;
}

/* Online Orders */
export interface OnlineOrderDB {
  id?: number;
  orderNo: string;
  customerName: string;
  mobile: string;
  address: string;
  items: OnlineOrderItemDB[];
  total: number;
  prescriptionAcknowledged: boolean;
  status: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';
  createdAt: string;
  saleId?: number;
}

export interface IPDBill {
  id?: number;
  patientId: number;
  billNo: string;
  fromDate: string;
  toDate: string;
  subtotal: number;
  gstTotal: number;
  grandTotal: number;
  paymentMode: PaymentMode;
  createdAt: string;
}

export class Db extends Dexie {
  medicines!: Table<MedicineInterface>;
  sales!: Table<SaleInterface>;
  stockInward!: Table<StockInwardInterface>;
  stockAdjustment!: Table<StockAdjustmentInterface>;
  inventoryHistory!: Table<InventoryHistoryInterface>;

  ipdPatients!: Table<IPDPatient>;
  ipdLedger!: Table<IPDLedgerEntry>;
  ipdBills!: Table<IPDBill>;

  // New Online Orders table
  onlineOrders!: Table<OnlineOrderDB>;

  constructor() {
    super('MedicalStoreDB');

    // Existing database version
    this.version(5).stores({
      medicines: '++id,name,barcode,batchNo,category,supplier,schedule',
      sales: '++id,billNo,date',
      stockInward: '++id,medicineId,date',
      stockAdjustment: '++id,medicineId,date',
      inventoryHistory: '++id,date,type,medicineId',
      ipdPatients: '++id,regNo,mobile,status,admitDate',
      ipdLedger: '++id,patientId,date,status',
      ipdBills: '++id,patientId,billNo'
    });

    // Version 6: Add Online Orders without removing existing data
    this.version(6).stores({
      medicines: '++id,name,barcode,batchNo,category,supplier,schedule',
      sales: '++id,billNo,date',
      stockInward: '++id,medicineId,date',
      stockAdjustment: '++id,medicineId,date',
      inventoryHistory: '++id,date,type,medicineId',
      ipdPatients: '++id,regNo,mobile,status,admitDate',
      ipdLedger: '++id,patientId,date,status',
      ipdBills: '++id,patientId,billNo',
      onlineOrders: '++id,orderNo,status,createdAt'
    });
  }
}

export const db = new Db();
