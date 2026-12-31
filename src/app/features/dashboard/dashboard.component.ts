
import { CommonModule } from '@angular/common';
import {
  Component,
  AfterViewInit,
  OnInit,
  OnDestroy
} from '@angular/core';
import { RouterLink, NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import Chart from 'chart.js/auto';

import { DashboardService } from '../../core/services/dashboard.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent
  implements OnInit, AfterViewInit, OnDestroy {

  summary: any = {};
  monthlySales: any[] = [];
  gst: any = {};
  zeroStock: any[] = [];

  todaySummary: any;
  hourlySales: any[] = [];
  topMedicines: any[] = [];

  expiringSoon: any[] = [];
  lowStock: any[] = [];
  stockHealth: any;

  loading = true;

  private refreshTimer: ReturnType<typeof setInterval> | undefined;
  private routerSubscription?: Subscription;
  private chartsInitialized = false;

  constructor(
    private dashboardService: DashboardService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    await this.loadDashboardData();

    // Refresh dashboard data every 10 seconds.
    this.refreshTimer = setInterval(() => {
      void this.refreshStockAlerts();
    }, 10000);

    // Reload data when navigating back to the dashboard.
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(event => {
        if (
          event instanceof NavigationEnd &&
          event.urlAfterRedirects.includes('/dashboard')
        ) {
          void this.loadDashboardData();
        }
      });
  }

  async loadDashboardData(): Promise<void> {
    try {
      this.loading = true;

      this.summary = await this.dashboardService.getSummary();
      this.monthlySales = await this.dashboardService.getMonthlySales();
      this.gst = await this.dashboardService.getGSTSummary();

      this.todaySummary =
        await this.dashboardService.getTodaySalesSummary();

      this.hourlySales =
        await this.dashboardService.getHourlySales();

      this.topMedicines =
        await this.dashboardService.getTopMedicinesToday();

      this.expiringSoon =
        await this.dashboardService.getExpiryAlerts(30);

      await this.refreshStockAlerts();

    } catch (error) {
      console.error('Dashboard loading failed:', error);
    } finally {
      this.loading = false;
    }
  }

  async refreshStockAlerts(): Promise<void> {
    try {
      this.lowStock = await this.dashboardService.getLowStock();
      this.zeroStock = await this.dashboardService.getZeroStock();
      this.stockHealth = await this.dashboardService.getStockHealth();
    } catch (error) {
      console.error('Stock alert refresh failed:', error);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.renderCharts();
    }, 300);
  }

  private renderCharts(): void {
    const hourlyCanvas = document.getElementById(
      'hourlyChart'
    ) as HTMLCanvasElement | null;

    const paymentCanvas = document.getElementById(
      'paymentChart'
    ) as HTMLCanvasElement | null;

    if (hourlyCanvas && this.hourlySales.length) {
      this.renderHourlyChart();
    }

    if (paymentCanvas && this.todaySummary) {
      this.renderPaymentChart();
    }

    this.chartsInitialized = true;
  }

  renderHourlyChart(): void {
    const canvas = document.getElementById(
      'hourlyChart'
    ) as HTMLCanvasElement | null;

    if (!canvas) return;

    Chart.getChart(canvas)?.destroy();

    new Chart(canvas, {
      type: 'line',
      data: {
        labels: this.hourlySales.map(h => h.hour),
        datasets: [{
          label: 'Sales ₹',
          data: this.hourlySales.map(h => h.total),
          borderColor: '#4caf50',
          tension: 0.3,
          pointRadius: 2,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { font: { size: 11 } },
          },
        },
        scales: {
          x: { ticks: { font: { size: 10 } } },
          y: { ticks: { font: { size: 10 } } },
        },
      },
    });
  }

  renderPaymentChart(): void {
    if (!this.todaySummary?.paymentSplit) return;

    const canvas = document.getElementById(
      'paymentChart'
    ) as HTMLCanvasElement | null;

    if (!canvas) return;

    Chart.getChart(canvas)?.destroy();

    const p = this.todaySummary.paymentSplit;

    new Chart(canvas, {
      type: 'pie',
      data: {
        labels: ['Cash', 'UPI', 'Card'],
        datasets: [{
          data: [p.CASH, p.UPI, p.CARD],
          backgroundColor: ['#1976d2', '#2e7d32', '#ef6c00'],
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { size: 11 },
              boxWidth: 10,
            },
          },
        },
      },
    });
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }

    this.routerSubscription?.unsubscribe();

    Chart.getChart('hourlyChart')?.destroy();
    Chart.getChart('paymentChart')?.destroy();
  }
}
