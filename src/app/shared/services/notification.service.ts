import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, Observable } from 'rxjs';

export interface NotificationMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: Date;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly MAX_MESSAGES = 5;
  private messages: NotificationMessage[] = [];
  private messagesSubject = new BehaviorSubject<NotificationMessage[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);

  constructor(private snackBar: MatSnackBar) {}

  // Observable for messages
  get messages$(): Observable<NotificationMessage[]> {
    return this.messagesSubject.asObservable();
  }

  // Observable for unread count
  get unreadCount$(): Observable<number> {
    return this.unreadCountSubject.asObservable();
  }

  // Show success message
  showSuccess(message: string, duration: number = 4000): void {
    this.showNotification(message, 'success', duration, ['success-snackbar']);
  }

  // Show error message
  showError(message: string, duration: number = 5000): void {
    this.showNotification(message, 'error', duration, ['error-snackbar']);
  }

  // Show warning message
  showWarning(message: string, duration: number = 4000): void {
    this.showNotification(message, 'warning', duration, ['warning-snackbar']);
  }

  // Show info message
  showInfo(message: string, duration: number = 3000): void {
    this.showNotification(message, 'info', duration, ['info-snackbar']);
  }

  // Generic show notification method
  private showNotification(
    message: string, 
    type: 'success' | 'error' | 'warning' | 'info', 
    duration: number,
    panelClass: string[]
  ): void {
    // Show snackbar
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass
    });

    // Store message for history (exclude info messages)
    if (type !== 'info') {
      this.addMessage({
        id: this.generateId(),
        message,
        type,
        timestamp: new Date(),
        duration
      });
    }
  }

  // Add message to history
  private addMessage(notification: NotificationMessage): void {
    // Add to beginning of array (most recent first)
    this.messages.unshift(notification);

    // Keep only last 5 messages
    if (this.messages.length > this.MAX_MESSAGES) {
      this.messages = this.messages.slice(0, this.MAX_MESSAGES);
    }

    // Update observables
    this.messagesSubject.next([...this.messages]);
    this.unreadCountSubject.next(this.messages.length);
  }

  // Mark all messages as read (reset unread count)
  markAllAsRead(): void {
    this.unreadCountSubject.next(0);
  }

  // Clear all messages
  clearAllMessages(): void {
    this.messages = [];
    this.messagesSubject.next([]);
    this.unreadCountSubject.next(0);
  }

  // Get messages for display
  getMessages(): NotificationMessage[] {
    return [...this.messages];
  }

  // Generate unique ID
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Get icon for message type
  getMessageIcon(type: 'success' | 'error' | 'warning' | 'info'): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'notifications';
    }
  }

  // Get color class for message type
  getMessageColorClass(type: 'success' | 'error' | 'warning' | 'info'): string {
    switch (type) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'warning': return 'text-orange-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  }
}