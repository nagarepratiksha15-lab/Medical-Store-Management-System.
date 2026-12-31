
import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { authGuard } from './core/auth/auth.guard';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MedicinesComponent } from './features/medicines/medicines.component';
import { ReportsComponent } from './features/reports/reports.component';
import { BackupComponent } from './features/backup/backup.component';
import { InventoryHistoryComponent } from './features/inventory-history/inventory-history.component';
import { BillingPosComponent } from './features/billing-pos/billing-pos.component';
import { InvoicePrintComponent } from './features/billing/invoice-print/invoice-print.component';
import { BillingHistoryComponent } from './features/billing-history/billing-history.component';
import { SalesSummaryComponent } from './features/reports/sales-summary/sales-summary.component';
import { StockHealthComponent } from './features/reports/stock-health/stock-health.component';
import { ExpiryReportComponent } from './features/reports/expiry-report/expiry-report.component';
import { StockMovementComponent } from './features/reports/stock-movement/stock-movement.component';
import { TopMedicinesComponent } from './features/reports/top-medicines/top-medicines.component';
import { ProfitReportComponent } from './features/reports/profit-report/profit-report.component';
import { GstReportComponent } from './features/reports/gst-report/gst-report.component';
import { IpdDashboardComponent } from './features/ipd/pages/ipd-dashboard/ipd-dashboard.component';
import { PatientAdmissionComponent } from './features/ipd/pages/patient-admission/patient-admission.component';
import { PatientLedgerComponent } from './features/ipd/pages/patient-ledger/patient-ledger.component';
import { IpdBillingComponent } from './features/ipd/pages/ipd-billing/ipd-billing.component';
import { IpdPatientInvoceComponent } from './features/ipd/pages/ipd-patient-invoce/ipd-patient-invoce.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  { path: 'print-invoice/:billNo', component: InvoicePrintComponent },

  // Customer Online Pharmacy - Lazy Loading
  {
    path: 'store',
    loadComponent: () =>
      import('./features/online-store/online-store.component')
        .then(m => m.OnlineComponent)
  },

  {
    path: 'app',
    component: MainLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      // Dashboard, Medicines and Billing
      { path: 'dashboard', component: DashboardComponent },
      { path: 'medicines', component: MedicinesComponent },
      { path: 'billing', component: BillingPosComponent },

      // Smart Medicine Reorder - Lazy Loading
      {
        path: 'smart-reorder',
        loadComponent: () =>
          import('./features/smart-reorder/smart-reorder.component')
            .then(m => m.SmartReorderComponent)
      },

      // Online Orders Admin - Lazy Loading
      {
        path: 'online-orders',
        loadComponent: () =>
          import('./features/online-orders-admin/online-orders-admin.component')
            .then(m => m.OnlineOrdersAdminComponent)
      },

      // Masters - Lazy Loading
      {
        path: 'masters',
        loadComponent: () =>
          import('./features/masters/masters.component')
            .then(m => m.MastersComponent),
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'home'
          },
          {
            path: 'home',
            loadComponent: () =>
              import('./features/masters/masters-home/masters-home.component')
                .then(m => m.MastersHomeComponent)
          },
          {
            path: 'categories',
            loadComponent: () =>
              import('./features/masters/categories/categories.component')
                .then(m => m.CategoriesComponent)
          },
          {
            path: 'companies',
            loadComponent: () =>
              import('./features/masters/company/company.component')
                .then(m => m.CompanyComponent)
          },
          {
            path: 'suppliers',
            loadComponent: () =>
              import('./features/masters/supplier/supplier.component')
                .then(m => m.SupplierComponent)
          },
          {
            path: 'units',
            loadComponent: () =>
              import('./features/masters/units/units.component')
                .then(m => m.UnitComponent)
          }
        ]
      },

      // Reports
      {
        path: 'reports',
        component: ReportsComponent,
        children: [
          { path: '', redirectTo: 'sales-summary', pathMatch: 'full' },
          { path: 'sales-summary', component: SalesSummaryComponent },
          { path: 'stock-health', component: StockHealthComponent },
          { path: 'expiry-report', component: ExpiryReportComponent },
          { path: 'stock-movement', component: StockMovementComponent },
          { path: 'top-medicines', component: TopMedicinesComponent },
          { path: 'profit-report', component: ProfitReportComponent },
          { path: 'gst-report', component: GstReportComponent }
        ]
      },

      { path: 'backup', component: BackupComponent },
      { path: 'inventory-history', component: InventoryHistoryComponent },
      { path: 'bill-history', component: BillingHistoryComponent },

      // IPD
      {
        path: 'ipd',
        children: [
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
          { path: 'dashboard', component: IpdDashboardComponent },
          { path: 'admission', component: PatientAdmissionComponent },
          { path: 'patient/:id/ledger', component: PatientLedgerComponent },
          { path: 'patient/:id/billing', component: IpdBillingComponent },
          { path: 'patient/invoice', component: IpdPatientInvoceComponent }
        ]
      }
    ]
  },

  { path: '**', redirectTo: 'login' }
];
