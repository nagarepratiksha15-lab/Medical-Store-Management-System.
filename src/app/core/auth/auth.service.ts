import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { PLATFORM_ID } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private user: any = null;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('user');
      this.user = stored ? JSON.parse(stored) : null;
    }
  }

  login(username: string, password: string): boolean {
    if (username === 'admin' && password === 'Med@Store#2026') {
      this.user = { name: 'Admin', role: 'ADMIN' };
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('user', JSON.stringify(this.user));
      }
      return true;
    }
    return false;
  }

  isLoggedIn(): boolean {
    if (this.user) {
      return true;
    }

    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('user');
      this.user = stored ? JSON.parse(stored) : null;
    }
    return !!this.user;
  }

  logout() {
    this.user = null;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('user');
    }
  }

  getUser() {
    return this.user;
  }
}
