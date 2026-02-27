import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';
import { NotificationService, NotificationMessage } from '../../services/notification.service';

@Component({
  selector: 'app-alert-bell',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatBadgeModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="alert-bell-container">
      <button 
        mat-icon-button 
        [matMenuTriggerFor]="notificationMenu"
        [matBadge]="unreadCount"
        [matBadgeHidden]="unreadCount === 0"
        matBadgeColor="warn"
        matBadgeSize="small"
        matTooltip="Notifications"
        (menuOpened)="onMenuOpened()"
        class="alert-bell-button">
         <img src="assets/image/Bell2.png"/>
      </button>

      <mat-menu #notificationMenu="matMenu" class="notification-menu">
        <div class="notification-header" mat-menu-item disabled>
          <div class="header-content">
            <span class="header-title">Recent Notifications</span>
            <button 
              mat-icon-button 
              (click)="clearAll(); $event.stopPropagation()"
              matTooltip="Clear all"
              class="clear-button">
              <mat-icon>clear_all</mat-icon>
            </button>
          </div>
        </div>
        
        <mat-divider></mat-divider>

        <div *ngIf="messages.length === 0" class="no-notifications" mat-menu-item disabled>
          <div class="no-notifications-content">
            <mat-icon>notifications_none</mat-icon>
            <span>No recent notifications</span>
          </div>
        </div>

        <div *ngFor="let message of messages; trackBy: trackByMessageId" class="notification-item-wrapper">
          <div mat-menu-item disabled class="notification-item">
            <div class="notification-content">
              <div class="notification-header-row">
                <mat-icon [class]="getMessageColorClass(message.type)" class="notification-icon">
                  {{ getMessageIcon(message.type) }}
                </mat-icon>
                <span class="notification-time">{{ formatTime(message.timestamp) }}</span>
              </div>
              <div class="notification-message">{{ message.message }}</div>
            </div>
          </div>
          <mat-divider *ngIf="!isLastMessage(message)"></mat-divider>
        </div>
      </mat-menu>
    </div>
  `,
  styles: [`
    .alert-bell-container {
      margin-right: 16px;
    }

    .alert-bell-button {
      color: inherit;
    }

    .notification-menu {
      min-width: 320px;
      max-width: 400px;
    }

    .notification-header {
      padding: 12px 16px !important;
      min-height: auto !important;
      line-height: 1.2 !important;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }

    .header-title {
      font-weight: 500;
      font-size: 14px;
      color: rgba(0, 0, 0, 0.87);
    }

    .clear-button {
      width: 32px;
      height: 32px;
      line-height: 32px;
    }

    .clear-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .no-notifications {
      padding: 20px 16px !important;
      min-height: auto !important;
    }

    .no-notifications-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      color: rgba(0, 0, 0, 0.54);
    }

    .no-notifications-content mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .notification-item-wrapper {
      max-width: 100%;
    }

    .notification-item {
      padding: 12px 16px !important;
      min-height: auto !important;
      line-height: 1.3 !important;
      white-space: normal !important;
      height: auto !important;
    }

    .notification-content {
      width: 100%;
    }

    .notification-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }

    .notification-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .notification-time {
      font-size: 11px;
      color: rgba(0, 0, 0, 0.54);
    }

    .notification-message {
      font-size: 13px;
      color: rgba(0, 0, 0, 0.87);
      word-wrap: break-word;
      line-height: 1.4;
    }

    .text-green-600 { color: #16a34a; }
    .text-red-600 { color: #dc2626; }
    .text-orange-600 { color: #ea580c; }
    .text-blue-600 { color: #2563eb; }
    .text-gray-600 { color: #4b5563; }

    ::ng-deep .mat-mdc-menu-panel {
      max-height: 400px;
      overflow-y: auto;
    }

    ::ng-deep .notification-menu .mat-mdc-menu-content {
      padding: 0;
    }
  `]
})
export class AlertBellComponent implements OnInit, OnDestroy {
  messages: NotificationMessage[] = [];
  unreadCount: number = 0;
  private destroy$ = new Subject<void>();

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    // Subscribe to messages
    this.notificationService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(messages => {
        this.messages = messages;
      });

    // Subscribe to unread count
    this.notificationService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.unreadCount = count;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onMenuOpened(): void {
    // Mark all as read when menu is opened
    this.notificationService.markAllAsRead();
  }

  clearAll(): void {
    this.notificationService.clearAllMessages();
  }

  trackByMessageId(index: number, message: NotificationMessage): string {
    return message.id;
  }

  getMessageIcon(type: 'success' | 'error' | 'warning' | 'info'): string {
    return this.notificationService.getMessageIcon(type);
  }

  getMessageColorClass(type: 'success' | 'error' | 'warning' | 'info'): string {
    return this.notificationService.getMessageColorClass(type);
  }

  formatTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) {
      return 'Just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      return timestamp.toLocaleDateString();
    }
  }

  isLastMessage(message: NotificationMessage): boolean {
    return this.messages.indexOf(message) === this.messages.length - 1;
  }
}