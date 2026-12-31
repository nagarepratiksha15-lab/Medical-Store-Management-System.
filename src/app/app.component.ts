import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'medical-store-pwa';
  deferredPrompt: any;
  isOffline = false;

  constructor(private swUpdate: SwUpdate) {
    this.setupInstallPrompt();
    this.setupUpdateCheck();
    this.setupOfflineDetection();
  }

  setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      this.deferredPrompt = e;
    });
  }


  setupUpdateCheck() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe(() => {
        if (confirm('New version available. Reload now?')) {
          window.location.reload();
        }
      });
    }
  }

  setupOfflineDetection() {
    this.isOffline = !navigator.onLine;

    window.addEventListener('online', () => (this.isOffline = false));
    window.addEventListener('offline', () => (this.isOffline = true));
  }
}
