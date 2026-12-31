import { Component, EventEmitter, inject, Output } from '@angular/core';
import {
  NotificationItem,
  NotificationService,
} from '../../core/services/notification.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { map, Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  // @Output() toggleSidebar = new EventEmitter<void>();

  // notifications: NotificationItem[] = [];

  // constructor(private notify: NotificationService, private router: Router) {}

  // ngOnInit() {
  //   this.notify.getNotifications().subscribe((list) => {
  //     this.notifications = list;
  //   });
  // }

  // get unreadCount() {
  //   return this.notifications.filter((n) => !n.read).length;
  // }

  // openNotification(n: NotificationItem) {
  //   this.notify.markAsRead(n.id);

  //   this.notify.remove(n.id);

  //   if (n.route) {
  //     this.router.navigate([n.route], {
  //       queryParams: n.queryParams || {},
  //     });
  //   }
  // }

  // clearAll() {
  //   this.notify.clearAll();
  // }

  // clearOld() {
  //   this.notify.clearOld(7);
  // }

  // logout() {
  //   alert('Logging out...');
  // }

  @Output() toggleSidebar = new EventEmitter<void>();

  private notify = inject(NotificationService);
  private router = inject(Router);

  // Stream of notifications
  notifications$: Observable<NotificationItem[]> = this.notify.getNotifications();

  // Stream of unread count derived from notifications
  unreadCount$: Observable<number> = this.notifications$.pipe(
    map(list => list.filter(n => !n.read).length)
  );

  openNotification(n: NotificationItem): void {
    this.notify.markAsRead(n.id);
    this.notify.remove(n.id);
    if (n.route) {
      this.router.navigate([n.route], { queryParams: n.queryParams || {} });
    }
  }

  clearAll = () => this.notify.clearAll();
  clearOld = () => this.notify.clearOld(7);
  logout = () => alert('Logging out...');
}
